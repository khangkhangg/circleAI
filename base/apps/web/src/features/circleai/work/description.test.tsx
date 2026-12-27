import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test } from 'bun:test'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { CollabConnectContext } from '@/features/docs/collab/connection'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { fakeCollab } from '@/test/fakeCollab'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { TemplateChooser } from './DescriptionField'
import { ItemPage } from './ItemPage'

const originalFetch = globalThis.fetch
beforeEach(() => localStorage.clear())
afterEach(() => { cleanup(); document.body.replaceChildren(); globalThis.fetch = originalFetch })

const task = (more: object = {}) => ({ id: 't', title: 'Fix it', status_id: 'open', version: 1, project_id: 'p1', parent_task_id: null, milestone_id: null, assignee_ids: [], description: '', description_json: null, collab_epoch: 'e1', blocked: false, sub_issue_count: 0, sub_issue_closed_count: 0, field_values: [], label_ids: [], priority: 'none', number: 7, position: 1, created_at: '2026-12-14T09:00:00Z', updated_at: '2026-12-14T09:00:00Z', ...more })

function mount(record: object, { role = 'owner', blocks = [{ type: 'paragraph', content: [] }], activity = [] as object[], panel }: { role?: 'owner' | 'guest'; blocks?: unknown[]; activity?: object[]; panel?: { onClose: () => void } } = {}) {
  const routes: [RegExp, unknown][] = [
    [/\/(relations|attachments)$/, []], [/\/proof$/, { proposal: null }], [/\/requirements\?/, { links: [], declined: [], meetings: [] }],
    [/\/features$/, { features: [] }], [/\/statuses/, { items: [{ id: 'open', name: 'Todo', category: 'unstarted' }] }],
    [/\/activity/, { items: activity, next_cursor: null }], [/\/tasks\?/, { items: [record], next_cursor: null }],
  ]
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    return Response.json(routes.find(([path]) => path.test(url))?.[1] ?? { items: [], next_cursor: null })
  }) as unknown as typeof fetch
  const collab = fakeCollab({ content: () => blocks })
  renderWithWorkspace(
    <CollabConnectContext.Provider value={collab.connect}><ShortcutProvider><Routes><Route path="/work/:projectId/:taskId" element={<ItemPage panel={panel ? { taskId: 't', ...panel } : undefined} />} /></Routes></ShortcutProvider></CollabConnectContext.Provider>,
    { path: '/work/p1/t', role },
  )
  return collab
}

test('the description is one editable field with no Edit or Save button, and markdown-only text shows in it', async () => {
  mount(task({ description: 'Pack boxes carefully' }), { blocks: [{ type: 'paragraph', content: [{ type: 'text', text: 'Pack boxes carefully', styles: {} }] }] })
  expect(await screen.findByText('Pack boxes carefully')).toBeTruthy()
  expect(await screen.findByRole('textbox', { name: 'Description' })).toBeTruthy()
  expect(screen.queryByRole('button', { name: /^(Edit|Save)$/ })).toBeNull()
  expect(screen.queryByText('No description.')).toBeNull()
})

test('an empty description offers four templates and the picker, and a pick fills the editor once', async () => {
  const user = userEvent.setup()
  mount(task())
  expect(await screen.findByText('Start with a template')).toBeTruthy()
  for (const name of ['PRD', 'Bug report', 'User story', 'Meeting notes']) expect(screen.getByRole('button', { name })).toBeTruthy()
  await screen.findByRole('textbox', { name: 'Description' })
  await user.click(screen.getByRole('button', { name: 'Bug report' }))
  expect(await screen.findByText('Steps to reproduce')).toBeTruthy()
  await waitFor(() => expect(!!screen.queryByText('Start with a template')).toBe(false))
})

