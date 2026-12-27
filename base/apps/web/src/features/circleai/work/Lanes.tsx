import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { t } from '@/features/circleai/i18n'
import { cn } from '@/lib/utils'
import { Avatar } from '../components/labels'
import { ChevronDownIcon } from '../shell/icons'
import { standing, unitLabel, type Unit } from '../workload/model'
import { headCount } from './BoardView'
import { shortName, standingWord, Uncounted } from './LoadStrip'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Shortcut } from '@/shortcuts/Shortcut'

type Load = { load: number; capacity: number; uncounted?: number }

/** The lane for tasks nobody owns; every other lane id is a member id. */
export const NO_OWNER = 'none'
export const laneOf = (task: TaskRecord) => task.assignee_ids?.[0] ?? NO_OWNER

/** Work-board-lanes-1440: what a drop would do, in words, before the card lands. */
export function dropCaption({ task, toId, members, loads, unit, numbers, me }: { task: TaskRecord; toId: string; members: { id: string; name: string }[]; loads: Map<string, Load>; unit: Unit; numbers: boolean; me?: string }) {
  const points = task.estimate ?? 1
  const first = (id: string) => {
    const name = members.find((member) => member.id === id)?.name ?? ''
    const given = name.split(' ')[0]
    return members.filter((member) => member.name.split(' ')[0] === given).length > 1 ? shortName(name) : given
  }
  const sees = (id: string) => numbers || id === me
  const to = toId === NO_OWNER ? undefined : members.find((member) => member.id === toId)
  const lines = [to ? t('Assign to {name}.', { name: to.name }) : t('Clear the owner.')]
  const toLoad = to && sees(to.id) ? loads.get(to.id) : undefined
  if (toLoad) lines.push(t('{name} {a} to {b} of {cap} {unit}.', { name: first(to?.id ?? ''), a: toLoad.load, b: toLoad.load + points, cap: toLoad.capacity, unit: unitLabel(unit) }))
  const fromId = laneOf(task)
  const fromLoad = fromId !== NO_OWNER && sees(fromId) ? loads.get(fromId) : undefined
  if (fromLoad) lines.push(t('{name} {a} to {b} {unit}.', { name: first(fromId), a: fromLoad.load, b: Math.max(0, fromLoad.load - points), unit: unitLabel(unit) }))
  return lines.join(' ')
}

/** The bar scale is 1.5 times capacity, so the tick for capacity sits at two thirds. */
function LoadBar({ load, capacity }: Load) {
  const over = load > capacity
  return (
    <span aria-hidden className="relative block h-2 w-full overflow-hidden rounded-full bg-sunken ring-1 ring-border">
      <span className={cn('block h-full', over ? 'bg-danger' : 'bg-primary')} style={{ width: `${Math.min(100, (load / (capacity * 1.5)) * 100)}%` }} />
      <span className="absolute inset-y-0 w-0.5 bg-foreground" style={{ left: '66.67%' }} />
    </span>
  )
}

/** One lane of the board by person: who, how loaded, and a fold button that is also the phone accordion. */
export function LaneHeader({ name, tasks, load, unit, numbers, folded, onToggle }: { name?: string; tasks: TaskRecord[]; load?: Load; unit: Unit; numbers: boolean; folded: boolean; onToggle: () => void }) {
  const state = load && standing(load.load, load.capacity)
  return (
    <button type="button" aria-expanded={!folded} onClick={onToggle} className="flex min-h-control w-full items-center gap-2 rounded-md px-1 text-left text-sm hover:bg-hover focus-visible:outline-2 focus-visible:outline-accent">
      <ChevronDownIcon className={cn('size-4 shrink-0 text-muted-foreground', folded && '-rotate-90')} />
      {name ? <Avatar name={name} tint /> : <span className="inline-flex size-6 shrink-0 rounded-full border border-dashed border-control-edge" />}
      <span className="font-medium">{name ?? t('No owner')}</span>
      <span className="tabular-nums text-muted-foreground">{load && state ? (numbers ? t('{load} of {cap} {unit}', { load: load.load, cap: load.capacity, unit: unitLabel(unit) }) : standingWord(state)) : headCount(tasks)}</span>
      {numbers ? <Uncounted n={load?.uncounted} /> : null}
      {numbers && state === 'free' ? <span className="text-xs text-muted-foreground">{standingWord(state)}</span> : null}
      {load && state === 'over' && numbers ? <span className="rounded-md bg-danger-tint px-1.5 text-xs font-medium text-danger">{t('Over by {n}', { n: load.load - load.capacity })}</span> : null}
      {load && numbers ? <span data-testid="lane-bar" className="hidden w-40 shrink-0 sm:block"><LoadBar {...load} /></span> : null}
    </button>
  )
}

/** The board toolbar's Group by: a check on the current choice and the key that flips it. */
export function GroupByMenu({ byOwner, onPick }: { byOwner: boolean; onPick: (owner: boolean) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline">{t('Group by')}: {byOwner ? t('Owner') : t('Status')}<ChevronDownIcon /></Button>} />
      <DropdownMenuContent>
        <DropdownMenuRadioGroup value={byOwner ? 'owner' : 'status'} onValueChange={(value) => onPick(value === 'owner')}>
          <DropdownMenuRadioItem value="status" closeOnClick>{t('Status')}</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="owner" closeOnClick>{t('Owner')}<Shortcut id="board.group" className="ml-auto" /></DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
