import { expect, test } from 'bun:test'
import type { TaskField } from '@orbit/api/generated/types.gen'
import { addedSeverity, chipSeverity, labelsWithSeverity, severityFromField } from './severity'

const labels = ['Bug', 'Sev1', 'Sev2', 'Sev3'].map((name) => ({ id: `l-${name}`, name }))
const field = { id: 'f', name: 'Severity', options: [{ id: 'o3', name: 'Sev3' }] } as unknown as TaskField

test('the Severity field gives the name, a missing value gives null', () => {
  expect(severityFromField([field], [{ field_id: 'f', value: 'o3' }])).toBe('Sev3')
  expect(severityFromField([field], [])).toBeNull()
  expect(severityFromField(undefined, undefined)).toBeNull()
})

test('a label Sev2 and a field Sev3 end as one Sev3 label', () => {
  expect(labelsWithSeverity(labels, ['l-Bug', 'l-Sev2'], 'Sev3')).toEqual(['l-Bug', 'l-Sev3'])
  expect(labelsWithSeverity(labels, ['l-Bug', 'l-Sev2'], null)).toEqual(['l-Bug'])
})

test('adding a Sev label is found, other changes are not', () => {
  expect(addedSeverity(labels, ['l-Bug'], ['l-Bug', 'l-Sev2'])).toBe('Sev2')
  expect(addedSeverity(labels, ['l-Sev2'], ['l-Sev2', 'l-Bug'])).toBeNull()
})

test('the chip follows the field over a Sev2 label, and the label when the field is empty', () => {
  expect(chipSeverity([field], [{ field_id: 'f', value: 'o3' }], labels, ['l-Sev2'])).toBe('Sev3')
  expect(chipSeverity([field], [], labels, ['l-Sev2'])).toBe('Sev2')
  expect(chipSeverity([field], [], labels, ['l-Bug'])).toBeUndefined()
})
