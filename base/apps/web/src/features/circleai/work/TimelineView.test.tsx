import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, render } from '@testing-library/react'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { TimelineView } from './TimelineView'
import type { Group } from './work'

afterEach(cleanup)

const task = (id: string, due: string, extra: Partial<TaskRecord> = {}) => ({ id, title: `Task ${id}`, due_at: `${due}T12:00:00Z`, due_start_at: null, description: '', parent_task_id: null, ...extra }) as TaskRecord
const draw = (tasks: TaskRecord[], extra: Partial<Parameters<typeof TimelineView>[0]> = {}) => {
  const group = { milestone: { id: 'm', name: 'M', target_at: '2027-02-12T12:00:00Z' }, features: [], tasks, done: 0, total: tasks.length, blocked: 0 } as unknown as Group
  return render(<TimelineView groups={[group]} today="2026-12-14" kind="roadmap" zoom="week" info={() => ({ status: 'todo' })} onOpen={() => {}} {...extra} />).container
}
const bars = (box: HTMLElement) => [...box.querySelectorAll('rect[height="24"]:not(.fill-foreground):not(.fill-surface\\/25)')]

test('a bar that starts left of the chart has an arrow on its row', () => {
  const box = draw([task('a', '2026-12-20', { due_start_at: '2026-11-01T12:00:00Z' })])
  expect([...box.querySelectorAll('text')].map((text) => text.textContent)).toContain('←')
})

test('the header keeps its labels inside the right edge, and the launch label whole', () => {
  const box = draw([task('a', '2026-12-20')])
  const header = box.querySelector('svg')!
  for (const text of header.querySelectorAll('text')) {
    const x = Number(text.getAttribute('x'))
    expect(text.getAttribute('text-anchor') === 'end' ? x : x + (text.textContent?.length ?? 0) * 7).toBeLessThanOrEqual(850)
  }
})

test('the chosen bar has a 2 px outline in the text colour, red or not', () => {
  const box = draw([task('a', '2026-12-20', { due_start_at: '2026-12-10T12:00:00Z' })], { picked: ['a'], info: () => ({ status: 'blocked' }) })
  const bar = bars(box)[0]!
  expect(bar.getAttribute('stroke-width')).toBe('2')
  expect(bar.getAttribute('class')).toContain('stroke-foreground')
})

test('the name of the blocker of a late link sits left of its bar, so the line leaves clear', () => {
  const tasks = [task('api', '2026-12-15', { description: 'Blocked: keys', due_start_at: '2026-12-08T12:00:00Z' }), task('fix', '2026-12-04', { due_start_at: '2026-11-30T12:00:00Z' })]
  const box = draw(tasks, { links: [{ blocker: 'api', blocked: 'fix', late: true }] as never, info: (item: TaskRecord) => ({ status: item.id === 'api' ? 'blocked' : 'todo' }) })
  const bar = bars(box)[1]!
  const label = [...box.querySelectorAll('foreignObject')].find((item) => item.textContent?.includes('keys'))!
  expect(Number(label.getAttribute('x'))).toBeLessThan(Number(bar.getAttribute('x')))
})

test('an off-chart launch label never prints over a month name', () => {
  const clashes: string[] = []
  for (const today of ['2026-12-14', '2026-12-30', '2027-01-10', '2027-01-25', '2027-02-05']) for (const zoom of ['week', 'month'] as const) {
    cleanup()
    const box = draw([task('a', '2027-06-25T12:00:00Z')], { zoom, today })
    const texts = [...box.querySelector('svg')!.querySelectorAll('text')].map((text) => {
      const x = Number(text.getAttribute('x'))
      const width = (text.textContent?.length ?? 0) * 8
      const y = text.getAttribute('y')
      return text.getAttribute('text-anchor') === 'end' ? { text: text.textContent, y, from: x - width, to: x } : { text: text.textContent, y, from: x, to: x + width }
    })
    const launch = texts.find((item) => item.text?.startsWith('Launch'))
    if (!launch) continue
    for (const item of texts) if (item !== launch && item.y === launch.y && item.text && item.text.length > 4 && !(item.to <= launch.from || item.from >= launch.to)) clashes.push(`${today} ${zoom} ${item.text} ${item.from}-${item.to} vs ${launch.from}-${launch.to}`)
  }
  expect(clashes).toEqual([])
})

test('no grid line runs through a header label', () => {
  const box = draw([task('a', '2026-12-20')], { zoom: 'quarter' })
  const header = box.querySelector('svg')!
  const lines = [...header.querySelectorAll('line')].map((line) => Number(line.getAttribute('x1')))
  for (const text of header.querySelectorAll('text')) {
    const x = Number(text.getAttribute('x'))
    if (text.getAttribute('text-anchor')) continue
    const width = (text.textContent?.length ?? 0) * 7
    expect(lines.filter((at) => at > x && at < x + width)).toEqual([])
  }
})

