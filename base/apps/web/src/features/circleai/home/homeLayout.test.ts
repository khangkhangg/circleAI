import { expect, test } from 'bun:test'

const read = (name: string) => Bun.file(new URL(name, import.meta.url)).text()
const page = await read('./HomePage.tsx')
const scope = await read('./ScopeSection.tsx')
const lists = await read('../components/lists.tsx')

test('the progress bar is 240 px wide, not the full page', () => {
  expect(page).toContain('className="w-60"')
  expect(page).not.toMatch(/ProgressBar done=\{done\.length\}[^>]*className="w-full"/)
})

test('feature rows use the milestone grid, so their columns line up with the milestone rows', async () => {
  expect(page).toContain('ROW_GRID')
  expect(await read('./layout.ts')).toContain('grid-cols-(--milestone-columns)')
})

test('counts and secondary links are plain text with an underline on hover only', () => {
  for (const source of [page, scope, lists]) expect(source).not.toMatch(/text-primary underline/)
  expect(page).toContain('hover:underline')
})

test('the scope table has no stray "Change" heading and its group labels are h3', () => {
  expect(scope).not.toContain("t('Change')")
  expect(scope).toContain('<h3 className="text-sm font-medium text-muted-foreground">')
})

test('only the oldest overdue row keeps the red chip', () => {
  expect(page).toMatch(/index === 0 \? <StatusBadge kind="overdue">/)
})

test('the project name edits in place on the page heading', () => {
  expect(page).toContain('<ProjectName level="h1"')
})
