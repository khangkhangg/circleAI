import { expect, test } from 'bun:test'

test('the page title sits 8 px above the first heading', async () => {
  const source = await Bun.file(new URL('./DocEditor.tsx', import.meta.url)).text()
  expect(source).toContain('mb-2 h-auto w-full rounded-none')
  expect(source).not.toContain('mb-5 h-auto w-full rounded-none')
})

test('the page title is 24 px on a phone and wraps to two lines', async () => {
  const source = await Bun.file(new URL('./DocEditor.tsx', import.meta.url)).text()
  expect(source).toContain('doc-title')
  expect(await Bun.file(new URL('../../../index.css', import.meta.url)).text()).toContain('font-size: 24px !important;')
  expect(source).toContain('<Textarea')
  expect(source).not.toContain('max-[899px]:text-xl!')
})

test('a teamspace name keeps room on a narrow tree while its Default badge shrinks', async () => {
  const source = await Bun.file(new URL('./DocTree.tsx', import.meta.url)).text()
  expect(source).toContain('<span className="min-w-20 truncate">{teamspace.name}</span>')
  expect(source).not.toContain('className="shrink-0 rounded-sm bg-muted px-1 text-xs leading-4')
})

test('the page title keeps a line height of 1.25 over the Textarea text-base line height', async () => {
  const css = await Bun.file(new URL('../../../index.css', import.meta.url)).text()
  expect(css).toMatch(/@utility doc-title \{[^}]*line-height: 1.25 !important;/)
})

test('closing the page link dialog puts the caret back in the editor', async () => {
  const source = await Bun.file(new URL('./DocEditor.tsx', import.meta.url)).text()
  expect(source).toMatch(/setLinkKind\(null\)\r?\n\s*\/\/[^\r\n]*\r?\n\s*requestAnimationFrame\(\(\) => editorRef\.current\?\.focus\(\)\)/)
})

test('the title box grows with its text and a phone never scrolls inside it', async () => {
  const source = await Bun.file(new URL('./DocEditor.tsx', import.meta.url)).text()
  expect(source).toContain('el.style.height = `${el.scrollHeight}px`')
  expect(source).not.toContain('max-h-[5em]')
})
