import { useParams, Link } from 'react-router-dom'
import { useGroups, useGroupMembers } from '../hooks/useGroups'
import { useAuthContext } from '../context/AuthContext'

export default function GroupDetail() {
  const { id } = useParams()
  const { session } = useAuthContext()
  const { data: groups } = useGroups(session.user.id)
  const group = groups?.find((g) => g.id === id)
  const { data: members, isLoading } = useGroupMembers(id)

  if (!group) return <div className="p-6">Grupo no encontrado o no eres miembro.</div>

  return (
    <div className="p-6 max-w-md mx-auto space-y-4">
      <Link to="/groups" className="text-sm text-neutral-400">← Grupos</Link>
      <h1 className="text-2xl font-bold">{group.name}</h1>
      <p className="text-sm text-neutral-400">Código de invitación: <span className="font-mono">{group.invite_code}</span></p>
      <h2 className="text-lg font-semibold mt-6">Miembros</h2>
      {isLoading && <p className="text-neutral-500">Cargando...</p>}
      <ul className="space-y-2">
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
  )
}