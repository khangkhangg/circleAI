import { expect, test } from 'bun:test'

const source = await Bun.file(new URL('./App.tsx', import.meta.url)).text()

// Pages the first screen does not need: loaded on first visit, not carried in the main chunk.
const LAZY = [
  ['DocsPage', '@/features/docs/pages/DocsPage'],
  ['ChatPage', '@/features/chat/pages/ChatPage'],
  ['MembersPage', '@/features/settings/pages/MembersPage'],
  ['BillingPage', '@/features/settings/pages/BillingPage'],
  ['AdminUsersPage', '@/features/admin/pages/AdminUsersPage'],
  ['ViewsPage', '@/features/views/ViewsPage'],
  ['RoadmapPage', '@/features/circleai/roadmap/RoadmapPage'],
  ['AsanaImportPage', '@/features/tasks/pages/AsanaImportPage'],
  ['MailPage', '@/features/mail/pages/MailPage'],
] as const

test('heavy and rarely used pages are loaded with a dynamic import', () => {
  for (const [name, path] of LAZY) {
    expect(source).toContain(`const ${name} = lazyPage(() => import('${path}'), '${name}')`)
    expect(source).not.toMatch(new RegExp(`^import \\{[^}]*\\b${name}\\b[^}]*\\} from`, 'm'))
  }
})

test('routes wait inside a Suspense with the shell skeleton as fallback', () => {
  expect(source).toContain('<Suspense fallback={<LoadingScreen />}>')
})
