import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Pill } from './Pill'

afterEach(cleanup)

test('a pill takes the shared height and a removable one has a named remove button', () => {
  let removed = 0
  render(<Pill tone="warn" onRemove={() => removed++}>Sev1</Pill>)
  expect(screen.getByText('Sev1').className).toContain('pill')
  screen.getByRole('button', { name: 'Remove' }).click()
  expect(removed).toBe(1)
})

test('a label colour tints the pill and adds a dot', () => {
  const { container } = render(<Pill color="#eb5757">Bug</Pill>)
  expect(container.querySelector('[data-slot="color-dot"]')).not.toBeNull()
})

// Files whose matching lines are buttons, rows, toasts, inputs or bars, not chips.
const NOT_CHIPS = ['ConnectionBanner.tsx', 'SidebarNav.tsx', 'MessageReactions.tsx', 'MessageItem.tsx', 'TimelineBar.tsx', 'Pill.tsx', 'MovesChip.tsx', 'BoardView.tsx', 'MyTasks.tsx', 'FilesCell.tsx', 'PullSummary.tsx', 'MailDomainRecords.tsx', 'MailSearch.tsx', 'CustomThemeDialog.tsx', 'TaskPullRequests.tsx']

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return sources(path)
    return /\.tsx$/.test(entry.name) && !/\.test\./.test(entry.name) ? [path] : []
  })
}

test('no hand-written chip classes outside the Pill component', () => {
  const found = sources(join(import.meta.dir, '..', '..')).flatMap((file) => {
    if (NOT_CHIPS.some((name) => file.endsWith(name))) return []
    return readFileSync(file, 'utf8').split('\n').flatMap((line, index) =>
      !/<(button|Link|label|code|div|DropdownMenuTrigger)\b|focusRing|flex-col/.test(line) && /rounded-(full|md|sm)/.test(line) && /\bpx-(1\.5|2|2\.5)\b/.test(line) && /\btext-xs\b/.test(line) ? [`${file}:${index + 1}`] : [])
  })
  expect(found).toEqual([])
})
