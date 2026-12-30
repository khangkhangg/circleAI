import { afterEach, expect, test } from 'bun:test'
import { QueryClient } from '@tanstack/react-query'
import { cleanup, screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { AskPage } from './ask/AskPage'
import { ContextPage } from './context/ContextPage'
import { DecisionsPage } from './decisions/DecisionsPage'
import { HomePage } from './home/HomePage'
import { RoadmapPage } from './roadmap/RoadmapPage'

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

const pages = [
  ['Home', 'home', <HomePage key="home-homepage" />],
  ['Roadmap', 'roadmap', <RoadmapPage key="roadmap-roadmappage" />],
  ['Decisions', 'decisions', <DecisionsPage key="decisions-decisionspage" />],
  ['Context', 'context', <ContextPage key="context-contextpage" />],
  ['Ask', 'ask', <AskPage key="ask-askpage" />],
] as const

for (const [name, slug, element] of pages) {
  test(`${name}: a project that does not exist is one plain page with a link to Projects and no banner`, async () => {
    globalThis.fetch = (async () => Response.json({ error: 'Not found' }, { status: 404 })) as unknown as typeof fetch
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    renderWithWorkspace(<ShortcutProvider><Routes><Route path={`/projects/:projectId/${slug}`} element={element} /></Routes></ShortcutProvider>, { path: `/projects/p1/${slug}`, client })
    expect(await screen.findByText('This project does not exist or you cannot see it', {}, { timeout: 8000 })).toBeTruthy()
    expect(screen.getByText('Projects').closest('a')!.getAttribute('href')).toBe('/projects')
    expect(screen.queryAllByRole('alert').length).toBe(0)
    expect(screen.queryByText(/cannot load|could not load|Try again/i)).toBeNull()
  }, 60_000)
}
