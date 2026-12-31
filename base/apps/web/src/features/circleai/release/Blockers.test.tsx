import { afterEach, expect, mock, test } from 'bun:test'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { Blockers } from './Blockers'

afterEach(cleanup)

const bug = { kind: 'bug', title: 'Old slot stays booked', days: 3, detail: 'Open 3 days', owner: { id: 'u1', name: 'Tomas Silva' } } as const

test('each blocker shows what is stuck, how long, and who owns it', () => {
  render(<Blockers items={[bug, { ...bug, title: 'Clinic sync test', owner: null }]} />)
  expect(screen.getByText('What blocks, and who owns it')).toBeTruthy()
  expect(screen.getByText('Old slot stays booked')).toBeTruthy()
  expect(screen.getByText('Owner Tomas Silva')).toBeTruthy()
  expect(screen.getByText('No owner yet')).toBeTruthy()
})

test('no blockers shows nothing', () => {
  const { container } = render(<Blockers items={[]} />)
  expect(container.innerHTML).toBe('')
})

test('an owned blocker can be nudged once, an unowned one cannot', () => {
  const onNudge = mock(() => {})
  render(<Blockers items={[bug, { ...bug, title: 'Clinic sync test', owner: null }]} onNudge={onNudge} />)
  expect(screen.getAllByText('Nudge').length).toBe(1)
  fireEvent.click(screen.getByText('Nudge'))
  expect(onNudge).toHaveBeenCalledTimes(1)
  expect(screen.getByText('Nudged')).toBeTruthy()
})
