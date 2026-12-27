import { useState, type CSSProperties, type KeyboardEvent } from 'react'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { Link, useNavigate } from 'react-router'
import { ItemMenu, copyLink } from '../components/ItemMenu'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { locale, t } from '@/features/circleai/i18n'
import { SectionTitle } from '../components/SectionTitle'
import { ProgressBar, StatusBadge } from '../components/labels'
import { BAR_WIDTH, MILESTONE_BAR_CELL, MILESTONE_CHIP_CELL, MILESTONE_DATE_CELL } from '../components/lists'
import { ROW_BLEED, ROW_GRID, SECTION_HEAD, SECTION_NOTE, SLOT } from '../home/layout'
import { cn } from '@/lib/utils'
import type { Finding } from './api'
import { amount, day } from './words'
import { useRemoveResult } from './useRemoveResult'
import { keyResultStatus, todayIso, uniqueResults } from './keyResultStatus'

const SHOWN = 5

const WORDS = { met: 'Met', partly: 'Partly met', missed: 'Missed' } as const
const KIND = { met: 'on-track', partly: 'at-risk', missed: 'overdue' } as const

/** What happened to each key result a project served, with one line of why, and what to do about a miss. */
export function FinalFinding({ finding, projectId, period, canEdit = false, loading = false, panel = false }: { finding: Finding | undefined; loading?: boolean; projectId: string; period: string; canEdit?: boolean; /** Inside the 440 px project panel: no date, no bar, no per-row link, a 14 px heading. */ panel?: boolean }) {
  const [all, setAll] = useState(false)
  const navigate = useNavigate()  // before the early return, so the hook count never changes
  const { workspace } = useWorkspace()
  const { remove, hidden, ghosts } = useRemoveResult(workspace.id)
  if (loading) return <Skeleton className="h-10" aria-hidden />
  if (!finding?.results.length) return canEdit && finding ? <p className="text-sm text-muted-foreground">{t('No key results to look back on yet.')} <Link to={`/objectives?period=${period}`} className="text-primary hover:underline">{t('Add a key result')}</Link></p> : null
  const results = uniqueResults([...finding.results.filter((result) => !hidden.has(result.id)), ...ghosts.values()])
  const shown = all ? results : results.slice(0, SHOWN)
  const today = todayIso()
  const link = 'text-sm text-primary hover:underline touch:inline-flex touch:min-h-11 touch:items-center'
  return (
    <section aria-label={t('Final finding')} className="flex flex-col">
      <div className={SECTION_HEAD}><SectionTitle small={panel}>{t('Final finding')}{finding.final ? '' : <span className={cn(SECTION_NOTE, 'ml-2 font-normal')}>{results.length > 0 && results.every((row) => row.due && row.due.slice(0, 10) < today) ? t('Result') : t('So far')}</span>}</SectionTitle></div>
      {shown.map((result) => {
          // no value yet: not started until the due date passes, then missed (never a verdict before that)
          const early = result.actual === null ? keyResultStatus(result, today) : null
          const open = (focus?: 'name' | 'value' | 'due') => `/objectives?period=${period}&result=${result.id}${focus ? `&focus=${focus}` : ''}`
          const checkIn = t('Add a check-in for {name}', { name: result.name })
          const move = t('Move the target date for {name}', { name: result.name })
          const task = t('Add a task that moves {name}', { name: result.name })
          return (
        <div
          key={result.id}
          tabIndex={0}
          onKeyDown={(event: KeyboardEvent) => { if (event.key === 'Enter' && event.target === event.currentTarget) navigate(open()) }}
          className={cn(ROW_BLEED, 'group flex min-h-row items-center gap-2 border-b border-border text-sm hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring')}
        >
          <span aria-hidden className={SLOT} />
          <span className={cn(ROW_GRID, 'min-w-0 flex-1')} style={panel ? ({ '--milestone-columns': 'minmax(0, 1fr) auto auto' } as CSSProperties) : undefined}>
            <span className="flex min-w-0 items-center gap-2 font-medium max-md:col-span-full">
              <span className="truncate">{result.name}</span>
              {!panel && result.verdict !== 'met' ? <Link className={cn(link, 'shrink-0 font-normal')} to={open('value')} aria-label={checkIn} title={checkIn}>{t('Add a check-in')}</Link> : null}
            </span>
            {panel ? null : <span className={cn(MILESTONE_DATE_CELL, 'max-md:hidden')} title={result.checked_at ? t('Check-in {n1}', { n1: day(result.checked_at) }) : undefined}>{result.checked_at ? new Date(`${result.checked_at.slice(0, 10)}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short' }) : ''}</span>}
            <span className={MILESTONE_BAR_CELL}>
              {!panel && result.actual !== null && result.target ? <ProgressBar done={result.actual} total={result.target} plain count={false} className={BAR_WIDTH} /> : null}
              <span className="min-w-0 truncate tabular-nums text-muted-foreground" title={result.actual === null ? undefined : amount(result.actual, result.unit)}>{result.actual === null ? t('No value yet') : amount(result.actual, result.unit) + (result.target === null ? '' : ' / ' + amount(result.target, result.unit))}</span>
            </span>
            <span className={panel ? 'whitespace-nowrap' : MILESTONE_CHIP_CELL}>
              <StatusBadge strong={early === 'missed'} kind={early === 'missed' ? 'overdue' : early ? 'not-started' : KIND[result.verdict]}>{early === 'missed' ? t('Missed') : early ? t('Not started') : t(WORDS[result.verdict])}</StatusBadge>
            </span>
          </span>
          <ItemMenu
            name={result.name}
            items={[
              { label: t('Open'), onSelect: () => navigate(open()) },
              ...(canEdit ? [
                { label: t('Edit'), onSelect: () => navigate(open('name')) },
                { label: t('Update progress'), onSelect: () => navigate(open('value')) },
                { label: t('Change status'), onSelect: () => navigate(open('due')) },
                { label: checkIn, onSelect: () => navigate(open('value')) },
                { label: move, onSelect: () => navigate(open('due')) },
                { label: task, onSelect: () => navigate(`/projects/${projectId}/work?result=${result.id}`) },
              ] : []),
              { label: t('Copy link'), onSelect: copyLink(open()) },
              ...(canEdit ? [{ label: t('Delete'), onSelect: () => void remove(result), danger: true }] : []),
            ]}
          />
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
