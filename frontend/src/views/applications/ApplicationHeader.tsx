import type { Application, Company } from '../../api/types'

interface ApplicationHeaderProps {
  application: Application
  company: Company | null
}

function formatSalary(application: Application) {
  if (!application.salary_min && !application.salary_max) return null
  const min = application.salary_min?.toLocaleString() ?? '?'
  const max = application.salary_max?.toLocaleString() ?? '?'
  return `${min} – ${max} ${application.currency}`
}

export function ApplicationHeader({ application, company }: ApplicationHeaderProps) {
  const salary = formatSalary(application)

  return (
    <div className="mb-4">
      <h1 className="text-xl font-semibold">
        {application.role_title} {company && <span className="text-gray-500">@ {company.name}</span>}
      </h1>
      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600">
        {salary && <span>{salary}</span>}
        {application.contract_type && <span>{application.contract_type}</span>}
        {application.location && <span>{application.location}</span>}
        <span className="rounded bg-gray-100 px-2 py-0.5 font-medium">{application.status}</span>
        {application.job_description_url && (
          <a
            href={application.job_description_url}
            target="_blank"
            rel="noreferrer"
            className="text-blue-600 underline"
          >
            Job posting
          </a>
        )}
      </div>
    </div>
  )
}
