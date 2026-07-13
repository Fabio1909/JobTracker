import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useApplication } from '../../hooks/useApplication'
import { getCompany } from '../../api/companies'
import { deleteEvent } from '../../api/events'
import { LoadingSpinner } from '../../components/LoadingSpinner'
import { ErrorBanner } from '../../components/ErrorBanner'
import { ApplicationHeader } from './ApplicationHeader'
import { ApplicationEditPanel } from './ApplicationEditPanel'
import { EventTimeline } from './EventTimeline'
import { EventForm } from './EventForm'
import type { Company, Event } from '../../api/types'

export function ApplicationDetailView() {
  const { id } = useParams<{ id: string }>()
  const applicationId = Number(id)
  const { application, loading, error, refetch } = useApplication(applicationId)

  const [company, setCompany] = useState<Company | null>(null)
  const [timelineOrder, setTimelineOrder] = useState<'newest' | 'oldest'>('newest')
  const [showEditPanel, setShowEditPanel] = useState(false)
  const [showAddEvent, setShowAddEvent] = useState(false)
  const [editingEvent, setEditingEvent] = useState<Event | null>(null)

  useEffect(() => {
    if (!application) return
    getCompany(application.company_id).then(setCompany)
  }, [application])

  function handleDeleteEvent(event: Event) {
    if (!window.confirm('Delete this event?')) return
    deleteEvent(event.id).then(refetch)
  }

  if (loading) return <LoadingSpinner />
  if (error) return <ErrorBanner message={error} onRetry={refetch} />
  if (!application) return null

  return (
    <div className="p-6">
      <ApplicationHeader application={application} company={company} />

      <button
        type="button"
        onClick={() => setShowEditPanel(true)}
        className="mb-4 rounded-md border border-gray-300 px-3 py-1.5 text-sm"
      >
        Edit Application
      </button>

      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Timeline</h2>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setTimelineOrder(timelineOrder === 'newest' ? 'oldest' : 'newest')}
            className="text-sm text-gray-700 underline"
          >
            {timelineOrder === 'newest' ? 'Newest first' : 'Oldest first'}
          </button>
          <button
            type="button"
            onClick={() => setShowAddEvent(true)}
            className="rounded-md bg-gray-900 px-3 py-1.5 text-sm text-white"
          >
            Add Event
          </button>
        </div>
      </div>

      <EventTimeline
        events={application.events ?? []}
        order={timelineOrder}
        onEdit={setEditingEvent}
        onDelete={handleDeleteEvent}
      />

      {showEditPanel && (
        <ApplicationEditPanel
          application={application}
          onClose={() => setShowEditPanel(false)}
          onSuccess={refetch}
        />
      )}

      {showAddEvent && (
        <EventForm applicationId={applicationId} onClose={() => setShowAddEvent(false)} onSuccess={refetch} />
      )}

      {editingEvent && (
        <EventForm
          applicationId={applicationId}
          event={editingEvent}
          onClose={() => setEditingEvent(null)}
          onSuccess={refetch}
        />
      )}
    </div>
  )
}
