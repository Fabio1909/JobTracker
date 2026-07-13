import { useCallback, useEffect, useState } from 'react'
import { listApplications } from '../api/applications'
import { ApiError } from '../api/client'
import type { Application } from '../api/types'

export function useApplications(status?: string) {
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    listApplications(status)
      .then(setApplications)
      .catch((err: unknown) => setError(err instanceof ApiError ? err.message : 'failed to load applications'))
      .finally(() => setLoading(false))
  }, [status])

  useEffect(() => {
    load()
  }, [load])

  return { applications, loading, error, refetch: load }
}
