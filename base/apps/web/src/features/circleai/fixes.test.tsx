import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'bun:test'
import { useQuery } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { Providers } from '@/app/Providers'
import { registerConfirmationHandler } from '@/components/common/confirmAction'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { GroupHeader, TaskRow } from './components/lists'
import { NotePage } from './notes/NotePage'
import { ItemPage } from './work/ItemPage'
import { AddRow, WorkPage } from './work/WorkPage'
import { ActivityPage } from './activity/ActivityPage'
import { Palette } from './palette/Palette'
import { HomePage } from './home/HomePage'
import { NotesPage } from './notes/NotesPage'
import { ProcessingBar } from './notes/ProcessingBar'
import { TimelineView } from './work/TimelineView'
import { SpeakerField } from './components/more'
import { ai } from './work/api'
import { DecisionsPage } from './decisions/DecisionsPage'
import { ContextPage } from './context/ContextPage'
import { TemplatesPage } from './templates/TemplatesPage'
import { PrivacyPage } from './privacy/PrivacyPage'
import { ShareDialog } from './guest/ShareDialog'
import { Files } from './work/Files'

const originalFetch = globalThis.fetch
const originalAudio = globalThis.Audio
afterEach(() => { cleanup(); globalThis.fetch = originalFetch; globalThis.Audio = originalAudio })
const answer = (routes: [RegExp, unknown][], calls: string[] = []) => {
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    calls.push(`${init?.method ?? (input instanceof Request ? input.method : 'GET')} ${url}`)
    return Response.json(routes.find(([path]) => path.test(url))?.[1] ?? { items: [], next_cursor: null })
  }) as typeof fetch
}

test('a group with no grid still offers its add button', () => {
  render(<GroupHeader name="Grow income" open onAdd={() => {}} />)
  expect(screen.getByRole('button', { name: 'Add to Grow income' })).toBeTruthy()
})

test('a quote on a note plays that part, and the page has a main area', async () => {
  const played: number[] = []
  globalThis.Audio = class { currentTime = 0; paused = false; play() { played.push(this.currentTime); return Promise.resolve() } pause() {} } as unknown as typeof Audio
  const item = { id: 'i1', kind: 'task', state: 'proposed', title: 'Fix', due: null, words: null, owner: { name: null }, can_decide: false, quote: { speaker: 'Linh', at: 33, text: 'update the page' } }
  answer([[/\/notes\/n1$/, { id: 'n1', title: 'Sync', type: 'meeting', state: 'done', created_at: '2026-12-14T09:00:00Z', lines: [], voices: {}, suggested: [], items: [item] }]])
  renderWithWorkspace(<Routes><Route path="/notes/:noteId" element={<NotePage />} /></Routes>, { path: '/notes/n1' })
  const chip = await screen.findByRole('button', { name: /update the page/ })
  expect(screen.getByRole('main')).toBeTruthy()
  fireEvent.click(chip)
  expect(played).toEqual([33])
  expect(chip.getAttribute('aria-pressed')).toBe('true')
})

