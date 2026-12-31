import { readFileSync } from 'node:fs'
import { afterEach, expect, test } from 'bun:test'
import { cleanup, render } from '@testing-library/react'
import { ListSkeleton } from './states'
import { GroupHeader } from './lists'
import { KR_COLS, KeyResultRow, OWNER_CELL } from './okr'
import { ProgressBar } from './labels'

afterEach(cleanup)

test('a wrapping group header flows name and meta as one text', () => {
  const { container } = render(<GroupHeader name="Meridian" meta="· weekly sync · Tue 1 Dec" open onToggle={() => {}} wrap />)
  const text = container.querySelector('button span.min-w-0')!
  expect(text.textContent).toBe('Meridian · weekly sync · Tue 1 Dec')
  expect(container.querySelector('button')!.className).not.toContain('flex-wrap')
})

test('a key result row narrows its actual cell below 1024 so the state chip stays on the line', () => {
  const { container } = render(<KeyResultRow name="Tasks done" actual="14" target="22" percent={64} pace={70} source="" owner="Maya" />)
  expect(container.innerHTML).toContain('@2xl:grid-cols-(--kr-columns)')
})

test('a filled progress bar takes the full width', () => {
  const { container } = render(<ProgressBar done={1} total={2} fill count={false} />)
  expect((container.firstChild as HTMLElement).className).toContain('w-full')
})

test('on a phone the milestone columns let the bar shrink so the state chip stays inside', () => {
  const css = readFileSync(new URL('../../../index.css', import.meta.url), 'utf8')
  const phone = css.slice(css.indexOf('@media (max-width: 767px)'))
  expect(phone).toContain('--milestone-columns: auto minmax(0, 1fr) auto;')
})

test('a plain progress bar stays black when it is done', () => {
  const { container } = render(<ProgressBar done={2} total={2} plain />)
  expect(container.querySelector('rect:last-child')!.getAttribute('class')).toBe('fill-foreground')
})

test('a Home feature row shares the milestone grid and truncates its name', () => {
  const page = readFileSync(new URL('../home/HomePage.tsx', import.meta.url), 'utf8')
  const row = page.slice(page.indexOf('key={feature.task.id}'))
  expect(row.slice(0, 900)).toContain('ROW_GRID')
  expect(row.slice(0, 1400)).toContain('truncate')
})

test('on a phone the scope columns fit the width and the change line takes its own row', () => {
  const css = readFileSync(new URL('../../../index.css', import.meta.url), 'utf8')
  expect(css.slice(css.indexOf('@media (max-width: 767px)'))).toContain('--scope-columns: minmax(0, 1fr) auto auto;')
  const scope = readFileSync(new URL('../home/ScopeSection.tsx', import.meta.url), 'utf8')
  expect(scope).toContain('max-md:col-span-full')
})

test('the note page never scrolls sideways', () => {
  const note = readFileSync(new URL('../notes/NotePage.tsx', import.meta.url), 'utf8')
  expect(note).toContain('<main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto"')
})

const source = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('done milestone bars are black and the add button keeps clear of the count', () => {
  const lists = source('./lists.tsx')
  expect(lists.match(/plain[^>]*className=\{BAR_WIDTH\}/g)).toHaveLength(2)
  expect(lists).toContain('className="ml-2 shrink-0" aria-label={t(\'Add to {name}\'')
})

test('activity rows with details open from a chevron and decisions show a quote icon', () => {
  const page = source('../activity/ActivityPage.tsx')
  expect(page).toContain('aria-expanded={opened.includes(')
  expect(page).toContain('event.decision ? <QuoteIcon')
})

test('the notes list can sort by people and the decisions list uses the full width', () => {
  expect(source('../notes/NotesPage.tsx')).toContain('setByPeople(!byPeople)')
  expect(source('../decisions/DecisionsPage.tsx')).not.toContain('max-w-240')
})

test('the applied row on a note opens with a chevron', () => {
  expect(source('../notes/NotePage.tsx')).toContain('<ChevronRightIcon className="group-open:rotate-90" />')
})

test('a named note puts Change names in the top bar and keeps no Who spoke list', () => {
  const note = source('../notes/NotePage.tsx')
  expect(note).toContain("<HeaderActions><Button variant=\"ghost\" onClick={() => setShown(true)}>{t('Change names')}</Button></HeaderActions>")
  expect(note).toContain('<SpeakerPanel')
})

test('the work board can select cards like the list', () => {
  const page = source('../work/WorkPage.tsx')
  expect(page).not.toContain("view === 'board' && 'hidden'")
  expect(page).toContain('onTick={selecting ? tick : undefined}')
  expect(source('../work/BoardView.tsx')).toContain('selected={ticked?.has(task.id)}')
})

test('a long feature task title wraps inside the Breakdown row', () => {
  expect(source('../work/ItemPage.tsx')).toContain("cn('min-w-0 flex-1 line-clamp-2 wrap-anywhere rounded-sm py-1 text-left")
})

