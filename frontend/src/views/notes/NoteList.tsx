import { useMemo } from 'react'
import { NoteListItem } from './NoteListItem'
import type { NoteSummary } from '../../api/types'

interface NoteListProps {
  notes: NoteSummary[]
  selectedId: number | null
  searchQuery: string
  tagFilter: string | null
  contentById: Map<number, string> | null
  onSelect: (id: number) => void
  onTagClick: (tag: string) => void
}

export function NoteList({
  notes,
  selectedId,
  searchQuery,
  tagFilter,
  contentById,
  onSelect,
  onTagClick,
}: NoteListProps) {
  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return notes.filter((note) => {
      if (tagFilter) {
        const tags = note.tags?.split(',').map((t) => t.trim()) ?? []
        if (!tags.includes(tagFilter)) return false
      }
      if (query) {
        const titleMatch = note.title.toLowerCase().includes(query)
        const contentMatch = contentById?.get(note.id)?.toLowerCase().includes(query) ?? false
        if (!titleMatch && !contentMatch) return false
      }
      return true
    })
  }, [notes, searchQuery, tagFilter, contentById])

  if (filtered.length === 0) {
    return <p className="p-3 text-sm text-gray-500">No notes match.</p>
  }

  return (
    <ul className="flex flex-col gap-2">
      {filtered.map((note) => (
        <NoteListItem
          key={note.id}
          note={note}
          selected={note.id === selectedId}
          onSelect={() => onSelect(note.id)}
          onTagClick={onTagClick}
        />
      ))}
    </ul>
  )
}
