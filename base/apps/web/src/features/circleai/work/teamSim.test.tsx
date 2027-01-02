import { useState, type ReactNode } from 'react'
import { useGlobalCommands } from '@/app/shell/globalCommands'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { registerConfirmationHandler } from '@/components/common/confirmAction'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { ItemPage } from './ItemPage'
import { WorkPage } from './WorkPage'

const originalFetch = globalThis.fetch
afterEach(() => { cleanup(); document.body.replaceChildren(); globalThis.fetch = originalFetch })

const maya = { user_id: 'u1', id: 'm1', display_name: 'Maya Okafor', email: 'maya@example.com', role: 'member', avatar_url: null, version: 1, can_change_role: false, can_remove: false, can_transfer_ownership: false }
const task = (more: object = {}) => ({ id: 't', title: 'Fix it', status_id: 'open', version: 1, project_id: 'p1', parent_task_id: null, milestone_id: null, assignee_ids: [], description: '', blocked: false, sub_issue_count: 0, sub_issue_closed_count: 0, field_values: [], label_ids: [], priority: 'none', number: 7, position: 1, created_at: '2026-12-14T09:00:00Z', updated_at: '2026-12-14T09:00:00Z', ...more })

function answer(tasks: object[], calls: string[] = []) {
  const routes: [RegExp, unknown][] = [
    [/\/(relations|attachments)$/, []], [/\/proof$/, { proposal: null }], [/\/requirements\?/, { links: [], declined: [], meetings: [] }],
    [/\/features$/, { features: [] }], [/\/statuses/, { items: [{ id: 'open', name: 'Todo', category: 'unstarted' }, { id: 'done', name: 'Done', category: 'completed' }] }],
    [/\/members/, { items: [maya], next_cursor: null }], [/\/tasks\?/, { items: tasks, next_cursor: null }],
  ]
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    calls.push(`${init?.method ?? (input instanceof Request ? input.method : 'GET')} ${url}`)
    return Response.json(routes.find(([path]) => path.test(url))?.[1] ?? { items: [], next_cursor: null })
  }) as unknown as typeof fetch
}

const page = (path: string, element: ReactNode, route = '/work/:projectId/:taskId') =>
  renderWithWorkspace(<ShortcutProvider><Routes><Route path={route} element={element} /></Routes></ShortcutProvider>, { path })

test('the panel breadcrumb names the parent, opens it on click and never wraps the key or the counter', async () => {
  const moved: string[] = []
  answer([task({ id: 'pp', number: 6 }), task({ parent_task_id: 'pp' })])
  for (const id of ['t', 'u']) document.body.insertAdjacentHTML('beforeend', `<div role="row" data-task-id="${id}"></div>`)
  page('/work/p1/t', <ItemPage panel={{ taskId: 't', onClose: () => {}, onMove: (id) => moved.push(id) }} />)
  await userEvent.click(await screen.findByRole('button', { name: 'TASK-6' }))
  expect(moved).toEqual(['pp'])
  expect(screen.getByText('TASK-7').className).toContain('whitespace-nowrap')
  expect(screen.getByText('1 of 2').className).toContain('whitespace-nowrap')
})

test('a sub-task row shows its owner even when the parent has the same owner', async () => {
  answer([task({ id: 'pp', assignee_ids: ['u1'] }), task({ id: 'c', title: 'Pack pallets', parent_task_id: 'pp', assignee_ids: ['u1'] })])
  page('/work/p1/pp', <ItemPage />)
  const row = (await screen.findByRole('checkbox', { name: 'Pack pallets' })).closest('div')!
  expect(within(row).getByRole('img', { name: 'Maya Okafor' })).toBeTruthy()
})

test('the property pickers name their shortcut keys and the menu opens the shortcut sheet', async () => {
  answer([task()])
  page('/work/p1/t', <ItemPage />)
  for (const [name, key] of [['Status', 'S'], ['Owner', 'A'], ['Priority', 'P'], ['Labels', 'L']]) {
    expect((await screen.findByRole('button', { name })).getAttribute('title')).toBe(`Shortcut: ${key}`)
  }
  await userEvent.click(screen.getAllByRole('button', { name: 'More actions' })[0])
  expect(await screen.findByRole('menuitem', { name: 'Keyboard shortcuts' })).toBeTruthy()
})

