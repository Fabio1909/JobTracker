import { useCallback, useEffect, useState } from 'react'
import { getApplication } from '../api/applications'
import { ApiError } from '../api/client'
import type { Application } from '../api/types'

export function useApplication(id: number) {
  const [application, setApplication] = useState<Application | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    getApplication(id)
      .then(setApplication)
      .catch((err: unknown) => setError(err instanceof ApiError ? err.message : 'failed to load application'))
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  return { application, loading, error, refetch: load }
}

// Fetches full application detail (including nested events) for every
// application in the list, in parallel. Acceptable N+1 at local
// single-user data volumes; kept in one place so it isn't reimplemented
// per consumer.
export function fetchApplicationsWithEvents(applications: Application[]): Promise<Application[]> {
  return Promise.all(applications.map((application) => getApplication(application.id)))
}
