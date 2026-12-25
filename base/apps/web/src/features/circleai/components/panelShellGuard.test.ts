import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

// A panel must sit on PanelShell (breadcrumb, expand, menu, close, Escape). The bare SidePanel is
// only for PanelShell itself. These files still use it and are known debt: move each one onto
// PanelShell, then delete its line here. Do not add a new line.
const ALLOWED = new Set([
  '/src/components/ui/PanelShell.tsx',
  '/src/features/circleai/components/overlays.tsx',
  '/src/features/circleai/home/HomePage.tsx',
  '/src/features/circleai/home/ScopeSection.tsx',
  '/src/features/circleai/inbox/InboxPage.tsx',
  '/src/features/circleai/memory/MemoryPage.tsx',
  '/src/features/circleai/planning/ProjectsPage.tsx',
  '/src/features/circleai/preview/Overlays.tsx',
  '/src/features/circleai/templates/TemplatesPage.tsx',
  '/src/features/circleai/work/ItemPage.tsx',
  '/src/features/circleai/workload/MemberPanel.tsx',
])

const SRC = join(import.meta.dir, '..', '..', '..')

test('no new file uses the bare SidePanel', () => {
  const found = (readdirSync(SRC, { recursive: true }) as string[])
    .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
    .map((file) => '/src/' + relative(SRC, join(SRC, file)).split(sep).join('/'))
    .filter((path) => /\bSidePanel\b/.test(readFileSync(join(SRC, '..', path), 'utf8')))
  expect(found.filter((path) => !ALLOWED.has(path))).toEqual([])
})