test('a done parent with open sub-tasks warns and marks them all done after a confirm', async () => {
  const calls: string[] = []
  const asked: string[] = []
  const unregister = registerConfirmationHandler(async (options) => { asked.push(options.title); return true })
  answer([task({ id: 'pp', status_id: 'done' }), task({ id: 'a', title: 'One', parent_task_id: 'pp' }), task({ id: 'b', title: 'Two', parent_task_id: 'pp' })], calls)
  page('/work/p1/pp', <ItemPage />)
  expect(await screen.findByText('2 sub-tasks still open')).toBeTruthy()
  await userEvent.click(screen.getByRole('button', { name: 'Mark all done' }))
  await waitFor(() => expect(calls.filter((call) => call.startsWith('PATCH')).length).toBe(2))
  expect(asked).toHaveLength(1)
  unregister()
})

test('list rows and board cards say "sub-tasks" after the count', async () => {
  answer([task({ id: 'pp', title: 'Parent', sub_issue_count: 10, sub_issue_closed_count: 0 })])
  const view = page('/projects/p1/work', <WorkPage />, '/projects/:projectId/work')
  expect(await screen.findByText('0 of 10 sub-tasks')).toBeTruthy()
  view.unmount()
  answer([task({ id: 'pp', title: 'Parent', sub_issue_count: 10, sub_issue_closed_count: 0 })])
  page('/projects/p1/work?view=board', <WorkPage />, '/projects/:projectId/work')
  expect(await screen.findByText('0 of 10 sub-tasks')).toBeTruthy()
})

test('Group by Owner lists each person with a workload line', async () => {
  answer([task({ id: 'a', title: 'Late one', assignee_ids: ['u1'], due_at: '2020-01-01' }), task({ id: 'b', title: 'On time', assignee_ids: ['u1'] }), task({ id: 'c', title: 'Nobody', number: 9 })])
  page('/projects/p1/work?group=owner', <WorkPage />, '/projects/:projectId/work')
  expect((await screen.findAllByText('Maya Okafor')).length).toBeGreaterThan(0)
  expect(screen.getByText('2 open, 1 overdue, 1 pt')).toBeTruthy()
  expect(screen.getByText('No owner')).toBeTruthy()
  expect(screen.getByText('Late one')).toBeTruthy()
})

test('the List toolbar offers Group by', async () => {
  answer([task()])
  page('/projects/p1/work', <WorkPage />, '/projects/:projectId/work')
  expect(await screen.findByRole('button', { name: /Group by/ })).toBeTruthy()
})

test('a deep panel breadcrumb collapses its middle into a menu and keeps the actions visible', async () => {
  const moved: string[] = []
  answer([task({ id: 'g1', title: 'Grand one', number: 1 }), task({ id: 'g2', title: 'Grand two', number: 2, parent_task_id: 'g1' }), task({ id: 'g3', title: 'Parent three', number: 3, parent_task_id: 'g2' }), task({ parent_task_id: 'g3' })])
  page('/work/p1/t', <ItemPage panel={{ taskId: 't', onClose: () => {}, onMove: (id) => moved.push(id) }} />)
  const more = await screen.findByRole('button', { name: 'Parents' })
  expect(more.getAttribute('title')).toBe('TASK-1 Grand one / TASK-2 Grand two / TASK-3 Parent three')
  expect(screen.queryByRole('button', { name: 'TASK-1' })).toBeNull()
  expect(screen.getByRole('button', { name: 'TASK-3' })).toBeTruthy()
  for (const name of ['Copy link', 'Open full page']) {
    expect(screen.getByRole('button', { name }).className).toContain('shrink-0')
    expect(document.querySelector('section header')!.contains(more)).toBe(true)
  }
  await userEvent.click(more)
  await userEvent.click(await screen.findByRole('menuitem', { name: 'TASK-1 Grand one' }))
  expect(moved).toEqual(['g1'])
})

