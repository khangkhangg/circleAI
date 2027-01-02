import { expect, test } from 'bun:test'

const read = (name: string) => Bun.file(new URL(name, import.meta.url)).text()
const page = await read('./HomePage.tsx')
const scope = await read('./ScopeSection.tsx')
const lists = await read('../components/lists.tsx')

test('the progress bar fills the width under the count, with the launch date on the right of the count', () => {
  expect(page).toMatch(/ProgressBar done=\{counted\.done\}[^>]*fill plain className="w-full"/)
  expect(page).toContain('justify-between gap-4')
})

test('feature rows use the milestone grid, so their columns line up with the milestone rows', async () => {
  expect(page).toContain('ROW_GRID')
  expect(await read('./layout.ts')).toContain('grid-cols-(--milestone-columns)')
})

test('counts and secondary links are plain text with an underline on hover only', async () => {
  for (const source of [page, scope, lists]) expect(source).not.toMatch(/text-primary underline/)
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
  expect(css).toContain('@custom-variant narrow-list (@container work (width < 48rem))')
  const features = page.slice(page.indexOf('group.features.map'))
  expect(features).toContain("cn(ROW_BLEED, 'flex min-h-row items-center gap-2 border-b")
  expect(features).toContain('<span aria-hidden className={SLOT} />')
  expect(features).toContain('pl-6')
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

test('the launch date on the right of the header is set like the count: 16 px semibold', () => {
  expect(page).toContain('<p className="shrink-0 text-lg leading-6 font-semibold">')
})

test('the count of feature and milestone rows is right aligned in a fixed cell', async () => {
  const lists = await read('../components/lists.tsx')
  expect(page).toContain('w-16 shrink-0 text-right')
  expect(lists).toContain('w-16 shrink-0 text-right tabular-nums')
})

test('Final finding and Scope headers use the shared section head with no extra gap', async () => {
  const finding = await read('../planning/FinalFinding.tsx')
  const scope = await read('./ScopeSection.tsx')
  expect(finding).toContain('<div className={SECTION_HEAD}><SectionTitle')
  expect(finding).not.toContain('flex flex-col gap-2')
  expect(scope).toContain("cn(SECTION_HEAD, 'flex-wrap')")
})

test('a key result is one row on the row height with its actions in the menu', async () => {
  const finding = await read('../planning/FinalFinding.tsx')
  expect(finding).toContain('min-h-row')
  expect(finding).not.toContain('opacity-0')
})

test('the Slipping status control takes the 24 px slot so names sit 32 px in, like milestone names', () => {
  expect(page).toContain('<StatusButton status={statusOf(task, work.statuses)} className={SLOT} />')
})

test('header, milestone, feature and key result bars share one 8 px bar, and the loading skeleton has the same size', () => {
  expect(page).toContain('count={false} fill plain className="w-full"')
  expect(page).toContain("<Bar className={cn('h-2', BAR_WIDTH)} />")
  expect(page).not.toContain('h-10 w-full')
})

test('Home shows no On track chip in the header and keeps the Proposed chip under Needs a decision', () => {
  expect(page).not.toContain("state.atRisk ? 'at-risk' : 'on-track'")
  expect(page).toContain('<StatusBadge kind="proposed" />')
})

test('the section title is 24 px high so every header stays 32 px with its 8 px padding', async () => {
  expect(await read('../components/SectionTitle.tsx')).toContain('text-lg leading-6 font-semibold')
  expect(await read('./layout.ts')).toContain("SECTION_HEAD = 'flex min-h-8 items-center gap-3 pb-2'")
  for (const source of [page, await read('./ScopeSection.tsx'), await read('../planning/FinalFinding.tsx'), await read('../planning/ValueSection.tsx')]) {
    expect(source).not.toMatch(/SECTION_HEAD[^\n]*(size-control|h-8|h-10|min-h-control)/)
  }
})

test('Objectives and value shows Serves with the shared link chips and has no top border of its own', async () => {
  const value = await read('../planning/ValueSection.tsx')
  expect(value).toContain('<ServeChips quiet serves={row.serves}')
  expect(value).not.toContain('border-t')
})

test('Objectives and value rows use the same bleed and a 24 px Details button as the Milestones section', async () => {
  const value = await read('../planning/ValueSection.tsx')
  expect(value).toContain("cn(ROW_BLEED, 'flex min-h-row items-center gap-3 border-b border-border')")
  expect(value).toContain('size="xs" className="ml-auto px-0')
  expect(value).not.toContain('px-3')
})

test('nothing inside a section header row is taller than 24 px, so every header is 32 px', async () => {
  const files = [page, await read('./ScopeSection.tsx'), await read('../planning/FinalFinding.tsx'), await read('../planning/ValueSection.tsx')]
  let heads = 0
  for (const source of files) {
    for (const match of source.matchAll(/<div className=\{(?:cn\()?SECTION_HEAD[^>]*>/g)) {
      heads += 1
      const inner = source.slice(match.index!, source.indexOf('</div>', match.index!))
      expect(inner).not.toMatch(/(?<!touch:)(size-control|\bh-8\b|min-h-control|\bh-9\b|\bh-10\b|\bpy-2\b)/)
      for (const button of inner.matchAll(/<Button[^>]*>/g)) expect(button[0]).toContain('size="xs"')
    }
  }
  expect(heads).toBeGreaterThanOrEqual(7)
})


test('Final finding rows use the milestone grid, so names, dates, bars and chips line up (HM03)', async () => {
  const finding = await read('../planning/FinalFinding.tsx')
  for (const cell of ['ROW_GRID', 'MILESTONE_DATE_CELL', 'MILESTONE_BAR_CELL', 'MILESTONE_CHIP_CELL', 'SLOT']) expect(finding).toContain(cell)
  expect(finding).not.toContain('w-36')
})

test('the headline and the launch line are 16 px, and every section note shares one class (HM04, HM05)', async () => {
  const finding = await read('../planning/FinalFinding.tsx')
  expect(page).not.toContain('text-xl font-semibold tabular-nums')
  expect(page).toContain('SECTION_NOTE')
  expect(finding).toContain('SECTION_NOTE')
})

test('Home and Scope use the page width and side padding of the other project pages', async () => {
  const scope = await read('./ScopePage.tsx')
  for (const source of [page, scope]) expect(source).not.toContain('max-w-240')
  const projects = await read('../planning/ProjectsPage.tsx')
  for (const source of [page, scope, projects]) expect(source).toMatch(/px-6/)
})
