import { describe, expect, it } from 'vitest'
import { deriveKanbanColumn, getLatestEvent } from './kanban'
import type { Application, Event } from '../api/types'

function makeApplication(overrides: Partial<Application> = {}): Application {
  return {
    id: 1,
    company_id: 1,
    role_title: 'Engineer',
    job_description_url: null,
    contract_type: null,
    salary_min: null,
    salary_max: null,
    currency: 'EUR',
    net_income_estimate: null,
    location: null,
    status: 'active',
    created_at: '2026-01-01T00:00:00',
    updated_at: '2026-01-01T00:00:00',
    ...overrides,
  }
}

function makeEvent(overrides: Partial<Event> = {}): Event {
  return {
    id: 1,
    application_id: 1,
    event_type: 'applied',
    event_date: '2026-01-01',
    interviewer_name: null,
    comments: null,
    sort_order: null,
    created_at: '2026-01-01T00:00:00',
    ...overrides,
  }
}

describe('deriveKanbanColumn', () => {
  it('maps offer status to offer column', () => {
    expect(deriveKanbanColumn(makeApplication({ status: 'offer' }))).toBe('offer')
  })

  it('maps rejected status to rejected column', () => {
    expect(deriveKanbanColumn(makeApplication({ status: 'rejected' }))).toBe('rejected')
  })

  it('folds withdrawn status into rejected column', () => {
    expect(deriveKanbanColumn(makeApplication({ status: 'withdrawn' }))).toBe('rejected')
  })

  it('folds ghosted status into rejected column', () => {
    expect(deriveKanbanColumn(makeApplication({ status: 'ghosted' }))).toBe('rejected')
  })

  it('maps active with no events to applied column', () => {
    expect(deriveKanbanColumn(makeApplication({ status: 'active', events: [] }))).toBe('applied')
  })

  it('maps active with only non-interview events to applied column', () => {
    const app = makeApplication({ status: 'active', events: [makeEvent({ event_type: 'applied' })] })
    expect(deriveKanbanColumn(app)).toBe('applied')
  })

  it('maps active with an interview-type event to interviewing column', () => {
    const app = makeApplication({
      status: 'active',
      events: [makeEvent({ event_type: 'applied' }), makeEvent({ event_type: 'phone_screen' })],
    })
    expect(deriveKanbanColumn(app)).toBe('interviewing')
  })
})

describe('getLatestEvent', () => {
  it('returns null when there are no events', () => {
    expect(getLatestEvent(makeApplication({ events: [] }))).toBeNull()
  })

  it('returns the event with the most recent date', () => {
    const app = makeApplication({
      events: [
        makeEvent({ id: 1, event_type: 'applied', event_date: '2026-01-01' }),
        makeEvent({ id: 2, event_type: 'phone_screen', event_date: '2026-01-10' }),
        makeEvent({ id: 3, event_type: 'hr_screen', event_date: '2026-01-05' }),
      ],
    })
    expect(getLatestEvent(app)?.id).toBe(2)
  })
})