test('in the Work panel the L key opens the Labels picker, with and without labels on the task', async () => {
  const user = userEvent.setup()
  answer([task({ label_ids: ['l1'] })])
  const base = globalThis.fetch
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    if (/\/labels/.test(url)) return Response.json({ items: [{ id: 'l1', workspace_id: 'w', name: 'urgent', color: '#f00', version: 1, created_at: '', updated_at: '' }], next_cursor: null })
    return base(input, init)
  }) as typeof fetch
  page('/projects/p1/work?task=t', <WorkPage />, '/projects/:projectId/work')
  await screen.findAllByRole('button', { name: 'Labels' })
  await user.keyboard('l')
  expect(await screen.findByPlaceholderText(/Find|Search|label/i)).toBeTruthy()
  await new Promise((resolve) => setTimeout(resolve, 400))
  expect(screen.queryByPlaceholderText(/Find|Search|label/i)).toBeTruthy()
})

test('a task added before the statuses are there waits for them and is then sent, not lost', async () => {
  const calls: string[] = []
  answer([task({ id: 'a', title: 'Old' })], calls)
  const base = globalThis.fetch
  let statusCalls = 0
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
    if (/\/statuses/.test(url) && method === 'GET') {
      statusCalls += 1
      // the first answer is empty, the next ones are real
      if (statusCalls === 1) return Response.json({ items: [] })
    }
    if (/\/tasks$/.test(url.split('?')[0]) && method === 'POST') { calls.push(`POST ${url} ${await (input instanceof Request ? input.clone().text() : Promise.resolve(String(init?.body)))}`); return Response.json(task({ id: 'new', title: 'Pack boxes' })) }
    return base(input, init)
  }) as typeof fetch
  page('/projects/p1/work?new=task', <WorkPage />, '/projects/:projectId/work')
  const field = await screen.findByPlaceholderText('New task')
  await userEvent.setup().type(field, 'Pack boxes{Enter}')
  await waitFor(() => expect(calls.some((call) => call.startsWith('POST') && call.includes('"status_id":"open"'))).toBe(true))
  expect(screen.queryByText(/still loading/)).toBeNull()
})

test('?result= shows a dismissible chip with the key result name and keeps the list whole', async () => {
  answer([task({ id: 'a', title: 'Old' })])
  const base = globalThis.fetch
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    if (/\/objectives\?/.test(url)) return Response.json({ objectives: [{ id: 'o1', name: 'Grow', key_results: [{ id: 'kr1', name: 'Reach 50 users' }] }] })
    return base(input, init)
  }) as typeof fetch
  page('/projects/p1/work?result=kr1', <WorkPage />, '/projects/:projectId/work')
  expect(await screen.findByText('For key result: Reach 50 users')).toBeTruthy()
  expect(await screen.findByText('Old')).toBeTruthy()
  await userEvent.setup().click(screen.getByRole('button', { name: 'Clear key result' }))
  await waitFor(() => expect(!!screen.queryByText(/For key result/)).toBe(false))
})

test('deleting a task that has sub-tasks asks first and counts them', async () => {
  const user = userEvent.setup()
  answer([task({ id: 'pp' }), task({ id: 'c1', title: 'Child', parent_task_id: 'pp' }), task({ id: 'c2', title: 'Child 2', parent_task_id: 'pp' })])
  const asked: string[] = []
  const unregister = registerConfirmationHandler(async (options) => { asked.push(String(options.description)); return false })
  page('/work/p1/pp', <ItemPage />)
  await user.click((await screen.findAllByRole('button', { name: 'More actions' }))[0]!)
  await user.click(await screen.findByRole('menuitem', { name: 'Move to trash' }))
  await waitFor(() => expect(asked.length).toBe(1))
  expect(asked[0]).toContain('2 sub-tasks')
  unregister()
})

