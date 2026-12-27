import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

/** RF06: the At risk summary is at most 2 lines and the date note goes first, so the first objective stays near the toolbar. */
const source = readFileSync(new URL('./ObjectivesPage.tsx', import.meta.url), 'utf8')
const summary = source.slice(source.indexOf("<p className=\"line-clamp-1 @3xl:line-clamp-2"), source.indexOf('</p>', source.indexOf("<p className=\"line-clamp-1 @3xl:line-clamp-2")))

test('the At risk summary is clamped to 1 line in a narrow main column, 2 lines from 48rem, and carries the full text in its title', () => {
  expect(source).not.toContain('<p className="min-w-0 text-xl font-semibold">')
  expect(summary).toContain('line-clamp-1 @3xl:line-clamp-2')
  expect(summary).toMatch(/title=\{`\$\{t\('At risk:'\)\} \$\{said\.risk\.map/)
  expect(summary).toContain('min-w-0')
})

test('the date note is the quarter button title, not a line of its own', () => {
  expect(source).toContain('title={said.note || undefined}')
  expect(source).not.toContain('{said.note ?')
})

test('the summary is 13 px muted so the first key result stays near the toolbar', () => {
  expect(summary).toContain('text-sm text-muted-foreground')
})

test('the rows are 36 and 44 px tall including the border, 48 on touch', () => {
  expect(source).toContain('text-sm [--row-h:35px] touch:[--row-h:47px]')
  expect(source).toContain('[--row-h:43px] touch:[--row-h:47px]')
})

test('the page is the container, so the columns stay when the side panel opens', () => {
  expect(source).toContain('<div className="@container flex min-h-0 min-w-0 flex-1">')
  expect(source).not.toContain('data-objectives-main className="@container')
})