test('the memory panel says when it lists fewer sources than the count', () => {
  expect(source('../memory/MemoryPage.tsx')).toContain("t('Showing {n1} of {n2}.'")
})

test('the People sort button shows its state', () => {
  const page = source('../notes/NotesPage.tsx')
  expect(page).toContain('aria-pressed={byPeople}')
  expect(page).toContain("byPeople && 'font-semibold'")
  expect(page).toContain('byPeople ? <ChevronUpIcon /> : <ChevronDownIcon />')
})

test('the notes list hides empty type chips and shows the time of day', () => {
  const page = source('../notes/NotesPage.tsx')
  expect(page).toContain("chip.count > 0 || chip.id === 'all' || chip.id === type")
  expect(page).toContain('toLocaleTimeString(locale()')
})

test('a loading list keeps the places of its filter bar and table header', () => {
  const { container } = render(<ListSkeleton rows={3} />)
  expect(container.querySelectorAll('li').length).toBe(3)
  expect(container.querySelector('.h-control')).toBeTruthy()
  expect(container.querySelector('.h-row')).toBeTruthy()
  expect(source('../work/WorkPage.tsx')).toContain('<ListSkeleton bar="py-2" />')
  expect(source('../notes/NotesPage.tsx')).toContain('<ListSkeleton className="gap-4" />')
})

test('the notes list drops its When and People columns when it is narrow, and the Create palette has an icon per page', () => {
  const css = readFileSync(new URL('../../../index.css', import.meta.url), 'utf8')
  expect(css).toContain('.note-list {')
  expect(css).toMatch(/@container \(width < 56rem\)[\s\S]*--note-columns: 8rem minmax\(0, 1fr\) 6rem/)
  expect(css).toMatch(/@container \(width < 32rem\)[\s\S]*--note-columns: minmax\(0, 1fr\) 6rem/)
  expect(source('../notes/NotesPage.tsx')).toContain("'note-list overflow-x-auto'")
  const palette = source('../palette/Palette.tsx')
  for (const icon of ['ProgressIcon', 'DoneIcon', 'WarnIcon']) expect(palette).toContain(`icon: <${icon} />`)
})

import { MarkdownText } from './MarkdownText';

test('a wide table scrolls inside its own box, in text and in the docs editor', () => {
  const { container } = render(<MarkdownText text={'| a | b |\n|---|---|\n| 1 | 2 |'} />);
  expect(container.querySelector('table')?.parentElement?.className).toContain('overflow-x-auto');
  const css = readFileSync(new URL('../../../index.css', import.meta.url), 'utf8');
  expect(css).toMatch(/data-content-type='table'\]\s*\.tableWrapper\s*\{[^}]*overflow-x:\s*auto/);
  expect(css).toMatch(/data-content-type='database'\]\s*\{[^}]*overflow-x:\s*auto/);
});

test('N7-03 a group row keeps its progress count 8 px clear of the add button', async () => {
  const { render, screen } = await import('@testing-library/react')
  const { GroupHeader } = await import('./lists')
  render(<GroupHeader grid="grid-cols-(--group-columns)" name="No milestone" done={0} total={3} onAdd={() => {}} onToggle={() => {}} open />)
  const count = screen.getByText('0 of 3')
  expect(count.className).not.toContain('min-w-16')
  expect(count.closest('.font-semibold')!.className).toContain('pr-2')
})

test('JB-1 a key result row has the owner cell of the header and the objective row, and no right padding', () => {
  const { container } = render(<KeyResultRow name="Tasks done" actual="14" target="22" percent={64} pace={70} source="" owner="Maya" />)
  const row = container.querySelector('[data-key-result]')!
  expect(row.className).not.toMatch(/(^|\s)(px|pr)-/)
  expect(row.firstElementChild!.className).toContain(KR_COLS)
  expect(container.querySelector('[data-col="owner"]')!.className).toContain(OWNER_CELL)
  const page = source('../planning/ObjectivesPage.tsx')
  expect(page).toContain(`data-col="owner" className={OWNER_CELL}`)
  expect(page).toContain(`data-col="owner" className={cn(OWNER_CELL, 'truncate')}`)
})

test('JB-2 the touch rows give their links 44 px', () => {
  expect(source('../planning/MyOkrsPage.tsx')).toContain('basis-64 flex-col touch:min-h-11')
  expect(source('../planning/projectFlags.tsx')).toContain('touch:min-h-11')
  expect(source('../planning/AlignmentTree.tsx')).toContain('text-left touch:min-h-11')
  expect(source('./okr.tsx')).toContain('font-normal touch:min-w-11')
})

test('JB-4 Saved views shows its reason as text whenever no filter is set, and toasts View saved', () => {
  const filters = source('../planning/ObjectivesFilters.tsx')
  expect(filters).toContain('{!query ? <p')
  expect(filters).toContain("toast.success(t('View saved'))")
})

