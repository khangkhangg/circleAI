import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { GuestWorkspaceGate } from './GuestWorkspaceGate'

afterEach(cleanup)

const gated = (path: string) =>
  renderWithWorkspace(
    <Routes>
      <Route element={<GuestWorkspaceGate />}>
        <Route path="*" element={<p>page body</p>} />
      </Route>
      <Route path="/chat" element={<p>chat page</p>} />
    </Routes>,
    { role: 'guest', path },
  )

test('a guest on a page that is not theirs gets a refusal, and the page never mounts', () => {
  gated('/workload')
  expect(screen.getByText('This page is not available to guests')).toBeTruthy()
  expect(screen.queryByText('page body')).toBeNull()
  expect(screen.getByText('Chat').closest('a')?.getAttribute('href')).toBe('/chat')
})

test('a guest landing on the root goes straight to Chat', () => {
  gated('/')
  expect(screen.getByText('chat page')).toBeTruthy()
})
