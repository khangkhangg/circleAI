import { expect, test } from 'bun:test'

test('the project tab row and New task button stay on the phone', async () => {
  const shell = await Bun.file(new URL('./AppShell.tsx', import.meta.url)).text()
  const at = shell.indexOf('<ProjectBar')
  // the wrapper that holds the project bar must not hide it below 768 px
  expect(shell.slice(shell.lastIndexOf('<div', at), at)).not.toContain('max-md:hidden')
})

test('a group header lets its chip wrap under the name on a phone', async () => {
  const lists = await Bun.file(new URL('../../features/circleai/components/lists.tsx', import.meta.url)).text()
  expect(lists).toContain('max-sm:flex-wrap')
})

test('on a phone the Home title takes two lines and the counts stack above the launch date', async () => {
  const name = await Bun.file(new URL('../../features/circleai/planning/ProjectName.tsx', import.meta.url)).text()
  expect(name).toContain('max-sm:line-clamp-2')
  const home = await Bun.file(new URL('../../features/circleai/home/HomePage.tsx', import.meta.url)).text()
  expect(home).toContain('max-sm:flex-col max-sm:items-start')
})

test('on a phone the objective row actions wrap under the title', async () => {
  const page = await Bun.file(new URL('../../features/circleai/planning/ObjectivesPage.tsx', import.meta.url)).text()
  expect(page).toContain('group flex max-sm:flex-wrap items-center')
  expect(page).toContain('min-w-0 flex-1 max-sm:basis-full')
})
