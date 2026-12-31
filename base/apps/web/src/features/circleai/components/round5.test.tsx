import { afterEach, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { cleanup, render, screen } from '@testing-library/react'
import { FilterChips, Tabs } from './labels'
import { KeyResultRow } from './okr'
import { UnderlineTabs } from '../workload/UnderlineTabs'

afterEach(cleanup)
const src = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('the Actual track holds the number and the target slot, and the Owner track holds its header', () => {
  const css = src('../../../index.css')
  const lines = css.match(/--kr-columns: [^;]+;/g) ?? []
  expect(lines.length).toBe(4)
  for (const line of lines) {
    expect(line).toContain(line === lines[0] ? '10.5rem' : '11.5rem') // the narrow template trades 1rem of this track so it fits at 768
    expect(line).toMatch(/ 4.5rem;$/)
  }
})

test('a long Actual value is cut inside its own slot', () => {
  const { container } = render(<KeyResultRow name="k" owner="Me" actual="" onEdit={() => {}} />)
  const cell = container.querySelector('[data-col="actual"]')!
  expect(cell.className).toContain('min-w-0')
  expect(cell.querySelector('button')?.className).toContain('overflow-hidden')
})

test('the active tab scrolls into view in both tab strips and the strip keeps an end margin', () => {
  const seen: string[] = []
  Element.prototype.scrollIntoView = function (this: Element) { seen.push(this.textContent ?? '') }
  render(<Tabs tabs={[{ id: 'a', label: 'Alpha' }, { id: 'b', label: 'Beta' }]} value="b" />)
  expect(seen).toEqual(['Beta'])
  expect(screen.getByRole('tablist').className).toContain('pe-4')
  expect(screen.getByRole('tablist').className).toContain('min-w-0')
  cleanup()
  render(<UnderlineTabs label="T" tabs={[['a', 'Alpha'], ['b', 'Beta']]} value="a" onChange={() => {}} />)
  expect(seen).toEqual(['Beta', 'Alpha'])
  expect(screen.getByRole('tablist').className).toContain('pe-4')
})

test('filter chips and tab triggers are 44 px on phones', () => {
  render(<FilterChips chips={[{ id: 'a', label: 'All' }]} value="a" />)
  expect(screen.getByRole('button', { name: 'All' }).className).toContain('max-sm:min-h-11')
  expect(screen.getByRole('button', { name: 'All' }).className).toContain('touch:min-h-control')
})

test('no count badge is drawn at 11 px', () => {
  for (const file of ['app/shell/ActivityBell', 'app/shell/MobileDock', 'app/shell/SidebarNav', 'features/chat/components/sidebar/ChatRow', 'features/inbox/pages/InboxPage', 'features/mail/components/FolderRail', 'features/profile/components/CustomThemeDialog', 'features/views/components/FilterBar', 'features/docs/components/DocEditor']) {
    const bad = src(`../../../${file}.tsx`).split('\n').filter((line) => line.includes('min-w-4') && line.includes('text-2xs'))
    expect(bad).toEqual([])
  }
})

test('the shared tab trigger and the Docs teamspace chip keep a size', () => {
  const tabs = src('../../../components/ui/tabs.tsx')
  expect(tabs).toContain('max-sm:min-h-11 touch:min-h-11')
  expect(src('../../docs/components/DocTree.tsx')).toContain('inline-flex max-w-full min-w-22 shrink')
})

test('in the chat header the search box shrinks before the title is cut', () => {
  const header = src('../../chat/components/ConversationHeader.tsx')
  expect(header).toContain('mr-2 min-w-32 shrink-3')
  expect(header).toContain('w-56 @max-[760px]/header:w-40 max-w-full border-0')
})

