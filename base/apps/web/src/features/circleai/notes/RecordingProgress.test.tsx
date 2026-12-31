import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { RecordingProgress } from './RecordingProgress'

afterEach(cleanup)

const states = () => screen.getAllByRole('listitem').map((item) => `${item.textContent}:${item.getAttribute('data-state')}`)

test('a running job marks the step it is on', () => {
  render(<RecordingProgress state="running" stage="finding" />)
  expect(states()).toEqual(['Uploaded:done', 'Transcribing:done', 'Finding tasks:running', 'Tagging:waiting', 'Ready:waiting'])
})

test('no speech model says Not transcribed and invents no later step', () => {
  render(<RecordingProgress state="not_transcribed" />)
  expect(states()).toEqual(['Uploaded:done', 'Not transcribed:waiting', 'Finding tasks:waiting', 'Tagging:waiting', 'Ready:waiting'])
})
