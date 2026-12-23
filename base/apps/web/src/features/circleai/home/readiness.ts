import { t, tn } from '@/features/circleai/i18n'
import type { Quality } from '../release/api'

const READY_RATE = 90 // the same bar the service gate uses

/** The one line under "Release readiness": the counts, then what is red. */
export function readiness(quality: Quality): string {
  const { verdict, bugs, tests, requirements } = quality
  if (!verdict) return ''
  const build = tests?.build
  const head = (build ? t('Build {build}: ', { build }) : '')
    + t('{pass} of {total} checks pass', { pass: verdict.pass, total: verdict.total })
    + (verdict.fail ? t(', {fail} fail', { fail: verdict.fail }) : '') + '.'
  const red = [
    ...(['Sev1', 'Sev2'] as const).map((sev) => (bugs?.by_severity?.[sev] ? tn(bugs.by_severity[sev], '{count} {sev} bug open', '{count} {sev} bugs open', { sev }) : '')),
    tests?.blocked ? tn(tests.blocked, '{count} blocked test', '{count} blocked tests') : '',
    tests?.found && tests.pass_rate != null && tests.pass_rate < READY_RATE ? t('pass rate under {rate}%', { rate: READY_RATE }) : '',
    requirements?.uncovered ? tn(requirements.uncovered, '{count} requirement without a test', '{count} requirements without a test') : '',
  ].filter(Boolean).join(', ')
  return red ? `${head} ${red[0].toUpperCase()}${red.slice(1)}.` : head
}
