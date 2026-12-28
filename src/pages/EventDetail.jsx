import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft, Calendar, MapPin, Check, X, Clock, Users, Camera,
  Trash2, Image as ImageIcon, Ban
} from 'lucide-react'
import { useAuthContext } from '../context/AuthContext'
import { useEvent, useCancelEvent } from '../hooks/useEvents'
import { useResponses, useSetResponse } from '../hooks/useResponses'
import { useGroupMembers } from '../hooks/useGroups'
import { useEventPhotos, useUploadPhotos, useDeletePhoto } from '../hooks/usePhotos'
import PageContainer from '../components/PageContainer'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'

export default function EventDetail() {
  const { id } = useParams()
  const { session } = useAuthContext()
  const userId = session.user.id
  const { data: event, isLoading: loadingEvent } = useEvent(id)
  const { data: responses = [] } = useResponses(id)
  const { data: members = [] } = useGroupMembers(event?.group_id)
  const { data: photos = [], isLoading: loadingPhotos } = useEventPhotos(id)
  const setResponse = useSetResponse()
  const cancelEvent = useCancelEvent()
  const uploadPhotos = useUploadPhotos()
  const deletePhoto = useDeletePhoto()
  const [comment, setComment] = useState('')
  const [uploadMsg, setUploadMsg] = useState('')

  const myResponse = responses.find((r) => r.user_id === userId)

  if (loadingEvent) return <div className="p-6">Cargando...</div>
  if (!event) return <div className="p-6">Plan no encontrado.</div>

  const isOrganizer = event.created_by === userId
  const isCancelled = event.status === 'cancelled'
  const isPast = new Date(event.starts_at) < new Date()
  const canUpload = isPast && !isCancelled && myResponse?.response === 'yes'

  async function handleRespond(response) {
    await setResponse.mutateAsync({
      eventId: id,
      userId,
      response,
      comment,
    })
  }

  async function handleCancel() {
    if (!confirm('¿Cancelar este plan?')) return
    await cancelEvent.mutateAsync({ eventId: id })
  }

  async function handleFiles(e) {
    const files = Array.from(e.target.files || [])
    if (!files.length) return
    setUploadMsg('')
    try {
      await uploadPhotos.mutateAsync({ eventId: id, userId, files })
      setUploadMsg(`Subidas ${files.length} fotos ✅`)
    } catch (err) {
      setUploadMsg('Error: ' + err.message)
    }
    e.target.value = ''
  }

  async function handleDelete(photo) {
    if (!confirm('¿Borrar esta foto?')) return
    await deletePhoto.mutateAsync({ photo })
  }

  const yesCount = responses.filter((r) => r.response === 'yes').length
  const noCount = responses.filter((r) => r.response === 'no').length
  const pending = members.filter((m) => !responses.some((r) => r.user_id === m.id))

  return (
    <PageContainer>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-6"
      >
        <Link
          to={`/groups/${event.group_id}`}
          className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-white transition"
        >
          <ArrowLeft size={16} /> Volver al grupo
        </Link>

        <div className="space-y-2">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-3xl font-display font-semibold leading-tight">{event.title}</h1>
            {isCancelled && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-red-500/15 text-red-300 border border-red-500/30 flex items-center gap-1">
                <Ban size={12} /> Cancelado
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <Calendar size={15} className="text-indigo-400" />
            {new Date(event.starts_at).toLocaleString('es-ES', { dateStyle: 'full', timeStyle: 'short' })}
          </div>
          {event.location && (
            <div className="flex items-center gap-2 text-sm text-neutral-400">
              <MapPin size={15} className="text-indigo-400" /> {event.location}
            </div>
          )}
          {event.description && (
            <p className="text-sm text-neutral-300 mt-3 leading-relaxed">{event.description}</p>
          )}
        </div>

        {isOrganizer && !isCancelled && !isPast && (
          <Button variant="danger" onClick={handleCancel} className="w-full">
            <Ban size={16} /> Cancelar plan
          </Button>
        )}

        {!isCancelled && !isPast && (
          <Card className="p-5 space-y-4">
            <h2 className="text-lg font-display font-semibold">Tu respuesta</h2>

            <div className="grid grid-cols-2 gap-3">
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => handleRespond('yes')}
                className={`flex items-center justify-center gap-2 py-4 rounded-2xl font-medium text-sm transition ${
                  myResponse?.response === 'yes'
                    ? 'bg-gradient-to-br from-emerald-500 to-green-500 text-white shadow-lg shadow-emerald-500/25'
                    : 'bg-white/[0.04] border border-white/10 text-neutral-200 hover:bg-white/[0.08]'
                }`}
              >
                <Check size={18} /> Sí
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => handleRespond('no')}
                className={`flex items-center justify-center gap-2 py-4 rounded-2xl font-medium text-sm transition ${
                  myResponse?.response === 'no'
                    ? 'bg-gradient-to-br from-rose-500 to-red-500 text-white shadow-lg shadow-rose-500/25'
                    : 'bg-white/[0.04] border border-white/10 text-neutral-200 hover:bg-white/[0.08]'
                }`}
              >
                <X size={18} /> No
              </motion.button>
            </div>

            <textarea
              placeholder="Añade un comentario (opcional)"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={2}
              className="w-full rounded-2xl bg-white/[0.04] border border-white/10 px-4 py-3 text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition resize-none"
            />

            {myResponse && (
              <p className="text-xs text-neutral-500">
                Respondiste: {myResponse.response === 'yes' ? 'Sí' : 'No'}
                {myResponse.comment ? ` — "${myResponse.comment}"` : ''}
              </p>
            )}
          </Card>
        )}

        {/* ESTADO */}
        <Card className="p-5 space-y-4">
          <h2 className="text-lg font-display font-semibold">Estado</h2>

          <div className="grid grid-cols-3 gap-2">
            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center">
              <div className="text-xl font-display font-semibold text-emerald-300">{yesCount}</div>
              <div className="text-[11px] text-emerald-400/80 uppercase tracking-wide">Van</div>
            </div>
            <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-center">
              <div className="text-xl font-display font-semibold text-rose-300">{noCount}</div>
              <div className="text-[11px] text-rose-400/80 uppercase tracking-wide">No van</div>
            </div>
            <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 text-center">
              <div className="text-xl font-display font-semibold text-neutral-300">{pending.length}</div>
              <div className="text-[11px] text-neutral-500 uppercase tracking-wide">Sin ver</div>
            </div>
          </div>

          {yesCount > 0 && (
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-wide text-emerald-400/80">Van</p>
              <div className="space-y-1.5">
                {responses
                  .filter((r) => r.response === 'yes')
                  .map((r) => (
                    <div key={r.user_id} className="flex items-center gap-2 text-sm">
                      <span className="font-medium">{r.profiles?.username}</span>
                      {r.comment && <span className="text-neutral-500">— {r.comment}</span>}
                      {!r.profiles?.push_enabled && <span title="Sin notificaciones">🔕</span>}
                    </div>
                  ))}
              </div>
            </div>
          )}

          {noCount > 0 && (
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-wide text-rose-400/80">No van</p>
              <div className="space-y-1.5">
                {responses
                  .filter((r) => r.response === 'no')
                  .map((r) => (
                    <div key={r.user_id} className="flex items-center gap-2 text-sm">
                      <span className="font-medium">{r.profiles?.username}</span>
                      {r.comment && <span className="text-neutral-500">— {r.comment}</span>}
                    </div>
                  ))}
              </div>
            </div>
          )}

          {pending.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-wide text-neutral-500">Sin responder</p>
              <div className="flex flex-wrap gap-2">
                {pending.map((m) => (
                  <span
                    key={m.id}
                    className="text-xs px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/10 text-neutral-400 flex items-center gap-1"
                  >
                    <Clock size={11} /> {m.username}
                  </span>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* FOTOS */}
        {isPast && !isCancelled && (
          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-display font-semibold flex items-center gap-2">
                <ImageIcon size={18} className="text-indigo-400" /> Fotos
              </h2>
              {canUpload && (
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 text-white text-xs font-medium cursor-pointer shadow-lg shadow-indigo-500/20 hover:from-indigo-400 hover:to-violet-400 transition">
                  <Camera size={14} /> Subir
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFiles}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {!canUpload && myResponse?.response !== 'yes' && (
              <p className="text-xs text-neutral-500">
                Solo quienes respondieron «Sí» pueden subir fotos.
              </p>
            )}

            {uploadPhotos.isPending && <p className="text-sm text-neutral-400">Subiendo...</p>}
            {uploadMsg && <p className="text-sm text-neutral-400">{uploadMsg}</p>}

            {loadingPhotos && <p className="text-neutral-500 text-sm">Cargando fotos...</p>}

            {!loadingPhotos && photos.length === 0 && (
              <div className="p-6 rounded-2xl border border-dashed border-white/10 text-center text-sm text-neutral-500">
                Aún no hay fotos de este plan.
              </div>
            )}

            {photos.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {photos.map((p) => (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="relative rounded-2xl overflow-hidden border border-white/10 group aspect-square"
                  >
                    <img src={p.url} alt="" className="w-full h-full object-cover" loading="lazy" />
                    <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
                      <p className="text-[10px] text-white/90 truncate">{p.profiles?.username}</p>
                    </div>
                    {p.uploaded_by === userId && (
                      <button
                        onClick={() => handleDelete(p)}
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 text-white hover:bg-red-500/80 transition"
                        title="Borrar"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </Card>
        )}
      </motion.div>
    </PageContainer>
  )
}