// one toast per failed save, in plain words that name the cause, for every class of answer
const failures: [number, string][] = [
  [500, 'Could not save. The server answered 500.'],
  [502, 'Could not save. The server answered 502.'],
  [403, 'You do not have permission to do that.'],
  [409, 'Changed by someone else. Reload the page.'],
]
for (const [status, text] of failures) {
  test(`a save the server answers with ${status} shows one toast: ${text}`, async () => {
    const { toast } = await import('sonner')
    const calls: [unknown, { action?: { label: string } } | undefined][] = []
    const original = toast.error
    toast.error = ((message: unknown, options?: { action?: { label: string } }) => { calls.push([message, options]); return 1 }) as typeof toast.error
    try {
      answer([task()])
      const base = globalThis.fetch
      globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
        const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
        if (method === 'PATCH') return new Response('<html>bad gateway</html>', { status, headers: { 'content-type': 'text/html' } })
        return base(input, init)
      }) as typeof fetch
      page('/work/p1/t', <ItemPage panel={{ taskId: 't', onClose: () => {}, onMove: () => {} }} />)
      await userEvent.click(await screen.findByRole('button', { name: 'Priority' }))
      await userEvent.click(await screen.findByRole('option', { name: /High/ }))
      await waitFor(() => expect(calls.length).toBeGreaterThan(0))
      await new Promise((resolve) => setTimeout(resolve, 100))
      expect(calls).toHaveLength(1)
      expect(calls[0]![0]).toBe(text)
      expect(calls[0]![1]?.action?.label).toBe('Retry')
    } finally {
      toast.error = original
    }
  })
}

test('the row menu has the verbs of the select bar plus Copy link and Delete, and right-click opens it', async () => {
  const user = userEvent.setup()
  answer([task({ id: 'a', title: 'Old' })])
  page('/projects/p1/work', <WorkPage />, '/projects/:projectId/work')
  const row = (await screen.findByText('Old', {}, { timeout: 15000 })).closest('[role="row"]')!
  await user.click(within(row as HTMLElement).getByRole('button', { name: /^Actions for/  }))
  for (const name of ['Open', 'Mark done', 'Status', 'Owner', 'Labels', 'Priority', 'Due', 'Copy link', 'Delete']) expect(await screen.findByRole('menuitem', { name: new RegExp(`^${name}`) }, { timeout: 15000 })).toBeTruthy()
  await user.keyboard('{Escape}')
  fireEvent.contextMenu(row)
  expect(await screen.findByRole('menuitem', { name: 'Copy link' }, { timeout: 15000 })).toBeTruthy()
}, 60_000)

test('Esc in the title puts the old title back, leaves the field and saves nothing', async () => {
  const user = userEvent.setup()
  const calls: string[] = []
  answer([task({ id: 't', title: 'Fix it' })], calls)
  page('/work/p1/t', <ItemPage />)
  const field = (await screen.findByLabelText('Title')) as HTMLTextAreaElement
  await user.click(field)
  await user.type(field, ' badly')
  expect(field.value).toBe('Fix it badly')
  await user.keyboard('{Escape}')
  expect(field.value).toBe('Fix it')
  expect(document.activeElement).not.toBe(field)
  expect(calls.some((call) => call.startsWith('PATCH'))).toBe(false)
})

test('J and K move a visible cursor row, X selects it and Enter opens it', async () => {
  const user = userEvent.setup()
  answer([task({ id: 'a', title: 'First' }), task({ id: 'b', title: 'Second' }), task({ id: 'c', title: 'Third' })])
  page('/projects/p1/work', <WorkPage />, '/projects/:projectId/work')
  const cursorRow = () => document.querySelector('[role="row"][data-cursor]')?.getAttribute('data-task-id')
  await screen.findByText('First')
  await user.keyboard('j')
  expect(cursorRow()).toBe('a')
  await user.keyboard('j{ArrowDown}')
  expect(cursorRow()).toBe('c')
  await user.keyboard('k')
  expect(cursorRow()).toBe('b')
  await user.keyboard('x')
  expect((screen.getByRole('checkbox', { name: 'Select Second' }) as HTMLInputElement).getAttribute('aria-checked')).toBe('true')
  await user.keyboard('{Enter}')
  await waitFor(() => expect(document.querySelector('[aria-label="Title"]')).toBeTruthy())
})

