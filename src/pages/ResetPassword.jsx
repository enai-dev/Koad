import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Card from '../components/ui/Card'
import Logo from '../components/ui/Logo'
import PageContainer from '../components/PageContainer'

export default function ResetPassword() {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)
  const [ready, setReady] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    // Supabase detecta el token en la URL y crea una sesión de recuperación
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setReady(true)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setReady(true)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setMsg('')
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.')
      return
    }
    if (password !== confirm) {
      setError('Las contraseñas no coinciden.')
      return
    }
    setLoading(true)
    const { error } = await supabase.auth.updateUser({ password })
    setLoading(false)
    if (error) return setError(error.message)
    setMsg('Contraseña actualizada. Entrando...')
    setTimeout(() => navigate('/'), 1500)
  }

  return (
    <PageContainer className="flex flex-col justify-center min-h-screen">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-8"
      >
        <div className="flex justify-center">
          <Logo to={null} size={56} />
        </div>

        <div className="text-center space-y-2">
          <h1 className="text-3xl font-display font-semibold">Nueva contraseña</h1>
          <p className="text-sm text-neutral-400">Elige una contraseña segura para tu cuenta</p>
        </div>

        <Card className="p-6">
          {!ready ? (
            <p className="text-sm text-neutral-400">
              Verificando el enlace... Si tarda o falla, vuelve a pedir el email de recuperación desde el login.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                type="password"
                placeholder="Nueva contraseña (mín. 6)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Input
                type="password"
                placeholder="Repite la contraseña"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
              />
              {error && <p className="text-red-400 text-sm">{error}</p>}
              {msg && <p className="text-emerald-400 text-sm">{msg}</p>}
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? 'Guardando...' : 'Guardar contraseña'}
              </Button>
            </form>
          )}
        </Card>
      </motion.div>
    </PageContainer>
  )
}