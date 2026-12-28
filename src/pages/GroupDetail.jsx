import { useParams, Link } from 'react-router-dom'
import { useGroups, useGroupMembers } from '../hooks/useGroups'
import { useEvents } from '../hooks/useEvents'
import { useAuthContext } from '../context/AuthContext'

export default function GroupDetail() {
  const { id } = useParams()
  const { session } = useAuthContext()
  const { data: groups } = useGroups(session.user.id)
  const group = groups?.find((g) => g.id === id)
  const { data: members, isLoading: loadingMembers } = useGroupMembers(id)
  const { data: events = [], isLoading: loadingEvents } = useEvents(id)

  if (!group) return <div className="p-6">Grupo no encontrado o no eres miembro.</div>

  const now = new Date()
  const future = events.filter((e) => new Date(e.starts_at) >= now && e.status === 'active')
  const past = events.filter((e) => new Date(e.starts_at) < now || e.status === 'cancelled')

  return (
    <div className="px-6 py-10 max-w-md mx-aut space-y-6">
      <Link to="/groups" className="text-sm text-neutral-400">← Grupos</Link>

      <div>
        <h1 className="text-2xl font-bold">{group.name}</h1>
        <p className="text-sm text-neutral-400">
          Código de invitación: <span className="font-mono">{group.invite_code}</span>
        </p>
      </div>

      <Link
        to={`/groups/${id}/new-event`}
        className="block text-center px-4 py-3 rounded-xl bg-neutral-100 text-neutral-900 font-semibold"
      >
        + Nuevo plan
      </Link>
      <Link
        to={`/groups/${id}/dump`}
        className="block text-center px-4 py-3 rounded-xl border border-neutral-700 font-semibold"
      >
        Ver dump mensual
      </Link>

      <div>
        <h2 className="text-lg font-semibold">Planes futuros</h2>
        {loadingEvents && <p className="text-neutral-500 text-sm">Cargando...</p>}
        {!loadingEvents && future.length === 0 && (
          <p className="text-neutral-500 text-sm">No hay planes futuros.</p>
        )}
        <ul className="mt-2 space-y-2">
          {future.map((e) => (
            <li key={e.id}>
              <Link
                to={`/events/${e.id}`}
                className="block p-3 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-neutral-600"
              >
                <div className="font-semibold">{e.title}</div>
                <div className="text-xs text-neutral-400">
                  {new Date(e.starts_at).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })}
                </div>
                {e.location && <div className="text-xs text-neutral-500">📍 {e.location}</div>}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {past.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold">Planes pasados / cancelados</h2>
          <ul className="mt-2 space-y-2">
            {past.map((e) => (
              <li key={e.id}>
                <Link
                  to={`/events/${e.id}`}
                  className="block p-3 rounded-xl bg-neutral-900/50 border border-neutral-800/50 text-neutral-400"
                >
                  <div className="font-semibold line-through">{e.title}</div>
                  <div className="text-xs">
                    {e.status === 'cancelled'
                      ? 'Cancelado'
                      : new Date(e.starts_at).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <h2 className="text-lg font-semibold">Miembros</h2>
        {loadingMembers && <p className="text-neutral-500 text-sm">Cargando...</p>}
        <ul className="mt-2 space-y-2">
          {members?.map((m) => (
            <li key={m.id} className="flex items-center gap-3 p-3 rounded-xl bg-neutral-900 border border-neutral-800">
              {m.avatar_url ? (
                <img src={m.avatar_url} alt="" className="w-8 h-8 rounded-full object-cover" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center text-sm">
                  {m.username?.[0]?.toUpperCase()}
                </div>
              )}
              <span>{m.username}</span>
              {m.role === 'creator' && <span className="text-xs text-neutral-500">(creador)</span>}
              {!m.push_enabled && <span title="Sin notificaciones">🔕</span>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}