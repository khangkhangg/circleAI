import { displayKitName } from '@/features/circleai/components/kitNames'
import { useState } from 'react'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import type { TaskStatusDef } from '@/features/tasks/api/models'
import { Button } from '@/components/ui/button'
import { BoardItem, type CardData } from '../components/work'
import { BlockedIcon, PlusIcon } from '../shell/icons'
import { statusIcon } from '../shell/statusIcon'
import { StatusMenu } from './useWork'
import { t } from '@/features/circleai/i18n'

const rank = (status: TaskStatusDef) => (status.name === 'Blocked' ? 3.5 : ['backlog', 'unstarted', 'started', 'completed'].indexOf(status.category) + 1 || 6)

/** Work-board-1440: one column for each status. A card moves by drag, or by its status button (D58). */
export function BoardView({ statuses, tasks, card, emptyColumns, onMove, onOpen, onAdd, adding, older, onOlder, ticked, onTick }: {
  statuses: TaskStatusDef[]
  tasks: TaskRecord[]
  card: (task: TaskRecord) => CardData
  emptyColumns: boolean
  onMove?: (task: TaskRecord, statusId: string) => void
  onOpen: (task: TaskRecord) => void
  onAdd?: (statusId: string) => void
  adding: (statusId: string) => React.ReactNode
  /** done tasks the list setting leaves out */
  older?: number; onOlder?: () => void; ticked?: ReadonlySet<string>; onTick?: (id: string) => void
}) {
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set())
  return (
    <div className="relative flex min-h-0 flex-1">
      <div data-testid="board-scroll" className="flex min-h-0 flex-1 snap-x snap-mandatory gap-3 overflow-x-auto pb-4">
      {[...statuses].sort((a, b) => rank(a) - rank(b) || a.position - b.position).map((status) => {
        const done = status.category === 'completed'
          const all = tasks.filter((task) => task.status_id === status.id)
          // Done keeps the 4 latest, other columns the first 30; the rest opens in place
          const column = done ? [...all].sort((a, b) => (b.updated_at ?? '').localeCompare(a.updated_at ?? '')) : all
          const cap = done ? 4 : 30
          const shown = expanded.has(status.id) ? column : column.slice(0, cap)
          const more = column.length - shown.length
        // an unused Backlog or Cancelled column is noise, whatever the empty setting says
        if (!all.length && (!emptyColumns || ['backlog', 'cancelled', 'duplicate'].includes(status.category))) return null
        return (
          <section key={status.id} aria-label={`${displayKitName(status.name)}, ${column.length} ${column.length === 1 ? 'task' : 'tasks'}`} className="flex min-w-60 flex-1 shrink-0 snap-start flex-col gap-2 rounded-lg bg-sunken p-2"
            onDragOver={(event) => onMove && event.preventDefault()}
            onDrop={(event) => {
              const task = tasks.find((item) => item.id === event.dataTransfer.getData('text/task'))
              if (task && task.status_id !== status.id) onMove?.(task, status.id)
            }}>
            <header className="flex min-h-control items-center gap-2 px-1 text-sm text-muted-foreground">
              {status.name === 'Blocked' ? <BlockedIcon /> : statusIcon(status.category, status.name)}<h2 className="text-sm font-medium">{displayKitName(status.name)}</h2><span className="ml-auto tabular-nums">{column.length + (status.category === 'completed' ? older ?? 0 : 0)}</span>
              {onAdd ? <Button variant="ghost" size="icon" aria-label={t('New task in {name}', { name: status.name })} onClick={() => onAdd(status.id)}><PlusIcon /></Button> : null}
            </header>
            <div className="flex min-h-0 flex-col gap-2 overflow-y-auto">
              {adding(status.id)}
              {!column.length ? <p className="px-2 text-sm text-muted-foreground">{t('No tasks')}</p> : null}
            {shown.map((task) => (
                <div key={task.id} draggable={Boolean(onMove)} onDragStart={(event) => event.dataTransfer.setData('text/task', task.id)}>
                  <BoardItem card={card(task)} selected={ticked?.has(task.id)} onOpen={() => (onTick ? onTick(task.id) : onOpen(task))} statusSlot={onMove ? <StatusMenu task={task} statuses={statuses} onPick={(id) => onMove(task, id)} /> : undefined} />
                </div>
              ))}
              {more > 0 ? <Button variant="ghost" className="self-start text-muted-foreground" onClick={() => setExpanded(new Set(expanded).add(status.id))}>{done ? t('{n1} older', { n1: more }) : t('Show {n1} more', { n1: more })}</Button> : null}
              {status.category === 'completed' && older && onOlder ? <Button variant="ghost" className="self-start text-muted-foreground" onClick={onOlder}>{t('{older} older', { older })}</Button> : null}
            </div>
          </section>
        )
      })}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-background to-transparent" />
    </div>
  )
}