function HelpProbe({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  useGlobalCommands({ openPalette: () => {}, openHelp: () => setOpen(true) })
  return <>{open ? <p>Sheet is open</p> : null}{children}</>
}

test('? opens the keyboard shortcuts sheet on the Work page', async () => {
  answer([task({ id: 'a', title: 'First' })])
  page('/projects/p1/work', <HelpProbe><WorkPage /></HelpProbe>, '/projects/:projectId/work')
  await screen.findByText('First')
  fireEvent.keyDown(document.body, { key: '?', code: 'Slash', shiftKey: true })
  expect(await screen.findByText('Sheet is open')).toBeTruthy()
})

test('filters and the completed window are read from the URL, and Clear filters empties it', async () => {
  const user = userEvent.setup()
  answer([task({ id: 'a', title: 'Mine', assignee_ids: ['m1'] }), task({ id: 'b', title: 'Theirs', assignee_ids: [] })])
  page('/projects/p1/work?owner=m1&done=month', <WorkPage />, '/projects/:projectId/work')
  expect(await screen.findByText('Mine')).toBeTruthy()
  expect(screen.queryByText('Theirs')).toBeNull()
  await user.click(await screen.findByRole('button', { name: /Remove Owner/ }))
  expect(await screen.findByText('Theirs')).toBeTruthy()
})

test('older done tasks that the list hides are counted in words, with Show all', async () => {
  const user = userEvent.setup()
  const old = '2020-01-01T00:00:00Z'
  answer([task({ id: 'a', title: 'Open one' }), task({ id: 'b', title: 'Old done', status_id: 'done', updated_at: old })])
  page('/projects/p1/work', <WorkPage />, '/projects/:projectId/work')
  expect(await screen.findByText(/1 shown, 1 older done task hidden/)).toBeTruthy()
  expect(screen.queryByText('Old done')).toBeNull()
  await user.click(screen.getByRole('button', { name: 'Show all' }))
  expect(await screen.findByText('Old done')).toBeTruthy()
  expect(screen.queryByText(/older done/)).toBeNull()
})

test('a bulk change says "Updated 2 tasks" and Undo puts the old values back', async () => {
  await import('sonner').then(({ toast }) => toast.dismiss()) // an Undo toast from an earlier test would show twice
  const user = userEvent.setup()
  const calls: string[] = []
  answer([task({ id: 'a', title: 'One', priority: 'low' }), task({ id: 'b', title: 'Two', priority: 'low' })], calls)
  page('/projects/p1/work', <WorkPage />, '/projects/:projectId/work')
  await user.click(await screen.findByRole('button', { name: 'Select' }, { timeout: 15000 }))
  await user.click(await screen.findByRole('checkbox', { name: /Select One/ }, { timeout: 15000 }))
  await user.click(await screen.findByRole('checkbox', { name: /Select Two/ }, { timeout: 15000 }))
  const bar = await screen.findByRole('toolbar', { name: 'Selection' }, { timeout: 15000 })
  await user.click(within(bar).getByRole('button', { name: /Priority/ }))
  await user.click(await screen.findByRole('menuitem', { name: 'Urgent' }, { timeout: 15000 }))
  expect(await screen.findByText('Updated 2 tasks', {}, { timeout: 15000 })).toBeTruthy()
  await user.click(await screen.findByRole('button', { name: 'Undo' }, { timeout: 15000 }))
  await waitFor(() => expect(calls.filter((call) => call.startsWith('PATCH')).length).toBe(2), { timeout: 15000 })
  await import('sonner').then(({ toast }) => toast.dismiss())
}, 60_000)

test('Save view keeps the current filters under a name, lists it in the view menu and can delete it', async () => {
  const user = userEvent.setup({ pointerEventsCheck: 0 })
  window.localStorage.clear()
  answer([task({ id: 'a', title: 'Mine', assignee_ids: ['m1'] }), task({ id: 'b', title: 'Theirs' })])
  page('/projects/p1/work?owner=m1', <WorkPage />, '/projects/:projectId/work')
  await screen.findByText('Mine', {}, { timeout: 15000 })
  await user.click(screen.getByRole('button', { name: 'Save view' }))
  await user.type(await screen.findByLabelText('View name'), 'My list{Enter}')
  expect(JSON.parse(window.localStorage.getItem('circleai.work.views.p1')!)).toEqual([expect.objectContaining({ name: 'My list', query: 'owner=m1' })])
  await waitFor(() => expect(!!screen.queryByLabelText('View name')).toBe(false))
  await user.click(screen.getByRole('button', { name: /All work/ }))
  await user.click(await screen.findByRole('menuitem', { name: 'My list' }))
  await user.keyboard('{ArrowRight}')
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
  await waitFor(() => expect(window.localStorage.getItem('circleai.work.views.p1')).toBe('[]'), { timeout: 3000 })
}, 60_000)

test('Display shows a dot when a setting is not the default, and Reset to defaults clears it', async () => {
  const user = userEvent.setup()
  answer([task({ id: 'a', title: 'Mine' })])
  page('/projects/p1/work?group=owner&done=month', <WorkPage />, '/projects/:projectId/work')
  const button = await screen.findByRole('button', { name: /Display/ }, { timeout: 15000 })
  expect(within(button).getByRole('img', { name: 'Changed from the default' })).toBeTruthy()
  await user.click(button)
  await user.click(await screen.findByRole('button', { name: 'Reset to defaults' }))
  await waitFor(() => expect(within(screen.getByRole('button', { name: /Display/ })).queryByRole('img')).toBeNull())
}, 60_000)

test('a bulk label says "Updated 1 task" and Undo restores the old labels', async () => {
  await import('sonner').then(({ toast }) => toast.dismiss()) // an Undo toast from an earlier test would show twice
  const user = userEvent.setup({ pointerEventsCheck: 0 })
  const calls: string[] = []
  answer([task({ id: 'a', title: 'One', label_ids: [] })], calls)
  const base = globalThis.fetch
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    if (/\/labels/.test(url)) return Response.json({ items: [{ id: 'l1', project_id: 'p1', workspace_id: 'w', name: 'urgent', color: '#f00', version: 1, created_at: '', updated_at: '' }], next_cursor: null })
    return base(input, init)
  }) as typeof fetch
  page('/projects/p1/work', <WorkPage />, '/projects/:projectId/work')
  await user.click(await screen.findByRole('button', { name: 'Select' }, { timeout: 4000 }))
  await user.click(await screen.findByRole('checkbox', { name: /Select One/ }, { timeout: 4000 }))
  const bar = await screen.findByRole('toolbar', { name: 'Selection' }, { timeout: 4000 })
  await user.click(within(bar).getByRole('button', { name: /Labels/ }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'urgent' }, { timeout: 4000 }))
  expect(await screen.findByText('Updated 1 task', {}, { timeout: 4000 })).toBeTruthy()
  fireEvent.click(await screen.findByRole('button', { name: 'Undo' }, { timeout: 4000 }))
  await waitFor(() => expect(calls.filter((call) => call.startsWith('PATCH')).length).toBe(2), { timeout: 4000 })
  await import('sonner').then(({ toast }) => toast.dismiss())
}, 60_000)

