import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const MAX_MISSING = 0 // ratchet: set to the current count, may only go down
const dir = import.meta.dir
const SRC = join(dir, '..')
const unescape = (s: string) => s.replace(/\\(.)/g, '$1')

const keys = [...readFileSync(join(dir, 'vi.ts'), 'utf8').matchAll(/^ {2}(['"])((?:\\.|(?!\1).)*)\1\s*:/gm)].map((m) => unescape(m[2]))

test('every vi.ts key is unique', () => {
  const seen = new Set<string>()
  const dup = keys.filter((k) => (seen.has(k) ? true : (seen.add(k), false)))
  expect(keys.length).toBeGreaterThan(1000)
  expect(dup).toEqual([])
})

test('plain t() strings in planning and docs are in vi.ts (ratchet)', () => {
  const have = new Set(keys)
  const missing = new Set<string>()
  let seen = 0
  for (const root of ['circleai/planning', 'docs']) {
    const base = join(SRC, root)
    for (const f of readdirSync(base, { recursive: true }) as string[]) {
      if (!/\.tsx?$/.test(f) || /\.test\./.test(f)) continue
      const text = readFileSync(join(base, f), 'utf8')
      for (const m of text.matchAll(/\bt\(\s*(['"])((?:\\.|(?!\1).)*)\1/g)) {
        seen++
        const s = unescape(m[2])
        if (!have.has(s)) missing.add(s)
      }
    }
  }
  expect(seen).toBeGreaterThan(50)
  if (missing.size > MAX_MISSING) console.log([...missing].join('\n'))
  expect(missing.size).toBeLessThanOrEqual(MAX_MISSING)
})
