import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Plus, BarChart3, MapPin, Calendar, Users, Home, Wallet } from 'lucide-react'
import { useGroups, useGroupMembers } from '../hooks/useGroups'
import { useEvents } from '../hooks/useEvents'
import { useAuthContext } from '../context/AuthContext'
import PageContainer from '../components/PageContainer'
import Card from '../components/ui/Card'

export default function GroupDetail() {
  const { id } = useParams()
  const { session } = useAuthContext()
  const { data: groups } = useGroups(session.user.id)
  const group = groups?.find((g) => g.id === id)
  const { data: members, isLoading: loadingMembers } = useGroupMembers(id)
  const { data: events = [], isLoading: loadingEvents } = useEvents(id)

  if (!group) return <div className="p-6">Grupo no encontrado o no eres miembro.</div>

  const now = new Date()
  const isDumpDay = now.getDate() === 20
  const future = events.filter((e) => new Date(e.starts_at) >= now && e.status === 'active')
  const past = events.filter((e) => new Date(e.starts_at) < now || e.status === 'cancelled')

  return (
    <PageContainer>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-6"
      >
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-white transition">
          <ArrowLeft size={16} /> Grupos
        </Link>

        <div className="space-y-1">
          <h1 className="text-3xl font-display font-semibold">{group.name}</h1>
          <p className="text-sm text-neutral-400">
            Código: <span className="font-mono text-indigo-300">{group.invite_code}</span>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Link
            to={`/groups/${id}/new-event`}
            className="flex items-center justify-center gap-2 px-4 py-4 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 text-white font-medium text-sm shadow-lg shadow-indigo-500/20 hover:from-indigo-400 hover:to-violet-400 transition"
          >
            <Plus size={18} /> Nuevo plan
          </Link>

          {isDumpDay ? (
            <Link
              to={`/groups/${id}/dump`}
              className="flex items-center justify-center gap-2 px-4 py-4 rounded-2xl bg-white/[0.04] border border-white/10 text-neutral-200 font-medium text-sm hover:bg-white/[0.08] transition"
            >
              <BarChart3 size={18} /> Dump
            </Link>
          ) : (
            <div
              className="flex items-center justify-center gap-2 px-4 py-4 rounded-2xl bg-white/[0.02] border border-white/5 text-neutral-600 font-medium text-sm cursor-not-allowed"
              title="Disponible el día 20"
            >
              <BarChart3 size={18} /> Dump (día 20)
            </div>
          )}

          <Link
            to={`/groups/${id}/txokos`}
            className="flex items-center justify-center gap-2 px-4 py-4 rounded-2xl bg-white/[0.04] border border-white/10 text-neutral-200 font-medium text-sm hover:bg-white/[0.08] transition"
          >
            <Home size={18} /> Txokos
          </Link>

          <Link
            to={`/groups/${id}/expenses`}
            className="flex items-center justify-center gap-2 px-4 py-4 rounded-2xl bg-white/[0.04] border border-white/10 text-neutral-200 font-medium text-sm hover:bg-white/[0.08] transition"
          >
            <Wallet size={18} /> Gastos
          </Link>
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-display font-semibold">Planes futuros</h2>
          {loadingEvents && <p className="text-neutral-500 text-sm">Cargando...</p>}
          {!loadingEvents && future.length === 0 && (
            <Card className="p-4 text-sm text-neutral-500">No hay planes futuros.</Card>
          )}
          <div className="space-y-2">
            {future.map((e, i) => (
              <motion.div
                key={e.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                <Link
                  to={`/events/${e.id}`}
                  className="block p-4 rounded-2xl bg-white/[0.04] border border-white/10 hover:bg-white/[0.07] transition"
                >
                  <div className="font-medium text-white">{e.title}</div>
                  <div className="flex items-center gap-2 text-xs text-neutral-400 mt-1">
                    <Calendar size={13} />
                    {new Date(e.starts_at).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })}
                  </div>
                  {e.location && (
                    <div className="flex items-center gap-2 text-xs text-neutral-500 mt-1">
                      <MapPin size={13} /> {e.location}
                    </div>
                  )}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>

        {past.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-display font-semibold">Pasados / cancelados</h2>
            <div className="space-y-2">
              {past.map((e) => (
                <Link
                  key={e.id}
                  to={`/events/${e.id}`}
                  className="block p-4 rounded-2xl bg-white/[0.02] border border-white/5 text-neutral-500 hover:bg-white/[0.05] transition"
                >
                  <div className="font-medium line-through">{e.title}</div>
                  <div className="text-xs mt-1">
                    {e.status === 'cancelled'
                      ? 'Cancelado'
                      : new Date(e.starts_at).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-3">
          <h2 className="text-lg font-display font-semibold flex items-center gap-2">
            <Users size={18} className="text-indigo-400" /> Miembros
          </h2>
          {loadingMembers && <p className="text-neutral-500 text-sm">Cargando...</p>}
          <div className="space-y-2">
            {members?.map((m) => (
              <div
                key={m.id}
                className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.04] border border-white/10"
              >
                {m.avatar_url ? (
                  <img src={m.avatar_url} alt="" className="w-9 h-9 rounded-full object-cover" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500/40 to-violet-500/40 flex items-center justify-center text-sm font-medium">
                    {m.username?.[0]?.toUpperCase()}
                  </div>
                )}
                <span className="text-sm">{m.username}</span>
                {m.role === 'creator' && (
                  <span className="text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    Creador
                  </span>
                )}
                {!m.push_enabled && <span title="Sin notificaciones">🔕</span>}
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </PageContainer>
  )
}