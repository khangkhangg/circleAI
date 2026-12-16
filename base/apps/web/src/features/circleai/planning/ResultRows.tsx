import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '../components/labels'
import { t } from '@/features/circleai/i18n'
import type { ProjectFacts } from './api'
import { keyResultStatus, todayIso, uniqueResults } from './keyResultStatus'
import { keyResultBadge } from './panelText'

const SHOWN = 5

/** The key results of one objective in the Details panel: each once, the first 5, then "Show N more" in place. */
export function ResultRows({ results }: { results: ProjectFacts['serves'][number]['key_results'] }) {
  const [all, setAll] = useState(false)
  const rows = uniqueResults(results)
  const today = todayIso()
  const status = (result: (typeof rows)[number]) => keyResultStatus(result, today)
  return (
    <>
      {(all ? rows : rows.slice(0, SHOWN)).map((result) => (
        <p key={result.id} className="flex max-w-prose items-center gap-2 pl-3">
          <span className="min-w-0 flex-1 truncate">{result.name}</span>
          {result.percent === null ? null : <span className="tabular-nums text-muted-foreground">{result.percent}%</span>}
          <StatusBadge kind={keyResultBadge(status(result))}>{status(result) === 'missed' ? t('Missed') : status(result) === 'not_started' ? t('Not started') : undefined}</StatusBadge>
        </p>
      ))}
      {rows.length > SHOWN ? (
        <Button type="button" variant="ghost" size="sm" className="self-start" onClick={() => setAll(!all)}>
          {all ? t('Show fewer') : t('Show {n} more', { n: rows.length - SHOWN })}
        </Button>
      ) : null}
    </>
  )
}
