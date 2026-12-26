import { expect, test } from 'bun:test'
import { tileInk } from './Rail'

test('tile text flips to near-black on light colours', () => {
  expect(tileInk('hsl(50 55% 40%)')).toBe('text-neutral-950')
  expect(tileInk('#fde047')).toBe('text-neutral-950')
  expect(tileInk('#5e6ad2')).toBe('text-white')
  expect(tileInk('hsl(215 55% 40%)')).toBe('text-white')
})
