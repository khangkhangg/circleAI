import { Link } from 'react-router'
import { t } from '@/features/circleai/i18n'
import { StatusBadge } from '../components/labels'
import type { Finding } from './api'
import { amount, day } from './words'

const WORDS = { met: 'Met', partly: 'Partly met', missed: 'Missed' } as const
const KIND = { met: 'on-track', partly: 'at-risk', missed: 'overdue' } as const

/** What happened to each key result a project served, with one line of why, and what to do about a miss. */
export function FinalFinding({ finding, projectId, period }: { finding: Finding | undefined; projectId: string; period: string }) {
  if (!finding?.results.length) return null
  const link = 'text-sm text-primary underline touch:inline-flex touch:min-h-11 touch:items-center'
  return (
    <section aria-label={t('Final finding')} className="flex flex-col gap-2">
      <h3 className="text-sm font-medium text-muted-foreground">{t('Final finding')}{finding.final ? '' : <span className="ml-2 font-normal">{t('So far')}</span>}</h3>
      {finding.results.map((result) => (
        <div key={result.id} className="flex flex-col gap-1 text-sm">
          <p className="flex flex-wrap items-center gap-2">
            <span className="font-medium">{result.name}</span>
            <StatusBadge kind={KIND[result.verdict]}>{t(WORDS[result.verdict])}</StatusBadge>
          </p>
          <p className="text-muted-foreground">
            {result.actual === null ? t('No value yet') : amount(result.actual, result.unit)}{result.target === null ? '' : ` / ${amount(result.target, result.unit)}`}
            {result.due ? ` ${t('Due {n1}', { n1: day(result.due) })}` : ''}
          </p>
          <p className="text-muted-foreground">{result.why}</p>
          {result.verdict === 'met' ? null : (
            <p className="flex flex-wrap gap-x-4">
              <Link className={link} to={`/objectives?period=${period}`}>{t('Add a check-in')}</Link>
              <Link className={link} to={`/objectives?period=${period}`}>{t('Move the target date')}</Link>
              <Link className={link} to={`/projects/${projectId}/work`}>{t('Add a task that moves it')}</Link>
            </p>
          )}
        </div>
      ))}
    </section>
  )
}
