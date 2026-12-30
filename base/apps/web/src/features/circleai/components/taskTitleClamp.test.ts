import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

test('a task title stays on one line so every work row has the same height', () => {
  const lists = readFileSync(new URL('./lists.tsx', import.meta.url), 'utf8')
  expect(lists).toContain('min-w-12 max-w-full truncate')
  expect(lists).not.toContain('line-clamp-2')
})
