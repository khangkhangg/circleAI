// UL01: the Comments and Version history panels are 380 px beside the page at 1440, 340 px at 1024,
// and float over it below 1100 px.
import { afterEach, describe, expect, mock, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render } from '@testing-library/react'
import { CommentsPanel } from '../comments/CommentsPanel'
import { PageHistoryPane } from './PageHistoryPane'

const css = readFileSync(join(import.meta.dir, '../../../index.css'), 'utf8').replace(/\r\n/g, '\n')
const originalFetch = globalThis.fetch
const originalWidth = window.innerWidth

afterEach(() => {
  cleanup()
  globalThis.fetch = originalFetch
  window.innerWidth = originalWidth
})

function commentsPanel(width: number): HTMLElement {
  window.innerWidth = width
  const view = render(
    <CommentsPanel
      filter="open"
      onFilterChange={() => {}}
      openCount={0}
      resolvedCount={0}
      loading={false}
      listRef={() => {}}
      onClose={() => {}}
    />,
  )
  return view.container.querySelector('[data-comments-panel]') as HTMLElement
}

function historyPanel(width: number): HTMLElement {
  window.innerWidth = width
  globalThis.fetch = (async () => Response.json({ items: [], next_cursor: null })) as unknown as typeof fetch
  const view = render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <PageHistoryPane workspaceId="w1" pageId="p1" onPreview={mock(() => {})} onRestore={async () => true} onClose={() => {}} />
    </QueryClientProvider>,
  )
  return view.container.querySelector('[data-print-hide]') as HTMLElement
}

describe('document side panels', () => {
  test('the width is 380 px, 340 px under 1200 px', () => {
    expect(css).toMatch(/:root\s*\{\s*--doc-panel-w:\s*380px;/)
    expect(css).toMatch(/@media \(max-width:\s*1199px\)\s*\{\s*:root\s*\{\s*--doc-panel-w:\s*340px;/)
  })

  for (const [name, panel] of [
    ['Comments', commentsPanel],
    ['Version history', historyPanel],
  ] as const) {
    test(`${name} sits beside the page at 1440 and 1100 px, on the panel width`, () => {
      for (const width of [1440, 1100]) {
        const className = panel(width).className
        expect(className).toContain('w-(--doc-panel-w)')
        expect(className).toContain('border-l')
        expect(className).not.toContain('fixed')
        cleanup()
      }
    })

    test(`${name} overlays the page at 1024 and 1099 px, on the same width`, () => {
      for (const width of [1024, 1099]) {
        const className = panel(width).className
        expect(className).toContain('w-(--doc-panel-w)')
        expect(className).toContain('fixed')
        expect(className).toContain('shadow-lg')
        cleanup()
      }
    })
  }
})
