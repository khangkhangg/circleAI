import { afterEach, expect, test } from 'bun:test'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, waitFor } from '@testing-library/react'
import { render } from '@/test/render'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { WorkspaceContext } from '@/features/workspaces/workspaceContext'
import { NewTaskDialog } from './NewTaskDialog'
import { startTypeAhead } from '../typeAhead'
import { testWorkspace } from '@/test/workspace'

const originalFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = originalFetch
  window.localStorage.clear()
})

const workspace = testWorkspace()
const project = { id: 'project-1', workspace_id: 'workspace-1', name: 'Launch', key: 'ORB', color: '#e0457b', created_at: '', updated_at: '', version: 1, auto_close_parent: true, auto_close_sub_issues: true }
const status = (id: string, name: string, category: string, position: number) => ({ id, project_id: 'project-1', name, description: '', color: '#888', category, position, version: 1 })

const otherTask = {
  id: 'task-other', workspace_id: 'workspace-1', project_id: 'project-1', number: 7, title: 'Other', description: '', status_id: 'todo', priority: 'none',
  assignee_ids: [], label_ids: [], due_at: null, due_start_at: null, position: 0, creator_id: 'user-1', created_at: '', updated_at: '', version: 1,
  duplicate_of: null, blocked: false, parent_task_id: null, parent: null, sub_issue_count: 0, sub_issue_closed_count: 0,
}

/** Records the bodies of the create requests; each one answers with a new task. */
function api(created: unknown[], uploads: string[] = [], relations: unknown[] = [], patches: unknown[] = []) {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const request = input as Request
    const url = new URL(request.url)
    if (request.method === 'POST' && url.pathname.endsWith('/relations')) {
      relations.push({ path: url.pathname, body: await request.json() })
      return Response.json({ id: 'relation-1', type: 'related', direction: 'outgoing', created_at: '', task: { id: 'task-other', title: 'Other', project_key: 'ORB', number: 7 } })
    }
    // the parent and relation pickers list this one task
    if (request.method === 'GET' && url.pathname.endsWith('/tasks')) return Response.json({ items: [{ ...otherTask }], next_cursor: null })
    if (request.method === 'POST' && url.pathname.endsWith('/tasks')) {
      const body = await request.json()
      created.push(body)
      return Response.json({
        ...body, id: `task-000${created.length}`, workspace_id: 'workspace-1', position: 0, creator_id: 'user-1', created_at: '', updated_at: '',
        version: 1, duplicate_of: null, blocked: false, parent_task_id: null, parent: null, sub_issue_count: 0, sub_issue_closed_count: 0, auto_closed: [],
      })
    }
    if (request.method === 'POST' && url.pathname.endsWith('/labels')) return Response.json({ id: 'label-1', workspace_id: 'workspace-1', name: 'bug', color: '#8b5cf6', version: 1, created_at: '', updated_at: '' })
    if (request.method === 'POST' && url.pathname.endsWith('/attachments')) {
      uploads.push(`${url.pathname}${url.search}`)
      return Response.json({ id: '0199a0b0-0000-7000-8000-0000000000f1' })
    }
    if (request.method === 'PATCH') {
      patches.push(await request.json())
      return Response.json({})
    }
    if (url.pathname.endsWith('/projects')) return Response.json({ items: [project], next_cursor: null })
    if (url.pathname.endsWith('/statuses')) return Response.json({ items: [status('doing', 'Doing', 'started', 0), status('todo', 'Todo', 'unstarted', 0)], next_cursor: null })
    return Response.json({ items: [], next_cursor: null })
  }) as unknown as typeof fetch
}

function Wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  return <QueryClientProvider client={client}><MemoryRouter><WorkspaceContext.Provider value={{ workspace, workspaces: [workspace], selectWorkspace: () => {} }}>{children}</WorkspaceContext.Provider></MemoryRouter></QueryClientProvider>
}

