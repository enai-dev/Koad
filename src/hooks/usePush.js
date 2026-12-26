import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuthContext } from '../context/AuthContext'

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(rawData.length)
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}

export function usePush() {
  const { session } = useAuthContext()
  const userId = session?.user?.id
  const [supported, setSupported] = useState(false)
  const [permission, setPermission] = useState('default')
  const [subscribed, setSubscribed] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const ok = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
    setSupported(ok)
    if (ok) {
      setPermission(Notification.permission)
      navigator.serviceWorker.ready.then((reg) => {
        reg.pushManager.getSubscription().then((sub) => {
          setSubscribed(!!sub)
        })
      })
    }
  }, [])

  async function enable() {
    setError('')
    setLoading(true)
    try {
      if (!supported) throw new Error('Este navegador no soporta notificaciones push')
      if (Notification.permission === 'denied') {
        throw new Error('Has bloqueado las notificaciones. Actívalas en los ajustes del navegador.')
      }
      const perm = await Notification.requestPermission()
      setPermission(perm)
      if (perm !== 'granted') throw new Error('Permiso denegado')

      const reg = await navigator.serviceWorker.ready
      const vapidPublic = import.meta.env.VITE_VAPID_PUBLIC_KEY
      if (!vapidPublic || vapidPublic === 'PENDIENTE') {
        throw new Error('Falta VITE_VAPID_PUBLIC_KEY válida')
      }

      let sub = await reg.pushManager.getSubscription()
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidPublic),
        })
      }

      const subJson = sub.toJSON()
      const { error: dbErr } = await supabase.from('push_subscriptions').upsert(
        {
          user_id: userId,
          endpoint: subJson.endpoint,
          p256dh: subJson.keys.p256dh,
          auth: subJson.keys.auth,
        },
        { onConflict: 'user_id,endpoint' }
      )
      if (dbErr) throw dbErr

      await supabase.from('profiles').update({ push_enabled: true }).eq('id', userId)
      setSubscribed(true)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function disable() {
    setError('')
    setLoading(true)
    try {
      const reg = await navigator.serviceWorker.ready
      const sub = await reg.pushManager.getSubscription()
      if (sub) {
        await supabase
          .from('push_subscriptions')
          .delete()
          .eq('user_id', userId)
          .eq('endpoint', sub.endpoint)
        await sub.unsubscribe()
      }
      await supabase.from('profiles').update({ push_enabled: false }).eq('id', userId)
      setSubscribed(false)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return { supported, permission, subscribed, loading, error, enable, disable }
}