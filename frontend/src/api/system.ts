import { request } from './client'

export function checkHealth(): Promise<{ status: string }> {
  return request<{ status: string }>('/api/health')
}
