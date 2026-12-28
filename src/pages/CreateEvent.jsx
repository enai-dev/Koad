import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Calendar, MapPin, FileText, Sparkles } from 'lucide-react'
import { useAuthContext } from '../context/AuthContext'
import { useCreateEvent } from '../hooks/useEvents'
import PageContainer from '../components/PageContainer'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'

export default function CreateEvent() {
  const { groupId } = useParams()
  const { session } = useAuthContext()
  const userId = session.user.id
  const navigate = useNavigate()
  const createEvent = useCreateEvent()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [startsAt, setStartsAt] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      const iso = new Date(startsAt).toISOString()
      await createEvent.mutateAsync({
        groupId,
        userId,
        title,
        description,
        location,
        startsAt: iso,
      })
      navigate(`/groups/${groupId}`)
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
          <h1 className="text-3xl font-display font-semibold">Nuevo plan</h1>
          <p className="text-sm text-neutral-400 mt-1">Propón algo y que la cuadrilla responda</p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-wide text-neutral-500 flex items-center gap-2">
                <Sparkles size={13} className="text-indigo-400" /> Título
              </label>
              <Input
                placeholder="Cena en casa de Juan, partido, etc."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase tracking-wide text-neutral-500 flex items-center gap-2">
                <Calendar size={13} className="text-indigo-400" /> Fecha y hora
              </label>
              <Input
                type="datetime-local"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase tracking-wide text-neutral-500 flex items-center gap-2">
                <MapPin size={13} className="text-indigo-400" /> Lugar (opcional)
              </label>
              <Input
                placeholder="Dónde"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase tracking-wide text-neutral-500 flex items-center gap-2">
                <FileText size={13} className="text-indigo-400" /> Descripción (opcional)
              </label>
              <textarea
                placeholder="Detalles, plan B, qué llevar..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full rounded-2xl bg-white/[0.04] border border-white/10 px-4 py-3.5 text-sm text-neutral-100 placeholder:text-neutral-500 backdrop-blur-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/40 transition resize-none"
              />
            </div>

            {error && <p className="text-red-400 text-sm">{error}</p>}

            <Button type="submit" disabled={createEvent.isPending} className="w-full">
              {createEvent.isPending ? 'Creando...' : 'Proponer plan'}
            </Button>
          </form>
        </Card>
      </motion.div>
    </PageContainer>
  )
}