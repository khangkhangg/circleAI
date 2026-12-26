import { WorkspaceContext, type WorkspaceContextValue } from '@/features/workspaces/workspaceContext'
import { expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { useEffect, useState } from 'react'
import { MemoryRouter } from 'react-router'
import { render } from '@/test/render'
import { waitFor } from '@testing-library/react'
import { ShortcutHelpDialog } from './ShortcutHelpDialog'
import { useCommand } from './useCommand'

function Page() {
  useCommand('view.filter', () => {})
  // as in the app: the page is there before the dialog opens
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(true), [])
  return open ? <MemoryRouter><ShortcutHelpDialog onClose={() => {}} /></MemoryRouter> : null
}

test('the search keeps the shortcuts that match the name or the key', async () => {
  const view = render(<Page />)
  expect(view.getByText('Go to activity')).toBeTruthy()
  await userEvent.type(view.getByRole('searchbox', { name: 'Search shortcuts' }), 'theme')
  expect(view.getByText('Change theme')).toBeTruthy()
  expect(view.queryByText('Go to activity')).toBeNull()
  await userEvent.clear(view.getByRole('searchbox', { name: 'Search shortcuts' }))
  await userEvent.type(view.getByRole('searchbox', { name: 'Search shortcuts' }), 'zzz')
  expect(view.getByText('No shortcut matches "zzz".')).toBeTruthy()
})

test('the commands of the page in view come first', () => {
  const view = render(<Page />)
  const section = view.getByRole('group', { name: 'On this page' })
  expect(section.textContent).toContain('Filter')
  expect(section.textContent).not.toContain('Change theme')
})

test('a command without a key is not listed', () => {
  const view = render(<MemoryRouter><ShortcutHelpDialog onClose={() => {}} /></MemoryRouter>)
  expect(view.queryByText('Create page')).toBeNull()
})

test('lists no command of a feature the workspace turned off', () => {
  const workspace = { disabled_features: ['themes'] } as unknown as WorkspaceContextValue['workspace']
  const view = render(<WorkspaceContext value={{ workspace } as WorkspaceContextValue}><MemoryRouter><ShortcutHelpDialog onClose={() => {}} /></MemoryRouter></WorkspaceContext>)
  expect(view.queryByText('Change theme')).toBeNull()
  expect(view.getByText('Open settings')).toBeTruthy()
})

test('a page lists only the keys it mounts, and each once (N7-09)', () => {
  function Inbox() {
    useCommand('list.down', () => {})
    const [open, setOpen] = useState(false)
    useEffect(() => setOpen(true), [])
    return open ? <MemoryRouter><ShortcutHelpDialog onClose={() => {}} /></MemoryRouter> : null
  }
  const view = render(<Inbox />)
  expect(view.getAllByText('Move focus down')).toHaveLength(1)
  expect(view.queryByText('Open the focused task')).toBeNull()
  expect(view.queryByText('Pin or unpin the project')).toBeNull()
  expect(view.getByText('Go to activity')).toBeTruthy()
})

test('Esc gives focus back to the row that had it (N7-09)', async () => {
  function Host() {
    const [open, setOpen] = useState(false)
    return <><button data-row onClick={() => setOpen(true)}>row</button>{open ? <MemoryRouter><ShortcutHelpDialog onClose={() => setOpen(false)} /></MemoryRouter> : null}</>
  }
  const view = render(<Host />)
  const row = view.getByRole('button', { name: 'row' })
  row.focus()
  row.click()
  await view.findByRole('dialog')
  await userEvent.keyboard('{Escape}')
  await waitFor(() => expect(document.activeElement).toBe(row))
})

test('the dialog has a name, and a key a page takes over from a global command is listed once', () => {
  function Objectives() {
    useCommand('objective.new', () => {})
    return <Page />
  }
  const view = render(<Objectives />)
  expect(view.getByRole('dialog', { name: 'Keyboard shortcuts' })).toBeTruthy()
  expect(view.getByText('New objective')).toBeTruthy()
  expect(view.queryByText('Create task')).toBeNull()
})
