import { request } from './client'
import type { Application, ApplicationInput } from './types'

export function listApplications(status?: string): Promise<Application[]> {
  const query = status ? `?status=${encodeURIComponent(status)}` : ''
  return request<Application[]>(`/api/applications${query}`)
}

export function getApplication(id: number): Promise<Application> {
  return request<Application>(`/api/applications/${id}`)
}

export function createApplication(input: ApplicationInput): Promise<Application> {
  return request<Application>('/api/applications', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function updateApplication(id: number, input: ApplicationInput): Promise<Application> {
  return request<Application>(`/api/applications/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  })
}

export function deleteApplication(id: number): Promise<void> {
  return request<void>(`/api/applications/${id}`, { method: 'DELETE' })
}
