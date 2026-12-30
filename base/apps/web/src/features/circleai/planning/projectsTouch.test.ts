import { expect, test } from 'bun:test'

// UE13 part 2: controls on /projects keep a 44 px hit area on a phone (Pi check 30 Dec).
const source = (path: string) => Bun.file(new URL(path, import.meta.url)).text()

test('sort headers and timeline rows carry the touch height', async () => {
  expect(await source('./ProjectsPage.tsx')).toContain('text-left touch:min-h-11 ${width}')
  expect(await source('./PortfolioTimeline.tsx')).toContain('min-w-0 flex-1 touch:min-h-11')
})

test('the status badge tip trigger in a project row grows to the control height on touch', async () => {
  const css = await source('../../../index.css')
  expect(css).toMatch(/\(any-pointer: coarse\)[^{]*\{\s*\[data-project-row\] \[tabindex='0'\][^}]*min-height: var\(--control-h\)/)
})
