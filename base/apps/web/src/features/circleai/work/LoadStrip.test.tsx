import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { MemberLoad } from '../workload/api'
import { LoadStrip } from './LoadStrip'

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
