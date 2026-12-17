import { expect, test } from 'bun:test'

const read = (name: string) => Bun.file(new URL(name, import.meta.url)).text()
const page = await read('./HomePage.tsx')
const scope = await read('./ScopeSection.tsx')
const lists = await read('../components/lists.tsx')

test('the progress bar fills the width under the count, with the launch date on the right of the count', () => {
  expect(page).toMatch(/ProgressBar done=\{done\.length\}[^>]*fill className="w-full"/)
  expect(page).toContain('justify-between gap-4')
})

test('feature rows use the milestone grid, so their columns line up with the milestone rows', async () => {
  expect(page).toContain('ROW_GRID')
  expect(await read('./layout.ts')).toContain('grid-cols-(--milestone-columns)')
})

test('counts and secondary links are plain text with an underline on hover only', async () => {
  for (const source of [page, scope, lists, await read('./ServeChips.tsx')]) expect(source).not.toMatch(/text-primary underline/)
  const finding = await read('../planning/FinalFinding.tsx')
  expect(finding).toContain("const link = 'text-sm text-primary hover:underline")
  expect(finding).not.toMatch(/['" ]underline['" ]/)
  expect(page).toContain('hover:underline')
})

test('the scope table has no stray "Change" heading and its group labels are h3', () => {
  expect(scope).not.toContain("t('Change')")
  expect(scope).toContain('<h3 className="text-sm font-medium text-muted-foreground">')
})

test('every overdue row has the red pill and a blocked row has the Blocked pill', () => {
  expect(page).toMatch(/days \? <StatusBadge kind="overdue">/)
  expect(page).toContain('<StatusBadge kind="blocked" />')
})

test('the project name edits in place on the page heading', () => {
  expect(page).toContain('<ProjectName level="h1"')
})

test('row menus share one right inset, and since rows start at the same left edge as the rest', async () => {
  expect(scope).toContain('className="mr-2 size-8')
  expect(page).toContain("const SINCE_ROW = ROW_BLEED +")
  expect(page).not.toMatch(/SINCE_ROW = [^\n]*px-2/)
})

test('slipping rows have the shared Actions menu and the same tracks as milestone rows', () => {
  const slipping = page.slice(page.indexOf("t('Slipping')"), page.indexOf("t('Milestones')"))
  expect(slipping).toContain('<ItemMenu')
  for (const label of ["t('Open')", "t('Open on Work')", "t('Copy link')"]) expect(slipping).toContain(label)
  for (const cell of ['DATE_CELL', 'MILESTONE_CHIP_CELL', 'ROW_GRID', 'ROW_BLEED']) expect(slipping).toContain(cell)
  expect(slipping).toContain("'min-w-0 truncate'")
})

test('the milestone columns are defined on :root, so every row grid on Home has them, and feature rows fill their wrapper', async () => {
  const css = await read('../../../index.css')
  expect(/:root\s*\{[^}]*--milestone-columns:/.test(css)).toBe(true)
  expect(css).toMatch(/\.work-list\s*\{\s*container:\s*work \/ inline-size/)
  expect(css).toContain('@custom-variant narrow-list (@container work (width < 56rem))')
  const features = page.slice(page.indexOf('group.features.map'))
  expect(features).toContain("cn(ROW_BLEED, 'flex min-h-row items-center gap-2 border-b")
  expect(features).toContain('<span aria-hidden className={SLOT} />')
  expect(features).toContain('pl-4')
  expect(features).toContain("cn(ROW_GRID, 'min-w-0 flex-1")
  expect(features).not.toContain('w-full border-b')
})

test('every section has one header line and every row is 40 px with its border inside', () => {
  expect(page.split('SECTION_HEAD').length - 1).toBeGreaterThanOrEqual(5)
  expect(page).not.toContain('items-baseline gap-3')
  expect(page).not.toContain('px-3 py-3')
  expect(page).not.toMatch(/cn\(ROW_GRID, [^)]*min-h-row/)
  expect(page.split("'flex min-h-row").length - 1).toBeGreaterThanOrEqual(3)
})
