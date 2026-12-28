import { useState, useEffect } from 'react'

const KEY = 'koad_onboarding_done'

export function useOnboarding() {
  const [done, setDone] = useState(true) // por defecto true para no parpadear

  useEffect(() => {
    const val = localStorage.getItem(KEY)
    setDone(val === '1')
  }, [])

  function complete() {
    localStorage.setItem(KEY, '1')
    setDone(true)
  }

  function reset() {
    localStorage.removeItem(KEY)
    setDone(false)
  }

  return { done, complete, reset }
}