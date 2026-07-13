export interface Company {
  id: number
  name: string
  website: string | null
  industry: string | null
  target_priority: number | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface CompanyInput {
  name: string
  website?: string | null
  industry?: string | null
  target_priority?: number | null
  notes?: string | null
}

export interface Application {
  id: number
  company_id: number
  role_title: string
  job_description_url: string | null
  contract_type: string | null
  salary_min: number | null
  salary_max: number | null
  currency: string
  net_income_estimate: number | null
  location: string | null
  status: string
  created_at: string
  updated_at: string
  events?: Event[]
}

export interface ApplicationInput {
  company_id: number
  role_title: string
  job_description_url?: string | null
  contract_type?: string | null
  salary_min?: number | null
  salary_max?: number | null
  currency?: string | null
  net_income_estimate?: number | null
  location?: string | null
  status?: string | null
}

export interface Event {
  id: number
  application_id: number
  event_type: string
  event_date: string
  interviewer_name: string | null
  comments: string | null
  sort_order: number | null
  created_at: string
}

export interface EventInput {
  event_type: string
  event_date: string
  interviewer_name?: string | null
  comments?: string | null
  sort_order?: number | null
}

export interface Note {
  id: number
  title: string
  content: string
  tags: string | null
  created_at: string
  updated_at: string
}

export interface NoteSummary {
  id: number
  title: string
  tags: string | null
  updated_at: string
}

export interface NoteInput {
  title: string
  content: string
  tags?: string | null
}
