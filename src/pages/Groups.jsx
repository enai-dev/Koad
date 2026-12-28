import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, Users, LogIn, LogOut, User } from 'lucide-react'
import { useAuthContext } from '../context/AuthContext'
import { useGroups, useCreateGroup, useJoinGroup } from '../hooks/useGroups'
import { supabase } from '../lib/supabase'
import PageContainer from '../components/PageContainer'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Logo from '../components/ui/Logo'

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
    await supabase.auth.signOut()
  }

  return (
    <PageContainer>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-8"
      >
        <div className="flex items-center justify-between">
          <Logo to={null} size={34} />
          <div className="flex items-center gap-2">
            <Link
              to="/profile"
              className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-neutral-300 hover:text-white hover:bg-white/[0.08] transition"
              title="Perfil"
            >
              <User size={18} />
            </Link>
            <button
              onClick={handleLogout}
              className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-neutral-300 hover:text-white hover:bg-white/[0.08] transition"
              title="Salir"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>

        <div>
          <h1 className="text-3xl font-display font-semibold">Tus grupos</h1>
          <p className="text-sm text-neutral-400 mt-1">Coordina planes con tu cuadrilla</p>
        </div>

        <div className="space-y-3">
          {isLoading && <p className="text-neutral-500 text-sm">Cargando...</p>}
          {groups?.length === 0 && (
            <Card className="p-5 text-sm text-neutral-400">
              Aún no estás en ningún grupo. Crea uno o únete con un código.
            </Card>
          )}
          {groups?.map((g, i) => (
            <motion.div
              key={g.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04, duration: 0.35 }}
            >
              <Link
                to={`/groups/${g.id}`}
                className="block p-5 rounded-3xl bg-white/[0.04] border border-white/10 backdrop-blur-xl hover:bg-white/[0.07] hover:border-white/20 transition group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500/30 to-violet-500/30 border border-white/10 flex items-center justify-center">
                      <Users size={18} className="text-indigo-300" />
                    </div>
                    <div>
                      <div className="font-medium text-white">{g.name}</div>
                      <div className="text-xs text-neutral-500 font-mono">{g.invite_code}</div>
                    </div>
                  </div>
                  <span className="text-neutral-500 group-hover:text-neutral-300 transition">→</span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        <Card className="p-6 space-y-4">
          <h2 className="text-lg font-display font-semibold flex items-center gap-2">
            <Plus size={18} className="text-indigo-400" /> Crear grupo
          </h2>
          <form onSubmit={handleCreate} className="space-y-3">
            <Input
              placeholder="Nombre del grupo"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Button type="submit" className="w-full">
              Crear grupo
            </Button>
          </form>
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="text-lg font-display font-semibold flex items-center gap-2">
            <LogIn size={18} className="text-cyan-400" /> Unirse con código
          </h2>
          <form onSubmit={handleJoin} className="space-y-3">
            <Input
              placeholder="Código de invitación"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
              className="font-mono"
            />
            <Button type="submit" variant="secondary" className="w-full">
              Unirse
            </Button>
          </form>
        </Card>

        {msg && <p className="text-sm text-red-400">{msg}</p>}
      </motion.div>
    </PageContainer>
  )
}