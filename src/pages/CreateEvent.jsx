import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuthContext } from '../context/AuthContext'
import { useCreateEvent } from '../hooks/useEvents'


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
    <div className="px-6 py-10 max-w-md mx-aut space-y-4">
      <h1 className="text-2xl font-bold">Nuevo plan</h1>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          placeholder="Título (ej. Cena en casa de Juan)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="w-full px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800"
        />
        <textarea
          placeholder="Descripción (opcional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800"
        />
        <input
          placeholder="Lugar (opcional)"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="w-full px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800"
        />
        <input
          type="datetime-local"
          value={startsAt}
          onChange={(e) => setStartsAt(e.target.value)}
          required
          className="w-full px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800"
        />
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <button
          disabled={createEvent.isPending}
          className="w-full px-4 py-3 rounded-xl bg-neutral-100 text-neutral-900 font-semibold disabled:opacity-50"
        >
          {createEvent.isPending ? 'Creando...' : 'Proponer plan'}
        </button>
      </form>
    </div>
  )
}