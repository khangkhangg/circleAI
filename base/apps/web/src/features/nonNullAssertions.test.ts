import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

// The production build uses the React Compiler, which hoists reads like `current!.id` out of handlers to
// render time, so they throw when the value is null. Tests do not run the compiler, so scan the source.
// Use `?.` or a guard. A reviewed line may go in nonNullAllowlist.txt as `path :: trimmed line`.
const hit = /[\w)\]]!\.[A-Za-z_]/
const allowed = new Set(
  readFileSync(join(import.meta.dir, 'nonNullAllowlist.txt'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')),
)

test('no non-null assertion followed by a property read in components', () => {
  const found: string[] = []
  const files = readdirSync(import.meta.dir, { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.tsx') && !f.includes('.test.'))
    .map((f) => f.replaceAll('\\', '/'))
  for (const file of files) {
    for (const line of readFileSync(join(import.meta.dir, file), 'utf8').split('\n')) {
      const key = `${file} :: ${line.trim()}`
      if (hit.test(line) && !allowed.has(key)) found.push(key)
    }
  }
  expect(found).toEqual([])
})
