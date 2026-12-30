import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Navigate, Route, Routes, useLocation } from 'react-router'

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

test('the project board address opens Work on the board view', () => {
  render(
    <MemoryRouter initialEntries={['/projects/01a27d96/board']}>
      <Routes>
        <Route path="projects/:projectId/board" element={<Navigate to="../work?view=board" relative="path" replace />} />
        <Route path="projects/:projectId/work" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  )
  expect(screen.getByText('/projects/01a27d96/work?view=board')).toBeTruthy()
})

function Where() {
  const l = useLocation()
  return <p>{l.pathname + l.search}</p>
}
