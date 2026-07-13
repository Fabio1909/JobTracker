import type { NoteSummary } from '../../api/types'

interface NoteListItemProps {
  note: NoteSummary
  selected: boolean
  onSelect: () => void
  onTagClick: (tag: string) => void
}

export function NoteListItem({ note, selected, onSelect, onTagClick }: NoteListItemProps) {
  const tags = note.tags
    ? note.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
    : []

  return (
    <li
      onClick={onSelect}
      className={`cursor-pointer rounded-md border p-3 ${
        selected ? 'border-gray-900 bg-gray-50' : 'border-gray-200'
      }`}
    >
      <p className="font-medium">{note.title}</p>
      <p className="text-xs text-gray-500">{note.updated_at}</p>
      {tags.length > 0 && (
        <div className="mt-1 flex flex-wrap gap-1">
          {tags.map((tag) => (
            <span
              key={tag}
              onClick={(e) => {
                e.stopPropagation()
                onTagClick(tag)
              }}
              className="rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-700"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </li>
  )
}
