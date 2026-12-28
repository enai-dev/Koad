import { useState, lazy, Suspense } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Users, Share, Bell, Check, ArrowRight, Smartphone } from 'lucide-react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import { usePush } from '../hooks/usePush'
import { useOnboarding } from '../hooks/useOnboarding'
import { useAuthContext } from '../context/AuthContext'

const OnboardingScene = lazy(() => import('../components/OnboardingScene'))

function detectPlatform() {
  const ua = navigator.userAgent
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (ua.includes('Mac') && 'ontouchend' in document)
  const isAndroid = /Android/.test(ua)
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  return { isIOS, isAndroid, isStandalone }
}

export default function Onboarding() {
  const navigate = useNavigate()
  const { session } = useAuthContext()
  const { complete } = useOnboarding()
  const push = usePush()
  const [step, setStep] = useState(0)
  const { isIOS, isAndroid, isStandalone } = detectPlatform()

  const steps = [
    {
      icon: Users,
      title: 'Coordina planes sin dramas',
      text: 'Propón un plan, avisa a tu cuadrilla con una notificación y ved quién viene, quién pasa y quién desaparece.',
    },
    {
      icon: Smartphone,
      title: 'Instala Koad en tu móvil',
      text: isStandalone
        ? '¡Ya la tienes instalada! Estás usando la app en modo standalone.'
        : isIOS
          ? 'En iPhone: pulsa Compartir (el icono de la flecha) y elige «Añadir a pantalla de inicio».'
          : isAndroid
            ? 'En Android: menú de Chrome (⋮) → «Instalar app» o «Añadir a pantalla de inicio».'
            : 'En ordenador puedes usarla ya; en el móvil, añádela a la pantalla de inicio para la experiencia completa.',
    },
    {
      icon: Bell,
      title: 'Activa las notificaciones',
      text: 'Para que te avisemos de planes nuevos, cancelaciones y el dump mensual.',
    },
  ]

  const CurrentIcon = steps[step].icon

  function handleNext() {
    if (step < steps.length - 1) setStep(step + 1)
    else finish()
  }

  function finish() {
    complete()
    navigate(session ? '/' : '/login')
  }

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center px-6 py-10">
      <div className="w-full max-w-md space-y-6">
        <Suspense
          fallback={
            <div className="h-72 flex items-center justify-center text-neutral-500 text-sm">
              Cargando...
            </div>
          }
        >
          <OnboardingScene step={step} />
        </Suspense>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <Card className="p-6 space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500/30 to-violet-500/30 border border-white/10 flex items-center justify-center">
                <CurrentIcon size={20} className="text-indigo-300" />
              </div>
              <h2 className="text-xl font-display font-semibold">{steps[step].title}</h2>
              <p className="text-sm text-neutral-400 leading-relaxed">{steps[step].text}</p>

              {step === 1 && isIOS && !isStandalone && (
                <div className="flex items-center gap-2 text-xs text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 rounded-xl px-3 py-2 mt-2">
                  <Share size={14} /> Compartir → Añadir a pantalla de inicio
                </div>
              )}

              {step === 2 && push.supported && (
                <div className="pt-2">
                  {push.subscribed ? (
                    <p className="text-sm text-green-400 flex items-center gap-2">
                      <Check size={16} /> Notificaciones activadas
                    </p>
                  ) : (
                    <Button onClick={push.enable} disabled={push.loading} className="w-full">
                      {push.loading ? 'Activando...' : 'Activar notificaciones'}
                    </Button>
                  )}
                  {push.error && <p className="text-sm text-red-400 mt-2">{push.error}</p>}
                </div>
              )}
            </Card>
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center justify-between">
          <div className="flex gap-1.5">
            {steps.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i === step ? 'w-6 bg-indigo-400' : 'w-1.5 bg-white/20'
                }`}
              />
            ))}
          </div>
          <Button onClick={handleNext} className="px-5">
            {step < steps.length - 1 ? (
              <>Siguiente <ArrowRight size={16} /></>
            ) : (
              <>Empezar <ArrowRight size={16} /></>
            )}
          </Button>
        </div>

        <button
          onClick={finish}
          className="w-full text-center text-xs text-neutral-500 hover:text-neutral-300 transition"
        >
          Saltar
        </button>
      </div>
    </div>
  )
}