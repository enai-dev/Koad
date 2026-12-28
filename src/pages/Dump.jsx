import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { useAuthContext } from '../context/AuthContext'

// Plantillas de humor aleatorias para los "premios"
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
  const fn = list[Math.floor(Math.random() * list.length)]
  return fn(name)
}

function topOf(members, key, filter = () => true) {
  const valid = members.filter(filter)
  if (!valid.length) return null
  return valid.reduce((a, b) => (b[key] > a[key] ? b : a))
}

export default function Dump() {
  const { id: groupId } = useParams()
  const { session } = useAuthContext()
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)

  const { data, isLoading, error } = useQuery({
    queryKey: ['dump', groupId, year, month],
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

  return (
    <div className="px-6 py-10 pb-16 max-w-md mx-auto space-y-6">
      <Link to={`/groups/${groupId}`} className="text-sm text-neutral-400">← Volver al grupo</Link>

      <h1 className="text-2xl font-bold">Dump del grupo</h1>

      {/* Selector de mes */}
      <div className="flex items-center justify-between bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3">
        <button onClick={prevMonth} className="px-3 py-1 text-neutral-300">←</button>
        <span className="font-semibold">{monthNames[month - 1]} {year}</span>
        <button onClick={nextMonth} className="px-3 py-1 text-neutral-300">→</button>
      </div>

      {isLoading && <p className="text-neutral-500">Cargando dump...</p>}
      {error && <p className="text-red-500 text-sm">Error: {error.message}</p>}

      {data && (
        <>
          <p className="text-sm text-neutral-400">
            {data.total_active_events} planes activos en {monthNames[month - 1]}
          </p>

          {/* Premios con tono de cuadrilla */}
          <div className="space-y-3">
            {topProposer && topProposer.proposed > 0 && (
              <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800">
                <p className="text-xs uppercase text-neutral-500 mb-1">Alma de la fiesta</p>
                <p className="font-semibold">{topProposer.username} ({topProposer.proposed} planes)</p>
                <p className="text-sm text-neutral-400 mt-1">{pickBurn(BURNS.proposer, topProposer.username)}</p>
              </div>
            )}

            {topYes && topYes.yes_count > 0 && (
              <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800">
                <p className="text-xs uppercase text-neutral-500 mb-1">MVP (más síes)</p>
                <p className="font-semibold">{topYes.username} ({topYes.yes_count} síes)</p>
                <p className="text-sm text-neutral-400 mt-1">{pickBurn(BURNS.yes, topYes.username)}</p>
              </div>
            )}

            {topNo && (
              <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800">
                <p className="text-xs uppercase text-neutral-500 mb-1">El rey del "no"</p>
                <p className="font-semibold">{topNo.username} ({topNo.no_count} negativas)</p>
                <p className="text-sm text-neutral-400 mt-1">{pickBurn(BURNS.no, topNo.username)}</p>
              </div>
            )}

            {topIgnorer && (
              <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800">
                <p className="text-xs uppercase text-neutral-500 mb-1">El desaparecido</p>
                <p className="font-semibold">{topIgnorer.username} ({topIgnorer.ignored} ignorados)</p>
                <p className="text-sm text-neutral-400 mt-1">{pickBurn(BURNS.ignorer, topIgnorer.username)}</p>
              </div>
            )}

            {topCanceller && (
              <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800">
                <p className="text-xs uppercase text-neutral-500 mb-1">El ilusionista</p>
                <p className="font-semibold">{topCanceller.username} ({topCanceller.cancelled} cancelados)</p>
                <p className="text-sm text-neutral-400 mt-1">{pickBurn(BURNS.canceller, topCanceller.username)}</p>
              </div>
            )}
          </div>

          {/* Tabla de stats */}
          <div>
            <h2 className="text-lg font-semibold mb-2">Todos los miembros</h2>
            <ul className="space-y-2">
              {members.map((m) => (
                <li key={m.user_id} className="p-3 rounded-xl bg-neutral-900 border border-neutral-800 text-sm">
                  <div className="flex justify-between">
                    <span className="font-semibold">{m.username}</span>
                    <span className="text-neutral-500">
                      {m.attendance_rate !== null ? `${m.attendance_rate}% asistencia` : '—'}
                    </span>
                  </div>
                  <div className="text-xs text-neutral-400 mt-1">
                    Propuestos: {m.proposed} · Sí: {m.yes_count} · No: {m.no_count} · Ignorados: {m.ignored}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  )
}