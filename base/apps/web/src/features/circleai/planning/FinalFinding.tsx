import { useState, type KeyboardEvent } from 'react'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { Link, useNavigate } from 'react-router'
import { ItemMenu, copyLink } from '../components/ItemMenu'
import { Button } from '@/components/ui/button'
import { t } from '@/features/circleai/i18n'
import { SectionTitle } from '../components/SectionTitle'
import { ProgressBar, StatusBadge } from '../components/labels'
import type { Finding } from './api'
import { amount, day } from './words'
import { useRemoveResult } from './useRemoveResult'
import { keyResultStatus, todayIso, uniqueResults } from './keyResultStatus'

const SHOWN = 5

const WORDS = { met: 'Met', partly: 'Partly met', missed: 'Missed' } as const
const KIND = { met: 'on-track', partly: 'at-risk', missed: 'overdue' } as const

/** What happened to each key result a project served, with one line of why, and what to do about a miss. */
export function FinalFinding({ finding, projectId, period, canEdit = false }: { finding: Finding | undefined; projectId: string; period: string; canEdit?: boolean }) {
  const [all, setAll] = useState(false)
  const navigate = useNavigate()  // before the early return, so the hook count never changes
  const { workspace } = useWorkspace()
  const { remove, hidden, ghosts } = useRemoveResult(workspace.id)
  if (!finding?.results.length) return canEdit && finding ? <p className="text-sm text-muted-foreground">{t('Final finding: no key results to look back on yet.')} <Link to={`/objectives?period=${period}`} className="text-primary hover:underline">{t('Add a key result')}</Link></p> : null
  const results = uniqueResults([...finding.results.filter((result) => !hidden.has(result.id)), ...ghosts.values()])
  const shown = all ? results : results.slice(0, SHOWN)
  const today = todayIso()
  const link = 'text-sm text-primary hover:underline touch:inline-flex touch:min-h-11 touch:items-center'
  return (
    <section aria-label={t('Final finding')} className="flex flex-col gap-2">
      <SectionTitle>{t('Final finding')}{finding.final ? '' : <span className="ml-2 font-normal">{results.length > 0 && results.every((row) => row.due && row.due.slice(0, 10) < today) ? t('Result') : t('So far')}</span>}</SectionTitle>
      {shown.map((result) => {
          // no value yet: not started until the due date passes, then missed (never a verdict before that)
          const early = result.actual === null ? keyResultStatus(result, today) : null
          const open = (focus?: 'name' | 'value' | 'due') => `/objectives?period=${period}&result=${result.id}${focus ? `&focus=${focus}` : ''}`
          const checkIn = t('Add a check-in for {name}', { name: result.name })
          const move = t('Move the target date for {name}', { name: result.name })
          const task = t('Add a task that moves {name}', { name: result.name })
          return (
        <div key={result.id} tabIndex={0} onKeyDown={(event: KeyboardEvent) => { if (event.key === 'Enter' && event.target === event.currentTarget) navigate(open()) }} className="flex max-w-prose flex-col gap-1 rounded-sm text-sm focus-visible:ring-2 focus-visible:ring-ring">
          <p className="flex flex-wrap items-center gap-2">
            <span className="font-medium">{result.name}</span>
            <StatusBadge kind={early === 'missed' ? 'overdue' : early ? 'not-started' : KIND[result.verdict]}>{early === 'missed' ? t('Missed') : early ? t('Not started') : t(WORDS[result.verdict])}</StatusBadge>
          <ItemMenu name={result.name} items={[
            { label: t('Open'), onSelect: () => navigate(open()) },
            ...(canEdit ? [
              { label: t('Edit'), onSelect: () => navigate(open('name')) },
              { label: t('Update progress'), onSelect: () => navigate(open('value')) },
              { label: t('Change status'), onSelect: () => navigate(open('due')) },
            ] : []),
            { label: t('Copy link'), onSelect: copyLink(open()) },
            ...(canEdit ? [{ label: t('Delete'), onSelect: () => void remove(result) }] : []),
          ]} />
          </p>
          <p className="flex flex-wrap items-center gap-x-3 text-muted-foreground">
            {result.actual === null ? t('No value yet') : amount(result.actual, result.unit)}{result.target === null ? '' : ` / ${amount(result.target, result.unit)}`}
            {result.actual !== null && result.target ? <ProgressBar done={result.actual} total={result.target} plain count={false} className="w-20" /> : null}
            {result.due ? ` ${t('Due {n1}', { n1: day(result.due) })}` : ''}{result.checked_at ? ` · ${t('Last check-in {n1}', { n1: day(result.checked_at) })}` : ''}
          </p>
          <p className="text-muted-foreground">{result.why}</p>
          {result.verdict === 'met' ? null : (
            <p className="flex flex-wrap gap-x-4">
              <Link className={link} to={open('value')} aria-label={checkIn} title={checkIn}>{t('Add a check-in')}</Link>
              <Link className={link} to={open('due')} aria-label={move} title={move}>{t('Move the target date')}</Link>
              <Link className={link} to={`/projects/${projectId}/work?result=${result.id}`} aria-label={task} title={task}>{t('Add a task that moves it')}</Link>
            </p>
          )}
        </div>
          )
        })}
      {results.length > SHOWN ? (
        <Button type="button" variant="ghost" size="sm" className="self-start" onClick={() => setAll(!all)}>
          {all ? t('Show fewer') : t('Show {n} more', { n: results.length - SHOWN })}
        </Button>
      ) : null}
    </section>
  )
}
