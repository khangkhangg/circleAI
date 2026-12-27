import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { MemberLoad } from '../workload/api'
import { LoadStrip, whoHint } from './LoadStrip'

afterEach(cleanup)

const person = (id: string, name: string, load: number, capacity = 10) => ({ user: { id, name }, load, capacity }) as unknown as MemberLoad
const members = [person('p', 'Priya Nair', 13), person('t', 'Tomas Silva', 6), person('h', 'Hana Kimura', 9)]

test('a person over capacity is red, the others are not, and a click picks the person', () => {
  const picked: string[] = []
  render(<LoadStrip members={members} unit="points" numbers onPick={(id) => picked.push(id)} />)
  expect(screen.getByText('13/10').className).toContain('text-danger')
  expect(screen.getByText('6/10').className).not.toContain('text-danger')
  fireEvent.click(screen.getByRole('button', { name: /Priya Nair/ }))
  expect(picked).toEqual(['p'])
})

test('without numbers it says Free, Near capacity or Over, but keeps my own numbers', () => {
  render(<LoadStrip members={members} unit="points" numbers={false} me="t" onPick={() => {}} />)
  expect(screen.getByText('Over')).toBeTruthy()
  expect(screen.getByText('Near capacity')).toBeTruthy()
  expect(screen.getByText('6/10')).toBeTruthy()
  expect(screen.queryByText('13/10')).toBeNull()
})

test('a teammate known only by a band shows the word', () => {
  render(<LoadStrip members={[{ user: { id: 'p', name: 'Priya Nair' }, band: 'near' }]} unit="points" numbers={false} onPick={() => {}} />)
  expect(screen.getByText('Near capacity')).toBeTruthy()
})

test('the picked person shows as pressed, and nobody shows nothing', () => {
  const { container } = render(<LoadStrip members={members} unit="points" numbers active={new Set(['t'])} onPick={() => {}} />)
  expect(screen.getByRole('button', { name: /Tomas Silva/ }).getAttribute('aria-pressed')).toBe('true')
  cleanup()
  expect(render(<LoadStrip members={[]} unit="points" numbers onPick={() => {}} />).container.innerHTML).toBe('')
  expect(container).toBeTruthy()
})

test('a person pill follows the control height token, not a fixed 36 px', () => {
  render(<LoadStrip members={[person('p', 'Priya Nair', 5)]} unit="points" numbers onPick={() => {}} />)
  expect(screen.getByRole('button').className).toContain('min-h-control')
})

test('a first name alone unless two people share it, and a loading row keeps its height', () => {
  render(<LoadStrip members={[person('a', 'Role Admin', 1), person('b', 'Role Member', 2), person('c', 'Hana Kimura', 3)]} unit="points" numbers onPick={() => {}} />)
  expect(screen.getByText('Role A.')).toBeTruthy()
  expect(screen.getByText('Hana')).toBeTruthy()
  cleanup()
  expect(render(<LoadStrip members={[]} unit="points" numbers loading onPick={() => {}} />).container.firstElementChild?.className).toContain('min-h-control')
})

test('a manager can switch the numbers between this project and all projects', () => {
  const picked: string[] = []
  render(<LoadStrip members={members} unit="points" numbers onPick={() => {}} scope="project" onScope={(one) => picked.push(one)} />)
  expect(screen.getByRole('button', { name: 'This project' }).getAttribute('aria-pressed')).toBe('true')
  fireEvent.click(screen.getByRole('button', { name: 'All projects' }))
  expect(picked).toEqual(['all'])
})

test('the label names the scope and the old numbers stay, dimmed and busy, while new ones load', () => {
  const { container, rerender } = render(<LoadStrip members={members} unit="points" numbers onPick={() => {}} scope="all" onScope={() => {}} />)
  expect(screen.getByText('All projects, load this week')).toBeTruthy()
  rerender(<LoadStrip members={members} unit="points" numbers onPick={() => {}} scope="project" onScope={() => {}} loading />)
  expect(screen.getByText('This project, load this week')).toBeTruthy()
  expect(container.querySelector('[aria-busy="true"]')?.textContent).toContain('13/10')
})

test('the scope toggle comes before the people, in the same row', () => {
  render(<LoadStrip members={members} unit="points" numbers onPick={() => {}} scope="project" onScope={() => {}} />)
  const toggle = screen.getByRole('group', { name: /Load scope/ })
  const first = screen.getByRole('button', { name: /Priya Nair/ })
  expect(toggle.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
})

test('a Who row names its scope for hover and screen readers and stays one line', () => {
  render(<div>{whoHint('3 open', ' · 2/10', 'all')}</div>)
  expect(screen.getByText('· 2/10').getAttribute('title')).toBe('all projects')
  expect(screen.getByText('all projects').className).toContain('sr-only')
  expect(whoHint('3 open', '', 'project')).toBe('3 open')
})

test('a person with tasks that add no load yet gets a quiet note after the number, with the reason on hover', () => {
  const people = [{ ...person('p', 'Priya Nair', 13), uncounted: 2 }, { ...person('t', 'Tomas Silva', 6), uncounted: 0 }, person('h', 'Hana Kimura', 9)]
  render(<LoadStrip members={people} unit="points" numbers onPick={() => {}} />)
  const note = screen.getByText('+2 not counted')
  expect(note.getAttribute('title')).toBe('Not counted in the load yet: no date and not started.')
  expect(note.className).toContain('truncate')
  expect(screen.getAllByText(/not counted/)).toHaveLength(1)
})

test('the Who row hint carries the same note after the load', () => {
  render(<div>{whoHint('3 open', ' · 2/10', 'project', 4)}</div>)
  expect(screen.getByText('+4 not counted')).toBeTruthy()
  expect(render(<div>{whoHint('3 open', ' · 2/10', 'project', 0)}</div>).container.textContent).not.toContain('not counted')
})
