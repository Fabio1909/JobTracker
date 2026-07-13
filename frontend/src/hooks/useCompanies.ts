import { useCallback, useEffect, useState } from 'react'
import { listCompanies } from '../api/companies'
import { ApiError } from '../api/client'
import type { Company } from '../api/types'

export function useCompanies(sort?: 'priority') {
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    listCompanies(sort)
      .then(setCompanies)
      .catch((err: unknown) => setError(err instanceof ApiError ? err.message : 'failed to load companies'))
      .finally(() => setLoading(false))
  }, [sort])

  useEffect(() => {
    load()
  }, [load])

  return { companies, loading, error, refetch: load }
}
