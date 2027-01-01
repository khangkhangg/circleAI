import { expect, mock, test } from 'bun:test'
import { fireEvent, render, waitFor } from '@testing-library/react'
import { TaskCommentComposer } from './TaskCommentComposer'

test('Send stays disabled for an empty comment and a failed send keeps a Retry', () => {
  const onSend = mock(async () => {})
  const view = render(<TaskCommentComposer workspaceId="workspace-1" taskId="task-1" pending={false} members={[]} onSend={onSend} />)
  expect((view.getByRole('button', { name: 'Send' }) as HTMLButtonElement).disabled).toBe(true)

  view.rerender(<TaskCommentComposer workspaceId="workspace-1" taskId="task-1" pending={false} members={[]} error="Comment failed." onSend={onSend} />)
  expect(view.getByRole('alert').textContent).toContain('Comment failed.')
  expect(view.getByRole('button', { name: 'Retry' })).toBeTruthy()
  expect(onSend).not.toHaveBeenCalled()
})

test('a reply field mounts its editor only when it is used', async () => {
  const view = render(<TaskCommentComposer workspaceId="workspace-1" taskId="task-1" pending={false} members={[]} compact onSend={async () => {}} />)
  expect(view.container.querySelector('.bn-editor')).toBeNull()

  fireEvent.click(view.getByRole('button', { name: 'Leave a reply…' }))

  await waitFor(() => expect(view.container.querySelector('.bn-editor')).toBeTruthy(), { timeout: 4000 })
})

async function openEditor(onSend: () => Promise<unknown>) {
  const view = render(<TaskCommentComposer workspaceId="workspace-1" taskId="task-1" pending={false} members={[]} onSend={onSend} />)
  await waitFor(() => expect(view.container.querySelector('.bn-editor')).toBeTruthy(), { timeout: 4000 })
  const editor = view.container.querySelector('.ProseMirror') as HTMLElement
  editor.querySelector('p')!.textContent = 'hello'
  await waitFor(() => expect(view.getByRole('button', { name: 'Send' }).hasAttribute('disabled')).toBe(false), { timeout: 4000 })
  return editor
}

test('Enter sends, Shift+Enter and IME Enter do not', async () => {
  const onSend = mock(async () => {})
  const editor = await openEditor(onSend)
  fireEvent.keyDown(editor, { key: 'Enter', shiftKey: true })
  fireEvent.keyDown(editor, { key: 'Enter', isComposing: true })
  fireEvent.keyDown(editor, { key: 'Enter', keyCode: 229 })
  expect(onSend).not.toHaveBeenCalled()
  fireEvent.keyDown(editor, { key: 'Enter' })
  await waitFor(() => expect(onSend).toHaveBeenCalledTimes(1))
})

test('Enter on an empty comment sends nothing', async () => {
  const onSend = mock(async () => {})
  const view = render(<TaskCommentComposer workspaceId="workspace-1" taskId="task-1" pending={false} members={[]} onSend={onSend} />)
  await waitFor(() => expect(view.container.querySelector('.bn-editor')).toBeTruthy(), { timeout: 4000 })
  fireEvent.keyDown(view.container.querySelector('.ProseMirror')!, { key: 'Enter' })
  expect(onSend).not.toHaveBeenCalled()
})

test('a typed backslash then Enter makes a line break and does not send', async () => {
  const onSend = mock(async () => {})
  const editor = await openEditor(onSend)
  const p = editor.querySelector('p')!
  p.textContent = 'hello\\'
  const sel = window.getSelection()!
  await new Promise((r) => setTimeout(r, 200))
  sel.collapse(p.firstChild!, 6)
  document.dispatchEvent(new Event('selectionchange'))
  await new Promise((r) => setTimeout(r, 200))
  fireEvent.keyDown(editor, { key: 'Enter' })
  expect(onSend).not.toHaveBeenCalled()
  await waitFor(() => expect(editor.querySelector('br:not(.ProseMirror-trailingBreak)')).toBeTruthy())
  expect(onSend).not.toHaveBeenCalled()
  expect(editor.textContent).not.toContain('\\')
})
