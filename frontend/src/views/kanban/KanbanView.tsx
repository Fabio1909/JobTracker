import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { useCompanies } from '../../hooks/useCompanies'
import { useApplications } from '../../hooks/useApplications'
import { fetchApplicationsWithEvents } from '../../hooks/useApplication'
import { updateApplication } from '../../api/applications'
import { deriveKanbanColumn, type ApplicationColumn } from '../../lib/kanban'
import { LoadingSpinner } from '../../components/LoadingSpinner'
import { ErrorBanner } from '../../components/ErrorBanner'
import { KanbanColumn } from './KanbanColumn'
import { ApplicationCard } from './ApplicationCard'
import type { Application } from '../../api/types'

const COLUMNS: { id: ApplicationColumn; title: string }[] = [
  { id: 'applied', title: 'Applied' },
  { id: 'interviewing', title: 'Interviewing' },
  { id: 'offer', title: 'Offer' },
  { id: 'rejected', title: 'Rejected / Closed' },
]

export function KanbanView() {
  const { companies, loading: companiesLoading, error: companiesError } = useCompanies()
  const { applications, loading: applicationsLoading, error: applicationsError, refetch } = useApplications()
  const navigate = useNavigate()

  const [enriched, setEnriched] = useState<Application[] | null>(null)

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))

  useEffect(() => {
    if (applicationsLoading) return
    fetchApplicationsWithEvents(applications).then(setEnriched)
  }, [applications, applicationsLoading])

  const companyLookup = useMemo(() => new Map(companies.map((c) => [c.id, c])), [companies])

  const buckets = useMemo(() => {
    const result: Record<ApplicationColumn, Application[]> = {
      applied: [],
      interviewing: [],
      offer: [],
      rejected: [],
    }
    for (const application of enriched ?? []) {
      result[deriveKanbanColumn(application)].push(application)
    }
    return result
  }, [enriched])

  function handleDragEnd(event: DragEndEvent) {
    const overId = event.over?.id
    if (!overId) return
    const data = event.active.data.current as { type: 'application'; application: Application } | undefined
    if (!data) return

    const application = data.application
    if (overId === 'offer') {
      updateApplication(application.id, { ...application, status: 'offer' }).then(refetch)
    } else if (overId === 'rejected') {
      updateApplication(application.id, { ...application, status: 'rejected' }).then(refetch)
    } else if (overId === 'applied' || overId === 'interviewing') {
      // Applied vs Interviewing is derived from event history, not
      // settable by drop position — dropping here just ensures the
      // application is active; placement self-corrects on next render
      // based on whether an interview-type event exists.
      updateApplication(application.id, { ...application, status: 'active' }).then(refetch)
    }
  }

  if (companiesLoading || applicationsLoading) return <LoadingSpinner />
  if (companiesError) return <ErrorBanner message={companiesError} />
  if (applicationsError) return <ErrorBanner message={applicationsError} onRetry={refetch} />

  return (
    <div className="p-6">
      <h1 className="mb-4 text-xl font-semibold">Kanban Board</h1>
      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <div className="flex gap-4 overflow-x-auto">
          {COLUMNS.map((column) => (
            <KanbanColumn key={column.id} id={column.id} title={column.title}>
              {buckets[column.id].map((application) => (
                <ApplicationCard
                  key={application.id}
                  application={application}
                  companyName={companyLookup.get(application.company_id)?.name ?? 'Unknown company'}
                  onClick={() => navigate(`/applications/${application.id}`)}
                />
              ))}
            </KanbanColumn>
          ))}
        </div>
      </DndContext>
    </div>
  )
}
