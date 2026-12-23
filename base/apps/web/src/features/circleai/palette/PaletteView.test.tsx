import { expect, test } from 'bun:test'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { PaletteView } from './PaletteView'

test('groups results, bolds the match and runs the chosen one', () => {
  let chosen = ''
  const item = { id: 't', icon: null, title: 'Draft the test cases', meta: 'Priya Nair', onSelect: () => { chosen = 't' } }
  render(<PaletteView query="test" onQueryChange={() => {}} onClose={() => {}} groups={[{ heading: 'Tasks', items: [item] }, { heading: 'Notes', items: [] }]} />)
  expect(screen.getByText('Tasks')).toBeTruthy()
  expect(screen.queryByText('Notes')).toBeNull()
  expect(screen.getByText('test').tagName).toBe('STRONG')
  fireEvent.click(screen.getByRole('option'))
  expect(chosen).toBe('t')
})

test('says when nothing is found', () => {
  render(<PaletteView query="insurnce" onQueryChange={() => {}} onClose={() => {}} groups={[]} />)
  expect(screen.getByText('No results for "insurnce"')).toBeTruthy()
  expect(screen.getByText('Try fewer letters, or search by task, doc or project name.')).toBeTruthy()
})

const none = { onQueryChange: () => {}, onClose: () => {} }

test('group headings carry their count, and actions show their key', () => {
  const item = (id: string, title: string, keys?: string) => ({ id, icon: null, title, keys, onSelect: () => {} })
  render(<PaletteView query="" {...none} groups={[
    { heading: 'Actions', items: [item('a', 'New task', 'C')] },
    { heading: 'Tasks', items: [item('t1', 'One'), item('t2', 'Two'), item('t3', 'Three')] },
  ]} />)
  expect(screen.getByText('Tasks').parentElement?.textContent).toBe('Tasks3')
  expect(screen.getByText('C').tagName).toBe('KBD')
})

test('a typed query without accents bolds the accented words', () => {
  render(<PaletteView query="ke hoach" {...none} groups={[{ heading: 'Docs', items: [{ id: 'd', icon: null, title: 'Kế hoạch quý 4', onSelect: () => {} }] }]} />)
  expect(screen.getByText('Kế hoạch').tagName).toBe('STRONG')
})

test('while the search runs there is a skeleton, and a failure says so in plain words with a Retry', () => {
  const view = render(<PaletteView query="road" {...none} groups={[]} loading />)
  expect(screen.getByLabelText('Searching')).toBeTruthy()
  expect(screen.queryByText(/No results/)).toBeNull()
  view.unmount()
  let retried = 0
  render(<PaletteView query="road" {...none} groups={[]} error={{ message: 'Could not reach the server. Check your connection.', retry: () => { retried += 1 } }} />)
  expect(screen.getByRole('alert').textContent).toContain('Could not reach the server.')
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
  expect(retried).toBe(1)
})

test('the palette opens with the cursor in the search field, and Escape closes it', async () => {
  let closed = 0
  render(<PaletteView query="" onQueryChange={() => {}} onClose={() => { closed += 1 }} groups={[]} />)
  await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText('Search')))
  fireEvent.keyDown(document.activeElement!, { key: 'Escape' })
  await waitFor(() => expect(closed).toBe(1))
})

test('a row with a clip has a Play 10 seconds button that plays and does not choose the row', () => {
  let chosen = 0
  let played = 0
  const item = { id: 's', icon: null, title: 'We ship on Friday', meta: 'Linh, 02:10', play: { playing: false, onPlay: () => { played += 1 } }, onSelect: () => { chosen += 1 } }
  render(<PaletteView query="" onQueryChange={() => {}} onClose={() => {}} groups={[{ heading: 'Said in meetings', items: [item] }]} />)
  fireEvent.click(screen.getByRole('button', { name: 'Play 10 seconds' }))
  expect([played, chosen]).toEqual([1, 0])
})

test('while a clip plays its button says Pause', () => {
  const item = { id: 's', icon: null, title: 'We ship on Friday', play: { playing: true, onPlay: () => {} }, onSelect: () => {} }
  render(<PaletteView query="" onQueryChange={() => {}} onClose={() => {}} groups={[{ heading: 'Said in meetings', items: [item] }]} />)
  expect(screen.getByRole('button', { name: 'Pause' }).getAttribute('aria-pressed')).toBe('true')
})

test('type chips filter the result list and All brings every group back', () => {
  const item = (id: string, title: string) => ({ id, icon: null, title, onSelect: () => {} })
  render(<PaletteView query="" onQueryChange={() => {}} onClose={() => {}} groups={[
    { heading: 'Tasks', items: [item('t1', 'Fix slots'), item('t2', 'Ship it')] },
    { heading: 'Docs', items: [item('d1', 'Slot guide')] },
  ]} />)
  expect(screen.getByRole('button', { name: 'All' }).getAttribute('aria-pressed')).toBe('true')
  fireEvent.click(screen.getByRole('button', { name: 'Docs 1' }))
  expect(screen.queryByText('Fix slots')).toBeNull()
  expect(screen.getByText('Slot guide')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Docs 1' }).getAttribute('aria-pressed')).toBe('true')
  fireEvent.click(screen.getByRole('button', { name: 'All' }))
  expect(screen.getByText('Fix slots')).toBeTruthy()
})

test('one group alone needs no chips', () => {
  render(<PaletteView query="" onQueryChange={() => {}} onClose={() => {}} groups={[{ heading: 'Tasks', items: [{ id: 'a', icon: null, title: 'One', onSelect: () => {} }] }]} />)
  expect(screen.queryByRole('button', { name: 'All' })).toBeNull()
})
