// UL10 to UL23: source and stylesheet rules that a browser test showed breaking (no DOM needed).
import { expect, test } from 'bun:test'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const src = join(import.meta.dir, '../..')
const css = readFileSync(join(src, 'index.css'), 'utf8').replace(/\r\n/g, '\n')

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return sources(path)
    return /\.tsx?$/.test(name) && !name.includes('.test.') ? [path] : []
  })
}

test('table borders use the border token, not #ddd, and the grips are 24 px (44 on touch)', () => {
  expect(css).toContain("[data-content-type='table'] :is(td, th) {\n  border-color: var(--border);")
  expect(css).toMatch(/\.bn-table-handle \{[^}]*min-width: 24px;[^}]*min-height: 24px;/)
  expect(css).toMatch(/any-pointer: coarse\) \{\s*\[data-slot='page-editor'\] \.bn-table-handle \{\s*min-width: 44px;\s*min-height: 44px;/)
})

test('docs chips are at least 12 px and transitions use the duration token', () => {
  const skip = ['CommentsPanel', 'PageHistoryPane', join('docs', 'comments')]
  for (const file of sources(join(src, 'features/docs')).filter((path) => !skip.some((part) => path.includes(part)))) {
    const text = readFileSync(file, 'utf8')
    expect(text.includes('text-[0.625rem]'), `${file} has a 10 px label`).toBe(false)
    expect(/duration-(150|\[\d+ms\])/.test(text), `${file} has a raw duration`).toBe(false)
  }
})

test('the page body never shows an empty sideways scrollbar, and its title keeps its size on touch', () => {
  const editor = readFileSync(join(src, 'features/docs/components/DocEditor.tsx'), 'utf8')
  expect(editor).toContain("'min-h-0 flex-1 overflow-x-hidden overflow-y-auto'")
  expect(editor).toContain('text-3xl touch:text-3xl')
})
