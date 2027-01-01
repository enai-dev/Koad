import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { ArrowLeft, ChevronLeft, ChevronRight, Sparkles, Trophy, Ghost, XCircle, Crown } from 'lucide-react'
import { supabase } from '../lib/supabase'
import PageContainer from '../components/PageContainer'
import Card from '../components/ui/Card'

const BURNS = {
  ignorer: [
    (n) => `A ${n} hay que mandarle palomas mensajeras: las notificaciones ni las ve.`,
    (n) => `${n} no sale de casa ni aunque le paguen.`,
    (n) => `${n} tiene el récord de desaparecer cuando hay plan.`,
    (n) => `Si ${n} contesta, avisad: es noticia.`,
  ],
  no: [
    (n) => `${n} dice "no" más rápido que respira.`,
    (n) => `${n} es el rey del "otro día".`,
    (n) => `A ${n} le deben dinero los planes de fin de semana.`,
  ],
  proposer: [
    (n) => `${n} es el alma de la fiesta: propone más que nadie.`,
    (n) => `Gracias a ${n} esta cuadrilla tiene vida.`,
    (n) => `${n} no deja respirar: siempre hay plan en marcha.`,
  ],
  yes: [
    (n) => `${n} nunca falla: es el MVP del grupo.`,
    (n) => `Si ${n} confirma, hay plan seguro.`,
    (n) => `${n} tiene el pulgar más rápido para decir que sí.`,
  ],
  canceller: [
    (n) => `${n} propone y luego cancela: el ilusionista del grupo.`,
    (n) => `A ${n} le gusta calentar el ambiente y luego desaparecer.`,
    (n) => `Confía en ${n}... o mejor no.`,
  ],
}

function pickBurn(list, name) {
  if (!list || !list.length) return ''
  return list[Math.floor(Math.random() * list.length)](name)
}

function topOf(members, key, filter = () => true) {
  const valid = members.filter(filter)
  if (!valid.length) return null
  return valid.reduce((a, b) => (b[key] > a[key] ? b : a))
}

