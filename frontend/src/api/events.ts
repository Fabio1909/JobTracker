import { request } from './client'
import type { Event, EventInput } from './types'

export function createEvent(applicationId: number, input: EventInput): Promise<Event> {
  return request<Event>(`/api/applications/${applicationId}/events`, {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function updateEvent(id: number, input: EventInput): Promise<Event> {
  return request<Event>(`/api/events/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  })
}

export function deleteEvent(id: number): Promise<void> {
  return request<void>(`/api/events/${id}`, { method: 'DELETE' })
}