test('the template row is not offered when the description has text or the reader cannot edit', async () => {
  mount(task({ description: 'Has words' }), { blocks: [{ type: 'paragraph', content: [{ type: 'text', text: 'Has words', styles: {} }] }] })
  await screen.findByText('Has words')
  expect(screen.queryByText('Start with a template')).toBeNull()
  cleanup()
  mount(task(), { role: 'guest' })
  await screen.findByText('Description')
  expect(screen.queryByText('Start with a template')).toBeNull()
})

test('Escape leaves the editor for the page and keeps the panel open', async () => {
  const closed: string[] = []
  mount(task(), { panel: { onClose: () => closed.push('closed') } })
  const box = await screen.findByRole('textbox', { name: 'Description' })
  box.focus()
  fireEvent.keyDown(box, { key: 'Escape', code: 'Escape' })
  expect(box.contains(document.activeElement) && document.activeElement !== document.body).toBe(false)
  expect(closed).toEqual([])
})

test('typing shows a quiet Saved next to the Description title', async () => {
  mount(task())
  const box = await screen.findByRole('textbox', { name: 'Description' })
  expect(screen.queryByText('Saved')).toBeNull()
  await act(async () => { box.dispatchEvent(new Event('input', { bubbles: true })) })
  expect(await screen.findByText('Saved', {}, { timeout: 4000 })).toBeTruthy()
})

test('Comments show alone, and a toggle with a count adds the activity and is remembered', async () => {
  const user = userEvent.setup()
  mount(task(), { activity: [{ id: 'e1', action: 'task.auto_closed', actor_name: 'Maya', metadata: {}, occurred_at: '2026-12-14T09:00:00Z', outcome: 'success', request_id: 'r', resource_id: 't' }] })
  expect(await screen.findByText('Comments')).toBeTruthy()
  await user.click(screen.getByRole('button', { name: /^Show activity \(\d+\)$/ }))
  expect(await screen.findByText('Comments and activity')).toBeTruthy()
  expect(localStorage.getItem('circleai.work.activity')).toBe('1')
  cleanup()
  mount(task(), { activity: [{ id: 'e1', action: 'task.auto_closed', actor_name: 'Maya', metadata: {}, occurred_at: '2026-12-14T09:00:00Z', outcome: 'success', request_id: 'r', resource_id: 't' }] })
  expect(await screen.findByText('Comments and activity')).toBeTruthy()
})

test('an empty task is editable at once, and markdown bullets draw as a real list', async () => {
  mount(task())
  const box = await screen.findByRole('textbox', { name: 'Description' })
  expect(box.getAttribute('contenteditable')).toBe('true')
  cleanup()
  const item = (text: string) => ({ type: 'bulletListItem', content: [{ type: 'text', text, styles: {} }] })
  mount(task({ description: '- one\n- two' }), { blocks: [item('one'), item('two')] })
  await screen.findByText('one')
  expect(document.querySelectorAll('[data-content-type="bulletListItem"]').length).toBe(2)
})

test('Escape keeps the text and leaves the field', async () => {
  mount(task({ description: 'Keep me' }), { blocks: [{ type: 'paragraph', content: [{ type: 'text', text: 'Keep me', styles: {} }] }] })
  const box = await screen.findByRole('textbox', { name: 'Description' })
  box.focus()
  fireEvent.keyDown(box, { key: 'Escape', code: 'Escape' })
  expect(document.activeElement).not.toBe(box)
  expect(screen.getByText('Keep me')).toBeTruthy()
})

test('the L key opens the Labels picker, like S, A and P open theirs', async () => {
  const user = userEvent.setup()
  mount(task())
  await screen.findByRole('button', { name: 'Labels' })
  await user.keyboard('l')
  expect(await screen.findByPlaceholderText(/Find|Search|label/i)).toBeTruthy()
})

test('the template chooser opens from outside, lists the templates and hands back the pick', async () => {
  const user = userEvent.setup()
  const picked: string[] = []
  render(<TemplateChooser open onOpenChange={() => {}} onPick={(id) => picked.push(id)} />)
  const search = await screen.findByPlaceholderText('Search templates')
  await user.type(search, 'bug{Enter}')
  expect(picked).toEqual(['bug'])
})
