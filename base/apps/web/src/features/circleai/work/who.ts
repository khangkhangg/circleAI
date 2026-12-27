import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { NO_OWNER } from './Lanes'
import { shortName } from './LoadStrip'

/** ?who=id,id: "me" is the signed-in person, "none" the unowned tasks. */
export const parseWho = (param: string | null, me: string): ReadonlySet<string> =>
  new Set((param ?? '').split(',').filter(Boolean).map((id) => (id === 'me' ? me : id)))

export const matchesWho = (task: TaskRecord, who: ReadonlySet<string>): boolean =>
  !who.size || (task.assignee_ids?.length ? task.assignee_ids.some((id) => who.has(id)) : who.has(NO_OWNER))

/** The Who chip names the people, short, so it never repeats the count the button shows. */
export const whoChipText = (names: string[]) => names.map(shortName).join(', ')
