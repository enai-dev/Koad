import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft, MapPin, Home, Plus, ShoppingCart, CheckCircle2, XCircle,
  Clock, Trash2, Check, X, ListChecks, Users, History, Camera
} from 'lucide-react'
import { useAuthContext } from '../context/AuthContext'
import {
  useTxoko, useTxokoPurchases, useCreatePurchase, useVotePurchase,
  useMarkPurchasePaid, useCancelPurchase,
  useTxokoTasks, useCreateTask, useMarkTaskDone, useDeleteTask
} from '../hooks/useTxokos'
import { useGroupMembers } from '../hooks/useGroups'
import { supabase } from '../lib/supabase'
import PageContainer from '../components/PageContainer'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'

function useSignedUrl(bucket, path) {
  const [url, setUrl] = useState(null)
  useEffect(() => {
    if (!path) return
    let cancel = false
    supabase.storage.from(bucket).createSignedUrl(path, 3600).then(({ data }) => {
      if (!cancel && data?.signedUrl) setUrl(data.signedUrl)
    })
    return () => { cancel = true }
  }, [bucket, path])
  return url
}

function PurchasePhoto({ path }) {
  const url = useSignedUrl('txoko-photos', path)
  if (!url) return null
  return <img src={url} alt="" className="w-full h-40 object-cover rounded-2xl border border-white/10" />
}

