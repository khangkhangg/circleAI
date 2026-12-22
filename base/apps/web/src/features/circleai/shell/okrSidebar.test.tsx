import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { Sidebar } from './Sidebar'

afterEach(cleanup)

for (const path of ['/alignment', '/my-okrs', '/check-in', '/objectives']) {
  test(`the sidebar keeps Objectives lit on ${path}`, () => {
    render(<MemoryRouter initialEntries={[path]}><Sidebar role="owner" workspace="H" user="Maya" projects={[]} activeProject={undefined} /></MemoryRouter>)
    expect(screen.getByRole('link', { name: 'Objectives' }).getAttribute('aria-current')).toBe('page')
  })
}
