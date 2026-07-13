import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCompanies } from '../../hooks/useCompanies'
import { useApplications } from '../../hooks/useApplications'
import { deleteCompany } from '../../api/companies'
import { LoadingSpinner } from '../../components/LoadingSpinner'
import { ErrorBanner } from '../../components/ErrorBanner'
import { ConvertToApplicationModal } from '../../components/ConvertToApplicationModal'
import { CompanyRow } from './CompanyRow'
import { CompanyFormModal } from './CompanyFormModal'
import type { Company } from '../../api/types'

export function CompaniesView() {
  const { companies, loading, error, refetch } = useCompanies('priority')
  const { applications } = useApplications()
  const navigate = useNavigate()

  const [editingCompany, setEditingCompany] = useState<Company | null>(null)
  const [creating, setCreating] = useState(false)
  const [convertingCompany, setConvertingCompany] = useState<Company | null>(null)

  const applicationCounts = useMemo(() => {
    const counts = new Map<number, number>()
    for (const application of applications) {
      counts.set(application.company_id, (counts.get(application.company_id) ?? 0) + 1)
    }
    return counts
  }, [applications])

  function handleDelete(company: Company) {
    if (!window.confirm(`Delete ${company.name}?`)) return
    deleteCompany(company.id).then(refetch)
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold">Company Target List</h1>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="rounded-md bg-gray-900 px-3 py-1.5 text-sm text-white"
        >
          Add Company
        </button>
      </div>

      {error && <ErrorBanner message={error} onRetry={refetch} />}

      {!error && (
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left text-gray-500">
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Website</th>
              <th className="px-3 py-2">Industry</th>
              <th className="px-3 py-2">Priority</th>
              <th className="px-3 py-2">Notes</th>
              <th className="px-3 py-2 text-center">Applications</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {companies.map((company) => (
              <CompanyRow
                key={company.id}
                company={company}
                applicationCount={applicationCounts.get(company.id) ?? 0}
                onEdit={() => setEditingCompany(company)}
                onDelete={() => handleDelete(company)}
                onConvert={() => setConvertingCompany(company)}
              />
            ))}
          </tbody>
        </table>
      )}

      {(creating || editingCompany) && (
        <CompanyFormModal
          company={editingCompany ?? undefined}
          onClose={() => {
            setCreating(false)
            setEditingCompany(null)
          }}
          onSuccess={refetch}
        />
      )}

      {convertingCompany && (
        <ConvertToApplicationModal
          company={convertingCompany}
          onClose={() => setConvertingCompany(null)}
          onSuccess={(application) => navigate(`/applications/${application.id}`)}
        />
      )}
    </div>
  )
}
