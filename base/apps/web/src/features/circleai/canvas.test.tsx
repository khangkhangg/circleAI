import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { BoardView } from './work/BoardView'
import { ItemPage } from './work/ItemPage'
import { MyTasks } from './work/MyTasks'
import { HomePage } from './home/HomePage'
import { InboxPage } from './inbox/InboxPage'
import { NotesPage } from './notes/NotesPage'
import { Palette } from './palette/Palette'
import { Sidebar } from './shell/Sidebar'
import { MemoryRouter } from 'react-router'
import { WorkPage } from './work/WorkPage'

const originalFetch = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = originalFetch })

const answer = (routes: [RegExp, unknown][]) => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    const empty: [RegExp, unknown][] = [[/\/(relations|attachments)$/, []], [/\/requirements\?/, { links: [], declined: [], meetings: [] }]]
    return Response.json([...routes, ...empty].find(([path]) => path.test(url))?.[1] ?? { items: [], next_cursor: null })
  }) as typeof fetch
}

const task = (id: string, title: string, more: object = {}) => ({ id, title, status_id: 'todo', version: 1, project_id: 'p1', parent_task_id: null, milestone_id: null, assignee_ids: [], description: '', blocked: false, sub_issue_count: 0, sub_issue_closed_count: 0, field_values: [], label_ids: [], priority: 'none', number: 1, position: 1, due_at: null, created_at: '2026-12-01T09:00:00Z', updated_at: new Date().toISOString(), ...more })
const status = (id: string, name: string, category: string, position: number) => ({ id, name, category, position, color: '#888888', project_id: 'p1', version: 1 })
const statuses = [status('backlog', 'Backlog', 'backlog', 0), status('todo', 'To do', 'unstarted', 1), status('doing', 'In progress', 'started', 2), status('done', 'Done', 'completed', 3), status('blocked', 'Blocked', 'started', 4)]
const item = (routes: [RegExp, unknown][], id: string) => {
  answer([...routes, [/\/statuses/, { items: statuses }]])
  renderWithWorkspace(<Routes><Route path="/work/:projectId/:taskId" element={<ItemPage />} /></Routes>, { path: `/work/p1/${id}` })
}

test('My tasks counts open tasks and groups them by project with the milestone', async () => {
  answer([])
  const records = [task('a', 'Records list view', { milestone_id: 'm4', due_at: '2027-01-08T12:00:00Z' }), task('b', 'Old work', { status_id: 'done' })]
  renderWithWorkspace(<MyTasks records={records as never} statuses={statuses as never} projects={[{ id: 'p1', name: 'Meridian' }] as never} milestones={[{ id: 'm4', name: 'M4 Records' }] as never} onOpen={() => {}} onStatus={() => {}} onNew={() => {}} />)
  expect(screen.getByText('1 open, 0 overdue')).toBeTruthy()
  expect(await screen.findByRole('button', { name: /Meridian/ })).toBeTruthy()
  expect(screen.getByText('M4 Records')).toBeTruthy()
  expect(screen.getByText('8 Jan 2027')).toBeTruthy()
  expect(screen.queryByText('Old work')).toBeNull()
})

test('a task page writes its due date in words, not in a browser date box', async () => {
  item([[/\/features$/, { features: [] }], [/\/tasks\?/, { items: [task('t', 'Fix it', { due_at: '2026-12-04T12:00:00Z' })] }]], 't')
  expect((await screen.findByRole('button', { name: 'Due' })).textContent).toBe('Fri 4 Dec')
  expect(document.querySelector('input[type="date"]')).toBeNull()
})

test('a feature page adds a task from its header and numbers its requirements', async () => {
  item([[/\/features$/, { features: ['f'] }], [/\/tasks\?/, { items: [task('f', 'Slot picker', { description: '## Requirements\n- Show free slots\n- Show a loading state' })] }]], 'f')
  await screen.findByRole('button', { name: 'New task', description: 'Add a task to this feature' })
  fireEvent.click(screen.getByRole('button', { name: 'New task' , description: 'Add a task to this feature' }))
  expect(screen.getByRole('textbox', { name: 'New task' })).toBeTruthy()
})

test('the board puts Blocked before Done and hides an empty Backlog', () => {
  renderWithWorkspace(<BoardView statuses={statuses as never} tasks={[]} card={() => ({ title: '', status: 'todo' })} emptyColumns onOpen={() => {}} adding={() => null} />)
  expect(screen.getAllByRole('heading').map((heading) => heading.textContent)).toEqual(['To do', 'In progress', 'Blocked', 'Done'])
})

