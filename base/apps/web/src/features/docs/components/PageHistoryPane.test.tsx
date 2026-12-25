import { afterEach, describe, expect, mock, test } from 'bun:test'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react'
import type { PageVersionSummary } from '@orbit/api/generated/types.gen'
import { dayLabel, timeOfDay } from '@/lib/format'
import { PageHistoryPane } from './PageHistoryPane'

afterEach(() => {
  cleanup()
  globalThis.fetch = originalFetch
})

const originalFetch = globalThis.fetch
const now = Date.now()
const recent = new Date(now - 2 * 60_000).toISOString()
const older = '2026-03-02T09:15:00Z'

const version = (id: string, created_at: string, patch: Partial<PageVersionSummary> = {}): PageVersionSummary => ({
  id,
  page_id: 'page-1',
  kind: 'auto',
  title: `Title ${id}`,
  icon: null,
  created_at,
  created_by: { id: 'user-1', display_name: 'Ada Lovelace' },
  ...patch,
})
const paragraph = (text: string) => [{ id: `block-${text}`, type: 'paragraph', props: {}, content: [{ type: 'text', text, styles: {} }], children: [] }]

function setup(versions: PageVersionSummary[], options: { nextCursor?: string; more?: PageVersionSummary[]; fail?: boolean } = {}) {
  const calls: { path: string; search: URLSearchParams }[] = []
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(new Request(input as Request).url)
    const path = url.pathname.replace('/api/v1/workspaces/workspace-1/pages/page-1', '')
    calls.push({ path, search: url.searchParams })
    if (path === '/versions') {
      if (options.fail) return Response.json({ code: 'boom' }, { status: 500 })
      if (url.searchParams.get('cursor')) return Response.json({ items: options.more ?? [], next_cursor: null })
      return Response.json({ items: versions, next_cursor: options.nextCursor ?? null })
    }
    const id = path.split('/').at(-1)
    const found = [...versions, ...(options.more ?? [])].find((item) => item.id === id)
    return found ? Response.json({ ...found, content: paragraph(`Body of ${id}`) }) : Response.json({ code: 'page_version_not_found' }, { status: 404 })
  }) as unknown as typeof fetch
  const onRestore = mock(async (_version: PageVersionSummary) => true)
  const onClose = mock(() => {})
  const onPreview = mock((_preview: unknown) => {})
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } } })
  const view = render(
    <QueryClientProvider client={client}>
      <PageHistoryPane workspaceId="workspace-1" pageId="page-1" onPreview={onPreview} onRestore={onRestore} onClose={onClose} />
    </QueryClientProvider>,
  )
  return { view, calls, onRestore, onClose, onPreview }
}

describe('PageHistoryPane', () => {
  test('without history the panel explains when versions appear', async () => {
    const { view } = setup([])
    expect(await view.findByText('Versions appear after you edit this page.')).toBeTruthy()
    expect(view.queryByRole('button', { name: 'Restore this version' })).toBeNull()
  })

  test('shows a skeleton while loading and Retry when it fails', async () => {
    const { view } = setup([], { fail: true })
    expect(view.container.querySelector('[data-history-skeleton]')).toBeTruthy()
    fireEvent.click(await view.findByRole('button', { name: 'Retry' }))
    expect(view.getByText('Could not load the version history.')).toBeTruthy()
  })

  test('versions are grouped by day under a marked current version', async () => {
    const { view } = setup([version('a', recent), version('b', older, { kind: 'restore', created_by: null })])
    const list = await view.findByRole('listbox', { name: 'Versions' })
    expect(view.getByRole('group', { name: 'Today' }).textContent).toContain(timeOfDay(recent))
    expect(view.getByRole('group', { name: dayLabel(older) }).textContent).toContain('Before a restore')
    expect(list.textContent).toContain('Former member')
    const first = view.getAllByRole('option')[0]
    expect(first.textContent).toContain('Current version')
    expect(first.getAttribute('aria-current')).toBe('true')
    expect(first.getAttribute('aria-selected')).toBe('true')
    expect(first.className).toContain('min-h-11')
  })

  test('choosing a version shows it in the page, choosing Current shows the live page again', async () => {
    const { view, onPreview } = setup([version('a', recent), version('b', older)])
    await view.findByRole('listbox', { name: 'Versions' })
    fireEvent.click(view.getAllByRole('option')[2])
    await waitFor(() => expect(onPreview.mock.calls.at(-1)?.[0]).toMatchObject({ id: 'b', title: 'Title b' }))
    expect(JSON.stringify(onPreview.mock.calls.at(-1)?.[0])).toContain('Body of b')
    fireEvent.click(view.getAllByRole('option')[0])
    await waitFor(() => expect(onPreview.mock.calls.at(-1)?.[0]).toBeNull())
  })

  test('closing the panel puts the live page back', async () => {
    const { view, onPreview } = setup([version('a', recent)])
    await view.findByRole('listbox', { name: 'Versions' })
    fireEvent.click(view.getAllByRole('option')[1])
    await waitFor(() => expect(onPreview.mock.calls.at(-1)?.[0]).not.toBeNull())
    view.unmount()
    expect(onPreview.mock.calls.at(-1)?.[0]).toBeNull()
  })

  test('arrow keys move through the list and Escape closes', async () => {
    const { view, onClose } = setup([version('a', recent), version('b', older)])
    await view.findByRole('listbox', { name: 'Versions' })
    await waitFor(() => expect(document.activeElement?.getAttribute('data-version-id')).toBe('current'))
    fireEvent.keyDown(document.activeElement as Element, { key: 'ArrowDown' })
    expect(document.activeElement?.getAttribute('data-version-id')).toBe('a')
    fireEvent.keyDown(document.activeElement as Element, { key: 'End' })
    expect(document.activeElement?.getAttribute('data-version-id')).toBe('b')
    fireEvent.keyDown(document.activeElement as Element, { key: 'Home' })
    expect(document.activeElement?.getAttribute('data-version-id')).toBe('current')
    expect(view.queryByRole('button', { name: 'Restore this version' })).toBeNull()
    fireEvent.keyDown(document.activeElement as Element, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  test('"Restore this version" restores the selected version at once (the page offers Undo)', async () => {
    const { view, onRestore } = setup([version('a', recent), version('b', older)])
    await view.findByRole('listbox', { name: 'Versions' })
    fireEvent.click(view.getAllByRole('option')[2])
    const restore = view.getByRole('button', { name: 'Restore this version' })
    await waitFor(() => expect(restore.hasAttribute('disabled')).toBe(false))
    await act(async () => {
      fireEvent.click(restore)
    })
    await waitFor(() => expect(onRestore).toHaveBeenCalledTimes(1))
    expect((onRestore.mock.calls[0] as unknown as [PageVersionSummary])[0].id).toBe('b')
  })

  test('older versions load on demand with the cursor', async () => {
    const { view, calls } = setup([version('a', recent)], { nextCursor: 'a', more: [version('z', older)] })
    await view.findByRole('listbox', { name: 'Versions' })
    // fireEvent: userEvent's pointer moves reach BlockNote's side menu, which needs layout happy-dom lacks.
    fireEvent.click(view.getByRole('button', { name: 'Load older versions' }))
    await waitFor(() => expect(view.getAllByRole('option')).toHaveLength(3))
    expect(calls.find((call) => call.search.get('cursor'))?.search.get('cursor')).toBe('a')
  })
})
