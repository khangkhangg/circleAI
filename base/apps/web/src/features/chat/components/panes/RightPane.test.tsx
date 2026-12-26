import { expect, test } from 'bun:test'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes, useLocation } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { RightPane } from './RightPane'

const Search = () => <p data-testid="search">{useLocation().search}</p>

test('Esc closes the pane when focus is on the page body (N7-13)', async () => {
  renderWithWorkspace(<Routes><Route path="/chat/:id" element={<><RightPane title="Members">list</RightPane><Search /></>} /></Routes>, { path: '/chat/c1?pane=members' })
  expect(screen.getByTestId('search').textContent).toContain('pane=members')
  fireEvent.keyDown(document.body, { key: 'Escape' })
  await waitFor(() => expect(screen.getByTestId('search').textContent).not.toContain('pane=members'))
})
