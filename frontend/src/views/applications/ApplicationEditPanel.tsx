import { useState } from 'react'
import { updateApplication } from '../../api/applications'
import { ApiError } from '../../api/client'
import type { Application, ApplicationInput } from '../../api/types'

interface ApplicationEditPanelProps {
  application: Application
  onClose: () => void
  onSuccess: () => void
}

const STATUS_OPTIONS = ['active', 'offer', 'rejected', 'withdrawn', 'ghosted']

export function ApplicationEditPanel({ application, onClose, onSuccess }: ApplicationEditPanelProps) {
  const [roleTitle, setRoleTitle] = useState(application.role_title)
  const [jobDescriptionUrl, setJobDescriptionUrl] = useState(application.job_description_url ?? '')
  const [contractType, setContractType] = useState(application.contract_type ?? '')
  const [salaryMin, setSalaryMin] = useState(application.salary_min?.toString() ?? '')
  const [salaryMax, setSalaryMax] = useState(application.salary_max?.toString() ?? '')
  const [currency, setCurrency] = useState(application.currency)
  const [location, setLocation] = useState(application.location ?? '')
  const [status, setStatus] = useState(application.status)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)

    const input: ApplicationInput = {
      company_id: application.company_id,
      role_title: roleTitle,
      job_description_url: jobDescriptionUrl || null,
      contract_type: contractType || null,
      salary_min: salaryMin ? Number(salaryMin) : null,
      salary_max: salaryMax ? Number(salaryMax) : null,
      currency,
      location: location || null,
      status,
    }

    updateApplication(application.id, input)
      .then(() => {
        onSuccess()
        onClose()
      })
      .catch((err: unknown) => setError(err instanceof ApiError ? err.message : 'failed to save application'))
      .finally(() => setSubmitting(false))
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/30 p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg">
        <h2 className="mb-4 text-lg font-semibold">Edit Application</h2>
        {error && <p className="mb-3 text-sm text-red-700">{error}</p>}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-sm">
            Role title
            <input
              type="text"
              required
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              className="rounded-md border border-gray-300 px-2 py-1"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Status
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-md border border-gray-300 px-2 py-1"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Job posting URL
            <input
              type="text"
              value={jobDescriptionUrl}
              onChange={(e) => setJobDescriptionUrl(e.target.value)}
              className="rounded-md border border-gray-300 px-2 py-1"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Contract type
            <select
              value={contractType}
              onChange={(e) => setContractType(e.target.value)}
              className="rounded-md border border-gray-300 px-2 py-1"
            >
              <option value="">—</option>
              <option value="full_time">Full time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
              <option value="part_time">Part time</option>
            </select>
          </label>
          <div className="flex gap-2">
            <label className="flex flex-1 flex-col gap-1 text-sm">
              Salary min
              <input
                type="number"
                value={salaryMin}
                onChange={(e) => setSalaryMin(e.target.value)}
                className="rounded-md border border-gray-300 px-2 py-1"
              />
            </label>
            <label className="flex flex-1 flex-col gap-1 text-sm">
              Salary max
              <input
                type="number"
                value={salaryMax}
                onChange={(e) => setSalaryMax(e.target.value)}
                className="rounded-md border border-gray-300 px-2 py-1"
              />
            </label>
            <label className="flex flex-1 flex-col gap-1 text-sm">
              Currency
              <input
                type="text"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="rounded-md border border-gray-300 px-2 py-1"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1 text-sm">
            Location
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="rounded-md border border-gray-300 px-2 py-1"
            />
          </label>
          <div className="mt-2 flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-md px-3 py-1.5 text-sm">
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-gray-900 px-3 py-1.5 text-sm text-white disabled:opacity-50"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
