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
import { deriveKanbanColumn, type ApplicationColumn, type KanbanColumn as KanbanColumnId } from '../../lib/kanban'
import { LoadingSpinner } from '../../components/LoadingSpinner'
import { ErrorBanner } from '../../components/ErrorBanner'
import { ConvertToApplicationModal } from '../../components/ConvertToApplicationModal'
import { KanbanColumn } from './KanbanColumn'
import { ApplicationCard } from './ApplicationCard'
import { CompanyPseudoCard } from './CompanyPseudoCard'
import type { Application, Company } from '../../api/types'

const COLUMNS: { id: KanbanColumnId; title: string }[] = [
  { id: 'to_apply', title: 'To Apply' },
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
  const [convertingCompany, setConvertingCompany] = useState<Company | null>(null)

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))

  useEffect(() => {
    if (applicationsLoading) return
    fetchApplicationsWithEvents(applications).then(setEnriched)
  }, [applications, applicationsLoading])

  const companyLookup = useMemo(() => new Map(companies.map((c) => [c.id, c])), [companies])

  const toApplyCompanies = useMemo(() => {
    const withApplications = new Set(applications.map((a) => a.company_id))
    return companies.filter((c) => !withApplications.has(c.id))
  }, [companies, applications])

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
    const data = event.active.data.current as
      | { type: 'company'; company: Company }
      | { type: 'application'; application: Application }
      | undefined
    if (!data) return

    if (data.type === 'company') {
      // Role title etc. are still unknown at drop time, so any drop
      // target just opens the conversion form rather than creating a
      // bare application.
      setConvertingCompany(data.company)
      return
    }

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
    // overId === 'to_apply' for an application drag: no un-convert affordance, no-op.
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
              {column.id === 'to_apply'
                ? toApplyCompanies.map((company) => <CompanyPseudoCard key={company.id} company={company} />)
                : buckets[column.id].map((application) => (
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

      {convertingCompany && (
        <ConvertToApplicationModal
          company={convertingCompany}
          onClose={() => setConvertingCompany(null)}
          onSuccess={() => {
            setConvertingCompany(null)
            refetch()
          }}
        />
      )}
    </div>
  )
}
