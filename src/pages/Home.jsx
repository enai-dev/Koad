import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuthContext } from '../context/AuthContext'

export default function Home() {
  const { session } = useAuthContext()
  const navigate = useNavigate()

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <div className="min-h-screen p-6 max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Koad</h1>
        <button
          onClick={handleLogout}
          className="text-sm px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700"
        >
          Salir
        </button>
      </div>
      <p className="text-neutral-500">
        Hola, <span className="font-semibold text-neutral-900 dark:text-neutral-100">{session?.user?.email}</span>
      </p>
      <p className="mt-4 text-neutral-400">
        Fase 0 completada. Aquí irán los grupos y los planes.
      </p>
    </div>
  )
}