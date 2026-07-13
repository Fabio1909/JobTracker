import { useMemo } from 'react'
import { EventItem } from './EventItem'
import type { Event } from '../../api/types'

interface EventTimelineProps {
  events: Event[]
  order: 'newest' | 'oldest'
  onEdit: (event: Event) => void
  onDelete: (event: Event) => void
}

export function EventTimeline({ events, order, onEdit, onDelete }: EventTimelineProps) {
  const sorted = useMemo(() => {
    const copy = [...events].sort((a, b) => {
      const dateCompare = a.event_date.localeCompare(b.event_date)
      if (dateCompare !== 0) return dateCompare
      return (a.sort_order ?? 0) - (b.sort_order ?? 0)
    })
    return order === 'newest' ? copy.reverse() : copy
  }, [events, order])

  if (sorted.length === 0) {
    return <p className="text-sm text-gray-500">No events yet.</p>
  }

  return (
    <ul className="flex flex-col gap-3">
      {sorted.map((event) => (
        <EventItem
          key={event.id}
          event={event}
          onEdit={() => onEdit(event)}
          onDelete={() => onDelete(event)}
        />
      ))}
    </ul>
  )
}
