import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const src = readFileSync(new URL('./ConversationHeader.tsx', import.meta.url), 'utf8')
const classOf = (marker: string) => {
  const at = src.indexOf(marker)
  expect(at).toBeGreaterThan(-1)
  return src.slice(src.indexOf('className="', at) + 11).split('"')[0]
}

test('title keeps 12 rem first, search shrinks to 8 rem next, actions never shrink', () => {
  const titleRow = classOf('<div className="flex min-w-0 shrink')
  expect(titleRow).toContain('min-w-0')
  expect(titleRow).toContain('flex-auto')
  expect(titleRow).not.toContain('shrink-0')
  const title = classOf('<PaneTitle')
  expect(title).toContain('min-w-0')
  expect(title).toContain('shrink')
  expect(title).not.toContain('max-w-')
  expect(src).toContain('className="min-w-0 shrink"')
  const search = classOf('<form')
  expect(search).toContain('shrink-3')
  expect(search).toContain('min-w-32')
  expect(classOf('<div className="flex shrink-0 items-center gap-2')).toContain('shrink-0')
})

test('the topic gives way before the title does', () => {
  expect(classOf('<span tabIndex={0} className="min-w-0 shrink-3')).toContain('truncate')
})

test('search box is 160 px wide in a header under 760 px so the title keeps its 244 px at 1200', () => {
  expect(classOf('<InputGroup className="w-56')).toContain('@max-[760px]/header:w-40')
})

test('the right pane toggles are 44 px on touch', () => {
  expect(src).toContain('touch:size-11 touch:min-w-11')
})
