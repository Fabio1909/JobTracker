import { eventTypeLabel } from '../../components/EventTypeSelect'
import { MarkdownPreview } from '../../components/MarkdownPreview'
import type { Event } from '../../api/types'

interface EventItemProps {
  event: Event
  onEdit: () => void
  onDelete: () => void
}

export function EventItem({ event, onEdit, onDelete }: EventItemProps) {
  return (
    <li className="rounded-md border border-gray-200 p-3">
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-2">
          <span className="font-medium">{eventTypeLabel(event.event_type)}</span>
          <span className="text-sm text-gray-500">{event.event_date}</span>
          {event.interviewer_name && (
            <span className="text-sm text-gray-500">with {event.interviewer_name}</span>
          )}
        </div>
        <div className="flex gap-3 text-sm">
          <button type="button" onClick={onEdit} className="text-gray-700 underline">
            Edit
          </button>
          <button type="button" onClick={onDelete} className="text-red-600 underline">
            Delete
          </button>
        </div>
      </div>
      {event.comments && (
        <div className="mt-2">
          <MarkdownPreview source={event.comments} />
        </div>
      )}
    </li>
  )
}
