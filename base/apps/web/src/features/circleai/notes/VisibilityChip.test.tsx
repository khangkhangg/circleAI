import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { VisibilityChip } from './VisibilityChip'
import { visibilityOf } from './visibility'

afterEach(cleanup)

test('a note with no project, and a voice memo, is only for its recorder', () => {
  expect(visibilityOf({ type: 'meeting', project_id: null }).label).toBe('Only you')
  expect(visibilityOf({ type: 'voice_memo', project_id: 'p1' }).label).toBe('Only you')
  expect(visibilityOf({ type: 'one_to_one', project_id: 'p1' }).label).toBe('Only the 2 people')
})

test('a note filed in a project is for its members and says guests never see it', () => {
  render(<VisibilityChip note={{ type: 'meeting', project_id: 'p1' }} />)
  const chip = screen.getByText('Project members')
  expect(chip.getAttribute('title')).toContain('Guests never')
})
