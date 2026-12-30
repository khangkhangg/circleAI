import { useState, type ReactElement } from 'react'
import type { ProjectFacts } from './api'
import { SearchPicker } from '@/components/common/SearchPicker'
import { Button } from '@/components/ui/button'
import { count, periodName } from './words'
import { t } from '@/features/circleai/i18n'
import { ChevronDownIcon, CloseIcon } from '../shell/icons'
import { NO_OBJECTIVE, objectiveCounts } from './filters'

type Objective = { id: string; name: string; projects?: number; level?: string; period?: string }

/** `none` null leaves the No objective row out (the Alignment tree has no such rows). */
const withNone = (objectives: Objective[], none?: number | null) => none === null ? objectives : [...objectives, { id: NO_OBJECTIVE, name: t('No objective'), projects: none }]

type Entry = { id: string; ids: string[]; name: string; size: number; detail?: string; label: string }

/** The objective menu with any trigger. Biggest first, same-name objectives told apart, empty ones behind a toggle. */
export function ObjectiveMenu({ objectives, rows, picked, onChange, none, trigger }: {
  objectives: Objective[]; rows: ProjectFacts[]; picked: string[]; onChange: (ids: string[]) => void; none?: number | null; trigger: ReactElement
}) {
  const [showEmpty, setShowEmpty] = useState(false)
  const unique = withNone(objectives, none).filter((item, at, all) => all.findIndex((other) => other.id === item.id) === at)
  const counts = objectiveCounts(rows, unique.map((item) => item.id))
  const size = (item: Objective) => item.projects ?? counts[item.id] ?? 0
  // ids that differ but nothing else does (name, level, period) become one row with a count
  const groups: { item: Objective; ids: string[]; size: number }[] = []
  for (const item of unique) {
    const twin = groups.find((g) => g.item.name === item.name && g.item.level === item.level && g.item.period === item.period)
    if (twin) { twin.ids.push(item.id); twin.size += size(item) } else groups.push({ item, ids: [item.id], size: size(item) })
  }
  const all: Entry[] = groups.map(({ item, ids, size: total }) => ({
    id: item.id,
    ids,
    name: item.name,
    size: total,
    label: ids.length > 1 ? `${item.name} x${ids.length}` : item.name,
    // objectives that share a name tell themselves apart by level and period
    detail: groups.filter((g) => g.item.name === item.name).length > 1 && item.period ? [item.level && item.level[0].toUpperCase() + item.level.slice(1), periodName(item.period)].filter(Boolean).join(', ') : undefined,
  }))
  const has = (entry: Entry) => entry.ids.every((id) => picked.includes(id))
  const empty = all.filter((entry) => entry.size === 0 && !entry.ids.some((id) => picked.includes(id)))
  // the biggest first, the empty ones last and behind a toggle
  const items = all.filter((entry) => showEmpty || !empty.includes(entry)).sort((a, b) => b.size - a.size || a.name.localeCompare(b.name))
  const toggle = (id: string) => {
    const entry = all.find((item) => item.id === id)
    if (!entry) return
    onChange(has(entry) ? picked.filter((item) => !entry.ids.includes(item)) : [...picked, ...entry.ids.filter((item) => !picked.includes(item))])
  }
  return (
    <SearchPicker
      className="w-80"
      trigger={trigger}
      label={t('Objective')}
      placeholder={t('Find an objective')}
      emptyText={t('No objective matches.')}
      multiple
      options={items.map((item) => ({ value: item.id, label: item.label, hint: count(item.size, 'project'), detail: item.detail }))}
      selected={items.filter(has).map((item) => item.id)}
      onSelect={toggle}
      matchText={(shown, total) => t('{n1} of {n2} match', { n1: shown, n2: total })}
      footer={(close) => (
        <div className="flex flex-wrap items-center gap-1 border-t border-border p-1">
          <Button variant="ghost" onClick={() => onChange(items.flatMap((item) => item.ids))}>{t('Select all')}</Button>
          <Button variant="ghost" onClick={() => onChange([])}>{t('Clear')}</Button>
          {empty.length ? <Button variant="ghost" aria-pressed={showEmpty} onClick={() => setShowEmpty(!showEmpty)}>{showEmpty ? t('Hide empty objectives') : t('Show empty objectives')}</Button> : null}
          <Button variant="ghost" className="ml-auto" onClick={close}>{t('Done')}</Button>
        </div>
      )}
    />
  )
}

/** The Objectives menu, next to All projects. Blue with a count once one or more are chosen. */
export function ObjectivePicker(props: {
  objectives: Objective[]; rows: ProjectFacts[]; picked: string[]; onChange: (ids: string[]) => void; none?: number | null
}) {
  const { picked } = props
  return (
    <ObjectiveMenu {...props} trigger={
      <Button variant="outline" className={picked.length ? 'border-primary bg-selected text-primary' : undefined}>
        {picked.length ? t('Objectives') : t('All objectives')}
        {picked.length ? <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground">{picked.length}</span> : null}
        <ChevronDownIcon className="size-4" />
      </Button>
    } />
  )
}

const SHOWN = 2

/** One line of chips. The first two show, the rest sit behind "+N more", which opens the menu. With none chosen there is no row and no gap. */
export function ObjectiveChips({ objectives, picked, onChange, rows = [], none }: {
  objectives: Objective[]; picked: string[]; onChange: (ids: string[]) => void; rows?: ProjectFacts[]; none?: number | null
}) {
  if (!picked.length) return null
  const items = withNone(objectives)
  const rest = picked.length - SHOWN
  return (
    <div className="flex flex-nowrap items-center gap-2 overflow-x-auto animate-chips-row-enter motion-reduce:animate-none [scrollbar-width:none]" role="group" aria-label={t('Objectives')}>
      {picked.slice(0, rest > 0 ? SHOWN : undefined).map((id) => {
        const name = items.find((item) => item.id === id)?.name ?? ''
        return (
          <Button key={id} variant="outline" aria-label={t('Remove {name}', { name })} className="h-7 max-w-56 shrink-0 touch:h-control"
            onClick={() => onChange(picked.filter((item) => item !== id))}>
            <span className="truncate">{name}</span><CloseIcon className="size-3" />
          </Button>
        )
      })}
      {rest > 0 ? (
        <ObjectiveMenu objectives={objectives} rows={rows} none={none} picked={picked} onChange={onChange}
          trigger={<Button variant="outline" className="h-7 shrink-0 touch:h-control">{t('+{n} more', { n: rest })}</Button>} />
      ) : null}
      <Button variant="ghost" className="h-7 shrink-0 touch:h-control" onClick={() => onChange([])}>{t('Clear objectives')}</Button>
    </div>
  )
}
