import { expect, test } from 'bun:test'
import { missingKit, QUALITY_FIELDS, QUALITY_LABELS, QUALITY_STATUSES } from './qualityKit'

test('the kit has the three statuses, six labels and three fields of the QA plan', () => {
  expect(QUALITY_STATUSES.map((s) => [s.name, s.category])).toEqual([['In QA', 'started'], ['Reopened', 'started'], ['Verified', 'completed']])
  expect(QUALITY_LABELS.map((l) => l.name)).toEqual(['Bug', 'Sev1', 'Sev2', 'Sev3', 'Sev4', 'Requirement'])
  expect(QUALITY_FIELDS.map((f) => [f.name, f.kind])).toEqual([['Type', 'select'], ['Severity', 'select'], ['Found in build', 'text'], ['Environment', 'select']])
})

test('only what a project lacks is missing, by name and ignoring case', () => {
  expect(missingKit({ statuses: ['Todo'], labels: [], fields: [] }).statuses.length).toBe(3)
  const some = missingKit({ statuses: ['in qa'], labels: ['bug', 'SEV1'], fields: ['Severity'] })
  expect(some.statuses.map((s) => s.name)).toEqual(['Reopened', 'Verified'])
  expect(some.labels.map((l) => l.name)).toEqual(['Sev2', 'Sev3', 'Sev4', 'Requirement'])
  expect(some.fields.map((f) => f.name)).toEqual(['Type', 'Found in build', 'Environment'])
  const none = missingKit({ statuses: ['In QA', 'Verified', 'Reopened'], labels: ['Bug', 'Sev1', 'Sev2', 'Sev3', 'Sev4', 'Requirement'], fields: ['Type', 'Severity', 'Found in build', 'Environment'] })
  expect(none.statuses.length + none.labels.length + none.fields.length).toBe(0)
})
