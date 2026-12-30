import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

// Status names are sentence case ("In progress"), never Title Case ("In Progress").
const read = (p: string) => readFileSync(join(import.meta.dir, p), 'utf8')

test('default status names in taskMeta.ts are sentence case', () => {
  const names = [...read('../tasks/taskMeta.ts').matchAll(/name: '([^']+)'/g)].map((m) => m[1])
  expect(names.length).toBeGreaterThan(3)
  const bad = names.filter((n) => n.split(' ').slice(1).some((w) => /^[A-Z][a-z]/.test(w)))
  expect(bad).toEqual([])
})

test('no Title Case status label in circleai source', () => {
  const TITLE = /(['"`>])(In Progress|To Do|Not Started|In Review|On Hold)\1?(?=['"`<])/
  const files = (readdirSync(import.meta.dir, { recursive: true }) as string[])
    .filter((f) => /\.tsx?$/.test(f) && !/\.test\./.test(f))
    .map((f) => f.replaceAll('\\', '/'))
  const found = files.filter((f) => TITLE.test(read(f)))
  expect(found).toEqual([])
})
