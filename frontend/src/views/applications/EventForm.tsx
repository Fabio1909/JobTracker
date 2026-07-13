import { useState } from 'react'
import { createEvent, updateEvent } from '../../api/events'
import { ApiError } from '../../api/client'
import { EventTypeSelect } from '../../components/EventTypeSelect'
import { MarkdownPreview } from '../../components/MarkdownPreview'
import type { Event, EventInput } from '../../api/types'

interface EventFormProps {
  applicationId: number
  event?: Event
  onClose: () => void
  onSuccess: () => void
}

export function EventForm({ applicationId, event, onClose, onSuccess }: EventFormProps) {
  const [eventType, setEventType] = useState(event?.event_type ?? 'applied')
  const [eventDate, setEventDate] = useState(event?.event_date ?? new Date().toISOString().slice(0, 10))
  const [interviewerName, setInterviewerName] = useState(event?.interviewer_name ?? '')
  const [comments, setComments] = useState(event?.comments ?? '')
  const [error, setError] = useState<string | null>(null)
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    setFieldError(null)

    const input: EventInput = {
      event_type: eventType,
      event_date: eventDate,
      interviewer_name: interviewerName || null,
      comments: comments || null,
    }

    const request = event ? updateEvent(event.id, input) : createEvent(applicationId, input)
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
          setError('failed to save event')
        }
      })
      .finally(() => setSubmitting(false))
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/30 p-4">
      <div className="w-full max-w-2xl rounded-lg bg-white p-6 shadow-lg">
        <h2 className="mb-4 text-lg font-semibold">{event ? 'Edit Event' : 'Add Event'}</h2>
        {error && <p className="mb-3 text-sm text-red-700">{error}</p>}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="flex gap-3">
            <label className="flex flex-1 flex-col gap-1 text-sm">
              Event type
              <EventTypeSelect value={eventType} onChange={setEventType} />
              {fieldError === 'event_type' && <span className="text-xs text-red-600">required</span>}
            </label>
            <label className="flex flex-1 flex-col gap-1 text-sm">
              Date
              <input
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className={`rounded-md border px-2 py-1 ${
                  fieldError === 'event_date' ? 'border-red-500' : 'border-gray-300'
                }`}
              />
            </label>
          </div>
          <label className="flex flex-col gap-1 text-sm">
            Interviewer
            <input
              type="text"
              value={interviewerName}
              onChange={(e) => setInterviewerName(e.target.value)}
              className="rounded-md border border-gray-300 px-2 py-1"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-sm">
              Comments (markdown)
              <textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                rows={8}
                className="rounded-md border border-gray-300 px-2 py-1 font-mono text-xs"
              />
            </label>
            <div className="flex flex-col gap-1 text-sm">
              Preview
              <div className="rounded-md border border-gray-200 p-2">
                <MarkdownPreview source={comments} />
              </div>
            </div>
          </div>
          <div className="mt-2 flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-md px-3 py-1.5 text-sm">
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-gray-900 px-3 py-1.5 text-sm text-white disabled:opacity-50"
            >
              {event ? 'Save' : 'Add Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
