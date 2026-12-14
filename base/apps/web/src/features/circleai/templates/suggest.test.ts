import { expect, test } from 'bun:test'
import { suggestPreset } from './suggest'

test('a whole word in the name points to a preset', () => {
  expect(suggestPreset('Lumen security review')).toEqual({ preset: 'Audit or compliance review', word: 'security review' })
  expect(suggestPreset('Showcase site')).toBeUndefined()
})
