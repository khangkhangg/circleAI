import { SearchPicker } from '@/components/common/SearchPicker'
import type { ReactNode } from 'react'
import { t, tn } from '@/features/circleai/i18n'
import { Link } from 'react-router'
import { PaceBar } from '../components/okr'
import { StatusBadge } from '../components/labels'
import { BADGE } from '../planning/resultConstants'
import { followNote } from '../planning/confidence'
import { keyResultStatus, todayIso } from '../planning/keyResultStatus'
import type { KeyResult } from '../planning/api'
import { amount } from '../planning/words'
import { CloseIcon, TargetIcon } from '../shell/icons'

export type MoveResult = KeyResult & { group: string; objective?: string }

/** The key result a project, milestone or feature moves: a chip that opens a searchable list. Picking the current one unlinks it. */
export function MovesChip({ label, current, results, onPick, empty }: {
  label: string
  current?: MoveResult
  results: MoveResult[]
  onPick: (id: string | null) => void
  /** Text of an always visible button when nothing is linked. Without it the button shows when the row is hovered or focused. */
  empty?: string
}) {
  const quiet = 'inline-flex min-h-6 shrink-0 items-center gap-1 rounded-md px-2 text-xs touch:min-h-11'
  const trigger = current
    ? <button type="button" aria-label={t('Moves {name}', { name: current.name })} className={`${quiet} max-w-48 bg-sunken`}><TargetIcon className="size-3 shrink-0" /><span className="truncate">{current.name}</span></button>
    : <button type="button" aria-label={t('Link {name} to a key result', { name: label })} className={`${quiet} text-muted-foreground hover:bg-hover ${empty ? '' : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 touch:opacity-100'}`}><TargetIcon className="size-3 shrink-0" />{empty ?? t('Link key result')}</button>
  return (
    <SearchPicker
      trigger={trigger}
      label={t('Key results')}
      placeholder={t('Find a key result')}
      emptyText={t('No match')}
      options={results.map((result) => ({ value: result.id, label: result.name, group: result.group, keywords: result.objective ? [result.objective] : [], hint: result.objective }))}
      selected={current ? [current.id] : []}
      footer={current ? (close) => <button type="button" className="flex min-h-control items-center gap-2 border-t border-border px-3 text-sm text-muted-foreground hover:bg-hover" onClick={() => { onPick(null); close() }}><CloseIcon className="size-3" />{t('Remove link')}</button> : undefined}
      onSelect={(id) => onPick(id === current?.id ? null : id)}
    />
  )
}

/** The top of the Work page: each key result the work of this project moves, with its number and a link to check in. */
export function MovesBand({ results, gone, linkProject }: { results: MoveResult[]; gone: number; linkProject: ReactNode }) {
  return (
    <section aria-label={t('Key results this project moves')} className="mb-4 flex flex-col gap-1 rounded-lg border border-border p-4">
      <div className="flex items-center gap-2">
        <h2 className="text-base font-semibold">{results.length ? tn(results.length, 'Moves {count} key result', 'Moves {count} key results') : t('Moves no key results')}</h2>
        <span className="ml-auto">{linkProject}</span>
      </div>
      {results.map((result) => {
        const badge = BADGE[keyResultStatus(result, todayIso())]
        return (
          <div key={result.id} className="flex min-h-10 flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="w-64 truncate max-md:w-full">{result.name}</span>
            <span className="w-40 tabular-nums text-muted-foreground">{result.actual === null ? t('No value yet') : amount(result.actual, result.unit)}{result.target === null ? '' : ` ${t('of {target}', { target: amount(result.target, result.unit) })}`}</span>
            {result.percent === null ? null : <PaceBar percent={result.percent} pace={gone} />}
            {badge ? <StatusBadge kind={badge[0]}>{badge[1]}</StatusBadge> : null}
            {followNote(result) ? <span className="text-xs text-muted-foreground">{followNote(result)}</span> : null}
            <Link to={`/objectives?result=${result.id}&focus=value`} className="ml-auto text-primary underline">{t('Check in')}</Link>
          </div>
        )
      })}
    </section>
  )
}
