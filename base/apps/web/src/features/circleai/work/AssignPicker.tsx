import { createContext, useContext, type ReactElement } from 'react'
import { SearchPicker, type SearchPickerOption } from '@/components/common/SearchPicker'
import { t } from '@/features/circleai/i18n'
import { Avatar } from '../components/labels'
import { PlusIcon } from '../shell/icons'
import { standing, unitLabel, type Band, type Unit } from '../workload/model'
import type { LoadEntry } from '../workload/api'
import { shortName, standingWord } from './LoadStrip'

/** Which projects the loads cover; WorkPage sets it, the picker header names it. */
export const LoadScopeContext = createContext<'project' | 'all'>('all')

/** Numbers for yourself and leads, only a band for a teammate. */
export type Load = { load: number; capacity: number } | { band: Band }
// shortcut: a band-only person sorts by a fixed room, replace when the service sends free points as a word
const BAND_ROOM = { free: 1000, near: 0.5, over: -1 }
interface Picked { id: string; estimate?: number | null; assignee_ids?: string[] }

/** A member row as a picker entry: numbers when the service sent them, else its band. */
export const loadOf = (m: LoadEntry): Load =>
  m.load !== undefined && m.capacity !== undefined ? { load: m.load, capacity: m.capacity } : { band: m.band ?? 'free' }

/** People by room this week (most first), those whose load is unknown last, then No owner. 1 to 9 pick a row. */
export function assignOptions({ members, loads, points, unit, numbers, me, current }: { members: { id: string; name: string }[]; loads: Map<string, Load>; points: number; unit: Unit; numbers: boolean; me?: string; current?: string }): SearchPickerOption[] {
  const room = (id: string) => { const l = loads.get(id); return !l ? -Infinity : 'load' in l ? l.capacity - l.load : BAND_ROOM[l.band] }
  const people = members.map((member, index) => ({ member, index })).sort((a, b) => room(b.member.id) - room(a.member.id) || a.index - b.index)
  return [
    ...people.map(({ member }, index): SearchPickerOption => {
      const known = loads.get(member.id)
      const numeric = known && 'load' in known ? known : undefined
      const band = known && 'band' in known ? known.band : 'free'
      const after = numeric ? numeric.load + (member.id === current ? 0 : points) : 0
      const over = numeric && after > numeric.capacity
      const hint = !known ? undefined : !numeric ? standingWord(band) : numbers || member.id === me ? (over ? t('Over by {n} {unit}', { n: after - numeric.capacity, unit: unitLabel(unit) }) : t('{load} to {after} of {cap} {unit}', { load: numeric.load, after, cap: numeric.capacity, unit: unitLabel(unit) })) : standingWord(standing(after, numeric.capacity))
      const pick = people.findIndex((one) => { const l = loads.get(one.member.id); return one.member.id !== current && !!l && 'load' in l && l.load + points <= l.capacity })
      return { value: member.id, group: pick < 0 ? undefined : index === pick ? t('Suggested') : t('Everyone else'), label: member.name, icon: index < 9 ? <span className="w-3 text-center text-xs tabular-nums text-muted-foreground">{index + 1}</span> : undefined, hint }
    }),
    { value: 'none', label: t('No owner') },
  ]
}

const stop = (event: React.SyntheticEvent) => event.stopPropagation()

/** Work-board-1440: the owner picker of a card, with the load each person would carry. */
export function AssignPicker({ task, members, loads, unit, numbers, me, onAssign, trigger, open, onOpenChange }: { task: Picked; members: { id: string; name: string }[]; loads: Map<string, Load>; unit: Unit; numbers: boolean; me?: string; onAssign: (id: string | null) => void; trigger: ReactElement; open?: boolean; onOpenChange?: (open: boolean) => void }) {
  const scope = useContext(LoadScopeContext)
  const current = task.assignee_ids?.[0]
  return (
    // the list is in a portal, and a click or a press in it must not open the card or start a drag
    <span onClick={stop} onPointerDown={stop}>
      <SearchPicker quickKeys label={`${t('Owner')}, ${scope === 'all' ? t('load this week, all projects') : t('load this week, this project')}`} placeholder={t('Search')} emptyText={t('No matches')} trigger={trigger} options={assignOptions({ members, loads, points: task.estimate ?? 1, unit, numbers, me, current })} selected={[current ?? 'none']} onSelect={(id) => onAssign(id === 'none' ? null : id)} open={open} onOpenChange={onOpenChange} />
    </span>
  )
}

/** The avatar of a card as a button, or a dashed circle when nobody owns it. */
export function OwnerButton({ name, ...props }: { name?: string } & React.ComponentProps<'button'>) {
  return (
    <button {...props} type="button" title={`${name ? t('Owner: {name}', { name }) : t('No owner, assign')} (A)`} aria-label={name ? t('Owner: {name}', { name }) : t('No owner, assign')} className="relative inline-flex h-6 items-center gap-1.5 rounded-full outline-none touch:-m-2.5 touch:min-h-11 touch:min-w-11 focus-visible:outline-2 focus-visible:outline-accent">
      {name ? <><Avatar name={name} tint /><span className="max-w-24 truncate text-xs text-muted-foreground">{shortName(name)}</span></> : <span className="inline-flex size-6 items-center justify-center rounded-full border border-dashed border-control-edge text-muted-foreground"><PlusIcon /></span>}
    </button>
  )
}
