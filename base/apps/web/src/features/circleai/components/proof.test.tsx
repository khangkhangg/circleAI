import { afterEach, expect, mock, test } from 'bun:test'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { TranscriptLine } from './proof'

afterEach(cleanup)

test('a transcript line has one Play from button and no separate time column', () => {
  const onPlay = mock(() => {})
  render(<TranscriptLine at="00:09" text="We start Monday." onPlay={onPlay} />)
  fireEvent.click(screen.getByRole('button', { name: 'Play from 00:09: We start Monday.' }))
  expect(onPlay).toHaveBeenCalledTimes(1)
  expect(screen.getAllByText(/00:09/).length).toBe(1)
})

test('a line that cannot play shows its time as plain text', () => {
  render(<TranscriptLine at="00:09" text="We start Monday." />)
  expect(screen.queryByRole('button')).toBeNull()
  expect(screen.getByText('00:09')).toBeTruthy()
})

test('a speaker node shows in the left column, before the text, and the Play name uses the text', () => {
  render(<TranscriptLine at="00:09" text="We start Monday." onPlay={() => {}} speaker={<button type="button">Lan</button>} />)
  const name = screen.getByRole('button', { name: 'Lan' })
  expect(name.compareDocumentPosition(screen.getByText('We start Monday.')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  expect(screen.getAllByRole('button', { name: 'Play from 00:09: We start Monday.' }).length).toBe(1)
})
