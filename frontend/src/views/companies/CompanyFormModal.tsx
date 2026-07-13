import { useState } from 'react'
import { createCompany, updateCompany } from '../../api/companies'
import { ApiError } from '../../api/client'
import type { Company, CompanyInput } from '../../api/types'

interface CompanyFormModalProps {
  company?: Company
  onClose: () => void
  onSuccess: () => void
}

export function CompanyFormModal({ company, onClose, onSuccess }: CompanyFormModalProps) {
  const [name, setName] = useState(company?.name ?? '')
  const [website, setWebsite] = useState(company?.website ?? '')
  const [industry, setIndustry] = useState(company?.industry ?? '')
  const [targetPriority, setTargetPriority] = useState(company?.target_priority?.toString() ?? '')
  const [notes, setNotes] = useState(company?.notes ?? '')
  const [error, setError] = useState<string | null>(null)
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    setFieldError(null)

    const input: CompanyInput = {
      name,
      website: website || null,
      industry: industry || null,
      target_priority: targetPriority ? Number(targetPriority) : null,
      notes: notes || null,
    }

    const request = company ? updateCompany(company.id, input) : createCompany(input)
    request
      .then(() => {
        onSuccess()
        onClose()
      })
      .catch((err: unknown) => {
        if (err instanceof ApiError) {
          setError(err.message)
          setFieldError(err.field ?? null)
        } else {
          setError('failed to save company')
        }
      })
      .finally(() => setSubmitting(false))
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/30 p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg">
        <h2 className="mb-4 text-lg font-semibold">{company ? 'Edit Company' : 'Add Company'}</h2>
        {error && <p className="mb-3 text-sm text-red-700">{error}</p>}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-sm">
            Name
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`rounded-md border px-2 py-1 ${fieldError === 'name' ? 'border-red-500' : 'border-gray-300'}`}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Website
            <input
              type="text"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="rounded-md border border-gray-300 px-2 py-1"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Industry
            <input
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="rounded-md border border-gray-300 px-2 py-1"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Target priority (1 high – 5 low)
            <input
              type="number"
              min={1}
              max={5}
              value={targetPriority}
              onChange={(e) => setTargetPriority(e.target.value)}
              className="rounded-md border border-gray-300 px-2 py-1"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Notes
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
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
              {company ? 'Save' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
