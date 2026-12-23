import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

/** RF06: the At risk summary is at most 2 lines and the date note goes first, so the first objective stays near the toolbar. */
const source = readFileSync(new URL('./ObjectivesPage.tsx', import.meta.url), 'utf8')
const summary = source.slice(source.indexOf("<p className=\"line-clamp-2"), source.indexOf('</p>', source.indexOf("<p className=\"line-clamp-2")))

test('the At risk summary is clamped to 2 lines and carries the full text in its title', () => {
  expect(source).not.toContain('<p className="min-w-0 text-xl font-semibold">')
  expect(summary).toContain('line-clamp-2')
  expect(summary).toMatch(/title=\{`\$\{t\('At risk:'\)\} \$\{said\.risk\.map/)
  expect(summary).toContain('min-w-0')
})

test('the date note hides before the summary shrinks', () => {
  const note = source.slice(source.indexOf('{said.note ?'), source.indexOf('{said.note ?') + 220)
  expect(note).toContain('@max-[96rem]:hidden')
})
