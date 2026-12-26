import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthContext } from '../context/AuthContext'
import { useGroups, useCreateGroup, useJoinGroup } from '../hooks/useGroups'

export default function Groups() {
  const { session } = useAuthContext()
  const userId = session.user.id
  const { data: groups, isLoading } = useGroups(userId)
  const createGroup = useCreateGroup()
  const joinGroup = useJoinGroup()
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState('')

  async function handleCreate(e) {
    e.preventDefault()
    setMsg('')
    try {
      await createGroup.mutateAsync({ name, userId })
      setName('')
    } catch (e) {
      setMsg('Error: ' + e.message)
    }
  }

  async function handleJoin(e) {
    e.preventDefault()
    setMsg('')
    try {
      await joinGroup.mutateAsync({ code })
      setCode('')
    } catch (e) {
      setMsg('Error: ' + e.message)
    }
  }

  async function handleLogout() {
    const { supabase } = await import('../lib/supabase')
    await supabase.auth.signOut()
  }

  return (
    <div className="px-6 py-10 max-w-md mx-aut space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Grupos</h1>
        <div className="flex gap-2">
          <Link
            to="/profile"
            className="text-sm px-3 py-2 rounded-lg border border-neutral-700 hover:border-neutral-500"
          >
            Perfil
          </Link>
          <button
            onClick={handleLogout}
            className="text-sm px-3 py-2 rounded-lg border border-neutral-700 hover:border-neutral-500"
          >
            Salir
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {isLoading && <p className="text-neutral-500">Cargando...</p>}
        {groups?.length === 0 && (
          <p className="text-neutral-500">No estás en ningún grupo todavía.</p>
        )}
        {groups?.map((g) => (
          <Link
            key={g.id}
            to={`/groups/${g.id}`}
            className="block p-4 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-neutral-600"
          >
            <div className="font-semibold">{g.name}</div>
            <div className="text-xs text-neutral-500">Código: {g.invite_code}</div>
          </Link>
        ))}
      </div>

      <form onSubmit={handleCreate} className="space-y-2">
        <h2 className="text-lg font-semibold">Crear grupo</h2>
        <input
          placeholder="Nombre del grupo"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800"
        />
        <button className="w-full px-4 py-3 rounded-xl bg-neutral-100 text-neutral-900 font-semibold">
          Crear
        </button>
      </form>

      <form onSubmit={handleJoin} className="space-y-2">
        <h2 className="text-lg font-semibold">Unirse con código</h2>
        <input
          placeholder="Código de invitación"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          required
          className="w-full px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800"
        />
        <button className="w-full px-4 py-3 rounded-xl border border-neutral-700 font-semibold">
          Unirse
        </button>
      </form>

      {msg && <p className="text-sm text-neutral-400">{msg}</p>}
    </div>
  )
}