import { readFileSync } from 'node:fs'
import { expect, test } from 'bun:test'

const page = readFileSync(new URL('./ObjectivesPage.tsx', import.meta.url), 'utf8')
const css = readFileSync(new URL('../../../index.css', import.meta.url), 'utf8')

test('the objective row owner cell is as wide as the header owner track plus its padding', () => {
  expect(page).toContain("OWNER_CELL = 'w-18 shrink-0'")
  expect(page).toContain('data-col="owner" className={OWNER_CELL}')
  // w-18 is 4.5rem: the last kr-cols track (4rem) and the px-2 (0.5rem) of the header
  expect(css.match(/\.kr-cols \{ --kr-columns: [^;]*\s4rem;/)).not.toBeNull()
})
