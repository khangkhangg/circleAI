import { readFileSync } from 'node:fs'
import { expect, test } from 'bun:test'

const page = readFileSync(new URL('./ObjectivesPage.tsx', import.meta.url), 'utf8')
const okr = readFileSync(new URL('../components/okr.tsx', import.meta.url), 'utf8')
const css = readFileSync(new URL('../../../index.css', import.meta.url), 'utf8')

// How 768 was reasoned: the header, the objective rows and the key result rows each end in [owner cell][w-control][w-control].
// If the three owner cells share one class and the last kr-cols track is that cell's width (4.5rem = w-18), with no right
// padding on the grid, the avatars share one x at every width. At 768 the grid used to need more than its box (9rem name,
// 11.5rem actual), so the key result rows were pushed 20 px right of the objective rows. The narrow template now sums
// to 488 px of tracks, which fits the 508 px a 44rem container (768 with the rail) leaves with 44 px touch controls.
test('header, objective rows and key result rows share one owner cell class', () => {
  expect(okr).toContain("export const OWNER_CELL = 'w-18 shrink-0'")
  expect(okr).toContain("cn(OWNER_CELL, 'flex items-center gap-2')")
  expect(page).toContain("cn(OWNER_CELL, 'truncate')")
  expect(page).toContain('data-col="owner" className={OWNER_CELL}')
  expect(page).not.toMatch(/const OWNER_CELL/)
})

test('every kr-cols template ends in the owner cell width and the rows have no right padding', () => {
  const rules = css.match(/--kr-columns: [^;]*;/g)!
  expect(rules.length).toBe(4)
  for (const rule of rules) expect(rule).toMatch(/ 4\.5rem;$/)
  expect(page).toContain('pl-2 py-1 text-sm font-medium')
  expect(okr).toContain("'grid-cols-1 gap-1 pl-2 py-0'")
})
