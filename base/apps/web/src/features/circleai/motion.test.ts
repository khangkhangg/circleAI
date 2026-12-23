import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    return entry.isDirectory() ? files(path) : /\.(tsx|css)$/.test(entry.name) && !/\.test\./.test(entry.name) ? [path] : []
  })

test('screens use the duration tokens, not raw times', () => {
  const raw = /(?:transition|animation)[^;\n]*\b\d*\.?\d+m?s\b|duration-\[/
  const bad = files(import.meta.dir).filter((file) => raw.test(readFileSync(file, 'utf8')))
  expect(bad).toEqual([])
})

test('list columns glide and the progress bar uses a token', () => {
  const css = readFileSync(join(import.meta.dir, '../../index.css'), 'utf8')
  expect(css).toMatch(/grid-cols-'\] \{\s*transition: grid-template-columns var\(--dur-base\)/)
  expect(css).toContain('--animate-progress')
})

test('reduced motion stops the skeleton pulse and the progress bar', () => {
  const css = readFileSync(join(import.meta.dir, '../../index.css'), 'utf8')
  const block = css.slice(css.lastIndexOf('@media (prefers-reduced-motion: reduce)'))
  for (const name of ['.animate-pulse', '.animate-skeleton-in', '.animate-progress']) expect(block).toContain(name)
  expect(block).toContain('animation: none')
})


test('on a phone the Memory table keeps a fixed 48 px Count column so Kind and Count never overprint', async () => {
  const css = await Bun.file(new URL('../../index.css', import.meta.url)).text()
  expect(css).toMatch(/max-width: 40rem\)[^}]*--memory-columns: minmax\(0, 1fr\) 48px 96px/s)
})

test('the compact Work list gives the Due column 128 px so a Vietnamese date stays on one line', async () => {
  const css = await Bun.file(new URL('../../index.css', import.meta.url)).text()
  expect(css).toContain('--work-columns: 44px minmax(0, 1fr) 128px')
})

test('reduced motion drops every enter animation and transition, so panels, dialogs, toasts and menus appear in place', () => {
  const css = readFileSync(join(import.meta.dir, '../../index.css'), 'utf-8')
  const block = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'))
  const rule = block.slice(0, block.indexOf('\n  }'))
  expect(rule).toContain('animation: none !important')
  expect(rule).toContain('transition: none !important')
})

test('the Reduce motion class mirrors the media query, and motion-ok turns the system rule off', () => {
  const css = readFileSync(join(import.meta.dir, '../../index.css'), 'utf-8')
  expect(css).toContain(':root:not(.motion-ok) *')
  expect(css).toMatch(/:root\.reduce-motion \*::after \{\s*animation: none !important;/)
})

test('motion tokens are 120, 170 and 250 ms, and Reduce motion drops the press scale', () => {
  const css = readFileSync(join(import.meta.dir, '../../index.css'), 'utf-8')
  for (const token of ['--dur-fast: 120ms', '--dur-base: 170ms', '--dur-slow: 250ms']) expect(css).toContain(token)
  expect(css.slice(css.lastIndexOf('@media (prefers-reduced-motion: reduce)'))).toBeTruthy()
  expect(css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'), css.indexOf('/* Reduce motion set to On'))).toContain('scale: none !important')
  expect(readFileSync(join(import.meta.dir, '../../components/ui/checkbox.tsx'), 'utf-8')).toContain('animate-tick')
})
