import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

// Source pins for BUILT-UNSEEN rows of GAPS-TRIAGE-30-Dec (batch U).
const src = (file: string) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8')
const c = (file: string) => src(`features/circleai/${file}`)

test('45: J and K step through projects and tasks, and Esc gives focus back to the row', () => {
  expect(c('planning/ProjectsPage.tsx')).toContain("event.key === 'j' ? 1")
  expect(c('work/ItemPage.tsx')).toContain("event.key === 'j' || event.key === 'k'")
  expect(c('planning/panelEscape.ts')).toContain('export function focusRow')
})

test('277: archiving PATCHes through useSave and offers Undo', () => {
  const s = c('planning/useArchiveProject.ts')
  expect(s).toContain("method: 'PATCH'")
  expect(s).toContain('projects/${id}/archive')
  expect(s).toContain('undoToast(')
  expect(c('planning/api.ts')).toContain('invalidateQueries')
})

test('279: the intake card title links to the form', () => {
  expect(c('intake/IntakeFormsCard.tsx')).toContain('to={form.link}')
})

test('291: task edits update the cache before the server answers', () => {
  expect(src('features/tasks/api/tasks.ts')).toContain('onMutate: async ({ taskId, body })')
})

test('319-325: the public form turns off browser validation and shows its own text', () => {
  expect(c('intake/PublicFormPage.tsx')).toContain('noValidate')
})

test('327-346 and NF48: Check-in stacks on a phone and is a full-screen sheet', () => {
  const s = c('planning/CheckInPage.tsx')
  expect(s).toContain('max-sm:fixed max-sm:inset-0')
  expect(s).toContain('max-sm:bg-background')
})

test('359: the quality kit note has padding and no width limit', () => {
  const s = src('features/tasks/components/QualityKitCard.tsx')
  expect(s).toContain('px-4 py-3 text-sm text-muted-foreground')
  expect(s).not.toContain('w-px')
})

test('362: the search picker clears its query on every close', () => {
  expect(src('components/common/SearchPicker.tsx')).toContain("if (!next) setQuery('')")
})

test('C49: an objective with no key results says so', () => {
  expect(c('planning/ObjectivesPage.tsx')).toContain("t('No key results yet')")
})

test('NF35: the gone page links home', () => {
  expect(c('intake/PublicGone.tsx')).toMatch(/to="\/"|href="\/"/)
})

test('UA01 and UD10: the panel header does not shrink, the body scrolls and never scrolls sideways', () => {
  const s = c('components/overlays.tsx')
  expect(s).toContain('shrink-0')
  expect(s).toContain('overflow-y-auto overflow-x-hidden')
})

test('UD23: one Undo toast per delete, with a count for several', () => {
  const s = c('work/removeUndo.ts')
  expect(s.match(/undoToast\(/g)?.length).toBe(1)
  expect(s).toContain("tn(ids.length, 'Moved {count} task to trash', 'Moved {count} tasks to trash'")
})

test('UE07: row menus show on hover or focus and always on touch', () => {
  const css = src('index.css')
  expect(css).toContain('[data-row-menu] { opacity: 0; }')
  expect(css).toContain(':focus-within > [data-row-menu]')
  expect(css).toContain('[data-row-menu]:focus-visible')
  expect(css).toContain('[data-row-menu][data-popup-open]')
})

test('UG17: a posted comment has Edit and Delete that can be undone', () => {
  const s = c('work/WorkComment.tsx')
  expect(s).toContain('useDeleteTaskComment')
  expect(s).toContain('useDeferredDelete(undoMs)')
  expect(s).toContain("t('Edit')")
})

test('N5-07: the key list opens on ? and on a Slash code without Shift', () => {
  const s = src('shortcuts/ShortcutProvider.tsx')
  expect(s).toContain("event.key === '?' && !event.shiftKey")
  expect(s).toContain("event.code !== 'Slash'")
})

test('UNK-16: Inbox rows say how long an item waited and when the first is due', () => {
  const s = c('inbox/InboxPage.tsx')
  expect(s).toContain("t('waiting {age}'")
  expect(s).toContain("t('first due in {left}'")
})
