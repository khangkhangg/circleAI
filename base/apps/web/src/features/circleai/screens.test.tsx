import { afterEach, expect, test, afterAll, beforeAll } from 'bun:test'
import { cleanup, fireEvent, screen, configure, getConfig } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { FromMeetings } from './inbox/FromMeetings'
import { InboxPage } from './inbox/InboxPage'
import { NotePage } from './notes/NotePage'
import { ItemPage } from './work/ItemPage'
import { WorkPage } from './work/WorkPage'
import { ObjectivesPage } from './planning/ObjectivesPage'

const originalFetch = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = originalFetch })

const answer = (routes: [RegExp, unknown][]) => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    const empty: [RegExp, unknown][] = [[/\/(relations|attachments)$/, []], [/\/requirements\?/, { links: [], declined: [], meetings: [] }]]
    return Response.json([...routes, ...empty].find(([path]) => path.test(url))?.[1] ?? { items: [], next_cursor: null })
  }) as typeof fetch
}

const task = (id: string, title: string, more: object = {}) => ({ id, title, status_id: 'done', version: 1, project_id: 'p1', parent_task_id: null, milestone_id: null, assignee_ids: [], description: '', blocked: false, sub_issue_count: 0, field_values: [], label_ids: [], priority: 'none', number: 1, position: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString(), ...more })

// the full suite loads the machine: waits for rows and toasts get 5 s
const slowWaits = getConfig().asyncUtilTimeout
beforeAll(() => configure({ asyncUtilTimeout: 5000 }))
afterAll(() => configure({ asyncUtilTimeout: slowWaits }))

