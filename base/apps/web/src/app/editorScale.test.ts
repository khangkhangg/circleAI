import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const css = readFileSync(join(import.meta.dir, '..', 'index.css'), 'utf8')
const level = (profile: string, n: number) => {
  const found = new RegExp(`\\[data-slot='page-editor'\\]${profile} \\[data-content-type='heading'\\]\\[data-level='${n}'\\] \\{ --level: ([\\d.]+)em`).exec(css)
  return Number(found?.[1])
}

test('headings in a task description are larger than the 16 px body', () => {
  expect(level("\\[data-profile='task'\\]", 3)).toBeGreaterThan(1)
  expect(level("\\[data-profile='task'\\]", 2)).toBeGreaterThan(level("\\[data-profile='task'\\]", 3))
})

test('headings in a document are larger than the body', () => {
  expect(level('', 3)).toBeGreaterThan(1)
})

test('inline code in the editor has a background', () => {
  expect(css).toMatch(/\[data-style-type='code'\] \{\s+background: var\(--sunken\)/)
})
