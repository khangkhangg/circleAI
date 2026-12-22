import { expect, test } from 'bun:test'

// The Objectives rows are clickable names. On touch each needs a 44 px hit area (Playwright recheck 22 Dec).
const source = (path: string) => Bun.file(new URL(path, import.meta.url)).text()

test('the name buttons of objective rows, key result rows and the risk list get a 44 px touch height', async () => {
  const okr = await source('../components/okr.tsx')
  const names = okr.split('\n').filter((line) => /<button type="button"/.test(line) && /font-medium|items-start w-48|font-semibold/.test(line))
  expect(names.length).toBeGreaterThanOrEqual(3)
  for (const line of names) expect(line).toContain('touch:min-h-11')
  expect(await source('./ObjectivesPage.tsx')).toContain('underline-offset-2 hover:underline touch:inline-flex touch:min-h-11 touch:items-center')
})
