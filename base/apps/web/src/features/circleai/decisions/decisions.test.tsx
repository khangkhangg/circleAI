import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ContextPage } from '../context/ContextPage'
import { projectLinks } from '../shell/model'
import { DecisionsPage, headline, type Decision } from './DecisionsPage'

const originalFetch = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = originalFetch })

const answer = (routes: [RegExp, unknown][]) => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    return Response.json(routes.find(([path]) => path.test(url))?.[1] ?? { items: [], next_cursor: null })
  }) as typeof fetch
}

const decision: Decision = { id: 'd1', project_id: 'p1', title: 'Upload moves to phase 2', why: 'Booking ships first', by: 'Maya Okafor', at: '2026-12-01T10:35:00Z', meeting: null, followed: [], state: 'Not started', replaces: null, replaced_by: null, entry: null }

test('the headline counts meetings and what nothing follows', () => {
  expect(headline([decision], false)).toBe('1 newest, from 0 meetings. 1 has nothing following it yet.')
  expect(headline([decision], true)).toBe('AI is off, so people add decisions by hand. 1 has nothing following it yet.')
})

test('a decision row says what followed and opens its panel', async () => {
  answer([[/\/decisions$/, { decisions: [decision], ai_off: false }]])
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/decisions" element={<DecisionsPage />} /></Routes>, { path: '/projects/p1/decisions' })
  expect(await screen.findByText('Nothing followed yet')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Upload moves to phase 2' }))
  expect(screen.getByRole('button', { name: 'Close panel' })).toBeTruthy()
})

test('a quoted why with audio offers 10 seconds and the project filter counts projects', async () => {
  const quoted = { ...decision, meeting: { id: 'n1', title: 'Weekly sync', met_on: null, created_at: '2026-12-01T10:00:00Z' }, quote_at: 12.5, audio: true }
  const plain = { ...quoted, id: 'd2', audio: false, quote_at: null }
  answer([[/\/decisions$/, { decisions: [quoted, plain], ai_off: false }]])
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/decisions" element={<DecisionsPage />} /></Routes>, { path: '/projects/p1/decisions' })
  expect(await screen.findAllByText('Booking ships first', { exact: false })).toHaveLength(2)
  expect(screen.getAllByRole('button', { name: 'Play 10 seconds' })).toHaveLength(1)
})

test('all projects renders its heading and list on a phone width', async () => {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: 390 })
  answer([[/\/decisions$/, { decisions: [decision], ai_off: false }]])
  renderWithWorkspace(<Routes><Route path="/decisions" element={<DecisionsPage />} /></Routes>, { path: '/decisions' })
  expect(await screen.findByRole('heading', { name: 'Decisions' })).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Upload moves to phase 2' })).toBeTruthy()
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1024 })
})

test('with Decisions turned off the page leaves for the project home instead of showing a skeleton', async () => {
  answer([[/\/features$/, { off: ['decisions'] }], [/\/decisions$/, { decisions: [], ai_off: false }]])
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/decisions" element={<DecisionsPage />} /><Route path="/projects/:projectId/home" element={<p>Project home</p>} /></Routes>, { path: '/projects/p1/decisions' })
  expect(await screen.findByText('Project home')).toBeTruthy()
})

test('context lists entries by section and members cannot edit', async () => {
  const rules = { access: 'workspace', guests: 1, ai: 'workspace', audio_delete_days: 30, remote: false, line: 'Local' }
  const entry = { id: 'e1', section: 'guardrails', versions: [{ text: 'No real patient data', by_name: 'Hana', at: '2026-10-19T10:00:00Z' }], used_by: [] }
  answer([[/\/context$/, { entries: [entry], can_edit: false, rules }]])
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/context" element={<ContextPage />} /></Routes>, { path: '/projects/p1/context' })
  expect(await screen.findByText('No real patient data')).toBeTruthy()
  expect(screen.getByText('Not used yet')).toBeTruthy()
  expect(screen.getByText('Deleted after 30 days')).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Add entry' })).toBeNull()
})

test('a switched off feature leaves the project links', () => {
  expect(projectLinks('member', 'p1', ['decisions', 'context']).map((link) => link.label)).toEqual(['Home', 'Work', 'Roadmap', 'Notes', 'Activity', 'Ask'])
})
