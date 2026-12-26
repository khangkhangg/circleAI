import type { TaskRecord } from '@orbit/api/generated/types.gen'
import type { TaskStatusDef } from '@/features/tasks/api/models'
import { displayKitName } from '@/features/circleai/components/kitNames'
import { t } from '@/features/circleai/i18n'
import { estimateShortLabel } from '@/features/tasks/planningLib'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import type { Unit } from '../workload/model'
import { AssignPicker, type Load } from './AssignPicker'

/** Work-board-1440 bulk: cards picked with shift or ctrl click, a checkbox or X. Assign opens the same picker, Undo comes from the caller. */
export function BulkBar({ tasks, statuses, members, loads, unit, numbers, me, onAssign, onStatus, onClear }: {
  tasks: TaskRecord[]
  statuses: TaskStatusDef[]
  members: { id: string; name: string }[]
  loads: Map<string, Load>
  unit: Unit
  numbers: boolean
  me?: string
  onAssign: (id: string | null) => void
  onStatus: (id: string) => void
  onClear: () => void
}) {
  const points = tasks.reduce((sum, task) => sum + (task.estimate ?? 0), 0)
  // the picker adds the whole batch to a person's load, an unestimated card counts as 1 like on a single card
  const batch = { id: 'bulk', estimate: tasks.reduce((sum, task) => sum + (task.estimate ?? 1), 0), assignee_ids: [] }
  return (
    <div role="toolbar" aria-label={t('Selection')} className="flex w-fit items-center gap-1 rounded-lg border border-border bg-surface p-1 pl-3 shadow-float">
      <span className="mr-2 text-sm font-medium">{points ? t('{count} selected, {pts}', { count: tasks.length, pts: estimateShortLabel(points) }) : t('{count} selected', { count: tasks.length })}</span>
      <AssignPicker task={batch} members={members} loads={loads} unit={unit} numbers={numbers} me={me} onAssign={onAssign} trigger={<Button variant="ghost">{t('Assign to')}</Button>} />
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost">{t('Move to status')}</Button>} />
        <DropdownMenuContent>
          {statuses.map((status) => <DropdownMenuItem key={status.id} onClick={() => onStatus(status.id)}>{displayKitName(status.name)}</DropdownMenuItem>)}
        </DropdownMenuContent>
      </DropdownMenu>
      <Button variant="ghost" onClick={onClear}>{t('Clear')}</Button>
    </div>
  )
}
