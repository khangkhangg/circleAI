import { afterAll, expect, setSystemTime, test } from 'bun:test'
import { join } from 'node:path'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { WorkspaceContext } from '@/features/workspaces/workspaceContext'
import { testWorkspace } from '@/test/workspace'
import { NotePage } from './notes/NotePage'
import { UploadPage } from './notes/UploadPage'

const python = Bun.which('python') ?? Bun.which('python3')
const original = { fetch: globalThis.fetch, xhr: globalThis.XMLHttpRequest, zone: process.env.TZ }
let service: ReturnType<typeof Bun.spawn> | undefined

afterAll(() => {
  cleanup()
  service?.kill()
  setSystemTime()
  process.env.TZ = original.zone
  Object.assign(globalThis, { fetch: original.fetch, XMLHttpRequest: original.xhr })
})

test.skipIf(!python)('a recording uploaded at 06:47 on 14 Dec shows "tomorrow: Tue 15 Dec"', async () => {
  const running = Bun.spawn([python!, '-m', 'tests.serve_for_web'], { cwd: join(import.meta.dir, '../../../../../../service'), stdout: 'pipe' })
  service = running
  const port = new TextDecoder().decode((await running.stdout.getReader().read()).value).trim()
  process.env.TZ = 'Asia/Ho_Chi_Minh'
  setSystemTime(new Date('2026-12-13T23:47:00Z'))

  const send = async (path: string, method: string, body?: unknown) => {
    const data = body instanceof Blob ? await body.arrayBuffer() : (body as string | undefined)
    const headers = { Cookie: 'session=maya', Origin: 'http://app.test', 'Content-Type': body instanceof Blob ? 'application/octet-stream' : 'application/json' }
    const response = await Bun.fetch(`http://127.0.0.1:${port}${path}`, { method, headers, body: data })
    return new Response(await response.text(), { status: response.status })
  }
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const path = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    return path.startsWith('/ai/') ? send(path, init?.method ?? 'GET', init?.body) : Response.json({ items: [], next_cursor: null })
  }) as typeof fetch
  globalThis.XMLHttpRequest = class {
    upload = {}
    status = 0
    responseText = ''
    onload?: () => void
    path = ''
    open(_method: string, path: string) { this.path = path }
    setRequestHeader() {}
    send(body: Blob) {
      void send(this.path, 'PUT', body).then(async (response) => { this.status = response.status; this.responseText = await response.text(); this.onload?.() })
    }
  } as unknown as typeof XMLHttpRequest

  const workspace = testWorkspace('owner', { id: 'w1' })
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={['/notes/upload?project=p1']}>
        <WorkspaceContext.Provider value={{ workspace, workspaces: [workspace], selectWorkspace: () => {} }}>
          <Routes><Route path="/notes/upload" element={<UploadPage />} /><Route path="/notes/:noteId" element={<NotePage />} /></Routes>
        </WorkspaceContext.Provider>
      </MemoryRouter>
    </QueryClientProvider>,
  )
  fireEvent.change(document.querySelector('input[type=file]')!, { target: { files: [new File(['abc'], 'sync.wav', { type: 'audio/wav' })] } })
  await userEvent.click(screen.getByRole('checkbox'))
  fireEvent.click(screen.getByRole('button', { name: 'Upload and process' }))
  expect(await screen.findByText('tomorrow: Tue 15 Dec', undefined, { timeout: 25_000 })).toBeTruthy()
  expect(screen.getByText('in two days: Wed 16 Dec')).toBeTruthy()
}, 40_000)
