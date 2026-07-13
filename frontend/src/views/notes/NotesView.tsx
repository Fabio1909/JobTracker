import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useNotes, useNote } from '../../hooks/useNotes'
import { getNote } from '../../api/notes'
import { LoadingSpinner } from '../../components/LoadingSpinner'
import { ErrorBanner } from '../../components/ErrorBanner'
import { NoteList } from './NoteList'
import { NoteEditor } from './NoteEditor'
import type { Note } from '../../api/types'

export function NotesView() {
  const { id } = useParams<{ id?: string }>()
  const selectedId = id ? Number(id) : null
  const navigate = useNavigate()

  const { notes, loading, error, refetch } = useNotes()
  const { note, loading: noteLoading } = useNote(selectedId)

  const [searchQuery, setSearchQuery] = useState('')
  const [tagFilter, setTagFilter] = useState<string | null>(null)
  const [contentById, setContentById] = useState<Map<number, string> | null>(null)
  const [loadingContent, setLoadingContent] = useState(false)

  function handleSearchChange(value: string) {
    setSearchQuery(value)
    if (value.trim() && contentById === null && !loadingContent) {
      setLoadingContent(true)
      Promise.all(notes.map((n) => getNote(n.id)))
        .then((fullNotes) => setContentById(new Map(fullNotes.map((n) => [n.id, n.content]))))
        .finally(() => setLoadingContent(false))
    }
  }

  function handleSaved(saved: Note) {
    refetch()
    if (!note) {
      navigate(`/notes/${saved.id}`)
    }
  }

  if (loading) return <LoadingSpinner />
  if (error) return <ErrorBanner message={error} onRetry={refetch} />

  return (
    <div className="flex h-[calc(100vh-56px)]">
      <div className="flex w-80 shrink-0 flex-col gap-3 border-r border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">Notes</h1>
          <button
            type="button"
            onClick={() => navigate('/notes')}
            className="rounded-md bg-gray-900 px-3 py-1.5 text-sm text-white"
          >
            New Note
          </button>
        </div>
        <input
          type="text"
          placeholder="Search title/content…"
          value={searchQuery}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="rounded-md border border-gray-300 px-2 py-1 text-sm"
        />
        {tagFilter && (
          <button type="button" onClick={() => setTagFilter(null)} className="self-start text-xs text-blue-600 underline">
            clear tag filter: {tagFilter}
          </button>
        )}
        <NoteList
          notes={notes}
          selectedId={selectedId}
          searchQuery={searchQuery}
          tagFilter={tagFilter}
          contentById={contentById}
          onSelect={(noteId) => navigate(`/notes/${noteId}`)}
          onTagClick={setTagFilter}
        />
      </div>
      {noteLoading ? (
        <LoadingSpinner />
      ) : (
        <NoteEditor
          note={selectedId ? note : null}
          onSaved={handleSaved}
          onDeleted={() => {
            refetch()
            navigate('/notes')
          }}
        />
      )}
    </div>
  )
}