export default function Dump() {
  const { id: groupId } = useParams()
  const now = new Date()
  const isDumpDay = now.getDate() === 20
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)

  const { data, isLoading, error } = useQuery({
    queryKey: ['dump', groupId, year, month],
    enabled: isDumpDay,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_group_dump', {
        p_group_id: groupId,
        p_year: year,
        p_month: month,
      })
      if (error) throw error
      return data
    },
  })

  if (!isDumpDay) {
    return (
      <PageContainer>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="py-16 text-center space-y-4"
        >
          <div className="w-16 h-16 mx-auto rounded-3xl bg-white/[0.04] border border-white/10 flex items-center justify-center">
            <Ghost size={26} className="text-neutral-500" />
          </div>
          <h1 className="text-3xl font-display font-semibold">Dump bloqueado</h1>
          <p className="text-sm text-neutral-400 max-w-xs mx-auto">
            El dump mensual solo está disponible el día 20 de cada mes. Vuelve entonces 😉
          </p>
          <Link
            to={`/groups/${groupId}`}
            className="inline-flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300"
          >
            <ArrowLeft size={16} /> Volver al grupo
          </Link>
        </motion.div>
      </PageContainer>
    )
  }

  const monthNames = [
    'Enero','Febrero','Marzo','Abril','Mayo','Junio',
    'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre',
  ]

  function prevMonth() {
    if (month === 1) { setMonth(12); setYear(y => y - 1) }
    else setMonth(m => m - 1)
  }
  function nextMonth() {
    if (month === 12) { setMonth(1); setYear(y => y + 1) }
    else setMonth(m => m + 1)
  }

  const members = data?.members || []
  const topProposer = topOf(members, 'proposed')
  const topYes = topOf(members, 'yes_count')
  const topNo = topOf(members, 'no_count', m => m.no_count > 0)
  const topIgnorer = topOf(members, 'ignored', m => m.ignored > 0)
  const topCanceller = topOf(members, 'cancelled', m => m.cancelled > 0)

  const awards = [
    topProposer?.proposed > 0 && {
      icon: Sparkles, label: 'Alma de la fiesta',
      name: topProposer.username, stat: `${topProposer.proposed} planes`,
      burn: pickBurn(BURNS.proposer, topProposer.username),
    },
    topYes?.yes_count > 0 && {
      icon: Trophy, label: 'MVP (más síes)',
      name: topYes.username, stat: `${topYes.yes_count} síes`,
      burn: pickBurn(BURNS.yes, topYes.username),
    },
    topNo && {
      icon: XCircle, label: 'El rey del "no"',
      name: topNo.username, stat: `${topNo.no_count} negativas`,
      burn: pickBurn(BURNS.no, topNo.username),
    },
    topIgnorer && {
      icon: Ghost, label: 'El desaparecido',
      name: topIgnorer.username, stat: `${topIgnorer.ignored} ignorados`,
      burn: pickBurn(BURNS.ignorer, topIgnorer.username),
    },
    topCanceller && {
      icon: Crown, label: 'El ilusionista',
      name: topCanceller.username, stat: `${topCanceller.cancelled} cancelados`,
      burn: pickBurn(BURNS.canceller, topCanceller.username),
    },
  ].filter(Boolean)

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
          <h1 className="text-3xl font-display font-semibold">Dump mensual</h1>
          <p className="text-sm text-neutral-400 mt-1">La radiografía de tu cuadrilla</p>
        </div>

        <div className="flex items-center justify-between bg-white/[0.04] border border-white/10 rounded-2xl px-3 py-2.5">
          <button onClick={prevMonth} className="p-2 rounded-xl hover:bg-white/[0.06] transition">
            <ChevronLeft size={18} />
          </button>
          <span className="font-display font-medium">
            {monthNames[month - 1]} {year}
          </span>
          <button onClick={nextMonth} className="p-2 rounded-xl hover:bg-white/[0.06] transition">
            <ChevronRight size={18} />
          </button>
        </div>

        {isLoading && <p className="text-neutral-500">Cargando dump...</p>}
        {error && <p className="text-red-400 text-sm">Error: {error.message}</p>}

        {data && (
          <>
            <p className="text-sm text-neutral-400">
              <span className="font-display font-semibold text-white">{data.total_active_events}</span> planes activos en {monthNames[month - 1]}
            </p>

            <div className="space-y-3">
              {awards.length === 0 && (
                <Card className="p-6 text-center text-sm text-neutral-500">
                  No hay suficientes planes este mes para repartir premios.
                </Card>
              )}
              {awards.map((a, i) => (
                <motion.div
                  key={a.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="p-4 rounded-3xl bg-white/[0.04] border border-white/10 backdrop-blur-xl"
                >
                  <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-neutral-500 mb-1">
                    <a.icon size={14} className="text-indigo-400" /> {a.label}
                  </div>
                  <div className="font-display font-semibold text-white">
                    {a.name} <span className="text-neutral-500 font-sans text-sm">· {a.stat}</span>
                  </div>
                  <p className="text-sm text-neutral-400 mt-1">{a.burn}</p>
                </motion.div>
              ))}
            </div>

            <div className="space-y-3">
              <h2 className="text-lg font-display font-semibold">Todos los miembros</h2>
              <div className="space-y-2">
                {members.map((m) => (
                  <div
                    key={m.user_id}
                    className="p-4 rounded-2xl bg-white/[0.03] border border-white/10"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-white">{m.username}</span>
                      <span className="text-xs text-neutral-500">
                        {m.attendance_rate !== null ? `${m.attendance_rate}% asistencia` : '—'}
                      </span>
                    </div>
                    <div className="flex gap-3 text-xs text-neutral-400 mt-1.5">
                      <span>Propuestos: {m.proposed}</span>
                      <span>Sí: {m.yes_count}</span>
                      <span>No: {m.no_count}</span>
                      <span>Ignorados: {m.ignored}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </motion.div>
    </PageContainer>
  )
}