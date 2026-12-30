import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

// One vocabulary: the app-owned fallback is "Backlog" and nested work is "Sub-tasks".
const FILES = [
  'src/components/common/ReferencePreview.tsx',
  'src/features/circleai/vi.ts',
  'src/features/tasks/components/NewTaskDialog.tsx',
  'src/features/tasks/components/TaskStatusIcon.tsx',
  'src/features/tasks/projectSettingsNav.ts',
  'src/features/tasks/subIssuesLib.ts',
  'src/features/tasks/useTrashTasks.ts',
  'src/features/tasks/api/autoClosed.ts',
  'src/features/tasks/api/models.ts',
  'src/features/tasks/components/NestChip.tsx',
  'src/features/tasks/components/SubIssueProgress.tsx',
  'src/features/tasks/components/TaskFieldProperties.tsx',
  'src/features/tasks/components/TreeGutter.tsx',
  'src/features/tasks/pages/TaskTrashPage.tsx',
  'src/features/tasks/pages/TaskTrashPreviewPage.tsx',
  'src/features/tasks/pages/LinearImportPage.tsx',
  'src/features/tasks/pages/ProjectSettingsPage.tsx',
  'src/features/views/filterFields.ts',
  'src/features/views/components/DisplayPopover.tsx',
  'src/shortcuts/commands.ts',
]

test('changed files show Backlog and Sub-tasks, never "No status" or sub-issue words', () => {
  const found: string[] = []
  for (const file of FILES) {
    readFileSync(file, 'utf8').split('\n').forEach((line, index) => {
      if (/^\s*(\/\/|\/\*|\*)/.test(line)) return // comments are not on screen
      // 'sub-issues' (section id, URL) and display-sub-issues-hint (DOM id) are identifiers, not words on screen
      const text = line.replace(/'sub-issues'/g, '').replace(/display-sub-issues-hint/g, '')
      if (/sub-issue/i.test(text) || /No status/.test(text)) found.push(`${file}:${index + 1}`)
    })
  }
  expect(found).toEqual([])
})
