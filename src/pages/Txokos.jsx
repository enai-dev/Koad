import { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Plus, MapPin, Home, Camera } from 'lucide-react'
import { useAuthContext } from '../context/AuthContext'
import { useTxokos } from '../hooks/useTxokos'
import { supabase } from '../lib/supabase'
import PageContainer from '../components/PageContainer'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'

function TxokoPhoto({ path }) {
  const [url, setUrl] = useState(null)
  useEffect(() => {
    let cancel = false
    supabase.storage
      .from('txoko-photos')
      .createSignedUrl(path, 3600)
      .then(({ data }) => {
        if (!cancel && data?.signedUrl) setUrl(data.signedUrl)
      })
    return () => { cancel = true }
  }, [path])
  if (!url) return <Home size={22} className="text-indigo-300" />
  return <img src={url} alt="" className="w-full h-full object-cover" />
}

export default function Txokos() {
  const { groupId } = useParams()
  const { session } = useAuthContext()
  const userId = session.user.id
  const navigate = useNavigate()
  const { data: txokos, isLoading } = useTxokos(groupId)

  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')
  const [photoFile, setPhotoFile] = useState(null)
  const [error, setError] = useState('')

  async function handleCreate(e) {
    e.preventDefault()
    setError('')
    try {
      const { data: created, error: cErr } = await supabase
        .from('txokos')
        .insert({ group_id: groupId, created_by: userId, name, address, notes })
        .select()
        .single()
      if (cErr) throw cErr

      if (photoFile) {
        const ext = photoFile.name.split('.').pop() || 'jpg'
        const path = `${created.id}/cover.${ext}`
        const { error: upErr } = await supabase.storage
          .from('txoko-photos')
          .upload(path, photoFile, { upsert: true })
        if (!upErr) {
          await supabase.from('txokos').update({ photo_path: path }).eq('id', created.id)
        }
      }
      navigate(`/groups/${groupId}/txokos/${created.id}`)
    } catch (err) {
      setError(err.message)
    }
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
          to={`/groups/${groupId}`}
          className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-white transition"
        >
          <ArrowLeft size={16} /> Volver al grupo
        </Link>

        <div>
          <h1 className="text-3xl font-display font-semibold">Txokos</h1>
          <p className="text-sm text-neutral-400 mt-1">Los sitios donde se junta la cuadrilla</p>
        </div>

        <div className="space-y-3">
          {isLoading && <p className="text-neutral-500 text-sm">Cargando...</p>}
          {!isLoading && txokos?.length === 0 && (
            <Card className="p-5 text-sm text-neutral-400">
              Aún no hay txokos. Crea uno para empezar.
            </Card>
          )}
          {txokos?.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <Link
                to={`/groups/${groupId}/txokos/${t.id}`}
                className="flex items-center gap-4 p-4 rounded-3xl bg-white/[0.04] border border-white/10 hover:bg-white/[0.07] transition"
              >
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500/30 to-violet-500/30 border border-white/10 flex items-center justify-center shrink-0 overflow-hidden">
                  {t.photo_path ? (
                    <TxokoPhoto path={t.photo_path} />
                  ) : (
                    <Home size={22} className="text-indigo-300" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-white truncate">{t.name}</div>
                  {t.address && (
                    <div className="flex items-center gap-1.5 text-xs text-neutral-400 mt-0.5">
                      <MapPin size={12} /> <span className="truncate">{t.address}</span>
                    </div>
                  )}
                </div>
                <span className="text-neutral-500">→</span>
              </Link>
            </motion.div>
          ))}
        </div>

        <Card className="p-6 space-y-4">
          <h2 className="text-lg font-display font-semibold flex items-center gap-2">
            <Plus size={18} className="text-indigo-400" /> Nuevo txoko
          </h2>
          <form onSubmit={handleCreate} className="space-y-3">
            <Input placeholder="Nombre del txoko" value={name} onChange={(e) => setName(e.target.value)} required />
            <Input placeholder="Dirección (opcional)" value={address} onChange={(e) => setAddress(e.target.value)} />
            <textarea
              placeholder="Notas: normas, código de puerta, etc. (opcional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full rounded-2xl bg-white/[0.04] border border-white/10 px-4 py-3.5 text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition resize-none"
            />
            <label className="flex items-center gap-2 text-sm text-neutral-400 cursor-pointer">
              <Camera size={16} />
              {photoFile ? photoFile.name : 'Añadir foto (opcional)'}
              <input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} className="hidden" />
            </label>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <Button type="submit" className="w-full">Crear txoko</Button>
          </form>
        </Card>
      </motion.div>
    </PageContainer>
  )
}