export default function TxokoDetail() {
  const { groupId, txokoId } = useParams()
  const { session } = useAuthContext()
  const userId = session.user.id
  const { data: txoko, isLoading } = useTxoko(txokoId)
  const { data: members = [] } = useGroupMembers(groupId)
  const { data: purchases = [] } = useTxokoPurchases(txokoId)
  const { data: tasks = [] } = useTxokoTasks(txokoId)

  const createPurchase = useCreatePurchase()
  const votePurchase = useVotePurchase()
  const markPaid = useMarkPurchasePaid()
  const cancelPurchase = useCancelPurchase()
  const createTask = useCreateTask()
  const markTaskDone = useMarkTaskDone()
  const deleteTask = useDeleteTask()

  // Estado formularios
  const [showPurchaseForm, setShowPurchaseForm] = useState(false)
  const [pTitle, setPTitle] = useState('')
  const [pDesc, setPDesc] = useState('')
  const [pPrice, setPPrice] = useState('')
  const [pFile, setPFile] = useState(null)
  const [tTitle, setTTitle] = useState('')
  const [tDesc, setTDesc] = useState('')
  const [tAssigned, setTAssigned] = useState('')

  if (isLoading) return <div className="p-6">Cargando...</div>
  if (!txoko) return <div className="p-6">Txoko no encontrado.</div>

  const memberCount = members.length
  const half = memberCount / 2

  const voting = purchases.filter((p) => p.status === 'voting')
  const approved = purchases.filter((p) => p.status === 'approved')
  const history = purchases.filter((p) => ['paid', 'rejected', 'cancelled'].includes(p.status))

  async function handleCreatePurchase(e) {
    e.preventDefault()
    let photo_path = null
    if (pFile) {
      const ext = pFile.name.split('.').pop() || 'jpg'
      const path = `${txokoId}/${Date.now()}-${Math.random().toString(36).slice(2, 6)}.${ext}`
      const { error: upErr } = await supabase.storage.from('txoko-photos').upload(path, pFile)
      if (!upErr) photo_path = path
    }
    await createPurchase.mutateAsync({
      txokoId, userId,
      title: pTitle,
      description: pDesc,
      price: pPrice ? parseFloat(pPrice) : null,
      photo_path,
    })
    setPTitle(''); setPDesc(''); setPPrice(''); setPFile(null); setShowPurchaseForm(false)
  }

  async function handleCreateTask(e) {
    e.preventDefault()
    await createTask.mutateAsync({
      txokoId, userId, title: tTitle, description: tDesc, assigned_to: tAssigned || null,
    })
    setTTitle(''); setTDesc(''); setTAssigned('')
  }

  function votesInfo(purchase) {
    const yes = purchase.purchase_votes?.filter((v) => v.vote === 'yes').length || 0
    const no = purchase.purchase_votes?.filter((v) => v.vote === 'no').length || 0
    const myVote = purchase.purchase_votes?.find((v) => v.user_id === userId)?.vote
    return { yes, no, myVote }
  }

  return (
    <PageContainer>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-6"
      >
        <Link
          to={`/groups/${groupId}/txokos`}
          className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-white transition"
        >
          <ArrowLeft size={16} /> Txokos
        </Link>

        {/* CABECERA TXOKO */}
        <div className="space-y-2">
          <h1 className="text-3xl font-display font-semibold">{txoko.name}</h1>
          {txoko.address && (
            <p className="flex items-center gap-2 text-sm text-neutral-400">
              <MapPin size={14} className="text-indigo-400" /> {txoko.address}
            </p>
          )}
          {txoko.notes && <p className="text-sm text-neutral-300 whitespace-pre-wrap">{txoko.notes}</p>}
        </div>

        {/* COMPRAS EN VOTACIÓN */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-display font-semibold flex items-center gap-2">
              <ShoppingCart size={18} className="text-indigo-400" /> Compras propuestas
            </h2>
            <Button variant="secondary" onClick={() => setShowPurchaseForm(!showPurchaseForm)} className="text-xs px-3 py-2">
              <Plus size={14} /> Proponer
            </Button>
          </div>

          <AnimatePresence>
            {showPurchaseForm && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                <Card className="p-5 space-y-3 mt-2">
                  <form onSubmit={handleCreatePurchase} className="space-y-3">
                    <Input placeholder="¿Qué compramos? (ej. Cachimba)" value={pTitle} onChange={(e) => setPTitle(e.target.value)} required />
                    <Input placeholder="Descripción (opcional)" value={pDesc} onChange={(e) => setPDesc(e.target.value)} />
                    <Input type="number" step="0.01" min="0" placeholder="Precio € (opcional)" value={pPrice} onChange={(e) => setPPrice(e.target.value)} />
                    <label className="flex items-center gap-2 text-xs text-neutral-400 cursor-pointer">
                      <Camera size={14} /> {pFile ? pFile.name : 'Foto (opcional)'}
                      <input type="file" accept="image/*" onChange={(e) => setPFile(e.target.files?.[0] || null)} className="hidden" />
                    </label>
                    <Button type="submit" className="w-full">Proponer compra</Button>
                  </form>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {voting.length === 0 && !showPurchaseForm && (
            <Card className="p-4 text-sm text-neutral-500">No hay compras en votación.</Card>
          )}

          {voting.map((p) => {
            const { yes, no, myVote } = votesInfo(p)
            const yesVoters = p.purchase_votes?.filter((v) => v.vote === 'yes') || []
            const share = p.price && yesVoters.length > 0 ? (p.price / yesVoters.length).toFixed(2) : null
            return (
              <motion.div key={p.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                <Card className="p-4 space-y-3">
                  {p.photo_path && <PurchasePhoto path={p.photo_path} />}
                  <div>
                    <div className="font-medium text-white">{p.title}</div>
                    {p.description && <p className="text-sm text-neutral-400 mt-0.5">{p.description}</p>}
                    {p.price != null && (
                      <p className="text-sm text-indigo-300 mt-1">
                        {p.price.toFixed(2)} €
                        {share && <span className="text-neutral-500"> · {share} € / persona (si {yesVoters.length})</span>}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-xs text-neutral-400">
                    <span className="text-emerald-400">Sí: {yes}</span>
                    <span className="text-rose-400">No: {no}</span>
                    <span className="text-neutral-500">·</span>
                    <span>Hacen falta {Math.floor(half) + 1} votos</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => votePurchase.mutateAsync({ purchaseId: p.id, userId, vote: 'yes' })}
                      className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium transition ${
                        myVote === 'yes'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-white/[0.04] border border-white/10 text-neutral-300 hover:bg-white/[0.08]'
                      }`}
                    >
                      <Check size={15} /> Sí
                    </button>
                    <button
                      onClick={() => votePurchase.mutateAsync({ purchaseId: p.id, userId, vote: 'no' })}
                      className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium transition ${
                        myVote === 'no'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          : 'bg-white/[0.04] border border-white/10 text-neutral-300 hover:bg-white/[0.08]'
                      }`}
                    >
                      <X size={15} /> No
                    </button>
                  </div>
                </Card>
              </motion.div>
            )
          })}
        </section>

        {/* COMPRAS APROBADAS */}
        {approved.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-display font-semibold flex items-center gap-2">
              <CheckCircle2 size={18} className="text-emerald-400" /> Aprobadas (pendientes de pagar)
            </h2>
            {approved.map((p) => {
              const yesVoters = p.purchase_votes?.filter((v) => v.vote === 'yes') || []
              const share = p.price && yesVoters.length > 0 ? (p.price / yesVoters.length).toFixed(2) : null
              const isCreator = p.created_by === userId
              return (
                <Card key={p.id} className="p-4 space-y-2">
                  {p.photo_path && <PurchasePhoto path={p.photo_path} />}
                  <div className="font-medium text-white">{p.title}</div>
                  {p.price != null && (
                    <p className="text-sm text-indigo-300">
                      {p.price.toFixed(2)} € {share && <span className="text-neutral-500">· {share} € / persona ({yesVoters.length})</span>}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-1.5">
                    {yesVoters.map((v) => (
                      <span key={v.user_id} className="text-xs px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-neutral-300">
                        {p.profiles?.username || '—'}
                      </span>
                    ))}
                  </div>
                  {isCreator && (
                    <div className="flex gap-2 pt-1">
                      <Button onClick={() => markPaid.mutateAsync({ purchaseId: p.id })} className="flex-1 text-xs py-2">
                        Marcar como pagada
                      </Button>
                      <Button variant="danger" onClick={() => cancelPurchase.mutateAsync({ purchaseId: p.id })} className="text-xs py-2 px-3">
                        Cancelar
                      </Button>
                    </div>
                  )}
                </Card>
              )
            })}
          </section>
        )}

        {/* TAREAS */}
        <section className="space-y-3">
          <h2 className="text-lg font-display font-semibold flex items-center gap-2">
            <ListChecks size={18} className="text-indigo-400" /> Tareas
          </h2>
          <Card className="p-4">
            <form onSubmit={handleCreateTask} className="space-y-2">
              <Input placeholder="Nueva tarea (ej. Pasar la fregona)" value={tTitle} onChange={(e) => setTTitle(e.target.value)} required />
              <div className="flex gap-2">
                <Input placeholder="Descripción (opcional)" value={tDesc} onChange={(e) => setTDesc(e.target.value)} className="flex-1" />
                <select
                  value={tAssigned}
                  onChange={(e) => setTAssigned(e.target.value)}
                  className="rounded-2xl bg-white/[0.04] border border-white/10 px-3 text-sm text-neutral-200"
                >
                  <option value="">Sin asignar</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>{m.username}</option>
                  ))}
                </select>
              </div>
              <Button type="submit" variant="secondary" className="w-full text-xs py-2">Añadir tarea</Button>
            </form>
          </Card>

          {tasks.filter((t) => t.status === 'pending').length === 0 && (
            <Card className="p-4 text-sm text-neutral-500">No hay tareas pendientes.</Card>
          )}

          {tasks.filter((t) => t.status === 'pending').map((t) => (
            <Card key={t.id} className="p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-medium text-white">{t.title}</div>
                  {t.description && <p className="text-xs text-neutral-400 mt-0.5">{t.description}</p>}
                  {t.assigned_to && (
                    <p className="text-xs text-neutral-500 mt-1">Asignada a {members.find((m) => m.id === t.assigned_to)?.username || '—'}</p>
                  )}
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => markTaskDone.mutateAsync({ taskId: t.id, userId })}
                    className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25 transition"
                    title="Marcar como hecha"
                  >
                    <Check size={15} />
                  </button>
                  {t.created_by === userId && (
                    <button
                      onClick={() => deleteTask.mutateAsync({ taskId: t.id })}
                      className="p-2 rounded-xl bg-white/[0.04] border border-white/10 text-neutral-400 hover:text-red-400 transition"
                      title="Borrar"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>
            </Card>
          ))}

          {tasks.filter((t) => t.status === 'done').length > 0 && (
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-wide text-neutral-500">Hechas</p>
              {tasks.filter((t) => t.status === 'done').map((t) => (
                <Card key={t.id} className="p-3 opacity-60">
                  <div className="flex items-center gap-2 text-sm">
                    <CheckCircle2 size={14} className="text-emerald-400" />
                    <span className="line-through text-neutral-400">{t.title}</span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* HISTORIAL DE COMPRAS */}
        <section className="space-y-3">
          <h2 className="text-lg font-display font-semibold flex items-center gap-2">
            <History size={18} className="text-neutral-400" /> Historial de compras
          </h2>
          {history.length === 0 && (
            <Card className="p-4 text-sm text-neutral-500">Aún no hay compras cerradas.</Card>
          )}
          {history.map((p) => (
            <Card key={p.id} className="p-3 opacity-70">
              <div className="flex items-center justify-between">
                <span className="text-sm">{p.title}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full border ${
                  p.status === 'paid' ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                  : p.status === 'rejected' ? 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                  : 'bg-white/[0.04] text-neutral-400 border-white/10'
                }`}>
                  {p.status === 'paid' ? 'Pagada' : p.status === 'rejected' ? 'Rechazada' : 'Cancelada'}
                </span>
              </div>
              {p.price != null && <p className="text-xs text-neutral-500 mt-1">{p.price.toFixed(2)} €</p>}
            </Card>
          ))}
        </section>
      </motion.div>
    </PageContainer>
  )
}