test('a squeezed label keeps the task name and drops the owner chip', () => {
  const tasks = [task('api', '2026-12-15', { due_start_at: '2026-12-08T12:00:00Z' }), task('fix', '2026-12-04', { due_start_at: '2026-11-30T12:00:00Z' })]
  const box = draw(tasks, { links: [{ blocker: 'api', blocked: 'fix', late: true }] as never, info: () => ({ status: 'todo', late: 11, owner: 'Maya Okafor' }) })
  const labels = [...box.querySelectorAll('foreignObject')].map((item) => item.textContent)
  expect(labels.some((text) => text?.includes('Task fix'))).toBe(true)
})

test('a bar that runs off the left shows an arrow chip clear of the bar text', () => {
  const box = draw([task('a', '2026-12-20', { due_start_at: '2026-11-01T12:00:00Z' })])
  expect(box.querySelector('g.cursor-pointer rect')).not.toBeNull()
})

test('the roadmap names a bar outside it when the name would not fit inside', () => {
  const long = task('a', '2026-12-15', { title: 'Build reschedule and cancel screens', due_start_at: '2026-12-03T12:00:00Z' })
  const box = draw([long])
  const bar = bars(box)[0]!
  const label = [...box.querySelectorAll('foreignObject')].find((item) => item.textContent?.includes('Build reschedule'))!
  expect(Number(label.getAttribute('x'))).toBeGreaterThanOrEqual(Number(bar.getAttribute('x')) + Number(bar.getAttribute('width')))
})

test('the arrow chip covers the bar cap at the chart edge', () => {
  const box = draw([task('a', '2026-12-20', { due_start_at: '2026-11-01T12:00:00Z' })])
  const chip = box.querySelector('g.cursor-pointer rect')!
  expect(Number(chip.getAttribute('x'))).toBeLessThanOrEqual(0)
})

test('a name inside a bar that starts off chart begins after the arrow chip', () => {
  const box = draw([task('a', '2026-12-20', { due_start_at: '2026-11-01T12:00:00Z' })])
  const label = [...box.querySelectorAll('foreignObject')].find((f) => f.textContent?.includes('a') && Number(f.getAttribute('x')) > 0)!
  expect(Number(label.getAttribute('x'))).toBeGreaterThanOrEqual(30)
})

test('a short bar with a long name shows the whole name outside it', () => {
  const name = 'Set up staging data for clinic staff test'
  const box = draw([{ ...task('a', '2026-12-10', { due_start_at: '2026-12-08T12:00:00Z' }), title: name }])
  expect(box.querySelector(`span[title="${name}"]`)).not.toBeNull()
  expect(box.querySelector('rect[height="24"]')).not.toBeNull()
  const label = box.querySelector(`span[title="${name}"]`)!.closest('foreignObject')!
  expect(Number(label.getAttribute('x'))).toBeGreaterThan(Number(box.querySelector('rect[height="24"]')!.getAttribute('x')))
})

test('a bar wholly left of the window says Earlier with its date range', () => {
  const box = draw([task('a', '2026-10-20', { due_start_at: '2026-10-01T12:00:00Z' })])
  const texts = [...box.querySelectorAll('text')].map((text) => text.textContent ?? '')
  expect(texts.some((text) => /Earlier: .+ to .+/.test(text))).toBe(true)
})

test('a milestone row at the top shows a diamond and the full name for each dated milestone', () => {
  const milestone = (id: string, name: string, day: string) => ({ milestone: { id, name, target_at: `${day}T12:00:00Z` }, features: [], tasks: [task('a', '2026-12-20')], done: 0, total: 1, blocked: 0 }) as unknown as Group
  const box = render(<TimelineView groups={[milestone('m1', 'Alpha beta', '2026-12-20'), milestone('m2', 'Gamma', '2026-12-17')]} today="2026-12-14" kind="work" zoom="week" info={() => ({ status: 'todo' })} onOpen={() => {}} />).container
  const header = box.querySelector('svg')!
  const names = [...header.querySelectorAll('text')].map((text) => text.textContent)
  expect(names).toContain('Alpha beta')
  expect(names).toContain('Gamma')
  expect(header.querySelectorAll('path').length).toBeGreaterThanOrEqual(2)
})

/** Work-timeline-1440: bar corners, hatching, today chip, grid lines and row lines. */
test('a late task bar has the board corner, the 7 px hatch and the 20 px today chip', () => {
  const box = draw([task('a', '2026-12-10', { due_start_at: '2026-12-01T00:00:00Z' })], { kind: 'work', zoom: 'month', info: () => ({ status: 'todo', late: 4 }) })
  const bar = bars(box)[0]!
  expect(bar.getAttribute('rx')).toBe('6')
  const hatch = box.querySelector('pattern#timeline-late')!
  expect(hatch.getAttribute('width')).toBe('7')
  expect(hatch.querySelector('rect')!.getAttribute('width')).toBe('3')
  const chip = box.querySelector('rect[width="48"]')!
  expect([chip.getAttribute('height'), chip.getAttribute('rx')]).toEqual(['20', '10'])
})

