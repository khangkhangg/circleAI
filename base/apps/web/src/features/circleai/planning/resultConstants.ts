import type { BadgeKind } from '../components/labels'
import { lazy, t } from '@/features/circleai/i18n'
import type { KeyResult } from './api'

// a result with no target has nothing to be on track for, so it gets no badge
export const BADGE: Partial<Record<KeyResult['state'], [BadgeKind, string]>> = lazy(() => ({
  not_started: ['not-started', t('Not started')], no_value: ['todo', 'No value yet'], done: ['done', t('Done')],
  on_track: ['on-track', t('On track')], at_risk: ['at-risk', t('At risk')], achieved: ['done', 'Achieved'], missed: ['declined', 'Missed'],
}))
export const UNITS: [string, string][] = lazy(() => ([['number', 'Number'], ['percent', 'Percent'], ['money', t('Money')], ['done', 'Done or not']]))
export const HOWS: [string, string][] = lazy(() => ([['typed', t('Typed')], ['project', 'Tasks done in a project'], ['milestone', 'Tasks done in a milestone'], ['on_time', 'Milestones done by their date'], ['bugs', 'Open bugs in a project'], ['sum', 'Sum of its quarter key results']]))
/** The goal kind a team may put on a key result. The tag is shown as it is, never turned into a hidden scale. */
export const TAG: Record<'committed' | 'stretch', string> = lazy(() => ({ committed: t('Committed'), stretch: t('Stretch') }))