test('"Move to trash" moves at once with an Undo that restores from the trash', async () => {
  const calls: string[] = []
  const task = { id: 't', title: 'Fix it', status_id: 'open', version: 1, project_id: 'p1', parent_task_id: null, milestone_id: null, assignee_ids: [], description: '', blocked: false, sub_issue_count: 0, field_values: [], label_ids: [], priority: 'none', number: 1, position: 1, created_at: '2026-12-14T09:00:00Z', updated_at: '2026-12-14T09:00:00Z' }
  answer([[/\/features$/, { features: [] }], [/\/proof$/, { proposal: null }], [/\/(relations|attachments)$/, []], [/\/requirements\?/, { links: [], declined: [], meetings: [] }], [/\/tasks\/t\/restore$/, { ...task, version: 3 }], [/\/trash\/t$/, { ...task, version: 2 }], [/\/tasks\?/, { items: [task], next_cursor: null }]], calls)
  const asked: string[] = []
  const unregister = registerConfirmationHandler(async (options) => { asked.push(options.title); return false })
  renderWithWorkspace(<Routes><Route path="/work/:projectId/:taskId" element={<ItemPage />} /></Routes>, { path: '/work/p1/t' })
  fireEvent.click(await screen.findByRole('button', { name: 'More actions' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Move to trash' }))
  await waitFor(() => expect(calls.some((call) => call.startsWith('DELETE'))).toBe(true))
  expect(asked).toEqual([])
  fireEvent.click(await screen.findByRole('button', { name: 'Undo' }))
  await waitFor(() => expect(calls.some((call) => call.startsWith('POST') && call.endsWith('/tasks/t/restore'))).toBe(true))
  await import('sonner').then(({ toast }) => toast.dismiss()) // the toast would leak into the next tests
  unregister()
})

test('a read that meets a 502 is tried again', async () => {
  let tries = 0
  globalThis.fetch = (async () => (++tries === 1 ? Response.json({ error: 'The base app cannot be reached' }, { status: 502 }) : Response.json({ ok: true }))) as unknown as typeof fetch
  expect(await ai<{ ok: boolean }>('w1/inbox')).toEqual({ ok: true })
})

test('drop-down lists add no inline style sheet, which the content policy refuses', async () => {
  render(<Providers><Select open items={[{ value: 'a', label: 'A' }]} value="a"><SelectTrigger aria-label="List">A</SelectTrigger><SelectContent><SelectItem value="a">A</SelectItem></SelectContent></Select></Providers>)
  await screen.findByRole('option', { name: 'A' })
  expect([...document.querySelectorAll('style')].filter((style) => style.textContent?.includes('base-ui'))).toEqual([])
})

test('fonts are never inlined as data: addresses, which the content policy refuses', async () => {
  const config = await Bun.file(new URL('../../../vite.config.ts', import.meta.url)).text()
  expect(config).toContain('assetsInlineLimit')
})

test('a scope line is added with no task template menu', () => {
  answer([])
  renderWithWorkspace(<AddRow start label="Add line" onAdd={() => {}} />, { path: "/" })
  expect(screen.queryByRole('combobox', { name: 'Template' })).toBeNull()
})

test('a playing sample offers Pause', () => {
  render(<SpeakerField label="Speaker 1" state={{ kind: "open", people: [], me: false }} onPlay={() => {}} playing />)
  expect(screen.getByRole('button', { name: 'Pause' })).toBeTruthy()
})

test('files that do not load say so and offer another try', async () => {
  globalThis.fetch = (async () => Response.json({ error: 'database is locked' }, { status: 500 })) as unknown as typeof fetch
  renderWithWorkspace(<Files workspaceId="w1" taskId="t" />)
  expect(await screen.findByText('The files did not load.')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy()
})

test('turning off the new guest link clears it and says so', async () => {
  answer([[/\/shares\/s1$/, {}], [/\/shares$/, { id: 's1', path: '/guest/abc', emailed: false, shares: [{ id: 's1', guest_name: 'Lukas', email: null, expires_at: '2027-01-13T00:00:00Z' }] }]])
  renderWithWorkspace(<ShareDialog projectId="p1" tasks={[]} onClose={() => {}} />)
  fireEvent.change(screen.getByRole('textbox', { name: 'Name' }), { target: { value: 'Lukas' } })
  fireEvent.click(screen.getByRole('button', { name: 'Create link' }))
  await screen.findByRole('textbox', { name: 'Guest link' })
  fireEvent.click(await screen.findByRole('button', { name: 'Turn off link' }))
  expect(await screen.findByText('The link is off.')).toBeTruthy()
  expect(screen.queryByRole('textbox', { name: 'Guest link' })).toBeNull()
})

test('meetings with the same name are told apart by day and time', async () => {
  const note = (id: string, created_at: string) => ({ id, title: 'Verify test', type: 'meeting', project_id: 'p1', created_at, state: 'done' })
  answer([[/\/notes\?/, { notes: [note('n1', '2026-12-14T09:05:00'), note('n2', '2026-12-14T10:30:00')] }], [/\/decisions$/, { decisions: [], ai_off: false }], [/\/context$/, { entries: [] }]])
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/decisions" element={<DecisionsPage />} /></Routes>, { path: '/projects/p1/decisions' })
  fireEvent.click((await screen.findAllByRole('button', { name: 'Add decision' }))[0]!)
  fireEvent.click(await screen.findByRole('button', { name: 'Meeting' }))
  expect(await screen.findByRole('option', { name: 'Verify test, Mon 14 Dec 09:05' })).toBeTruthy()
  expect(screen.getByRole('option', { name: 'Verify test, Mon 14 Dec 10:30' })).toBeTruthy()
})

test('a read the base app holds back with 429 waits and is sent again', async () => {
  let tries = 0
  globalThis.fetch = (async () => (++tries === 1 ? Response.json({ error: 'Too many requests' }, { status: 429, headers: { 'Retry-After': '1' } }) : Response.json({ ok: true }))) as unknown as typeof fetch
  expect(await ai<{ ok: boolean }>('w1/inbox')).toEqual({ ok: true })
})

for (const [name, Page] of [['decisions', DecisionsPage], ['context', ContextPage]] as const)
  test(`${name} switched off is never asked for`, async () => {
    const calls: string[] = []
    answer([[/\/features$/, { off: [name] }]], calls)
    renderWithWorkspace(<Routes><Route path="/projects/:projectId/x" element={<Page />} /><Route path="/projects/:projectId/home" element={<p>Home here</p>} /></Routes>, { path: '/projects/p1/x' })
    await screen.findByText('Home here')
    expect(calls.filter((call) => call.endsWith(`/${name}`))).toEqual([])
  })

for (const [name, Page] of [['Templates', TemplatesPage], ['Privacy and data', PrivacyPage]] as const)
  test(`${name} shows its title`, async () => {
    answer([[/\/privacy$/, { private_notes: 0, line: '', remote: false, outside: [] }], [/\/presets$/, { presets: [] }], [/\/templates$/, { templates: [] }]])
    renderWithWorkspace(<Page />)
    expect((await screen.findAllByText(name)).length).toBeGreaterThan(0)
  })

const item = (more: object = {}) => ({ id: 't', title: 'Fix it', status_id: 'open', version: 1, project_id: 'p1', parent_task_id: null, milestone_id: null, assignee_ids: [], description: '', blocked: false, sub_issue_count: 0, field_values: [], label_ids: [], priority: 'none', number: 1, position: 1, created_at: '2026-12-14T09:00:00Z', updated_at: '2026-12-14T09:00:00Z', ...more })
const openItem = (tasks: object[], more: [RegExp, unknown][] = [], calls: string[] = []) => {
  answer([...more, [/\/(relations|attachments)$/, []], [/proof$/, { proposal: null }], [/\/requirements\?/, { links: [], declined: [], meetings: [] }], [/\/tasks\?/, { items: tasks, next_cursor: null }]], calls)
  renderWithWorkspace(<Routes><Route path="/work/:projectId/:taskId" element={<ItemPage />} /></Routes>, { path: '/work/p1/t' })
}

test('"Add link" opens the task picker again after Escape', async () => {
  const user = userEvent.setup()
  openItem([item()], [[/\/features$/, { features: [] }]])
  const add = async () => {
    await user.click(await screen.findByRole('button', { name: /Add link/ }))
    await user.click(await screen.findByRole('menuitem', { name: 'Blocked by' }))
  }
  const box = () => screen.queryByPlaceholderText(/Search tasks/)
  await add()
  await user.keyboard('{Escape}')
  // compared as a yes or no: printing the element on every poll takes seconds
  await waitFor(() => expect(box() === null).toBe(true))
  await add()
  expect(await screen.findByPlaceholderText(/Search tasks/)).toBeTruthy()
}, 20000)

test('activity names a linked task by its number', async () => {
  localStorage.setItem('circleai.work.activity', '1')
  const event = { id: 'e', action: 'task.relation_added', actor_id: 'u', actor_name: 'Maya', created_at: '2026-12-14T09:00:00Z', metadata: { related_task_id: '0193aaaa-0000-7000-8000-000000005b38', related_task_project_id: 'p1', type: 'blocks', direction: 'outgoing' } }
  openItem([item(), item({ id: event.metadata.related_task_id, title: 'Other', number: 101 })], [[/features$/, { features: [] }], [/\/activity/, { items: [event], next_cursor: null }]])
  expect(await screen.findByText(/blocks .*101/)).toBeTruthy()
})

test('the quarter view labels months only, and no date is cut off', () => {
  const view = render(<TimelineView groups={[]} today="2026-12-14" zoom="quarter" info={() => ({ status: 'todo' })} onOpen={() => {}} />)
  const labels = [...view.container.querySelectorAll('[aria-hidden="true"] span.flex-1')]
  expect(labels.filter((label) => /^\d+$/.test(label.textContent!))).toEqual([])
  expect(labels.some((label) => label.className.includes('truncate'))).toBe(false)
})

for (const stages of [1, 0]) test(`Home with ${stages} milestones lists what was decided since the last meeting, after the decision that waits`, async () => {
  const waiting = { id: 'i1', project_id: 'p1', kind: 'task', state: 'proposed', title: 'Book the room', due: null, words: null, owner: { name: 'Thu' }, can_decide: true, quote: null }
  const decided = (id: string, title: string, at: string) => ({ id, project_id: 'p1', title, by: 'Lukas', at })
  answer([
    [/\/inbox$/, { waiting: [waiting], applied: [], declined: [], unnamed: [] }],
    [/\/notes\?/, { notes: [{ id: 'n1', type: 'meeting', state: 'done', created_at: '2026-12-10T09:00:00Z' }] }],
    [/\/decisions$/, { decisions: [decided('d1', 'Upload moves to phase 2', '2026-12-11T10:00:00Z'), decided('d0', 'An old call', '2026-12-01T10:00:00Z')], ai_off: false }],
    [/\/home$/, { scope: [], dates: [], can_edit: false }],
    [/portfolio/, { projects: [], objectives: [] }],
    [/features$/, { off: [], features: [], ai: [] }],
    [/milestones$/, { items: stages ? [{ id: 'm', name: 'M1', target_at: null, position: 1 }] : [] }],
  ])
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/home" element={<HomePage />} /></Routes>, { path: '/projects/p1/home' })
  expect(await screen.findByText('Upload moves to phase 2')).toBeTruthy()
  expect(screen.queryByText('An old call')).toBeNull()
  if (!stages) return
  const decision = screen.getByRole('region', { name: 'Needs a decision' })
  expect(decision.compareDocumentPosition(screen.getByRole('region', { name: 'Milestones' })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
})

test('a read that meets a locked database is tried again, by the service reads and the base app reads', async () => {
  let tries = 0
  globalThis.fetch = (async () => (++tries === 1 ? Response.json({ error: 'database is locked' }, { status: 500 }) : Response.json({ ok: true }))) as unknown as typeof fetch
  expect(await ai<{ ok: boolean }>('w1/inbox')).toEqual({ ok: true })
  let reads = 0
  const Read = () => <p>{useQuery({ queryKey: ['locked'], queryFn: async () => { if (++reads === 1) throw Object.assign(new Error('database is locked'), { status: 500 }); return 'read' } }).data}</p>
  render(<Providers><Read /></Providers>)
  expect(await screen.findByText('read', {}, { timeout: 4000 })).toBeTruthy()
})

test('a project with no docs still has the Docs filter, and "New note" offers all 3 ways to make one', async () => {
  answer([[/\/notes\?/, { notes: [{ id: 'n1', title: 'Sync', type: 'meeting', state: 'done', project_id: 'p1', created_at: '2026-12-10T09:00:00Z', created_by: 'u1', people: 1 }] }]])
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/notes" element={<NotesPage />} /></Routes>, { path: '/projects/p1/notes' })
  expect(await screen.findByText('Docs 0')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'New note' }))
  for (const name of ['Record a meeting', 'Upload a recording', 'Write a doc']) expect(await screen.findByRole('menuitem', { name })).toBeTruthy()
})

test('the processing bar tells the minutes left once the server has measured its speed', async () => {
  answer([
    [/\/notes$/, { notes: [{ id: 'n1', title: 'Sync', type: 'meeting', state: 'running', created_by: 'u1', minutes_left: 6 }] }],
    [/auth\/me/, { id: 'u1' }],
  ])
  renderWithWorkspace(<ProcessingBar />)
  expect(await screen.findByText('Working on your notes. About 6 minutes left')).toBeTruthy()
})

test('a guest comment on the task page names the guest', async () => {
  answer([[/\/features$/, { features: ['t'] }], [/\/proof$/, { proposal: null, guest: [{ author: 'Lukas', guest: true, body: 'Looks right', at: '2026-01-02T10:00:00Z' }] }], [/\/requirements\?/, { links: [], declined: [], meetings: [] }], [/\/tasks\?/, { items: [item()], next_cursor: null }], [/\/(relations|attachments)$/, []]])
  renderWithWorkspace(<Routes><Route path="/work/:projectId" element={<ItemPage panel={{ taskId: 't', onClose: () => {} }} />} /></Routes>, { path: '/work/p1' })
  expect(await screen.findByText('Lukas (guest)')).toBeTruthy()
})

test('a feature panel shows the task property rows above Breakdown', async () => {
  answer([[/features$/, { features: ['t'] }], [/proof$/, { proposal: null }], [/\/requirements\?/, { links: [], declined: [], meetings: [] }], [/\/tasks\?/, { items: [item()], next_cursor: null }], [/\/(relations|attachments)$/, []]])
  renderWithWorkspace(<Routes><Route path="/work/:projectId" element={<ItemPage panel={{ taskId: 't', onClose: () => {} }} />} /></Routes>, { path: '/work/p1' })
  const breakdown = await screen.findByText('Breakdown')
  for (const name of ['Status', 'Owner', 'Due', 'Priority', 'Labels', 'Progress', 'Milestone']) expect(screen.getByText(name).compareDocumentPosition(breakdown) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
})

for (const off of [true, false]) test(`an empty Work list ${off ? 'in a project with AI off says nothing about recording' : 'offers recording'}`, async () => {
  answer([[/features$/, { features: [], ...(off ? { ai_off: true } : {}) }], [/\/tasks\?/, { items: [], next_cursor: null }]])
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/work" element={<WorkPage />} /></Routes>, { path: '/projects/p1/work' })
  const sentence = await screen.findByText(/Add a task or a feature/)
  await waitFor(() => expect(sentence.textContent!.includes('record a meeting')).toBe(!off))
})

test('Home that could not load says so and offers Try again', async () => {
  globalThis.fetch = (async () => Response.json({ type: 'about:blank', title: 'Down', status: 400, code: 'down', detail: 'Down', instance: '/', request_id: 'r' }, { status: 400, headers: { 'Content-Type': 'application/problem+json' } })) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/home" element={<HomePage />} /></Routes>, { path: '/projects/p1/home' })
  expect(await screen.findByText(/Project home could not load/)).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy()
})

test('an edit with no known editor names no person', async () => {
  answer([[/activity$/, { events: [{ at: '2026-12-10T09:00:00Z', text: 'The doc "Plan" was edited', link: '/docs/d1', actor_id: null, by: null, ai: false, details: [], private: null }] }]])
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/activity" element={<ActivityPage />} /></Routes>, { path: '/projects/p1/activity' })
  expect(await screen.findByText('The doc "Plan" was edited')).toBeTruthy()
  expect(screen.queryByText(/Someone/)).toBeNull()
})

for (const ai of ['on', 'no_model']) test(`search ${ai === 'on' ? 'offers' : 'does not offer'} "Ask" when the project AI is ${ai}`, async () => {
  const calls: string[] = []
  answer([[/\/asks$/, { ai, questions: [] }], [/projects(\?|$)/, { items: [{ id: 'p1', name: 'Portal' }] }]], calls)
  renderWithWorkspace(<Palette onClose={() => {}} onNewTask={() => {}} />, { path: '/projects/p1/home' })
  fireEvent.change(await screen.findByRole('combobox'), { target: { value: 'clinic hours' } })
  await waitFor(() => expect(calls.some((call) => call.endsWith('/asks'))).toBe(true))
  if (ai === 'on') await waitFor(() => expect(document.body.textContent!.includes('Ask: clinic hours')).toBe(true))
  else { await new Promise((done) => setTimeout(done, 100)); expect(document.body.textContent!.includes('Ask: clinic hours')).toBe(false) }
})

test('"Write a doc" in a project with no doc space makes the space first', async () => {
  const calls: string[] = []
  answer([[/\/notes\?/, { notes: [{ id: 'n1', title: 'Sync', type: 'meeting', state: 'done', project_id: 'p1', created_at: '2026-12-10T09:00:00Z', created_by: 'u1', people: 1 }] }], [/teamspaces/, { items: [] }]], calls)
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/notes" element={<NotesPage />} /></Routes>, { path: '/projects/p1/notes' })
  await screen.findByText('Docs 0')
  await waitFor(() => expect(calls.some((call) => call.includes('teamspaces'))).toBe(true))
  fireEvent.click(screen.getByRole('button', { name: 'New note' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Write a doc' }))
  await waitFor(() => expect(calls.some((call) => call.startsWith('POST') && call.includes('teamspaces'))).toBe(true))
})

test('the comment box on the task page fills its row and does not shrink', async () => {
  openItem([item()], [[/features$/, { features: [] }]])
  const box = await screen.findByPlaceholderText('Write a comment')
  expect(box.tagName).toBe('TEXTAREA')
  for (const name of ['w-full', 'min-w-0', 'flex-1', 'min-h-9']) expect(box.classList.contains(name)).toBe(true)
  expect(box.classList.contains('min-h-24')).toBe(false)
  expect(box.parentElement?.classList.contains('w-full')).toBe(true)
  // the buttons sit under the box, so a narrow panel gives the box its whole width
  expect(box.parentElement!.querySelector('button')).toBeNull()
  expect(screen.getByRole('button', { name: 'Comment' }).parentElement!.className).toContain('justify-end')
})

test('a selected task row is marked and highlighted', () => {
  const { container } = render(<TaskRow task={{ id: 'a', title: 'Fix it', status: 'todo' } as never} selected onOpen={() => {}} />)
  const row = container.querySelector('[role="row"]')!
  expect(row.getAttribute('aria-selected')).toBe('true')
  expect(row.className).toContain('bg-selected')
})

test('the task panel lists the properties as label and value rows, as the full page and shows the quote of an applied task', async () => {
  const proposal = { id: 'p1', kind: 'task', state: 'applied', title: 'Fix it', due: null, words: null, was: null, open_tasks: null, reason: null, decided_by: null, decided_at: null, created_at: '2026-12-14T09:00:00Z', owner: { name: null, person_id: null }, project_id: 'p1', sample: false, lead: false, mine: false, reads: true, can_decide: false, note: { id: 'n1', title: 'Weekly sync', date: '2026-12-14' }, quote: { text: 'I will fix it by Friday', speaker: 'Priya', person_id: null, at: 33 }, private: false, task_id: 't', can_undo: false, undo_ended: null, version: 1, guest_answer: null }
  answer([[/\/(relations|attachments)$/, []], [/\/requirements\?/, { links: [], declined: [], meetings: [] }], [/\/proof$/, { proposal }], [/\/features$/, { features: [] }], [/\/tasks\/t$/, item()], [/\/tasks\?/, { items: [item()], next_cursor: null }]])
  renderWithWorkspace(<Routes><Route path="/work/:projectId" element={<ItemPage panel={{ taskId: 't', onClose: () => {} }} />} /></Routes>, { path: '/work/p1' })
  expect(await screen.findByText(/I will fix it by Friday/)).toBeTruthy()
  const grid = (await screen.findByText('Status')).closest('aside')!
  expect(grid.classList.contains('flex-col')).toBe(true)
  expect((await screen.findByText('Status')).className).toContain('w-(--panel-label)')
  expect(await screen.findByText('Priority')).toBeTruthy()
  expect(screen.getByText('Labels')).toBeTruthy()
  expect(screen.getByRole('heading', { name: /Comments/ }).className).toContain('font-semibold')
})

test('the keys S and P open the status and priority pickers of the open task', async () => {
  const user = userEvent.setup()
  answer([[/\/(relations|attachments)$/, []], [/\/requirements\?/, { links: [], declined: [], meetings: [] }], [/\/proof$/, { proposal: null }], [/\/features$/, { features: [] }], [/\/tasks\/t$/, item()], [/\/tasks\?/, { items: [item()], next_cursor: null }]])
  renderWithWorkspace(<ShortcutProvider><Routes><Route path="/work/:projectId" element={<ItemPage panel={{ taskId: 't', onClose: () => {} }} />} /></Routes></ShortcutProvider>, { path: '/work/p1' })
  await screen.findByRole('button', { name: 'Status' })
  await user.keyboard('s')
  expect(await screen.findByPlaceholderText('Search')).toBeTruthy()
  await user.keyboard('{Escape}')
  await waitFor(() => expect(!!screen.queryByPlaceholderText('Search')).toBe(false))
  await user.keyboard('p')
  expect(await screen.findByPlaceholderText('Search')).toBeTruthy()
  await user.keyboard('{Escape}')
  await user.keyboard('a')
  expect(await screen.findByPlaceholderText('Find a person')).toBeTruthy()
  await user.keyboard('{Escape}')
  await user.keyboard('{Shift>}d{/Shift}')
  expect(await screen.findByRole('button', { name: 'Tomorrow' })).toBeTruthy()
  await user.type(screen.getByPlaceholderText('Type a date'), 'tomorrow{Enter}')
  expect(screen.queryByPlaceholderText('Type a date')).toBeNull()
})

test('a task title keeps one line and its pills stay on one line', () => {
  const { container } = render(<TaskRow task={{ id: 'a', title: 'Fix it', status: 'todo', overdue: '2 days' } as never} onOpen={() => {}} />)
  const title = screen.getByRole('button', { name: 'Fix it' })
  expect(title.className).toContain('min-w-12')
  expect(title.parentElement?.className).toContain('flex-nowrap')
  expect(container.querySelector('[role="row"]')).not.toBeNull()
})

test('the add row stays open and focused after Enter so the next task can be typed', async () => {
  const added: string[] = []
  answer([])
  renderWithWorkspace(<AddRow label="New task" start onAdd={(title) => added.push(title)} />)
  const input = (await screen.findByPlaceholderText('New task')) as HTMLInputElement
  fireEvent.change(input, { target: { value: 'First' } })
  fireEvent.submit(input.form!)
  expect(added).toEqual(['First'])
  expect(input.value).toBe('')
  expect(document.activeElement).toBe(input)
})

test('the quick add Template select keeps its full word: it cannot shrink below 8rem while the title takes the rest', async () => {
  answer([])
  renderWithWorkspace(<AddRow label="New feature" start onAdd={() => {}} />)
  const select = await screen.findByRole('button', { name: /^Template/ })
  expect(select.className).toContain('shrink-0')
  expect(select.className).toContain('min-w-32')
  expect(screen.getByPlaceholderText('New feature').className).toContain('min-w-40')
})

test('the quick add Template menu rows are the name with the detail on a second line', async () => {
  answer([])
  renderWithWorkspace(<AddRow label="New task" start onAdd={() => {}} />)
  fireEvent.click(await screen.findByRole('button', { name: /^Template/ }))
  const row = await screen.findByRole('menuitem', { name: 'Bug' })
  expect(row.textContent).toContain('6 headings, 3 sub-tasks, Bug label')
})

test('the select bar offers Labels and Delete next to Status and Owner', async () => {
  answer([[/\/statuses/, { items: [{ id: 'todo', name: 'Todo', category: 'unstarted' }] }], [/\/tasks\?/, { items: [item()], next_cursor: null }]])
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/work" element={<WorkPage />} /></Routes>, { path: '/projects/p1/work' })
  fireEvent.click(await screen.findByRole('button', { name: 'Select' }))
  fireEvent.click(await screen.findByRole('checkbox', { name: /Select Fix it/ }))
  const bar = await screen.findByRole('toolbar', { name: 'Selection' })
  for (const name of ['Status', 'Owner', 'Due', 'Priority', 'Labels', 'Milestone', 'Delete']) expect(within(bar).getByRole('button', { name: new RegExp(name) })).toBeTruthy()
})

test('the board fades at its right edge with a token gradient that ignores the pointer', async () => {
  const source = await Bun.file(new URL('./work/BoardView.tsx', import.meta.url)).text()
  expect(source).toContain('pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-background to-transparent')
})

test('the panel counts its place, J moves to the next task and Escape returns focus to the row', async () => {
  const user = userEvent.setup()
  answer([[/\/(relations|attachments)$/, []], [/\/proof$/, { proposal: null }], [/\/requirements\?/, { links: [], declined: [], meetings: [] }], [/\/features$/, { features: [] }], [/\/statuses/, { items: [{ id: 'open', name: 'Todo', category: 'unstarted' }] }], [/\/tasks\?/, { items: [item(), item({ id: 'u', title: 'Other one' })], next_cursor: null }]])
  renderWithWorkspace(<ShortcutProvider><Routes><Route path="/projects/:projectId/work" element={<WorkPage />} /></Routes></ShortcutProvider>, { path: '/projects/p1/work?task=t' })
  expect(await screen.findByText('1 of 2')).toBeTruthy()
  await user.keyboard('j')
  expect(await screen.findByText('2 of 2')).toBeTruthy()
  await user.keyboard('{Escape}')
  await waitFor(() => expect((document.activeElement as HTMLElement).dataset.taskId).toBe('u'))
})

test('Enter in the comment box sends it and Shift+Enter keeps writing', async () => {
  const user = userEvent.setup()
  const calls: string[] = []
  openItem([item()], [[/\/comments$/, { id: 'c1' }]], calls)
  const box = (await screen.findByPlaceholderText('Write a comment')) as HTMLTextAreaElement
  await user.type(box, 'one{Shift>}{Enter}{/Shift}two')
  expect(box.value).toBe('one\ntwo')
  await user.keyboard('{Enter}')
  await waitFor(() => expect(calls.some((call) => /comments/.test(call))).toBe(true))
})

test('sub-tasks show a progress count and the add row hints at Enter', async () => {
  openItem([item(), item({ id: 'c', title: 'Child', parent_task_id: 't' })], [])
  expect(await screen.findByText('0 of 1')).toBeTruthy()
  expect(screen.getByText('Enter to add')).toBeTruthy()
})

test('below 1100 px the task panel floats over the list instead of squeezing it', async () => {
  const width = window.innerWidth
  window.innerWidth = 900
  try {
    answer([[/\/(relations|attachments)$/, []], [/\/proof$/, { proposal: null }], [/\/requirements\?/, { links: [], declined: [], meetings: [] }], [/\/features$/, { features: [] }], [/\/statuses/, { items: [{ id: 'open', name: 'Todo', category: 'unstarted' }] }], [/\/tasks\?/, { items: [item()], next_cursor: null }]])
    renderWithWorkspace(<ShortcutProvider><Routes><Route path="/projects/:projectId/work" element={<WorkPage />} /></Routes></ShortcutProvider>, { path: '/projects/p1/work?task=t' })
    await screen.findByRole('button', { name: 'Close panel' })
    await waitFor(() => expect(screen.getByRole('button', { name: 'Close panel' }).closest('.fixed')?.className).toContain('z-30'))
      // the list leaves the panel's width free, so Due and Progress are not under it
      expect(document.querySelector('.work-list')?.className).toContain('pr-panel')
  } finally {
    window.innerWidth = width
  }
})

test('a row has a real actions button that shows on hover, on keyboard focus and on touch', async () => {
  answer([[/\/statuses/, { items: [{ id: 'open', name: 'Todo', category: 'unstarted' }, { id: 'done', name: 'Done', category: 'completed' }] }], [/\/tasks\?/, { items: [item()], next_cursor: null }]])
  renderWithWorkspace(<ShortcutProvider><Routes><Route path="/projects/:projectId/work" element={<WorkPage />} /></Routes></ShortcutProvider>, { path: '/projects/p1/work' })
  const button = await screen.findByRole('button', { name: /^Actions for/  })
  const shell = button.parentElement!.className
  for (const name of ['group-hover/row:opacity-100', 'group-focus-within/row:opacity-100', 'touch:opacity-100']) expect(shell).toContain(name)
})

test('typing @ offers workspace members and the emoji button adds a mark', async () => {
  const user = userEvent.setup()
  openItem([item()], [])
  const box = (await screen.findByPlaceholderText('Write a comment')) as HTMLTextAreaElement
  await user.type(box, 'hi @')
  const list = await screen.findByRole('listbox', { name: 'Mention' })
  expect(list).toBeTruthy()
  await user.click(screen.getByRole('button', { name: 'Add emoji' }))
  await user.click(screen.getByRole('button', { name: '\u{1F44D}' }))
  expect(box.value.endsWith('\u{1F44D}')).toBe(true)
})

test('at 1024 px a Breakdown row wraps its long title and Overdue badge instead of overflowing', async () => {
  const width = window.innerWidth
  window.innerWidth = 1024
  try {
    const title = 'Reconcile the quarterly settlement ledger against the partner bank statements'
    openItem([item(), item({ id: 'c', parent_task_id: 't', title, due_at: '2020-01-01' })], [[/\/features$/, { features: ['t'] }]])
    const row = (await screen.findByText(title)).closest('[role="row"]')!
    expect(screen.getByText(title).className).toContain('line-clamp-2')
    expect(row.className).toContain('min-w-0')
    expect(screen.getByText(title).className).toContain('wrap-anywhere')
    expect(screen.getByText('Breakdown').closest('section')?.className).toContain('min-w-0')
    expect(within(row as HTMLElement).getByText(/Overdue/)).toBeTruthy()
  } finally {
    window.innerWidth = width
  }
})

test('an empty feature says how to add a task and an empty project shows a picture and the C key', async () => {
  openItem([item()], [[/\/features$/, { features: ['t'] }]])
  expect(await screen.findByText('No tasks yet. Add one below, or press C.')).toBeTruthy()
  cleanup()
  answer([[/\/statuses/, { items: [{ id: 'open', name: 'Todo', category: 'unstarted' }] }], [/\/tasks\?/, { items: [], next_cursor: null }]])
  const { container } = renderWithWorkspace(<ShortcutProvider><Routes><Route path="/projects/:projectId/work" element={<WorkPage />} /></Routes></ShortcutProvider>, { path: '/projects/p1/work' })
  expect(await screen.findByText('Press C to create a task.')).toBeTruthy()
  expect(container.querySelector('svg[aria-hidden]')).toBeTruthy()
})

test('on touch the Mine switch and the rank box reach 44 px', async () => {
  const dir = new URL('./', import.meta.url)
  expect(await Bun.file(new URL('planning/ObjectivesPage.tsx', dir)).text()).toContain('text-sm touch:min-h-11')
  expect(await Bun.file(new URL('components/okr.tsx', dir)).text()).toContain('touch:min-h-control touch:min-w-control')
})

test('Status has a search box and a Recent group that shows only after one pick', async () => {
  const user = userEvent.setup()
  localStorage.clear()
  answer([[/\/(relations|attachments)$/, []], [/\/requirements\?/, { links: [], declined: [], meetings: [] }], [/\/proof$/, { proposal: null }], [/\/features$/, { features: [] }], [/\/statuses/, { items: [{ id: 'open', name: 'Todo', category: 'unstarted' }, { id: 'done', name: 'Done', category: 'completed' }] }], [/\/tasks\/t$/, item()], [/\/tasks\?/, { items: [item()], next_cursor: null }]])
  renderWithWorkspace(<ShortcutProvider><Routes><Route path="/work/:projectId/:taskId" element={<ItemPage panel={{ taskId: 't', onClose: () => {} }} />} /></Routes></ShortcutProvider>, { path: '/work/p1/t' })
  await user.click(await screen.findByRole('button', { name: 'Status' }))
  expect(await screen.findByPlaceholderText('Search')).toBeTruthy()
  expect(screen.queryByText('Recent')).toBeNull()
  await user.click(await screen.findByRole('option', { name: /Done/ }))
  await user.click(await screen.findByRole('button', { name: 'Status' }))
  expect(await screen.findByText('Recent')).toBeTruthy()
})

test('the panel header names the task and copies its link; Added by is a quiet footer line', async () => {
  answer([[/\/(relations|attachments)$/, []], [/\/requirements\?/, { links: [], declined: [], meetings: [] }], [/\/proof$/, { proposal: null }], [/\/features$/, { features: [] }], [/\/statuses/, { items: [{ id: 'open', name: 'Todo', category: 'unstarted' }] }], [/\/tasks\/t$/, item()], [/\/tasks\?/, { items: [item()], next_cursor: null }]])
  renderWithWorkspace(<ShortcutProvider><Routes><Route path="/work/:projectId/:taskId" element={<ItemPage panel={{ taskId: 't', onClose: () => {} }} />} /></Routes></ShortcutProvider>, { path: '/work/p1/t' })
  expect(await screen.findByRole('button', { name: 'Copy link' })).toBeTruthy()
  expect(screen.getByText(/^TASK-1$|-1$/)).toBeTruthy()
  // the property block ends with a quiet one-line footer, not a label and value row
  const added = await screen.findByText(/Added by/)
  expect(added.parentElement!.className).toContain('text-muted-foreground')
  expect(added.parentElement!.className).not.toContain('flex-col')
})

test('the task panel cannot scroll sideways: its body hides x overflow and the sub-task input can shrink', async () => {
  answer([[/\/(relations|attachments)$/, []], [/\/requirements\?/, { links: [], declined: [], meetings: [] }], [/\/proof$/, { proposal: null }], [/\/features$/, { features: [] }], [/\/statuses/, { items: [{ id: 'open', name: 'Todo', category: 'unstarted' }] }], [/\/tasks\/t$/, item()], [/\/tasks\?/, { items: [item()], next_cursor: null }]])
  renderWithWorkspace(<ShortcutProvider><Routes><Route path="/work/:projectId/:taskId" element={<ItemPage panel={{ taskId: 't', onClose: () => {} }} />} /></Routes></ShortcutProvider>, { path: '/work/p1/t' })
  const input = await screen.findByPlaceholderText('Add sub-task')
  expect(input.className).toContain('min-w-0')
  expect(input.closest('.overflow-y-auto')?.className).toContain('overflow-x-hidden')
})

test('adding a task while the project has no statuses says so instead of throwing', async () => {
  answer([[/\/statuses/, { items: [] }], [/\/tasks\?/, { items: [], next_cursor: null }]])
  renderWithWorkspace(<ShortcutProvider><Routes><Route path="/projects/:projectId/work" element={<WorkPage />} /></Routes></ShortcutProvider>, { path: '/projects/p1/work?new=task' })
  const input = await screen.findByPlaceholderText('New task')
  fireEvent.change(input, { target: { value: 'Pack boxes' } })
  fireEvent.submit(input.closest('form')!)
  expect((await screen.findAllByText(/"Pack boxes" was not added. The statuses did not load/, {}, { timeout: 5000 })).length).toBeGreaterThan(0)
  expect(await screen.findByRole('button', { name: 'Retry' }, { timeout: 5000 })).toBeTruthy()
  expect(screen.queryByText(/Cannot read properties/)).toBeNull()
})

test('a failed save in the task panel shows the shared failure toast once, with Retry, not a raw error', async () => {
  const { toast } = await import('sonner')
  const calls: [unknown, { action?: { label: string } } | undefined][] = []
  const original = toast.error
  toast.error = ((message: unknown, options?: { action?: { label: string } }) => { calls.push([message, options]); return 1 }) as typeof toast.error
  try {
    const user = userEvent.setup()
    answer([[/\/(relations|attachments)$/, []], [/\/requirements\?/, { links: [], declined: [], meetings: [] }], [/\/proof$/, { proposal: null }], [/\/features$/, { features: [] }], [/\/statuses/, { items: [{ id: 'open', name: 'Todo', category: 'unstarted' }] }], [/\/tasks\/t$/, item()], [/\/tasks\?/, { items: [item()], next_cursor: null }]])
    const ok = globalThis.fetch
    globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => ((init?.method ?? (input instanceof Request ? input.method : 'GET')) === 'PATCH' ? Promise.reject(new TypeError('Failed to fetch')) : ok(input, init))) as typeof fetch
    renderWithWorkspace(<ShortcutProvider><Routes><Route path="/work/:projectId/:taskId" element={<ItemPage panel={{ taskId: 't', onClose: () => {} }} />} /></Routes></ShortcutProvider>, { path: '/work/p1/t' })
    await user.click(await screen.findByRole('button', { name: 'Priority' }))
    await user.click(await screen.findByRole('option', { name: /High/ }))
    await waitFor(() => expect(calls.length).toBeGreaterThan(0))
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(calls).toHaveLength(1)
    expect(calls[0][0]).toBe('Could not reach the server. Check your connection.')
    expect(calls[0][1]?.action?.label).toBe('Retry')
  } finally {
    toast.error = original
  }
})

test('index.html carries a static shell that paints before the bundle, with inline styles only', async () => {
  const html = await Bun.file(new URL('../../../index.html', import.meta.url)).text()
  const root = html.slice(html.indexOf('<div id="root">'), html.indexOf('<script type="module"'))
  expect(root).toContain('role="status"')
  expect(root).toContain('--sk-bg')
  expect(root).toContain('style="')
  expect(root).not.toContain('<style')
  // the theme and sidebar width are set before first paint, so dark mode and the rail do not flash
  expect(html.slice(0, html.indexOf('<body>'))).toContain('prefers-color-scheme: dark')
  expect(html.slice(0, html.indexOf('<body>'))).toContain("'--sk-side-w'")
})

test('the built html keeps the stylesheet link after the static shell, so the shell paints first', async () => {
  const file = Bun.file(new URL('../../../dist/index.html', import.meta.url))
  if (!(await file.exists())) return // only after a build
  const html = await file.text()
  const link = html.search(/<link[^>]+rel="stylesheet"/)
  expect(link).toBeGreaterThan(html.indexOf('role="status"'))
  expect(link).toBeGreaterThan(html.indexOf('<div id="root">'))
  // the CSS is asked for first, so the 100+ module preloads do not take its bandwidth
  const hint = html.indexOf('rel="preload" as="style"')
  expect(hint).toBeGreaterThan(-1)
  if (html.includes('rel="modulepreload"')) expect(hint).toBeLessThan(html.indexOf('rel="modulepreload"'))
})

test('on touch the switch box is 44 high and a focused date input shows the focus ring', () => {
  render(<><Switch aria-label="Mine" /><Input type="date" aria-label="Date" /></>)
  expect(screen.getByRole('switch').className).toContain('touch:data-[size=default]:h-11')
  expect(screen.getByLabelText('Date').className).toContain('focus:shadow-focus')
})

test('Breakdown says All 2 done when every task is done, and a row is one 44 px line', async () => {
  openItem([item(), item({ id: 'c1', title: 'One', parent_task_id: 't', status_id: 'd' }), item({ id: 'c2', title: 'Two', parent_task_id: 't', status_id: 'd' })], [[/\/features$/, { features: ['t'] }], [/\/statuses/, { items: [{ id: 'open', name: 'Todo', category: 'unstarted' }, { id: 'd', name: 'Done', category: 'completed' }] }]])
  renderWithWorkspace(<Routes><Route path="/work/:projectId" element={<ItemPage panel={{ taskId: 't', onClose: () => {} }} />} /></Routes>, { path: '/work/p1' })
  expect((await screen.findAllByText('All 2 done')).length).toBeGreaterThan(0)
  expect(screen.queryByText('0 open')).toBeNull()
  const rows = (await screen.findAllByText('One')).map((el) => el.closest('[role="row"]'))
  expect(rows.some((row) => row?.className.includes('min-h-11') && !row.className.includes('flex-wrap'))).toBe(true)
})
