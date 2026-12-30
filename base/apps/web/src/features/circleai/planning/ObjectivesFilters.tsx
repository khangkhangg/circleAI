import { cn } from '@/lib/utils'
import { SearchPicker } from '@/components/common/SearchPicker'
import { Button } from '@/components/ui/button'
import { t } from '@/features/circleai/i18n'
import { ChevronDownIcon, CloseIcon } from '../shell/icons'
import type { Objective } from './api'
import { count } from './words'

/** "Showing 3 of 12 objectives". The screen reader hears it when a filter changes it. */
export function CountLine({ shown, total, lead, loading }: { shown: number; total: number; lead?: string; loading: boolean }) {
  if (loading) {
    return (
      <span role="status" className="text-sm text-muted-foreground">
        <span className="sr-only">{t('Loading objectives')}</span>
        <span aria-hidden="true" className="inline-block h-3.5 w-48 animate-pulse rounded bg-sunken align-middle" />
      </span>
    )
  }
  return (
    <span aria-live="polite" className="text-sm text-muted-foreground">
      {t('Showing')} <b className="font-semibold text-foreground">{shown}</b> {t('of {n} objectives', { n: total })}
      {lead ? ` ${t('for {name}', { name: lead })}` : ''}
    </span>
  )
}

/** The Objectives menu: pick one or more, blue with a count while any is chosen. */
export function ObjectivePick({ objectives, picked, onChange }: { objectives: Objective[]; picked: string[]; onChange: (ids: string[]) => void }) {
  return (
    <SearchPicker
      multiple
      className="w-80"
      label={t('Objective')}
      placeholder={t('Find an objective')}
      emptyText={t('No objective matches.')}
      options={objectives.map((item) => ({ value: item.id, label: item.name, hint: count(item.key_results.length, 'key result') }))}
      selected={picked}
      onSelect={(id) => onChange(picked.includes(id) ? picked.filter((item) => item !== id) : [...picked, id])}
      trigger={
        <Button variant="outline" className={cn(picked.length ? 'border-primary bg-selected text-primary' : undefined)}>
          {picked.length ? t('Objectives') : t('All objectives')}
          {picked.length ? <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground">{picked.length}</span> : null}
          <ChevronDownIcon className="size-4" />
        </Button>
      }
      footer={(close) => (
        <div className="flex items-center gap-1 border-t border-border p-1">
          <Button variant="ghost" onClick={() => onChange([])}>
            {t('Clear')}
          </Button>
          <Button variant="ghost" className="ml-auto" onClick={close}>
            {t('Done')}
          </Button>
        </div>
      )}
    />
  )
}

/** One row of chips under the filters, one per chosen objective. Nothing chosen: no row and no gap. */
export function PickedChips({ objectives, picked, onChange }: { objectives: Objective[]; picked: string[]; onChange: (ids: string[]) => void }) {
  if (!picked.length) return null
  return (
    <div role="group" aria-label={t('Objectives')} className="flex flex-nowrap items-center gap-2 overflow-x-auto pt-2">
      {picked.map((id) => {
        const name = objectives.find((item) => item.id === id)?.name ?? ''
        return (
          <Button key={id} variant="outline" aria-label={t('Remove {name}', { name })} className="h-7 max-w-56 shrink-0 touch:h-control" onClick={() => onChange(picked.filter((item) => item !== id))}>
            <span className="truncate">{name}</span>
            <CloseIcon className="size-3" />
          </Button>
        )
      })}
      <Button variant="ghost" className="h-7 shrink-0 touch:h-control" onClick={() => onChange([])}>
        {t('Clear objectives')}
      </Button>
    </div>
  )
}
