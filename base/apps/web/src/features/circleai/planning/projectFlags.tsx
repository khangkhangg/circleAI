import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { t, tn } from '@/features/circleai/i18n'
import type { ProjectFacts } from './api'

const QUIET = 'text-xs text-muted-foreground'

/** The quiet extra facts of a project: late work outside the milestone, blocking links, feeds, proposals. */
export function projectFlags(row: ProjectFacts, show: readonly ('late' | 'links' | 'feeds' | 'proposals')[]): ReactNode[] {
  const out: ReactNode[] = []
  if (show.includes('late') && row.other_late) out.push(<span key="late" className={QUIET}>{t('{n1} more late outside this milestone', { n1: row.other_late })}</span>)
  if (show.includes('links') && row.link_blocked) out.push(<span key="links" className={QUIET}>{t('Blocked by links: {n1}', { n1: row.link_blocked })}</span>)
  if (show.includes('feeds') && row.feeds_at_risk) out.push(<span key="feeds" className={QUIET}>{t('Feeds an at-risk key result')}</span>)
  if (show.includes('proposals') && row.proposals_waiting) {
    out.push(<Link key="proposals" to="/inbox?tab=decide" onClick={(event) => event.stopPropagation()} className={`${QUIET} hover:text-foreground hover:underline touch:inline-flex touch:min-h-11 touch:items-center`}>{tn(row.proposals_waiting, '{count} proposal waiting', '{count} proposals waiting')}</Link>)
  }
  return out
}
