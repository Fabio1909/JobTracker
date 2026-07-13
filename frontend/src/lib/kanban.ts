import type { Application, Event } from '../api/types'

export type ApplicationColumn = 'applied' | 'interviewing' | 'offer' | 'rejected'
export type KanbanColumn = 'to_apply' | ApplicationColumn

// Only these event types count as "an interview happened" for the
// Applied/Interviewing split — spec doesn't enumerate this explicitly.
const INTERVIEW_EVENT_TYPES = new Set(['phone_screen', 'technical_interview', 'onsite_interview'])

export function deriveKanbanColumn(application: Application): ApplicationColumn {
  if (application.status === 'offer') return 'offer'
  // Spec's board only has 5 columns; withdrawn/ghosted fold into
  // "Rejected/Closed" since there's no dedicated column for them.
  if (
    application.status === 'rejected' ||
    application.status === 'withdrawn' ||
    application.status === 'ghosted'
  ) {
    return 'rejected'
  }
  const hasInterviewEvent = (application.events ?? []).some((e) => INTERVIEW_EVENT_TYPES.has(e.event_type))
  return hasInterviewEvent ? 'interviewing' : 'applied'
}

export function getLatestEvent(application: Application): Event | null {
  const events = application.events ?? []
  if (events.length === 0) return null
  return [...events].sort((a, b) => b.event_date.localeCompare(a.event_date))[0]
}
