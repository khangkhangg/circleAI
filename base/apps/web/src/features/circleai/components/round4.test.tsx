import { afterEach, expect, test } from 'bun:test'
import { cleanup, render } from '@testing-library/react'
import { EmptyState } from '@/components/common/EmptyState'
import { UnderlineTabs } from '../workload/UnderlineTabs'
import { AiBadge } from './labels'
import { KR_COLS } from './okr'

afterEach(cleanup)

test('key result columns keep a 12 px gap in the panel and the grid', () => {
  expect(KR_COLS).toContain('gap-x-3')
  expect(KR_COLS).toContain('@2xl:gap-3')
})

test('the tab strip hides its scrollbar and scrolls the active tab into view', () => {
  const seen: string[] = []
  Element.prototype.scrollIntoView = function () { seen.push(this.textContent ?? '') }
  const { container } = render(<UnderlineTabs label="Tabs" tabs={[['a', 'Alpha'], ['b', 'Beta']]} value="b" onChange={() => {}} />)
  expect(container.firstElementChild!.className).toContain('no-scrollbar')
  expect(seen).toContain('Beta')
})

test('the AI badge uses the 12 px floor', () => {
  expect(render(<AiBadge />).container.innerHTML).toContain('text-xs')
})

test('an empty state can carry the page h1', () => {
  const { container } = render(<EmptyState icon={() => null} title="Page not found" description="" h1 />)
  expect(container.querySelector('h1')!.textContent).toBe('Page not found')
})
