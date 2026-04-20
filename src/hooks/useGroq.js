import { useState, useCallback } from 'react'
import { callGroq } from '../config/groq'

export function useGroq() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const query = useCallback(async (systemPrompt, userMessage) => {
    setLoading(true)
    setError(null)
    try {
      const result = await callGroq(systemPrompt, userMessage)
      return result
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const reset = useCallback(() => setError(null), [])

  return { loading, error, query, reset }
}
