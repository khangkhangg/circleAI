import type { ReactElement } from 'react'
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

/** The Objectives menu, next to All projects. Blue with a count once one or more are chosen. */
export function ObjectivePicker({ objectives, rows, picked, onChange, none }: {
  objectives: Objective[]; rows: ProjectFacts[]; picked: string[]; onChange: (ids: string[]) => void; none?: number | null
}) {
  const unique = withNone(objectives, none).filter((item, at, all) => all.findIndex((other) => other.id === item.id) === at)
  const counts = objectiveCounts(rows, unique.map((item) => item.id))
  const size = (item: Objective) => item.projects ?? counts[item.id] ?? 0
  // the biggest first, the empty ones last
  const items = [...unique].sort((a, b) => size(b) - size(a) || a.name.localeCompare(b.name))
  // objectives that share a name tell themselves apart by level and period
  const detail = (item: Objective) => items.filter((other) => other.name === item.name).length > 1 && item.period ? [item.level && item.level[0].toUpperCase() + item.level.slice(1), periodName(item.period)].filter(Boolean).join(', ') : undefined
  const toggle = (id: string) => onChange(picked.includes(id) ? picked.filter((item) => item !== id) : [...picked, id])
  const picker = (trigger: ReactElement) => (
    <SearchPicker
      className="w-80"
      trigger={trigger}
      label={t('Objective')}
      placeholder={t('Find an objective')}
      emptyText={t('No objective matches.')}
      multiple
      options={items.map((item) => ({ value: item.id, label: item.name, hint: count(size(item), 'project'), detail: detail(item) }))}
      selected={picked}
      onSelect={toggle}
      matchText={(shown, total) => t('{n1} of {n2} match', { n1: shown, n2: total })}
      footer={(close) => (
        <div className="flex items-center gap-1 border-t border-border p-1">
          <Button variant="ghost" onClick={() => onChange(items.map((item) => item.id))}>{t('Select all')}</Button>
          <Button variant="ghost" onClick={() => onChange([])}>{t('Clear')}</Button>
          <Button variant="ghost" className="ml-auto" onClick={close}>{t('Done')}</Button>
        </div>
      )}
    />
  )
  return picker(
    <Button variant="outline" className={picked.length ? 'border-primary bg-selected text-primary' : undefined}>
      {picked.length ? t('Objectives') : t('All objectives')}
      {picked.length ? <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground">{picked.length}</span> : null}
      <ChevronDownIcon className="size-4" />
    </Button>,
  )
}

/** One chip per chosen objective. With none chosen there is no row and no gap. */
export function ObjectiveChips({ objectives, picked, onChange }: {
  objectives: Objective[]; picked: string[]; onChange: (ids: string[]) => void
}) {
  if (!picked.length) return null
  const items = withNone(objectives)
  return (
    <div className="flex flex-nowrap items-center gap-2 overflow-x-auto animate-chips-row-enter motion-reduce:animate-none [scrollbar-width:none]" role="group" aria-label={t('Objectives')}>
      {picked.map((id) => {
        const name = items.find((item) => item.id === id)?.name ?? ''
        return (
          <Button key={id} variant="outline" aria-label={t('Remove {name}', { name })} className="h-7 shrink-0 touch:h-control"
            onClick={() => onChange(picked.filter((item) => item !== id))}>
            {name}<CloseIcon className="size-3" />
          </Button>
        )
      })}
      <Button variant="ghost" className="h-7 shrink-0 touch:h-control" onClick={() => onChange([])}>{t('Clear objectives')}</Button>
    </div>
  )
}
