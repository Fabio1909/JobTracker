import { useDraggable } from '@dnd-kit/core'
import { getLatestEvent } from '../../lib/kanban'
import { eventTypeLabel } from '../../components/EventTypeSelect'
import type { Application } from '../../api/types'

interface ApplicationCardProps {
  application: Application
  companyName: string
  onClick: () => void
}

function daysSince(dateStr: string): number {
  const ms = Date.now() - new Date(dateStr).getTime()
  return Math.max(0, Math.floor(ms / 86_400_000))
}

export function ApplicationCard({ application, companyName, onClick }: ApplicationCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `application-${application.id}`,
    data: { type: 'application', application },
  })

  const latestEvent = getLatestEvent(application)

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`, zIndex: isDragging ? 10 : undefined }
    : undefined

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={onClick}
      className="cursor-pointer rounded-md border border-gray-200 bg-white p-3 shadow-sm hover:shadow"
    >
      <p className="font-medium">{companyName}</p>
      <p className="text-sm text-gray-600">{application.role_title}</p>
      <p className="mt-1 text-xs text-gray-500">
        {latestEvent ? `${eventTypeLabel(latestEvent.event_type)} · ${daysSince(latestEvent.event_date)}d ago` : 'no events yet'}
      </p>
    </div>
  )
}
