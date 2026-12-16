import { useLayoutEffect, useRef, useState, type ReactElement } from 'react'
import type { ProjectFacts } from './api'
import { SearchPicker } from '@/components/common/SearchPicker'
import { Button } from '@/components/ui/button'
import { count } from './words'
import { t } from '@/features/circleai/i18n'
import { CheckIcon, ChevronDownIcon } from '../shell/icons'
import { NO_OBJECTIVE, objectiveCounts, visibleChips } from './filters'

/** One row of objective chips. The picker chip chooses many, "+N more" holds the ones that did not fit. */
export function ObjectiveChips({ objectives, rows, picked, onChange }: {
  objectives: { id: string; name: string }[]; rows: ProjectFacts[]; picked: string[]; onChange: (ids: string[]) => void
}) {
  const row = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(1000)
  useLayoutEffect(() => {
    if (typeof ResizeObserver === 'undefined') return
    const watch = new ResizeObserver(() => setWidth(row.current!.clientWidth || 1000))
    watch.observe(row.current!)
    return () => watch.disconnect()
  }, [])
  const items = [...objectives, { id: NO_OBJECTIVE, name: t('No objective') }]
  const counts = objectiveCounts(rows, items.map((item) => item.id))
  const toggle = (id: string) => onChange(picked.includes(id) ? picked.filter((item) => item !== id) : [...picked, id])
  const shown = visibleChips(items, picked, width)
  const label = !picked.length ? t('All objectives')
    : picked.length === 1 ? items.find((item) => item.id === picked[0])?.name ?? ''
    : t('{n1} objectives', { n1: picked.length })
  const picker = (trigger: ReactElement) => (
    <SearchPicker
      className="w-80" trigger={trigger} label={t('Objective')} placeholder={t('Find an objective')} emptyText={t('No objective matches.')} multiple
      options={items.map((item) => ({ value: item.id, label: item.name, hint: count(counts[item.id], 'project') }))}
      matchText={(shown, total) => t('{n1} of {n2} match', { n1: shown, n2: total })} selected={picked} onSelect={toggle}
      footer={(close) => (
        <div className="flex items-center gap-1 border-t border-border p-1">
          <Button variant="ghost" onClick={() => onChange(items.map((item) => item.id))}>{t('Select all')}</Button>
          <Button variant="ghost" onClick={() => onChange([])}>{t('Clear')}</Button>
          {picked.length ? <span className="ml-auto text-xs text-muted-foreground">{t('{n1} selected', { n1: picked.length })}</span> : null}
          <Button variant="ghost" className={picked.length ? undefined : 'ml-auto'} onClick={close}>{t('Done')}</Button>
        </div>
      )}
    />
  )
  return (
    <div ref={row} className="flex min-h-8 shrink-0 flex-nowrap items-center gap-2 overflow-hidden">
      {picker(<Button variant="outline" className={`shrink-0 ${picked.length ? 'border-foreground' : ''}`}>{label}<ChevronDownIcon className="size-4" /></Button>)}
      {shown.map((item) => (
        <Button key={item.id} variant="outline" aria-pressed={picked.includes(item.id)} onClick={() => toggle(item.id)}
          className={`shrink-0 ${picked.includes(item.id) ? 'border-foreground' : ''}`}>{picked.includes(item.id) ? <CheckIcon className="size-4" /> : null}{item.name}</Button>
      ))}
      {shown.length < items.length ? picker(<Button variant="outline" className="shrink-0">{t('+{n1} more', { n1: items.length - shown.length })}<ChevronDownIcon className="size-4" /></Button>) : null}
    </div>
  )
}
