import { SearchPicker, type SearchPickerOption } from '@/components/common/SearchPicker'
import { t, tn } from '@/features/circleai/i18n'
import type { Portfolio, ProjectFacts } from './api'
import { periodName } from './words'
import { CloseIcon, PlusIcon } from '../shell/icons'

export interface ObjectiveOption { id: string; name: string; group: string; hint: string }

/** Chosen objectives as removable chips, then a searchable list to add more (Notion and Linear style). */
export function ObjectivePicker({ options, selected, onChange, disabled, bare = false }: { options: ObjectiveOption[]; selected: string[]; onChange: (ids: string[]) => void; disabled?: boolean; /** Only the "+ Add" chip that opens the list, for a row of chips that is drawn somewhere else. */ bare?: boolean }) {
  const rows: SearchPickerOption[] = options.map((item) => ({ value: item.id, label: item.name, group: item.group, hint: item.hint }))
  const chosen = options.filter((item) => selected.includes(item.id))
  if (bare) {
    return (
      <SearchPicker
        multiple
        label={t('Objectives')}
        placeholder={t('Search objectives')}
        emptyText={t('No match')}
        options={rows}
        selected={selected}
        onSelect={(id) => onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id])}
        trigger={<button type="button" role="combobox" aria-expanded={false} aria-label={t('Add objective')} className="inline-flex min-h-6 touch:min-h-11 items-center outline-none focus-visible:shadow-focus gap-1 rounded-md px-2 text-sm text-muted-foreground hover:bg-hover hover:text-foreground"><PlusIcon className="size-3" />{t('Add')}</button>}
      />
    )
  }
  return (
    <div className="flex w-full min-w-0 flex-wrap items-center gap-1">
      {chosen.map((item) => (
        <span key={item.id} className="flex min-h-6 max-w-full items-center gap-1 rounded-md bg-sunken pl-2 text-sm">
          <span title={item.name} className="truncate">{item.name}</span>
          {disabled ? null : (
            <button type="button" aria-label={t('Remove {name}', { name: item.name })} className="flex size-control items-center justify-center rounded-md text-muted-foreground hover:text-foreground" onClick={() => onChange(selected.filter((id) => id !== item.id))}>
              <CloseIcon className="size-3" />
            </button>
          )}
        </span>
      ))}
      {disabled ? null : (
        <SearchPicker
          multiple
          label={t('Objectives')}
          placeholder={t('Search objectives')}
          emptyText={t('No match')}
          options={rows}
          selected={selected}
          onSelect={(id) => onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id])}
          trigger={<button type="button" role="combobox" aria-expanded={false} aria-label={t('Add objective')} className="inline-flex min-h-6 touch:min-h-11 items-center outline-none focus-visible:shadow-focus gap-1 rounded-md px-2 text-left text-sm text-muted-foreground hover:bg-hover hover:text-foreground" onKeyDown={(event) => { if (event.key === 'Backspace' && selected.length) onChange(selected.slice(0, -1)) }}><PlusIcon className="size-3" />{t('Add an objective')}</button>}
        />
      )}
    </div>
  )
}

/** Yours: objectives a project the user leads serves. Suggested: the same for this project's lead. */
export function objectiveOptions(data: Portfolio, row: ProjectFacts, me: string | undefined, period: string): ObjectiveOption[] {
  const served = (lead: string | undefined) => new Set(data.projects.filter((p) => lead && p.lead?.id === lead).flatMap((p) => p.serves.map((o) => o.id)))
  const mine = served(me)
  const theirs = served(row.lead?.id)
  const rank = (id: string) => (mine.has(id) ? 0 : theirs.has(id) ? 1 : 2)
  return data.objectives
    .map((o) => ({ id: o.id, name: o.name, group: [t('Yours'), t('Suggested'), t('All objectives')][rank(o.id)]!, hint: `${periodName(period)}, ${tn(o.results, '{count} key result', '{count} key results')}` }))
    .sort((a, b) => [t('Yours'), t('Suggested'), t('All objectives')].indexOf(a.group) - [t('Yours'), t('Suggested'), t('All objectives')].indexOf(b.group))
}