test('creates the task with the defaults and opens it', async () => {
  const created: unknown[] = []
  api(created)
  const opened: string[] = []
  const view = render(<NewTaskDialog defaults={{ priority: 'high' }} onClose={() => {}} onOpenTask={(task) => opened.push(task.id)} />, { wrapper: Wrapper })
  // no status default: the project's first unstarted status
  await view.findByRole('button', { name: 'Status: Todo' })
  await userEvent.type(view.getByLabelText('Task title'), '  Fix login  ')
  await userEvent.click(view.getByRole('button', { name: 'Create task' }))
  await waitFor(() => expect(opened).toEqual(['task-0001']))
  expect(created).toEqual([{ title: 'Fix login', project_id: 'project-1', status_id: 'todo', priority: 'high', assignee_ids: [], label_ids: [], due_at: null, due_start_at: null, parent_task_id: null, milestone_id: null, cycle_id: null, estimate: null }])
})

test('"Create more" keeps the dialog and the properties for the next task', async () => {
  window.localStorage.setItem('orbit:new_task_create_more', '1')
  const created: Array<{ title: string; status_id: string }> = []
  api(created)
  const opened: string[] = []
  const view = render(<NewTaskDialog defaults={{ project_id: 'project-1', status_id: 'doing' }} onClose={() => {}} onOpenTask={(task) => opened.push(task.id)} />, { wrapper: Wrapper })
  await view.findByRole('button', { name: 'Status: Doing' })
  const title = view.getByLabelText('Task title') as HTMLInputElement
  await userEvent.type(title, 'First{Control>}{Enter}{/Control}')
  await view.findByText('Created')
  expect(title.value).toBe('')
  expect(opened).toEqual([])
  await userEvent.type(title, 'Second{Control>}{Enter}{/Control}')
  await waitFor(() => expect(created.map((body) => [body.title, body.status_id])).toEqual([['First', 'doing'], ['Second', 'doing']]))
  // the notice opens the last created task
  await userEvent.click(await view.findByRole('button', { name: 'ORB-0002' }))
  expect(opened).toEqual(['task-0002'])
})

test('an empty title creates nothing', async () => {
  const created: unknown[] = []
  api(created)
  const view = render(<NewTaskDialog onClose={() => {}} onOpenTask={() => {}} />, { wrapper: Wrapper })
  await view.findByRole('button', { name: 'Status: Todo' })
  await userEvent.type(view.getByLabelText('Task title'), '   {Control>}{Enter}{/Control}')
  expect((view.getByRole('button', { name: 'Create task' }) as HTMLButtonElement).disabled).toBe(true)
  expect(created).toEqual([])
})

test('attached files go into the description once the task exists', async () => {
  const created: unknown[] = []
  const uploads: string[] = []
  const patches: unknown[] = []
  api(created, uploads, [], patches)
  const opened: string[] = []
  const view = render(<NewTaskDialog onClose={() => {}} onOpenTask={(task) => opened.push(task.id)} />, { wrapper: Wrapper })
  await view.findByRole('button', { name: 'Status: Todo' })
  await userEvent.upload(view.getByLabelText('Attach files'), new File(['proof'], 'proof.txt', { type: 'text/plain' }))
  await view.findByText('proof.txt')
  await userEvent.type(view.getByLabelText('Task title'), 'With a file{Control>}{Enter}{/Control}')
  await waitFor(() => expect(opened).toEqual(['task-0001']))
  expect(uploads).toEqual(['/api/v1/workspaces/workspace-1/tasks/task-0001/attachments?inline=1'])
  expect(patches).toEqual([{
    expected_version: 1,
    description_json: [{
      type: 'file',
      props: { url: '/api/v1/workspaces/workspace-1/tasks/task-0001/attachments/0199a0b0-0000-7000-8000-0000000000f1/download', name: 'proof.txt' },
    }],
  }])
})

test('creating a label inside the dialog does not create the task', async () => {
  const created: unknown[] = []
  api(created)
  const view = render(<NewTaskDialog onClose={() => {}} onOpenTask={() => {}} />, { wrapper: Wrapper })
  await view.findByRole('button', { name: 'Status: Todo' })
  await userEvent.type(view.getByLabelText('Task title'), 'Has a title')
  fireEvent.click(view.getByRole('button', { name: 'Labels' }))
  const name = await view.findByRole('combobox', { name: 'Change labels' }) as HTMLInputElement
  await userEvent.type(name, 'bug{Enter}')
  // the search clears once the label exists
  await waitFor(() => expect(name.value).toBe(''))
  expect(created).toEqual([])
})

