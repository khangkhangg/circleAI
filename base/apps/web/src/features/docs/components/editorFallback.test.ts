import { expect, test } from 'bun:test'

const source = await Bun.file(new URL('./DocEditor.tsx', import.meta.url)).text()
const css = await Bun.file(new URL('../../../index.css', import.meta.url)).text()

test('the editor fallback holds the editor height and draws blocks, so the page does not jump when it loads', () => {
  const fallback = source.slice(source.indexOf('const editorSpinner'), source.indexOf('What the docs page needs'))
  expect(fallback).toContain('min-h-[60vh]')
  expect(fallback).toContain('data-testid="editor-loading"')
  expect(fallback).toContain('animate-skeleton-in')
  expect(fallback.match(/'w-[^']+'/g)?.length).toBeGreaterThanOrEqual(5)
})

test('Inter has a fallback font cut to its metrics', () => {
  expect(css).toMatch(/@font-face\s*{[^}]*'Inter Fallback'[^}]*size-adjust: 107%[^}]*ascent-override: 90%[^}]*descent-override: 22\.4%[^}]*line-gap-override: 0%/)
  expect(css).toMatch(/--font-ui: [^;]*'Inter Variable', 'Inter', 'Inter Fallback'/)
})
