import type { Company } from '../../api/types'

interface CompanyRowProps {
  company: Company
  applicationCount: number
  onEdit: () => void
  onDelete: () => void
  onConvert: () => void
}

export function CompanyRow({ company, applicationCount, onEdit, onDelete, onConvert }: CompanyRowProps) {
  return (
    <tr className="border-b border-gray-100">
      <td className="px-3 py-2 font-medium">{company.name}</td>
      <td className="px-3 py-2">
        {company.website ? (
          <a href={company.website} target="_blank" rel="noreferrer" className="text-blue-600 underline">
            {company.website}
          </a>
        ) : (
          <span className="text-gray-400">—</span>
        )}
      </td>
      <td className="px-3 py-2">{company.industry ?? <span className="text-gray-400">—</span>}</td>
      <td className="px-3 py-2">{company.target_priority ?? <span className="text-gray-400">—</span>}</td>
      <td className="max-w-xs truncate px-3 py-2 text-gray-600">
        {company.notes ?? <span className="text-gray-400">—</span>}
      </td>
      <td className="px-3 py-2 text-center">{applicationCount}</td>
      <td className="whitespace-nowrap px-3 py-2 text-right">
        <button type="button" onClick={onConvert} className="mr-3 text-sm text-blue-600 underline">
          Convert to Application
        </button>
        <button type="button" onClick={onEdit} className="mr-3 text-sm text-gray-700 underline">
          Edit
        </button>
        <button type="button" onClick={onDelete} className="text-sm text-red-600 underline">
          Delete
        </button>
      </td>
    </tr>
  )
}
