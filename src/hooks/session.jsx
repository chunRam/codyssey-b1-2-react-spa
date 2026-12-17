import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth'
import { auth, local, initializeGuest, errorMessage } from '../lib/firebase'
import { Feedback } from '../components/UI'

const Session = createContext(null)
export function useSession() {
  return useContext(Session)
}

export function SessionProvider({ children }) {
  const [user, setUser] = useState()
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let version = 0
    let first = true
    const unsubscribe = onAuthStateChanged(auth, async (current) => {
      const token = ++version
      setUser(undefined)
      setError('')
      const auto =
        first &&
        !current &&
        local &&
        !localStorage.getItem('signedOut') &&
        location.pathname !== '/login'
      first = false
      try {
        if (auto) {
          await signInAnonymously(auth)
          return
        }
        if (current) await initializeGuest(current)
        if (version === token) setUser(current)
      } catch (e) {
        if (token === version) setError(errorMessage(e))
      }
    })
    return () => {
      version++
      unsubscribe()
    }
  }, [attempt])
  if (error) return <Feedback error={error} retry={() => setAttempt((n) => n + 1)} />
  if (user === undefined) return <Feedback loading />
  return (
    <Session.Provider value={user}>
      <div key={user?.uid}>{children}</div>
    </Session.Provider>
  )
}