test('a feature row shows the task done today, and a row opens the side panel', async () => {
  answer([
    [/features$/, { features: ['f'] }],
    [/statuses/, { items: [{ id: 'done', name: 'Done', category: 'completed' }] }],
    [/\/tasks\?/, { items: [task('f', 'Booking form'), task('c', 'Check the form', { parent_task_id: 'f' })], next_cursor: null }],
  ])
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/work" element={<WorkPage />} /></Routes>, { path: '/projects/p1/work' })
  fireEvent.click(await screen.findByRole('button', { name: 'Expand Booking form' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Check the form' }))
  expect(await screen.findByRole('button', { name: 'Close panel' })).toBeTruthy()
  expect(screen.getByText('Open full page')).toBeTruthy()
})

const item = { id: 'i1', kind: 'task', state: 'draft', title: 'Fix the bug', due: null, words: null, owner: { name: 'Speaker 1', person_id: null }, quote: null, note: null, reads: true, lead: true, mine: false, can_decide: true, sample: false, project_id: null, private: null, was: null, open_tasks: null, reason: null, decided_by: null, decided_at: null, created_at: null }

test('a note lists its drafts and its summary', async () => {
  answer([[/notes\/n1$/, { id: 'n1', title: 'Weekly sync', type: 'meeting', state: 'done', created_at: '2026-12-14T09:00:00Z', lines: [], voices: {}, suggested: [], items: [item], summary: 'Two things were agreed.' }]])
  renderWithWorkspace(<Routes><Route path="/notes/:noteId" element={<NotePage />} /></Routes>, { path: '/notes/n1' })
  expect(await screen.findByText('Tasks and changes, 1 draft')).toBeTruthy()
  // the summary sits in the rich editor, which loads after the page
    expect(await screen.findByText('Two things were agreed.')).toBeTruthy()
})

test('the speaker check lists the recorder, and a draft row says it waits for names', async () => {
  const draft = { ...item, state: 'draft' }
  answer([
    [/\/members/, { items: [{ id: 'm1', user_id: 'u1', display_name: 'Maya Okafor', email: 'maya@x.io', role: 'member', avatar_url: null, version: 1, can_change_role: false, can_remove: false, can_transfer_ownership: false }], next_cursor: null }],
    [/\/notes\/n1$/, { id: 'n1', title: 'Weekly sync', type: 'meeting', state: 'done', created_at: '2026-12-14T09:00:00Z', created_by: 'u1', can_name: true, names_confirmed: false, lines: [{ seq: 1, speaker: 'Speaker 1', start: 0, end: 3, text: 'Hello' }], voices: {}, suggested: [], items: [draft] }],
  ])
  renderWithWorkspace(<Routes><Route path="/notes/:noteId" element={<NotePage />} /></Routes>, { path: '/notes/n1' })
  fireEvent.click(await screen.findByRole('button', { name: '1 speaker not matched' }))
  const recorder = await screen.findByRole('group', { name: 'Recorder' })
  expect(recorder.textContent).toContain('Maya Okafor')
  expect(screen.getByText('Draft, waiting for names')).toBeTruthy()
})

test('an accepted row stays, and the message says who has the task', async () => {
  const waiting = { ...item, state: 'proposed', project_id: 'p1', owner: { name: 'Daniel Reyes', person_id: 'd' } }
  answer([
    [/inbox$/, { waiting: [waiting], applied: [], declined: [], unnamed: [] }],
    [/proposals\/i1$/, { ...waiting, lines: [], comments: [] }],
  ])
  renderWithWorkspace(<InboxPage />, { path: '/inbox' })
  // on a wide screen the row opens the panel, and Accept sits in its footer
  fireEvent.click(await screen.findByRole('button', { name: /Fix the bug/ }))
  fireEvent.click(await screen.findByRole('button', { name: 'Accept task' }))
  expect(await screen.findByText('Accepted. Daniel has the task.')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Undo' })).toBeTruthy()
}, 60_000)

const proof = { ...item, state: 'applied', can_undo: true, version: 1, quote: { text: 'I will.', speaker: 'Linh', person_id: 'l', at: 0 }, note: { id: 'n1', title: 'Sync', date: '2026-12-14T09:00:00Z' } }
const page = (version: number) => {
  answer([
    [/features$/, { features: [] }],
    [/tasks\/t\/proof$/, { proposal: proof }],
    [/statuses/, { items: [{ id: 'done', name: 'Done', category: 'completed' }] }],
    [/\/tasks\?/, { items: [task('t', 'Fix it', { version })], next_cursor: null }],
  ])
  renderWithWorkspace(<Routes><Route path="/work/:projectId/:taskId" element={<ItemPage />} /></Routes>, { path: '/work/p1/t' })
}

test('Undo leaves the open task page as soon as the task has changed', async () => {
  page(2)
  await screen.findByText(/I will\./)
  expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull()
  cleanup()
  page(1)
  expect(await screen.findByRole('button', { name: 'Undo' })).toBeTruthy()
}, 60_000)

test('a feature page offers no Feature field', async () => {
  answer([
    [/features$/, { features: ['f'] }],
    [/statuses/, { items: [{ id: 'done', name: 'Done', category: 'completed' }] }],
    [/\/tasks\?/, { items: [task('f', 'Booking form')], next_cursor: null }],
  ])
  renderWithWorkspace(<Routes><Route path="/work/:projectId/:taskId" element={<ItemPage />} /></Routes>, { path: '/work/p1/f' })
  await screen.findByText('Last open task due')
  expect(screen.queryByText('Feature')).toBeNull()
})

test('1 waiting item waits', async () => {
  answer([[/notes\/n1$/, { id: 'n1', title: 'Sync', type: 'meeting', state: 'done', created_at: '2026-12-14T09:00:00Z', lines: [], voices: {}, suggested: [], items: [{ ...item, state: 'proposed' }] }]])
  renderWithWorkspace(<Routes><Route path="/notes/:noteId" element={<NotePage />} /></Routes>, { path: '/notes/n1' })
  expect(await screen.findByText('1 task or change: 0 applied, 1 waits for a decision')).toBeTruthy()
})

test('My tasks shows why Undo ended instead of the button', async () => {
  const done = { ...item, state: 'applied', mine: true, task_id: 't', decided_at: new Date().toISOString() }
  const inbox = (more: object) => ({ waiting: [], applied: [{ ...done, ...more }], declined: [], unnamed: [] })
  answer([[/inbox\?tab=applied$/, inbox({ can_undo: false, undo_ended: 'Undo ended when a person changed the task.' })], [/inbox$/, inbox({ can_undo: true })]])
  renderWithWorkspace(<FromMeetings />, { path: '/' })
  expect(await screen.findByText('Undo ended when a person changed the task.')).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull()
}, 60_000)

test('the header New task button opens the quick row with its Template menu', async () => {
  answer([[/statuses/, { items: [{ id: 'todo', name: 'Todo', category: 'unstarted' }] }]])
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/work" element={<WorkPage />} /></Routes>, { path: '/projects/p1/work?new=task' })
  expect(await screen.findByRole('textbox', { name: 'New task' })).toBeTruthy()
  expect(screen.getByRole('button', { name: /^Template/ })).toBeTruthy()
    expect(screen.queryByText('No work yet')).toBeNull()
})

test('the close dialog explains the words, shows each target and can be cancelled', async () => {
  const result = (id: string, how: string, actual: number) => ({ id, name: id, how, unit: 'number', start: 0, target: 6, actual, state: 'on_track', history: [], owner: { id: 'u', name: 'Hana' }, source: null, can_type: false })
  answer([[/insights/, { problems: [], improvements: [] }], [/objectives\?/, { period: '2026-Q4', ended: true, end: '2026-12-31', closed: null, can_edit: true, starts_in: 0, days_left: 0, gone: 100, projects: [], members: [],
    objectives: [{ id: 'o', name: 'Grow', visible: 'everyone', on_track: 0, project_ids: [], owner: { id: 'u', name: 'Hana' }, key_results: [result('Interviews', 'typed', 6), result('Booking tasks', 'milestone', 4)] }] }]])
  renderWithWorkspace(<ObjectivesPage />, { path: '/objectives?period=2026-Q4' })
  fireEvent.click(await screen.findByRole('button', { name: 'Close quarter' }))
  expect(await screen.findByText(/You can reopen the quarter for 14 days/)).toBeTruthy()
  expect(screen.getByRole('textbox', { name: 'Interviews' })).toBeTruthy()
  expect(screen.queryByRole('textbox', { name: 'Booking tasks' })).toBeNull()
  expect(screen.getByText('4 of 6')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Cancel' })).toBeTruthy()
})

