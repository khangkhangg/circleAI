import { t, tn } from '@/features/circleai/i18n'
import type { BadgeKind } from '../components/labels'
import type { ProjectFacts } from './api'
import { day } from './words'

type Flag = NonNullable<ProjectFacts['flags']>[number]
type Proposal = NonNullable<ProjectFacts['proposal']>

export const keyResultBadge = (state: string): BadgeKind =>
  state === 'on_track' ? 'on-track' : state === 'at_risk' ? 'at-risk' : state === 'achieved' || state === 'done' ? 'done' : state === 'missed' ? 'overdue' : 'not-started'

/** "Due Wed 2 Dec, 1 day late" or "Blocked by X". */
export const flagDetail = (flag: Flag) => flag.kind === 'blocked'
  ? (flag.waits_on ? t('Blocked by {n1}', { n1: flag.waits_on }) : t('Blocked'))
  : [flag.due ? t('Due {n1}', { n1: day(flag.due) }) : null, flag.days ? tn(flag.days, '{n1} day late', '{n1} days late', { n1: flag.days }) : null].filter(Boolean).join(', ')

export const moveLine = (proposal: Proposal) => proposal.was && proposal.due
  ? t('{name} moves from {n1} to {n2}.', { name: proposal.milestone, n1: day(proposal.was), n2: day(proposal.due) })
  : t('{name} gets a new date, {n2}.', { name: proposal.milestone, n2: proposal.due ? day(proposal.due) : '' })

export const attribution = (proposal: Proposal) => [proposal.speaker, proposal.meeting, day(proposal.at)].filter(Boolean).join(', ')
