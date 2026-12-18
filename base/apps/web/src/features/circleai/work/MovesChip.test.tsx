import { afterAll, afterEach, beforeAll, expect, mock, test } from 'bun:test'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MovesChip, type MoveResult } from './MovesChip'

afterEach(cleanup)

const result = (id: string, name: string): MoveResult => ({ id, name, group: 'Company' }) as MoveResult
const results = [result('k1', 'Bookings made online'), result('k2', 'No-show rate')]

test('an unlinked item picks a key result', () => {
  const onPick = mock((_id: string | null) => {})
  render(<MovesChip label="M3" results={results} onPick={onPick} empty="Link project" />)
  fireEvent.click(screen.getByRole('button', { name: 'Link M3 to a key result' }))
  fireEvent.click(screen.getByText('No-show rate'))
  expect(onPick).toHaveBeenCalledWith('k2')
})

test('a linked item shows its key result, and picking it again unlinks', () => {
  const onPick = mock((_id: string | null) => {})
  render(<MovesChip label="M3" results={results} current={results[0]} onPick={onPick} />)
  fireEvent.click(screen.getByRole('button', { name: 'Moves Bookings made online' }))
  fireEvent.click(screen.getAllByText('Bookings made online')[1]!)
  expect(onPick).toHaveBeenCalledWith(null)
})

test('a linked item has a Remove link row at the bottom of the picker', () => {
  const onPick = mock((_id: string | null) => {})
  render(<MovesChip label="M3" results={results} current={results[0]} onPick={onPick} />)
  fireEvent.click(screen.getByRole('button', { name: 'Moves Bookings made online' }))
  fireEvent.click(screen.getByText('Remove link'))
  expect(onPick).toHaveBeenCalledWith(null)
})

// happy-dom never finishes the closing animation, so the picker would wait for it
beforeAll(() => { (globalThis as { BASE_UI_ANIMATIONS_DISABLED?: boolean }).BASE_UI_ANIMATIONS_DISABLED = true })
afterAll(() => { (globalThis as { BASE_UI_ANIMATIONS_DISABLED?: boolean }).BASE_UI_ANIMATIONS_DISABLED = false })
