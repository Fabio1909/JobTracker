import { useEffect, useState } from 'react'
import { createNote, deleteNote, updateNote } from '../../api/notes'
import { ApiError } from '../../api/client'
import { MarkdownPreview } from '../../components/MarkdownPreview'
import type { Note } from '../../api/types'

interface NoteEditorProps {
  note: Note | null
  onSaved: (note: Note) => void
  onDeleted: () => void
}

export function NoteEditor({ note, onSaved, onDeleted }: NoteEditorProps) {
  const [title, setTitle] = useState(note?.title ?? '')
  const [tags, setTags] = useState(note?.tags ?? '')
  const [content, setContent] = useState(note?.content ?? '')
  const [error, setError] = useState<string | null>(null)
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    setTitle(note?.title ?? '')
    setTags(note?.tags ?? '')
    setContent(note?.content ?? '')
    setError(null)
    setFieldError(null)
  }, [note])

  function handleSave() {
    setSubmitting(true)
    setError(null)
    setFieldError(null)

    const input = { title, content, tags: tags || null }
    const request = note ? updateNote(note.id, input) : createNote(input)
    request
      .then(onSaved)
      .catch((err: unknown) => {
        if (err instanceof ApiError) {
          setError(err.message)
          setFieldError(err.field ?? null)
        } else {
          setError('failed to save note')
        }
      })
      .finally(() => setSubmitting(false))
  }

  function handleDelete() {
    if (!note) return
    if (!window.confirm(`Delete "${note.title}"?`)) return
    deleteNote(note.id).then(onDeleted)
  }

  return (
    <div className="flex flex-1 flex-col gap-3 p-4">
      {error && <p className="text-sm text-red-700">{error}</p>}
      <input
        type="text"
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className={`rounded-md border px-2 py-1 text-lg font-medium ${
          fieldError === 'title' ? 'border-red-500' : 'border-gray-300'
        }`}
      />
      <input
        type="text"
        placeholder="tags, comma, separated"
        value={tags}
        onChange={(e) => setTags(e.target.value)}
        className="rounded-md border border-gray-300 px-2 py-1 text-sm"
      />
      <div className="grid flex-1 grid-cols-2 gap-3">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write markdown…"
          className={`h-full rounded-md border p-2 font-mono text-sm ${
            fieldError === 'content' ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        <div className="h-full overflow-y-auto rounded-md border border-gray-200 p-2">
          <MarkdownPreview source={content} />
        </div>
      </div>
      <div className="flex justify-end gap-2">
        {note && (
          <button type="button" onClick={handleDelete} className="rounded-md px-3 py-1.5 text-sm text-red-600">
            Delete
          </button>
        )}
        <button
          type="button"
          onClick={handleSave}
          disabled={submitting}
          className="rounded-md bg-gray-900 px-3 py-1.5 text-sm text-white disabled:opacity-50"
        >
          Save
        </button>
      </div>
    </div>
  )
}
