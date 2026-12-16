import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { SECTION_TITLE, SectionTitle } from './SectionTitle'

afterEach(cleanup)

test('the section heading is one 16 px bold black style', () => {
  render(<SectionTitle>Milestones</SectionTitle>)
  const heading = screen.getByRole('heading', { name: 'Milestones' })
  expect(heading.className).toBe(SECTION_TITLE)
  expect(SECTION_TITLE).toContain('text-base')
  expect(SECTION_TITLE).toContain('font-semibold')
  expect(SECTION_TITLE).not.toContain('text-muted-foreground')
})
