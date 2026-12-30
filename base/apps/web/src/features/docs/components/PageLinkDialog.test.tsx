import { useState } from 'react'
import { afterEach, expect, mock, test } from 'bun:test'
import { cleanup, fireEvent, screen } from '@testing-library/react'
import type { PageSummary } from '@orbit/api/generated/types.gen'
import userEvent from '@testing-library/user-event'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { PageLinkDialog } from './PageLinkDialog'

afterEach(cleanup)

const page = (id: string, title: string, updated_at: string): PageSummary => ({
  id, parent_id: null, position: 0, title, teamspace_id: 't1', private: false, kind: 'page', icon: null, version: 1, updated_at,
})

const pages = [
  page('a', 'Roadmap', '2026-09-25T10:00:00Z'),
  page('b', 'Budget', '2026-09-25T10:00:00Z'),
  page('c', 'Self', '2026-09-25T10:00:00Z'),
]

const open = (onPick = () => {}, onClose = () => {}) =>
  renderWithWorkspace(<PageLinkDialog pages={pages} excludeId="c" onPick={onPick} onClose={onClose} />)

test('lists the pages except the open one, and typing filters them', () => {
  open()
  expect(screen.getByText('Roadmap')).toBeTruthy()
  expect(screen.getByText('Budget')).toBeTruthy()
  expect(screen.queryByText('Self')).toBeNull()
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'bud' } })
  expect(screen.queryByText('Roadmap')).toBeNull()
  expect(screen.getByText('Budget')).toBeTruthy()
})

test('picking a page hands it back', () => {
  const onPick = mock(() => {})
  open(onPick)
  fireEvent.click(screen.getByText('Budget'))
  expect(onPick).toHaveBeenCalledTimes(1)
  expect((onPick.mock.calls[0] as unknown as [PageSummary])[0].id).toBe('b')
})

test('Escape closes the dialog', async () => {
  const onClose = mock(() => {})
  open(() => {}, onClose)
  await userEvent.keyboard('{Escape}')
  expect(onClose).toHaveBeenCalled()
})

function Host({ rows }: { rows: PageSummary[] }) {
  const [n, setN] = useState(0)
  return (
    <>
      <button onClick={() => setN(n + 1)}>again</button>
      <PageLinkDialog pages={[...rows]} excludeId="x" onPick={() => {}} onClose={() => {}} />
    </>
  )
}

test('the edited time does not change when the dialog renders again', () => {
  const stamp = new Date(Date.now() - 3 * 3_600_000).toISOString()
  renderWithWorkspace(<Host rows={[page('a', 'Roadmap', stamp)]} />)
  const before = screen.getByText(/Edited/).textContent
  expect(before).toContain('3 hours ago')
  const real = Date.now
  Date.now = () => real() + 5 * 3_600_000
  try {
    fireEvent.click(screen.getByText('again'))
    expect(screen.getByText(/Edited/).textContent).toBe(before)
  } finally {
    Date.now = real
  }
})