test('"Create more" shows the key that creates and keeps the dialog (N7-05)', async () => {
  const view = render(<NewTaskDialog onClose={() => {}} onOpenTask={() => {}} />, { wrapper: Wrapper })
  const label = await view.findByText('Create more')
  expect(label.parentElement?.textContent).toMatch(/Shift/)
})

test('Mod+Shift+Enter creates the task and keeps the dialog, with "Create more" off', async () => {
  const created: Array<{ title: string }> = []
  api(created)
  const opened: string[] = []
  const view = render(<NewTaskDialog onClose={() => {}} onOpenTask={(task) => opened.push(task.id)} />, { wrapper: Wrapper })
  await view.findByRole('button', { name: 'Status: Todo' })
  const title = view.getByLabelText('Task title') as HTMLInputElement
  await userEvent.type(title, 'First{Control>}{Shift>}{Enter}{/Shift}{/Control}')
  await view.findByText('Created')
  expect(title.value).toBe('')
  expect(opened).toEqual([])
  expect(created.map((body) => body.title)).toEqual(['First'])
})

test('the picked parent and relations are saved with the new task', async () => {
  const created: Array<{ parent_task_id?: string | null }> = []
  const relations: unknown[] = []
  api(created, [], relations)
  const opened: string[] = []
  const view = render(<NewTaskDialog onClose={() => {}} onOpenTask={(task) => opened.push(task.id)} />, { wrapper: Wrapper })
  await view.findByRole('button', { name: 'Status: Todo' })
  await userEvent.type(view.getByLabelText('Task title'), 'Child')
  await userEvent.click(view.getByRole('button', { name: 'Parent' }))
  await userEvent.click(await view.findByRole('option', { name: /Other/ }))
  await view.findByRole('button', { name: 'Parent: ORB-7 Other' })
  fireEvent.click(view.getByRole('button', { name: 'Add relation' }))
  await userEvent.click(await view.findByRole('menuitem', { name: 'Blocks…' }))
  await userEvent.click(await view.findByRole('option', { name: /Other/ }))
  await view.findByRole('button', { name: 'Remove relation to ORB-7' })
  await userEvent.click(view.getByRole('button', { name: 'Create task' }))
  await waitFor(() => expect(opened).toEqual(['task-0001']))
  expect(created[0]?.parent_task_id).toBe('task-other')
  expect(relations).toEqual([{ path: '/api/v1/workspaces/workspace-1/tasks/task-0001/relations', body: { type: 'blocks', task_id: 'task-other' } }])
})

test('the source URL goes with the new task', async () => {
  const created: unknown[] = []
  api(created)
  const view = render(<NewTaskDialog onClose={() => {}} onOpenTask={() => {}} />, { wrapper: Wrapper })
  await view.findByRole('button', { name: 'Status: Todo' })
  await userEvent.type(view.getByLabelText('Task title'), 'Fix login')
  await userEvent.click(view.getByRole('button', { name: 'Source' }))
  await userEvent.type(await view.findByLabelText('Source URL'), '  https://github.com/acme/app/issues/1  {Enter}')
  await view.findByRole('button', { name: 'Source: https://github.com/acme/app/issues/1' })
  // saving the source must not create the task
  expect(created).toEqual([])
  await userEvent.click(view.getByRole('button', { name: 'Create task' }))
  await waitFor(() => expect(created).toHaveLength(1))
  expect(created[0]).toMatchObject({ title: 'Fix login', source_url: 'https://github.com/acme/app/issues/1' })
})

