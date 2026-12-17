import { useEffect, useState } from 'react'
import { readFilms, errorMessage } from '../lib/firebase'
import { useSession } from './session'

export function useFilms(id) {
  const { uid } = useSession()
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState({})
  useEffect(() => {
    let active = true
    readFilms(uid, id)
      .then((data) => {
        if (active) setResult({ data, uid, id, attempt })
      })
      .catch((e) => {
        if (active) setResult({ error: errorMessage(e), uid, id, attempt })
      })
    return () => {
      active = false
    }
  }, [uid, id, attempt])
  const loading = result.uid !== uid || result.id !== id || result.attempt !== attempt
  return {
    loading,
    error: loading ? null : result.error,
    data: loading ? undefined : result.data,
    retry: () => setAttempt((n) => n + 1),
  }
}
