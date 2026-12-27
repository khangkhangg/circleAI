import { expect, test } from 'bun:test'
import { foundLabelChange } from './labelChange'

const read = (name: string) => Bun.file(new URL(name, import.meta.url)).text()

test('UG08: activity names labels only when they are found, and nothing while labels load', () => {
  const change = { field: 'labels' as const, added: ['a', 'gone'], removed: ['gone2'] }
  expect(foundLabelChange(change, [{ id: 'a' }], true)).toBeNull()
  expect(foundLabelChange(change, [{ id: 'a' }], false)).toEqual({ field: 'labels', added: ['a'], removed: [] })
  expect(foundLabelChange({ field: 'labels', added: ['gone'], removed: [] }, [], false)).toBeNull()
  expect(foundLabelChange(undefined, [], true)).toBeUndefined()
})

test('UG08: the labels row waits for the labels query', async () => {
  const page = await read('./ItemPage.tsx')
  expect(page).toContain('labelsQuery.isPending && !labelsQuery.isError ? <span')
  expect(page).toContain('labelIds.length ? noLabels')
})

test('UG13: the feature header cannot push the page sideways', async () => {
  const page = await read('./ItemPage.tsx')
  expect(page).toContain('{properties}')
  expect(page).not.toMatch(/overflow-x-scroll/)
})

test('UG04: one 14 px heading for every block, Description first', async () => {
  const page = await read('./ItemPage.tsx')
  expect(page).toContain("cn('flex items-baseline gap-3', PANEL_HEADING)")
  expect(page).not.toContain('text-xs font-semibold uppercase')
  expect(await read('../components/SectionTitle.tsx')).toContain("PANEL_HEADING = 'text-base font-semibold")
  const task = page.slice(page.indexOf('const properties'))
  expect(task.indexOf('{descriptionSection}')).toBeLessThan(task.indexOf("title={t('Sub-tasks')}"))
  expect(task.indexOf("title={t('Sub-tasks')}")).toBeLessThan(task.indexOf('<LinkedSection'))
})

test('UG17: a comment has Edit and Delete with a 6 s Undo', async () => {
  const comment = await read('./WorkComment.tsx')
  expect(comment).toContain('const UNDO_MS = 6000')
  expect(comment).toContain("event.key === 'Escape'")
  expect(comment).toContain('comment.can_edit')
  expect(comment).toContain('comment.can_delete')
  expect(await read('./ItemPage.tsx')).toContain('<WorkComment')
})

test('UG11: pickers are bottom sheets and checkboxes have a 44 px hit area at phone width', async () => {
  const picker = await Bun.file(new URL('../../../components/common/SearchPicker.tsx', import.meta.url)).text()
  expect(picker).toContain('max-sm:!fixed')
  expect(picker).toContain('max-sm:min-h-12')
  expect(await read('../components/work.tsx')).toContain('touch:after:-inset-3')
})

test('UG25: closing the task peek replaces the history entry and focuses the row that opened it', async () => {
  const page = await read('./WorkPage.tsx')
  expect(page).toContain("old.delete('task'); return old }, { replace: true })")
  expect(page).toContain('[role="row"][data-task-id="${id}"]')
  expect(page).toContain('?.focus()')
})

test('UG06: the Milestone row shows its key and Shift+M opens its picker', async () => {
  const page = await read('./ItemPage.tsx')
  expect(page).toContain("hint={shortcutText('Shift+M')}")
  expect(page).toContain("useCommand('task.setMilestone', openPicker(t('Milestone')))")
})

test('UG06: Start and Feature show Shift+S and Shift+F and open their pickers', async () => {
  const page = await read('./ItemPage.tsx')
  expect(page).toContain("hint={shortcutText('Shift+S')}")
  expect(page).toContain("keyHint={shortcutText('Shift+S')}")
  expect(page).toContain("hint={shortcutText('Shift+F')}")
  expect(page).toContain("useCommand('task.setStart', openPicker(t('Start')))")
  expect(page).toContain("useCommand('task.setFeature', openPicker(t('Feature')))")
})
