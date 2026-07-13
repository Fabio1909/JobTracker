import { useDraggable } from '@dnd-kit/core'
import type { Company } from '../../api/types'

interface CompanyPseudoCardProps {
  company: Company
}

export function CompanyPseudoCard({ company }: CompanyPseudoCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `company-${company.id}`,
    data: { type: 'company', company },
  })

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`, zIndex: isDragging ? 10 : undefined }
    : undefined

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className="cursor-grab rounded-md border border-dashed border-gray-300 bg-gray-50 p-3 text-gray-500"
    >
      <p className="font-medium">{company.name}</p>
      <p className="text-xs">target company — drag to convert</p>
    </div>
  )
}