test('a new task starts in the project of the open page, else the last one opened', async () => {
  const created: Array<{ project_id: string }> = []
  api(created)
  const inner = globalThis.fetch
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL((input as Request).url)
    const id = /projects\/([^/]+)\/statuses/.exec(url.pathname)?.[1]
    if (url.pathname.endsWith('/projects')) return Response.json({ items: [project, { ...project, id: 'project-2', name: 'Harbor', key: 'HAR' }, { ...project, id: 'project-3', name: 'Dock', key: 'DOC' }], next_cursor: null })
    if (id) return Response.json({ items: [{ ...status('todo', 'Todo', 'unstarted', 0), project_id: id }], next_cursor: null })
    return inner(input)
  }) as unknown as typeof fetch
  const route = (path: string) => function Route({ children }: { children: ReactNode }) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
    return <QueryClientProvider client={client}><MemoryRouter initialEntries={[path]}><WorkspaceContext.Provider value={{ workspace, workspaces: [workspace], selectWorkspace: () => {} }}>{children}</WorkspaceContext.Provider></MemoryRouter></QueryClientProvider>
  }
  const send = async (path: string) => {
    const view = render(<NewTaskDialog onClose={() => {}} onOpenTask={() => {}} />, { wrapper: route(path) })
    await userEvent.type(await view.findByLabelText('Task title'), 'Pack')
    await waitFor(() => expect((view.getByRole('button', { name: 'Create task' }) as HTMLButtonElement).disabled).toBe(false))
    await userEvent.click(view.getByRole('button', { name: 'Create task' }))
    await waitFor(() => expect(created.length).toBeGreaterThan(0))
    view.unmount()
    return created.splice(0)[0].project_id
  }
  expect(await send('/projects/project-2/work')).toBe('project-2')
  window.localStorage.setItem('circleai.lastProject', 'project-3')
  expect(await send('/inbox')).toBe('project-3')
})

test('keys typed right after the click, before the dialog is drawn, end up in the focused title', async () => {
  api([])
  startTypeAhead()
  for (const key of 'Fix login') window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
  const view = render(<NewTaskDialog onClose={() => {}} onOpenTask={() => {}} />, { wrapper: Wrapper })
  const title = (await view.findByLabelText('Task title')) as HTMLInputElement
  await waitFor(() => expect(title.value).toBe('Fix login'))
  expect(document.activeElement).toBe(title)
})

test('a Bug label shows Severity with Sev3, the picker applies the Bug template, and the chosen severity is saved', async () => {
  const created: unknown[] = []
  const values: unknown[] = []
  api(created)
  const base = globalThis.fetch
  const option = (id: string, name: string) => ({ id, name, color: '#888', position: 0 })
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = input as Request
    const path = new URL(request.url).pathname
    if (request.method === 'GET' && path.endsWith('/labels')) return Response.json({ items: [{ id: 'l-bug', workspace_id: 'workspace-1', project_id: 'project-1', name: 'Bug', color: '#d00', version: 1, created_at: '', updated_at: '' }], next_cursor: null })
    if (request.method === 'GET' && path.endsWith('/fields')) return Response.json({ items: [{ id: 'f-sev', name: 'Severity', kind: 'select', options: [option('o1', 'Sev1'), option('o3', 'Sev3'), option('o4', 'Sev4')] }], next_cursor: null })
    if (request.method === 'PUT' && path.includes('/fields/')) { values.push(await request.json()); return Response.json({}) }
    return base(input, init)
  }) as unknown as typeof fetch
  const view = render(<NewTaskDialog onClose={() => {}} onOpenTask={() => {}} />, { wrapper: Wrapper })
  await view.findByRole('button', { name: 'Status: Todo' })
  await userEvent.type(view.getByLabelText('Task title'), 'Crash on save')
  expect(view.queryByRole('button', { name: /Severity/ })).toBeNull()
  await userEvent.click(view.getByRole('button', { name: /Template/ }))
  await userEvent.click(await view.findByRole('menuitem', { name: 'Bug' }))
  expect((await view.findByRole('button', { name: 'Severity: Sev3' })).textContent).toBe('Sev3')
  await userEvent.click(view.getByRole('button', { name: 'Severity: Sev3' }))
  await userEvent.click(await view.findByRole('menuitem', { name: 'Sev4' }))
  await userEvent.click(view.getByRole('button', { name: 'Create task' }))
  await waitFor(() => expect(values).toEqual([{ value: 'o4' }]))
  expect((created[0] as { label_ids: string[] }).label_ids).toEqual(['l-bug'])
})