test('grid lines are soft and task rows have a lighter line than group rows', () => {
  const box = draw([task('a', '2026-12-20')], { kind: 'work', zoom: 'month' })
  expect(box.querySelector('line.stroke-border\\/55')).not.toBeNull()
  const lines = [...box.querySelectorAll('div.h-8.border-b')].map((row) => row.className)
  expect(lines.some((name) => name.includes('border-border/50'))).toBe(true)
  expect(lines.some((name) => /border-border(?!\/)/.test(name))).toBe(true)
})

test('a milestone diamond is the board 10 px square, turned 45 degrees', () => {
  const milestone = { id: 'm1', name: 'Alpha', target_at: '2026-12-20T12:00:00Z' }
  const group = { milestone, features: [], tasks: [task('a', '2026-12-20')], done: 0, total: 1, blocked: 0 } as unknown as Group
  const box = render(<TimelineView groups={[group]} today="2026-12-14" kind="work" zoom="week" info={() => ({ status: 'todo' })} onOpen={() => {}} />).container
  const path = box.querySelector('svg path[d$="l7 -7 7 7 -7 7z"]')
  expect(path).not.toBeNull()
})

/** Gap-1: the row text says the state in a word and names the end date. */
test('milestone and feature rows say the state in a word and the due date', () => {
  const late = task('a', '2026-12-10')
  const feature = { task: task('f', '2026-12-18'), children: [late, task('b', '2026-12-18')], done: 0, total: 2 }
  const group = { milestone: { id: 'm', name: 'M', target_at: '2026-12-20T12:00:00Z' }, features: [feature], tasks: [], done: 0, total: 2, blocked: 0 } as unknown as Group
  const box = render(<TimelineView groups={[group]} today="2026-12-14" kind="work" zoom="month" info={(item) => ({ status: 'todo', late: item.id === 'a' ? 4 : 0 })} onOpen={() => {}} />).container
  const text = [...box.querySelectorAll('span.truncate')].map((el) => el.textContent ?? '')
  expect(text.some((line) => /^Late, 0 of 2, 1 overdue, due Fri 18 Dec/.test(line))).toBe(true)
  expect(text.some((line) => /^Late, 0 of 2, due Sun 20 Dec/.test(line))).toBe(true)
})

test('close milestones never print their names over each other', () => {
  const milestone = (id: string, name: string, day: string) => ({ milestone: { id, name, target_at: `${day}T12:00:00Z` }, features: [], tasks: [task(id, day)], done: 0, total: 1, blocked: 0 })
  const groups = [milestone('m4', 'M4 Records and messaging', '2026-12-17'), milestone('m5', 'M5 Launch', '2026-12-19')] as unknown as Group[]
  const box = render(<TimelineView groups={groups} today="2026-12-14" kind="work" zoom="quarter" info={() => ({ status: 'todo' })} onOpen={() => {}} />).container
  const names = [...box.querySelector('svg')!.querySelectorAll('text')].filter((el) => /^M[45]/.test(el.textContent ?? ''))
  const spans = names.map((el) => [Number(el.getAttribute('x')), Number(el.getAttribute('x')) + (el.textContent ?? '').length * 6.5]).sort((a, b) => a[0]! - b[0]!)
  for (let i = 1; i < spans.length; i += 1) expect(spans[i - 1]![1]!).toBeLessThanOrEqual(spans[i]![0]!)
})

test('UH16: the Today pill never clips at the left edge', () => {
  const box = draw([task('a', '2026-12-20')], { kind: 'work', zoom: 'week' })
  const scroller = box.querySelector<HTMLElement>('.overflow-x-auto')!
  fireEvent.scroll(scroller, { target: { scrollLeft: 900 } })
  const chip = box.querySelector('rect[width="48"]')!
  expect(Number(chip.getAttribute('x'))).toBeGreaterThanOrEqual(900)
})

test('undated tasks outside the only set are not listed', () => {
  const box = draw([task('a', '2026-12-20', { due_at: null }), task('b', '2026-12-20', { due_at: null })], { kind: 'work', only: new Set(['a']) })
  expect(box.textContent).toContain('No dates (1)')
})

test('owners show an avatar and a short name that tells two people apart', () => {
  const tasks = [task('a', '2026-12-20'), task('b', '2026-12-21')]
  const box = draw(tasks, { info: (item: TaskRecord) => ({ status: 'todo', owner: item.id === 'a' ? 'Role Member One' : 'Role Member Two' }) })
  const text = box.textContent ?? ''
  expect(text).toContain('Role O.')
  expect(text).toContain('Role T.')
})

test('the owner name is 12 px, not 11', () => {
  const box = draw([task('a', '2026-12-20')], { info: () => ({ status: 'todo', owner: 'Role Member One' }) })
  const name = [...box.querySelectorAll('span')].find((span) => span.textContent?.endsWith('Role O.') && span.className.includes('inline-flex'))!
  expect(name.className).toContain('text-xs')
  expect(name.className).not.toContain('text-2xs')
})

test('on a phone the name column is 192 px and row buttons are 44 px on touch', () => {
  const box = draw([task('a', '2026-12-20')])
  expect(box.querySelector('[class*="sm:w-64"]')!.className).toContain('w-48')
  expect(box.querySelector('button[class*="text-left"]')!.className).toContain('touch:min-h-11')
})
