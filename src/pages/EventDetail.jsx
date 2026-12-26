import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuthContext } from '../context/AuthContext'
import { useEvent, useCancelEvent } from '../hooks/useEvents'
import { useResponses, useSetResponse } from '../hooks/useResponses'
import { useGroupMembers } from '../hooks/useGroups'

export default function EventDetail() {
  const { id } = useParams()
  const { session } = useAuthContext()
  const userId = session.user.id
  const { data: event, isLoading: loadingEvent } = useEvent(id)
  const { data: responses = [] } = useResponses(id)
  const { data: members = [] } = useGroupMembers(event?.group_id)
  const setResponse = useSetResponse()
  const cancelEvent = useCancelEvent()
  const [comment, setComment] = useState('')

  const myResponse = responses.find((r) => r.user_id === userId)

  if (loadingEvent) return <div className="p-6">Cargando...</div>
  if (!event) return <div className="p-6">Plan no encontrado.</div>

  const isOrganizer = event.created_by === userId
  const isCancelled = event.status === 'cancelled'
  const isPast = new Date(event.starts_at) < new Date()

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

  const yesCount = responses.filter((r) => r.response === 'yes').length
  const noCount = responses.filter((r) => r.response === 'no').length
  const pending = members.filter((m) => !responses.some((r) => r.user_id === m.id))

  return (
    <div className="px-6 py-10 max-w-md mx-aut space-y-4">
      <Link to={`/groups/${event.group_id}`} className="text-sm text-neutral-400">← Volver al grupo</Link>

      <div className="space-y-1">
        <h1 className="text-2xl font-bold">{event.title}</h1>
        {isCancelled && <p className="text-red-500 text-sm font-semibold">Cancelado</p>}
        <p className="text-neutral-400 text-sm">
          {new Date(event.starts_at).toLocaleString('es-ES', { dateStyle: 'full', timeStyle: 'short' })}
        </p>
        {event.location && <p className="text-neutral-400 text-sm">📍 {event.location}</p>}
        {event.description && <p className="text-neutral-300 text-sm mt-2">{event.description}</p>}
      </div>

      {isOrganizer && !isCancelled && !isPast && (
        <button
          onClick={handleCancel}
          className="text-sm px-3 py-2 rounded-lg border border-red-500/50 text-red-400"
        >
          Cancelar plan
        </button>
      )}

      {!isCancelled && !isPast && (
        <div className="space-y-2">
          <h2 className="text-lg font-semibold">Tu respuesta</h2>
          <div className="flex gap-2">
            <button
              onClick={() => handleRespond('yes')}
              className={`flex-1 px-4 py-3 rounded-xl font-semibold ${
                myResponse?.response === 'yes'
                  ? 'bg-green-600 text-white'
                  : 'bg-neutral-900 border border-neutral-800'
              }`}
            >
              Sí
            </button>
            <button
              onClick={() => handleRespond('no')}
              className={`flex-1 px-4 py-3 rounded-xl font-semibold ${
                myResponse?.response === 'no'
                  ? 'bg-red-600 text-white'
                  : 'bg-neutral-900 border border-neutral-800'
              }`}
            >
              No
            </button>
          </div>
          <textarea
            placeholder="Añade un comentario (opcional)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={2}
            className="w-full px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800"
          />
          {myResponse && (
            <p className="text-xs text-neutral-500">
              Respondiste: {myResponse.response === 'yes' ? 'Sí' : 'No'}
              {myResponse.comment ? ` — "${myResponse.comment}"` : ''}
            </p>
          )}
        </div>
      )}

      <div className="space-y-2">
        <h2 className="text-lg font-semibold">Estado</h2>
        <p className="text-sm text-neutral-400">
          ✅ {yesCount} van · ❌ {noCount} no · ⏳ {pending.length} sin responder
        </p>

        {yesCount > 0 && (
          <div>
            <p className="text-sm font-semibold mt-3">Van:</p>
            <ul className="space-y-1">
              {responses
                .filter((r) => r.response === 'yes')
                .map((r) => (
                  <li key={r.user_id} className="text-sm flex items-center gap-2">
                    <span>{r.profiles?.username}</span>
                    {r.comment && <span className="text-neutral-500">— {r.comment}</span>}
                    {!r.profiles?.push_enabled && <span title="Sin notificaciones">🔕</span>}
                  </li>
                ))}
            </ul>
          </div>
        )}

        {noCount > 0 && (
          <div>
            <p className="text-sm font-semibold mt-3">No van:</p>
            <ul className="space-y-1">
              {responses
                .filter((r) => r.response === 'no')
                .map((r) => (
                  <li key={r.user_id} className="text-sm flex items-center gap-2">
                    <span>{r.profiles?.username}</span>
                    {r.comment && <span className="text-neutral-500">— {r.comment}</span>}
                  </li>
                ))}
            </ul>
          </div>
        )}

        {pending.length > 0 && (
          <div>
            <p className="text-sm font-semibold mt-3">Sin responder:</p>
            <ul className="space-y-1">
              {pending.map((m) => (
                <li key={m.id} className="text-sm flex items-center gap-2 text-neutral-400">
                  <span>{m.username}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}