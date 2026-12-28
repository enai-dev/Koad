import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Bell, BellOff, Camera, Save, Check, Sparkles } from 'lucide-react'
import { useAuthContext } from '../context/AuthContext'
import { useProfile, useUpdateProfile, useUploadAvatar } from '../hooks/useProfile'
import { usePush } from '../hooks/usePush'
import { useOnboarding } from '../hooks/useOnboarding'
import PageContainer from '../components/PageContainer'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'

export default function Profile() {
  const { session } = useAuthContext()
  const userId = session.user.id
  const { data: profile, isLoading } = useProfile(userId)
  const updateProfile = useUpdateProfile()
  const uploadAvatar = useUploadAvatar()
  const push = usePush()
  const onboarding = useOnboarding()
  const [username, setUsername] = useState('')
  const [msg, setMsg] = useState('')

  if (isLoading) return <div className="p-6">Cargando...</div>
  if (!profile) return <div className="p-6">No se encontró el perfil</div>

  async function handleSave() {
    setMsg('')
    try {
      await updateProfile.mutateAsync({ userId, updates: { username } })
      setMsg('Guardado ✅')
    } catch (e) {
      setMsg('Error: ' + e.message)
    }
  }

  async function handleAvatar(e) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      await uploadAvatar.mutateAsync({ userId, file })
      setMsg('Avatar actualizado ✅')
    } catch (e) {
      setMsg('Error: ' + e.message)
    }
  }

  function handleResetOnboarding() {
    onboarding.reset()
    window.location.href = '/onboarding'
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
          to="/"
          className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-white transition"
        >
          <ArrowLeft size={16} /> Grupos
        </Link>

        <h1 className="text-3xl font-display font-semibold">Perfil</h1>

        <Card className="p-6 space-y-5">
          <div className="flex items-center gap-4">
            <div className="relative">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt=""
                  className="w-20 h-20 rounded-2xl object-cover border border-white/10"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500/40 to-violet-500/40 border border-white/10 flex items-center justify-center text-2xl font-display">
                  {profile.username?.[0]?.toUpperCase()}
                </div>
              )}
              <label className="absolute -bottom-2 -right-2 p-2 rounded-xl bg-indigo-500 text-white cursor-pointer shadow-lg shadow-indigo-500/30 hover:bg-indigo-400 transition">
                <Camera size={14} />
                <input type="file" accept="image/*" onChange={handleAvatar} className="hidden" />
              </label>
            </div>
            <div className="flex-1">
              <p className="text-sm text-neutral-400">Nombre de usuario</p>
              <Input
                defaultValue={profile.username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>

          <Button onClick={handleSave} className="w-full">
            <Save size={16} /> Guardar cambios
          </Button>
          {msg && <p className="text-sm text-neutral-400">{msg}</p>}
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="text-lg font-display font-semibold flex items-center gap-2">
            {push.subscribed ? (
              <Bell size={18} className="text-green-400" />
            ) : (
              <BellOff size={18} className="text-neutral-400" />
            )}
            Notificaciones
          </h2>

          {!push.supported ? (
            <p className="text-sm text-neutral-500">
              Tu navegador no soporta push. En iPhone necesitas iOS 16.4+ y añadir la app a pantalla de inicio.
            </p>
          ) : push.subscribed ? (
            <div className="space-y-3">
              <p className="text-sm text-green-400 flex items-center gap-2">
                <Check size={16} /> Notificaciones activadas
              </p>
              <Button variant="secondary" onClick={push.disable} disabled={push.loading} className="w-full">
                {push.loading ? 'Desactivando...' : 'Desactivar notificaciones'}
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-neutral-400">
                Actívalas para recibir avisos de planes nuevos, cancelaciones y el dump mensual.
              </p>
              <Button onClick={push.enable} disabled={push.loading} className="w-full">
                {push.loading ? 'Activando...' : 'Activar notificaciones'}
              </Button>
            </div>
          )}
          {push.error && <p className="text-sm text-red-400">{push.error}</p>}
        </Card>

        <button
          onClick={handleResetOnboarding}
          className="w-full flex items-center justify-center gap-2 text-xs text-neutral-500 hover:text-neutral-300 transition py-2"
        >
          <Sparkles size={14} /> Ver presentación de nuevo
        </button>
      </motion.div>
    </PageContainer>
  )
}