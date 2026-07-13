import { useDroppable } from '@dnd-kit/core'
import type { ReactNode } from 'react'

interface KanbanColumnProps {
  id: string
  title: string
  children: ReactNode
}

export function KanbanColumn({ id, title, children }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id })

  return (
    <div
      ref={setNodeRef}
      className={`flex min-h-[200px] w-64 shrink-0 flex-col gap-2 rounded-md border p-3 ${
        isOver ? 'border-gray-400 bg-gray-50' : 'border-gray-200'
      }`}
    >
      <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  )
}