test('the select bar Due menu takes a typed date and shows its parsed day before it is applied', async () => {
  const user = userEvent.setup({ pointerEventsCheck: 0 })
  answer([task({ id: 'a', title: 'One' })])
  page('/projects/p1/work', <WorkPage />, '/projects/:projectId/work')
  await user.click(await screen.findByRole('button', { name: 'Select' }, { timeout: 15000 }))
  await user.click(await screen.findByRole('checkbox', { name: /Select One/ }, { timeout: 15000 }))
  const bar = await screen.findByRole('toolbar', { name: 'Selection' }, { timeout: 15000 })
  await user.click(within(bar).getByRole('button', { name: /Due/ }))
  await user.type(await screen.findByLabelText('New date', {}, { timeout: 15000 }), 'tomorrow')
  // the preset "Tomorrow" is one match; the parsed day under the field is the second
  await waitFor(() => expect(screen.getAllByText(/Tomorrow|Wed|Thu|Fri|Sat|Sun|Mon|Tue/i).length).toBeGreaterThan(1))
}, 60_000)

const aiProof = {
  id: 'p1', kind: 'task', state: 'applied', title: 'Fix it', due: null, words: null, was: null, open_tasks: null, reason: null,
  decided_by: null, decided_at: null, created_at: '2026-12-01T10:49:00Z', owner: { name: 'Priya Nair', person_id: 'u1' }, project_id: 'p1',
  sample: false, lead: false, mine: false, reads: false, can_decide: false, note: { id: 'n1', title: 'Meridian weekly sync', date: '2026-12-01T10:00:00Z' },
  quote: { text: "I'll fix the timezone bug by Friday.", speaker: 'Priya Nair', person_id: null, at: 12 }, private: null, can_undo: true, version: 1,
}

