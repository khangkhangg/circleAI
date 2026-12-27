import type { TaskMilestone, TaskRecord } from '@orbit/api/generated/types.gen'
import { t } from '@/features/circleai/i18n'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Shortcut } from '@/shortcuts/Shortcut'
import { ChevronDownIcon } from '../shell/icons'
import { NO_OWNER } from './Lanes'
import type { Group } from './work'

type Statuses = readonly { id: string; name: string; category: string }[]
type Member = { id: string; name: string }
export type GroupOptions = readonly (readonly [string, string])[]

/** List and Timeline group by Owner or Status; a header row per non-empty group. */
export function groupTasks(by: 'owner' | 'status', tasks: TaskRecord[], members: Member[], statuses: Statuses) {
  const keys: [string, string][] = by === 'owner'
    ? [...members.map((member): [string, string] => [member.id, member.name]), [NO_OWNER, t('No owner')]]
    : statuses.map((status): [string, string] => [status.id, status.name])
  return keys
    .map(([id, name]) => ({ id, name, tasks: tasks.filter((task) => (by === 'owner' ? task.assignee_ids?.[0] ?? NO_OWNER : task.status_id) === id) }))
    .filter((group) => group.tasks.length)
}

/** The Timeline draws one row group per owner, so an owner stands in for the milestone. */
export function ownerGroups(tasks: TaskRecord[], members: Member[], statuses: Statuses): Group[] {
  const done = (task: TaskRecord) => statuses.find((status) => status.id === task.status_id)?.category === 'completed'
  return groupTasks('owner', tasks, members, statuses).map((group) => ({
    milestone: { id: group.id, name: group.name } as unknown as TaskMilestone,
    features: [],
    tasks: group.tasks,
    total: group.tasks.length,
    done: group.tasks.filter(done).length,
    blocked: 0,
  }))
}

/** What the Shift G key picks: the option after the current one. */
export const nextGroup = (options: GroupOptions, value: string) =>
  options[(options.findIndex(([id]) => id === value) + 1) % options.length][0]

/** The Group by control of the Board, List and Timeline toolbars. */
export function GroupMenu({ value, options, onPick }: { value: string; options: GroupOptions; onPick: (id: string) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline">{t('Group by')}: {options.find(([id]) => id === value)?.[1]}<ChevronDownIcon /></Button>} />
      <DropdownMenuContent>
        <DropdownMenuRadioGroup value={value} onValueChange={onPick}>
          {options.map(([id, label]) => (
            <DropdownMenuRadioItem key={id} value={id} closeOnClick>
              {label}
              {id === 'owner' ? <Shortcut id="board.group" className="ml-auto" /> : null}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