/** A project's labels and fields as the server answers; `kit` adds the Sev labels and the Severity field. */
function bugProject(kit: boolean, created: unknown[], values: unknown[] = []) {
  api(created)
  const base = globalThis.fetch
  const named = (id: string, name: string) => ({ id, name, workspace_id: 'workspace-1', project_id: 'project-1', color: '#888', version: 1, created_at: '', updated_at: '' })
  const labels = [named('l-bug', 'Bug'), ...(kit ? ['Sev1', 'Sev2', 'Sev3', 'Sev4'].map((name) => named(`l-${name.toLowerCase()}`, name)) : [])]
  const options = ['Sev1', 'Sev2', 'Sev3', 'Sev4'].map((name, index) => ({ id: `o${index + 1}`, name, color: '#888', position: index }))
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = input as Request
    const path = new URL(request.url).pathname
    if (request.method === 'GET' && path.endsWith('/labels')) return Response.json({ items: labels, next_cursor: null })
    if (request.method === 'GET' && path.endsWith('/fields')) return Response.json({ items: kit ? [{ id: 'f-sev', name: 'Severity', kind: 'select', options }] : [], next_cursor: null })
    if (request.method === 'PUT' && path.includes('/fields/')) { values.push(await request.json()); return Response.json({}) }
    return base(input, init)
  }) as unknown as typeof fetch
}

async function pickBug(view: ReturnType<typeof render>) {
  await view.findByRole('button', { name: 'Status: Todo' })
  await userEvent.type(view.getByLabelText('Task title'), 'Crash on save')
  await userEvent.click(view.getByRole('button', { name: /Template/ }))
  await userEvent.click(await view.findByRole('menuitem', { name: 'Bug' }))
}

test('a Bug in a project with the kit saves its Sev label, the Severity value and shows the chip in the Labels row', async () => {
  const created: unknown[] = []
  const values: unknown[] = []
  bugProject(true, created, values)
  const view = render(<NewTaskDialog onClose={() => {}} onOpenTask={() => {}} />, { wrapper: Wrapper })
  await pickBug(view)
  expect((await view.findByRole('button', { name: 'Severity: Sev3' })).textContent).toBe('Sev3')
  expect((await view.findByRole('button', { name: /Labels/ })).textContent).not.toContain('Sev3') // RF07: severity shows once, on its own button
  await userEvent.click(view.getByRole('button', { name: 'Create task' }))
  await waitFor(() => expect(values).toEqual([{ value: 'o3' }]))
  expect((created[0] as { label_ids: string[] }).label_ids).toEqual(['l-bug', 'l-sev3'])
})

test('a Bug in a project without the kit offers the setup instead of a Severity picker', async () => {
  const created: unknown[] = []
  bugProject(false, created)
  const view = render(<NewTaskDialog onClose={() => {}} onOpenTask={() => {}} />, { wrapper: Wrapper })
  await pickBug(view)
  const link = await view.findByRole('link', { name: 'Set up quality tracking to track severity' })
  expect(link.getAttribute('href')).toBe('/tasks/projects/project-1/settings/fields')
  expect(view.queryByRole('button', { name: /Severity/ })).toBeNull()
  await userEvent.click(view.getByRole('button', { name: 'Create task' }))
  await waitFor(() => expect(created.length).toBe(1))
  expect((created[0] as { label_ids: string[] }).label_ids).toEqual(['l-bug'])
})

test('a Sev2 label picked by hand sets the Severity field and is the only Sev label', async () => {
  const created: unknown[] = []
  const values: unknown[] = []
  bugProject(true, created, values)
  const view = render(<NewTaskDialog onClose={() => {}} onOpenTask={() => {}} />, { wrapper: Wrapper })
  await pickBug(view)
  await userEvent.click(await view.findByRole('button', { name: /Labels/ }))
  await userEvent.type(await view.findByRole('combobox', { name: 'Change labels' }), 'sev2{Enter}')
  await userEvent.keyboard('{Escape}')
  await userEvent.click(await view.findByRole('button', { name: 'Create task' }))
  await waitFor(() => expect(values).toEqual([{ value: 'o2' }]))
  expect((created[0] as { label_ids: string[] }).label_ids.sort()).toEqual(['l-bug', 'l-sev2'])
})

test('the Template menu row is the template name with the detail on a muted second line', async () => {
  bugProject(false, [], [])
  const view = render(<NewTaskDialog onClose={() => {}} onOpenTask={() => {}} />, { wrapper: Wrapper })
  await view.findByRole('button', { name: 'Status: Todo' })
  await userEvent.click(view.getByRole('button', { name: /Template/ }))
  const row = await view.findByRole('menuitem', { name: 'Bug' })
  expect(row.textContent).toContain('6 headings, 3 sub-tasks, Bug label')
})