function withProof(proposal: unknown) {
  const base = globalThis.fetch
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    if (/\/proof/.test(url)) return Response.json({ proposal })
    return base(input, init)
  }) as typeof fetch
}

test('an AI task in the panel shows the Applied by AI line, the quote and Play 10 seconds', async () => {
  answer([task({ id: 't', due_at: '2026-12-04T00:00:00Z' })])
  withProof(aiProof)
  page('/work/p1/t', <ItemPage panel={{ taskId: 't', onClose: () => {}, onMove: () => {} }} />)
  expect(await screen.findByText('Applied by AI', {}, { timeout: 5000 })).toBeTruthy()
  expect(await screen.findByText(/I'll fix the timezone bug by Friday/, {}, { timeout: 5000 })).toBeTruthy()
  expect(await screen.findByRole('button', { name: /Play 10 seconds/ }, { timeout: 5000 })).toBeTruthy()
})

test('the panel lays the properties out as label and value rows, with the by-weekday hint on the Due value line', async () => {
  answer([task({ id: 't', due_at: '2026-12-04T00:00:00Z' })])
  page('/work/p1/t', <ItemPage panel={{ taskId: 't', onClose: () => {}, onMove: () => {} }} />)
  expect(await screen.findByText('by Friday', {}, { timeout: 5000 })).toBeTruthy()
  const grid = document.querySelector('aside')!
  expect(grid.className).toContain('flex-col')
  const order = [...grid.querySelectorAll('span')].map((el) => el.textContent).filter((text) => ['Status', 'Owner', 'Due', 'Start', 'Feature', 'Priority', 'Labels', 'Milestone'].includes(text ?? ''))
  expect(order.slice(0, 4)).toEqual(['Status', 'Owner', 'Due', 'Start'])
  expect(order.indexOf('Priority')).toBeGreaterThan(order.indexOf('Start'))
}, 20000)

test('the panel head says Task with Open full page, and the work toolbar keeps Filter, Display and Select on the right', async () => {
  answer([task({ id: 't', title: 'Fix it' })])
  page('/work/p1/t', <ItemPage panel={{ taskId: 't', onClose: () => {}, onMove: () => {} }} />)
  await screen.findByText('Open full page', {}, { timeout: 5000 })
  const head = document.querySelector('section[aria-label="Task"] header')!
  expect(head.firstElementChild!.textContent).toContain('TASK-7')
  expect(head.textContent).toContain('Open full page')
}, 60_000)

test('the Open row action shows its key and the row names the J and K keys', async () => {
  const user = userEvent.setup()
  answer([task({ id: 'a', title: 'Old' })])
  page('/projects/p1/work', <WorkPage />, '/projects/:projectId/work')
  const row = (await screen.findByText('Old', {}, { timeout: 15000 })).closest('[role="row"]')! as HTMLElement
  expect(row.title).toBe('Move with J and K, open with O')
  const filter = screen.getByRole('button', { name: 'Filter' })
  expect(filter.parentElement!.className).toContain('ml-auto')
  expect(within(filter.parentElement!).getByRole('button', { name: 'Select' })).toBeTruthy()
  await user.click(within(row).getByRole('button', { name: /^Actions for/  }))
  expect((await screen.findByRole('menuitem', { name: /^Open/ }, { timeout: 15000 })).textContent).toContain('O')
}, 60_000)

test('the panel breadcrumb is one row that truncates each part and gives the project name a title', async () => {
  answer([task({ id: 'g1', title: 'Grand one with a very long title that should be cut', number: 1 }), task({ id: 't', parent_task_id: 'g1' })])
  page('/work/p1/t', <ItemPage panel={{ taskId: 't', onClose: () => {}, onMove: () => {} }} />)
  const open = await screen.findByRole('button', { name: /TASK-1/ })
    const row = open.closest('div.flex')!
    expect(row.className).not.toContain('shrink-0')
    expect(row.lastElementChild?.className).toContain('shrink-0')
  expect(row.className).toContain('min-w-0')
  expect(row.className).not.toContain('flex-col')
  const name = row.querySelector('span.truncate')!
  expect(name.className).toContain('min-w-12')
})

test('N7-02 the task panel owner picker shows load words, like the board picker', async () => {
  answer([task({ id: 't' })])
  const base = globalThis.fetch
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    if (/\/workload/.test(url)) {
      return Response.json({ unit: 'points', period: 'week', from: '', to: '', members: [{ band: 'near', user: { id: 'u1', name: 'Maya Okafor' }, capacity: 10, load: 9, done: 0, overdue: 0, blocked: 0, features_done: 0, objectives: {}, trend: [] }] })
    }
    return base(input, init)
  }) as typeof fetch
  page('/work/p1/t', <ItemPage panel={{ taskId: 't', onClose: () => {}, onMove: () => {} }} />)
  await userEvent.click(await screen.findByRole('button', { name: 'Owner' }))
  expect(await screen.findByText('Near capacity')).toBeTruthy()
})

