import { expect, test } from 'bun:test'

// UE13 part 2: controls on /projects keep a 44 px hit area on a phone (Pi check 30 Dec).
const source = (path: string) => Bun.file(new URL(path, import.meta.url)).text()

test('sort headers and timeline rows carry the touch height', async () => {
  expect(await source('./ProjectsPage.tsx')).toContain('text-left touch:min-h-11 ${focusRing} ${width}')
  expect(await source('./PortfolioTimeline.tsx')).toContain('min-w-0 flex-1 touch:min-h-11')
})

test('the status badge tip trigger in a project row grows to the control height on touch', async () => {
  const css = await source('../../../index.css')
  expect(css).toMatch(/\(any-pointer: coarse\)[^{]*\{\s*\[data-project-row\] \[tabindex='0'\][^}]*min-height: var\(--control-h\)/)
})

test('the status badge has a 44 px hit area on touch and below 1200 px, whatever the pointer', async () => {
  const okr = await source('../components/okr.tsx')
  const tip = okr.match(/<span tabIndex=\{0\} className=\{cn\("([^"]*)"/)?.[1] ?? okr.match(/<span tabIndex=\{0\} className=\{cn\('([^']*)'/)?.[1] ?? 'missing'
  expect(tip).toContain('relative')
  expect(tip).toContain('after:absolute')
  expect(tip).toContain('after:-inset-3')
})

test('the Projects header chips and lead avatars keep a 44 px target on touch', async () => {
  expect(await source('./ObjectiveChips.tsx')).toContain('h-7 shrink-0 touch:h-control')
  expect(await source('./LeadStack.tsx')).toContain('touch:after:-inset-2')
})
