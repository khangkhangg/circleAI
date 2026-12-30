import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

// Ratchet: small (h-6, h-7, size-6) Buttons with no `touch:` size must not grow. Fix one, lower the number.
const MAX = 10
const SMALL = /\b(h-6|h-7|size-6)\b/
const found: string[] = []
const root = join(import.meta.dir, '..')
for (const f of readdirSync(root, { recursive: true }) as string[]) {
  if (!/\.tsx$/.test(f) || /\.test\./.test(f)) continue
  const text = readFileSync(join(root, f), 'utf8')
  for (const m of text.matchAll(/<(?:Button|IconButton)\b(?:=>|[^>])*?>/gs)) {
    const tag = m[0]
    if (SMALL.test(tag) && !/touch:/.test(tag)) found.push(f.replaceAll('\\', '/'))
  }
}

test('small Buttons without a touch: size do not grow', () => {
  if (found.length > MAX) console.log(found.join('\n'))
  expect(found.length).toBeLessThanOrEqual(MAX)
})