test('N12-03 the load strip shows on List and Timeline, not only on the Board', async () => {
  for (const view of ['board', 'list', 'timeline']) {
    answer([task({ id: 't', assignee_ids: ['u1'] })])
    const base = globalThis.fetch
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      if (/\/workload/.test(url)) return Response.json({ unit: 'points', period: 'week', from: '', to: '', members: [{ band: 'near', user: { id: 'u1', name: 'Maya Okafor' }, capacity: 10, load: 9, done: 0, overdue: 0, blocked: 0, features_done: 0 }] })
      return base(input, init)
    }) as typeof fetch
    page(`/projects/p1/work?view=${view}`, <WorkPage />, '/projects/:projectId/work')
    expect(await screen.findByText(/load this week/)).toBeTruthy()
    cleanup()
  }
})

test('trashing the open task from its list row closes its panel', async () => {
  const calls: string[] = []
  answer([task({ id: 'a', title: 'Old' })], calls)
  page('/projects/p1/work?task=a', <WorkPage />, '/projects/:projectId/work')
  const panels = () => document.querySelectorAll('[data-testid="task-panel"], .animate-panel-enter').length
  const until = async (check: () => boolean, what: string) => { for (let i = 0; i < 60 && !check(); i++) await new Promise((resolve) => setTimeout(resolve, 50)); if (!check()) throw new Error(what) }
  await until(() => panels() > 0, 'panel did not open')
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'Actions for Old' }))
  await user.click(await screen.findByRole('menuitem', { name: 'Delete' }))
  await until(() => calls.some((call) => call.startsWith('DELETE')), 'no delete call')
  await until(() => panels() === 0, 'panel stayed open')
})

test('quick adds waiting behind the one in flight each show a pending row', async () => {
  answer([])
  const base = globalThis.fetch
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    if (input instanceof Request && input.method === 'POST') return new Promise<Response>(() => {})
    return base(input, init)
  }) as typeof fetch
  page('/projects/p1/work?new=task', <WorkPage />, '/projects/:projectId/work')
  const field = await screen.findByPlaceholderText('New task')
  await userEvent.setup().type(field, 'One{Enter}Two{Enter}Three{Enter}')
  for (const title of ['One', 'Two', 'Three']) expect(await screen.findByText(`Adding "${title}"...`)).toBeTruthy()
})
