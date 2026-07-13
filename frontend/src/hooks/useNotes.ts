import { useCallback, useEffect, useState } from 'react'
import { getNote, listNotes } from '../api/notes'
import { ApiError } from '../api/client'
import type { Note, NoteSummary } from '../api/types'

export function useNotes() {
  const [notes, setNotes] = useState<NoteSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    listNotes()
      .then(setNotes)
      .catch((err: unknown) => setError(err instanceof ApiError ? err.message : 'failed to load notes'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return { notes, loading, error, refetch: load }
}

export function useNote(id: number | null) {
  const [note, setNote] = useState<Note | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(() => {
    if (id === null) {
      setNote(null)
      setLoading(false)
      setError(null)
      return
    }
    setLoading(true)
    setError(null)
    getNote(id)
      .then(setNote)
      .catch((err: unknown) => setError(err instanceof ApiError ? err.message : 'failed to load note'))
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  return { note, loading, error, refetch: load }
}
