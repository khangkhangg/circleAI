import { t, tn, lazy } from '@/features/circleai/i18n'
import type { CheckIn, KeyResult } from './api'

export const CONFIDENCE: Record<NonNullable<CheckIn['confidence']>, string> = lazy(() => ({
  on_track: t('On track'), at_risk: t('At risk'), off_track: t('Off track'),
}))

/** One muted line about a key result: what the owner says, a gap with the numbers, and a quiet spell. */
export const followNote = (result: KeyResult): string => [
  result.confidence ? t('Owner says: {word}', { word: CONFIDENCE[result.confidence] }) : '',
  result.gap ? t('Differs from the numbers') : '',
  result.quiet_days == null ? '' : tn(result.quiet_days, 'No check-in for {count} day', 'No check-in for {count} days'),
].filter(Boolean).join(' · ')
