import { expect, test } from 'bun:test'
import type { Quality } from '../release/api'
import { readiness } from './readiness'

const quality = {
  bugs: { by_severity: { Sev1: 0, Sev2: 2, Sev3: 3, Sev4: 1 } },
  tests: { found: true, build: '119', pass_rate: 85, blocked: 1 },
  requirements: { total: 5, covered: 3, uncovered: 2 },
  verdict: { state: 'not_ready', pass: 1, total: 7, fail: 4, wait: 2 },
} as unknown as Quality

test('the line names the build, the counts and what is red', () => {
  expect(readiness(quality)).toBe('Build 119: 1 of 7 checks pass, 4 fail. 2 Sev2 bugs open, 1 blocked test, pass rate under 90%, 2 requirements without a test.')
})

test('with no build and nothing red the line is only the counts', () => {
  const clean = { ...quality, bugs: { by_severity: {} }, tests: { found: false }, requirements: { total: 0, covered: 0, uncovered: 0 }, verdict: { pass: 3, total: 3, fail: 0, wait: 0 } } as unknown as Quality
  expect(readiness(clean)).toBe('3 of 3 checks pass.')
})
