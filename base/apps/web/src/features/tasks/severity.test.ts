import { expect, test } from 'bun:test'
import type { TaskField } from '@orbit/api/generated/types.gen'
import { addedSeverity, chipSeverity, labelsFollowingField, labelsWithSeverity, severityFromField, severityToSync, withoutSevLabels } from './severity'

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

test('with the Severity field the Sev labels are hidden from the Labels row', () => {
  expect(withoutSevLabels(labels).map((label) => label.name)).toEqual(['Bug'])
})

test('a task whose Sev label and field disagree gets the label of the field, and one that agrees is left alone', () => {
  expect(labelsFollowingField(labels, ['l-Bug', 'l-Sev2'], 'Sev3')).toEqual(['l-Bug', 'l-Sev3'])
  expect(labelsFollowingField(labels, ['l-Bug', 'l-Sev3'], 'Sev3')).toBeNull()
  expect(labelsFollowingField(labels, ['l-Bug', 'l-Sev2'], null)).toBeNull()
})

test('an empty Severity field takes the Sev label of the task, once', () => {
  const wide = { id: 'f', name: 'Severity', options: [{ id: 'o2', name: 'Sev2' }, { id: 'o3', name: 'Sev3' }] } as unknown as TaskField
  expect(severityToSync([wide], [], ['Bug', 'Sev2'])).toEqual({ fieldId: 'f', optionId: 'o2' })
  expect(severityToSync([wide], [{ field_id: 'f', value: 'o3' }], ['Bug', 'Sev2'])).toBeNull()
  expect(severityToSync([wide], [], ['Bug'])).toBeNull()
  expect(severityToSync([], [], ['Sev2'])).toBeNull()
})
