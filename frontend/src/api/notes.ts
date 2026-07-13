import { request } from './client'
import type { Note, NoteInput, NoteSummary } from './types'

export function listNotes(): Promise<NoteSummary[]> {
  return request<NoteSummary[]>('/api/notes')
}

export function getNote(id: number): Promise<Note> {
  return request<Note>(`/api/notes/${id}`)
}

export function createNote(input: NoteInput): Promise<Note> {
  return request<Note>('/api/notes', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function updateNote(id: number, input: NoteInput): Promise<Note> {
  return request<Note>(`/api/notes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  })
}

export function deleteNote(id: number): Promise<void> {
  return request<void>(`/api/notes/${id}`, { method: 'DELETE' })
}