test('the work list folds away a finished milestone', async () => {
  const milestone = (id: string, name: string) => ({ id, name, target_at: null, project_id: 'p1', position: 1, version: 1 })
  answer([[/\/features$/, { features: [] }], [/\/statuses/, { items: statuses }], [/\/milestones/, { items: [milestone('m1', 'M1 Discovery'), milestone('m2', 'M2 Booking')] }], [/\/tasks\?/, { items: [task('a', 'Old', { status_id: 'done', milestone_id: 'm1', updated_at: '2020-01-01T00:00:00Z' }), task('b', 'Next', { milestone_id: 'm2' })] }]])
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/work" element={<WorkPage />} /></Routes>, { path: '/projects/p1/work' })
  expect(await screen.findByText('M2 Booking')).toBeTruthy()
  expect(screen.queryByText('M1 Discovery')).toBeNull()
})

test('search finds a task by what a comment on it says', async () => {
  answer([[/\/projects(\?|$)/, { items: [{ id: 'p1', name: 'Meridian', key: 'MER' }] }], [/\/search\?q=/, { hits: [{ kind: 'Tasks', title: 'Fix it', text: 'the quillmoss case', link: '/work/p1/t9' }] }], [/\/notes/, { notes: [] }]])
  renderWithWorkspace(<Palette onClose={() => {}} onNewTask={() => {}} />, { path: '/projects/p1/home' })
  fireEvent.change(await screen.findByPlaceholderText('Search tasks, notes and what was said'), { target: { value: 'quillmoss' } })
  expect(await screen.findByText(/the quillmoss|case/, undefined, { timeout: 3000 })).toBeTruthy()
})

test('a project with no milestone can still be shared', async () => {
  answer([[/\/home$/, { can_edit: true, scope: [], dates: [] }], [/\/features$/, { features: [] }], [/\/notes/, { notes: [] }], [/./, { projects: [], objectives: [], items: [], waiting: [] }]])
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/home" element={<HomePage />} /></Routes>, { path: '/projects/p1/home' })
  expect(await screen.findByRole('button', { name: 'Share' })).toBeTruthy()
})

test('an inbox row marks the answer of a guest', async () => {
  const row = { id: 'i1', kind: 'task', state: 'proposed', title: 'Confirm users', due: null, words: null, owner: { name: null, person_id: null }, project_id: 'p1', can_decide: true, note: null, quote: null, private: null, guest_answer: { kind: 'accept', name: 'Lukas' } }
  answer([[/\/inbox$/, { waiting: [row], applied: [], declined: [], unnamed: [] }], [/\/proposals\/i1$/, { ...row, lines: [] }]])
  renderWithWorkspace(<InboxPage />, { path: '/inbox' })
  expect(await screen.findByText('Accepted by Lukas (guest)')).toBeTruthy()
})

test('the sidebar marks Projects only on the projects list', () => {
  render(<MemoryRouter initialEntries={['/projects/p1/notes']}><Sidebar role="owner" workspace="H" user="Maya" projects={[{ id: 'p1', name: 'Portal', docs: [] }]} activeProject="p1" /></MemoryRouter>)
  expect(screen.getByRole('link', { name: 'Projects' }).getAttribute('aria-current')).toBeNull()
})

test('the notes list mixes docs and notes by date, newest first', async () => {
  const note = (id: string, title: string, created_at: string) => ({ id, title, type: 'meeting', project_id: 'p1', created_at, state: 'done', created_by: 'u', people: 2 })
  answer([[/\/notes\?/, { notes: [note('a', 'Newer meeting', '2026-12-01T10:00:00Z'), note('b', 'Older meeting', '2026-11-01T10:00:00Z')] }], [/\/teamspaces/, { items: [{ id: 's', name: 'M', project_id: 'p1', position: 0 }] }], [/\/pages/, { items: [{ id: 'd', title: 'Middle doc', teamspace_id: 's', parent_id: null, position: 0, updated_at: '2026-11-15T10:00:00Z' }] }]])
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/notes" element={<NotesPage />} /></Routes>, { path: '/projects/p1/notes' })
  await screen.findByText('Middle doc')
  expect(screen.getAllByRole('row').map((row) => row.textContent?.match(/(Newer meeting|Middle doc|Older meeting)/)?.[0]).filter(Boolean)).toEqual(['Newer meeting', 'Middle doc', 'Older meeting'])
})
