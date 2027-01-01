import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Card from '../components/ui/Card'
import Logo from '../components/ui/Logo'
import PageContainer from '../components/PageContainer'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [resetSent, setResetSent] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) return setError(error.message)
    navigate('/')
  }

  async function handleForgot() {
    setError('')
    setResetSent(false)
    if (!email) {
      setError('Escribe tu email arriba y vuelve a pulsar «Olvidé mi contraseña».')
      return
    }
    setLoading(true)
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    setLoading(false)
    if (error) return setError(error.message)
    setResetSent(true)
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
          <h1 className="text-3xl font-display font-semibold">Bienvenido de vuelta</h1>
          <p className="text-sm text-neutral-400">Entra para coordinar planes con tu cuadrilla</p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              type="password"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {error && <p className="text-red-400 text-sm">{error}</p>}
            {resetSent && (
              <p className="text-emerald-400 text-sm">
                Te hemos enviado un email para restablecer la contraseña. Revisa tu bandeja (y spam).
              </p>
            )}
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>

          <button
            type="button"
            onClick={handleForgot}
            className="w-full text-center text-xs text-neutral-500 hover:text-neutral-300 transition mt-4"
          >
            ¿Olvidaste tu contraseña?
          </button>
        </Card>

        <p className="text-sm text-neutral-500 text-center">
          ¿No tienes cuenta?{' '}
          <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-medium">
            Regístrate
          </Link>
        </p>
      </motion.div>
    </PageContainer>
  )
}