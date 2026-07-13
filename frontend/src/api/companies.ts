import { request } from './client'
import type { Company, CompanyInput } from './types'

export function listCompanies(sort?: 'priority'): Promise<Company[]> {
  const query = sort ? `?sort=${sort}` : ''
  return request<Company[]>(`/api/companies${query}`)
}

export function getCompany(id: number): Promise<Company> {
  return request<Company>(`/api/companies/${id}`)
}

export function createCompany(input: CompanyInput): Promise<Company> {
  return request<Company>('/api/companies', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function updateCompany(id: number, input: CompanyInput): Promise<Company> {
  return request<Company>(`/api/companies/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  })
}

export function deleteCompany(id: number): Promise<void> {
  return request<void>(`/api/companies/${id}`, { method: 'DELETE' })
}
