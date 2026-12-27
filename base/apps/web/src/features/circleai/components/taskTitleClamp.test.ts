import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

test('a clamped phone title has no padding for a third line to show in', () => {
  const lists = readFileSync(new URL('./lists.tsx', import.meta.url), 'utf8')
  expect(lists).toContain('touch:my-3 max-md:min-w-0 max-md:line-clamp-2')
  expect(lists).not.toContain('touch:py-3 max-md:min-w-0 max-md:line-clamp-2')
})
