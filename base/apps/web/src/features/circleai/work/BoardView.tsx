import type { TaskRecord } from '@orbit/api/generated/types.gen'
import type { TaskStatusDef } from '@/features/tasks/api/models'
import { Button } from '@/components/ui/button'
import { BoardItem, type CardData } from '../components/work'
import { PlusIcon } from '../shell/icons'
import { StatusMenu } from './useWork'

/** Work-board-1440: one column for each status. A card moves by drag, or by its status button (D58). */
export function BoardView({ statuses, tasks, card, emptyColumns, onMove, onOpen, onAdd, adding }: {
  statuses: TaskStatusDef[]
  tasks: TaskRecord[]
  card: (task: TaskRecord) => CardData
  emptyColumns: boolean
  onMove?: (task: TaskRecord, statusId: string) => void
  onOpen: (task: TaskRecord) => void
  onAdd?: (statusId: string) => void
  adding: (statusId: string) => React.ReactNode
}) {
  return (
    <div className="flex min-h-0 flex-1 gap-3 overflow-x-auto pb-4">
      {statuses.map((status) => {
        const column = tasks.filter((task) => task.status_id === status.id)
        if (!column.length && !emptyColumns) return null
        return (
          <section key={status.id} aria-label={`${status.name}, ${column.length} ${column.length === 1 ? 'task' : 'tasks'}`} className="flex w-68 shrink-0 snap-start flex-col gap-2"
            onDragOver={(event) => onMove && event.preventDefault()}
            onDrop={(event) => {
              const task = tasks.find((item) => item.id === event.dataTransfer.getData('text/task'))
              if (task && task.status_id !== status.id) onMove?.(task, status.id)
            }}>
            <header className="flex items-center gap-2">
              <h2 className="font-semibold">{status.name}</h2><span className="text-sm text-muted-foreground">{column.length}</span>
              {onAdd ? <Button variant="ghost" size="icon" className="ml-auto" aria-label={`New task in ${status.name}`} onClick={() => onAdd(status.id)}><PlusIcon /></Button> : null}
            </header>
            <div className="flex min-h-0 flex-col gap-2 overflow-y-auto">
              {adding(status.id)}
              {column.map((task) => (
                <div key={task.id} draggable={Boolean(onMove)} onDragStart={(event) => event.dataTransfer.setData('text/task', task.id)}>
                  <BoardItem card={card(task)} onOpen={() => onOpen(task)} statusSlot={onMove ? <StatusMenu task={task} statuses={statuses} onPick={(id) => onMove(task, id)} /> : undefined} />
                </div>
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
