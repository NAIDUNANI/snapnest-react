// src/hooks/useAuth.js
import { useState, useEffect } from 'react'
import { listenAuth }          from '../services/firebase'

export function useAuth() {
  const [user, setUser]       = useState(undefined) // undefined = loading
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = listenAuth(u => {
      setUser(u)
      setLoading(false)
    })
    return unsub
  }, [])

  return { user, loading }
}
