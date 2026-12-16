import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Navigate, Route, Routes } from 'react-router'

afterEach(cleanup)

// the same pair of routes App.tsx declares: the bare project address goes to Home
const at = (path: string) => render(
  <MemoryRouter initialEntries={[path]}>
    <Routes>
      <Route path="projects/:projectId" element={<Navigate to="home" replace />} />
      <Route path="projects/:projectId/home" element={<p>Project home</p>} />
    </Routes>
  </MemoryRouter>,
)

test('the bare project address, with or without a slash, opens Home', () => {
  at('/projects/01a27d96')
  expect(screen.getByText('Project home')).toBeTruthy()
  cleanup()
  at('/projects/01a27d96/')
  expect(screen.getByText('Project home')).toBeTruthy()
})
