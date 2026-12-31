import { afterEach, expect, test } from 'bun:test'
import { cleanup, render } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { KR_COLS, KeyResultRow, PaceBar, ProjectRow, ProjectTimelineRow } from './okr'

afterEach(cleanup)

const row = (to: number) => render(<ProjectTimelineRow rank={1} name="P" badge="on-track" detail="" from={10} to={to} done={0} diamonds={[]} today={50} label="42 of 87" />).container

test('a count by a bar that runs to the edge sits 18 px in from it, on a ground of its own', () => {
  const box = row(100)
  const text = box.querySelector('text')!
  expect(text.getAttribute('text-anchor')).toBe('end')
  expect(text.getAttribute('x')).toBe('-18')
  expect(box.querySelector('svg svg rect')).not.toBeNull()
})

test('a count by a short bar sits right of it', () => {
  expect(row(40).querySelector('text')!.getAttribute('text-anchor')).toBe('start')
})

test('a bar that starts before the window has an arrow', () => {
  const box = render(<ProjectTimelineRow rank={1} name="P" badge="on-track" detail="" from={0} to={50} done={0} diamonds={[]} today={50} offLeft />).container
  expect(box.textContent).toContain('←')
})

test('the today line runs whole when no count is on it', () => {
  const box = render(<ProjectTimelineRow rank={1} name="P" badge="on-track" detail="" from={10} to={20} done={0} diamonds={[]} today={50} label="0 of 0" track={1000} />).container
  expect(box.querySelector('line.stroke-primary')!.getAttribute('y2')).toBe('100%')
})

test('a bar that runs past the window has a 22 px arrow on the right', () => {
  const box = render(<ProjectTimelineRow rank={1} name="P" badge="on-track" detail="" from={10} to={100} done={0} diamonds={[]} today={50} label="1 of 2" offRight />).container
  expect(box.textContent).toContain('→')
  expect(box.querySelector('svg svg rect')!.getAttribute('width')).toBe('22')
})

test('a count that would sit on the Today line starts 8 px right of it', () => {
  const box = render(<ProjectTimelineRow rank={1} name="P" badge="on-track" detail="" from={45} to={45} done={0} diamonds={[]} today={50} label="0 of 0" track={1000} />).container
  const at = Number(box.querySelector('svg svg rect')!.getAttribute('x'))
  expect(45 * 10 + at).toBeGreaterThanOrEqual(50 * 10 + 8)
})

const base = { rank: 1, name: 'P', badge: 'on-track' as const, detail: '', from: 10, to: 40, done: 20, diamonds: [], today: 50 }
const html = (props: object) => render(<ProjectTimelineRow {...base} {...props} />).container

test('the bar fill takes the state colour, and red when the project is late', () => {
  expect(html({}).innerHTML).toContain('class="fill-ok"')
  expect(html({ badge: 'at-risk' }).innerHTML).toContain('class="fill-warn"')
  expect(html({ late: true }).innerHTML).toContain('class="fill-destructive"')
})

test('a late project is hatched from its due date to today', () => {
  const hatch = html({ late: true }).querySelector('rect[fill="url(#row-late)"]')!
  expect([hatch.getAttribute('x'), hatch.getAttribute('width')]).toEqual(['40%', '10%'])
  expect(html({}).querySelector('rect[fill="url(#row-late)"]')).toBeNull()
})

test('a milestone diamond shows its state', () => {
  const diamonds = [{ at: 20, state: 'Done' }, { at: 30, state: 'At risk' }, { at: 35, state: 'Started' }]
  expect([...html({ diamonds }).querySelectorAll('svg svg path')].map((path) => path.getAttribute('class'))).toEqual([
    'fill-foreground', 'fill-destructive stroke-destructive', 'fill-surface stroke-control-edge',
  ])
})

test('the late hatch repeats every 7 px with a 3 px stripe, as the board', () => {
  const pattern = html({ late: true }).querySelector('pattern#row-late')!
  expect([pattern.getAttribute('width'), pattern.querySelector('rect')!.getAttribute('width')]).toEqual(['7', '3'])
})

test('the name column is 300 px wide, 360 px from 1280 px, and the second line is one line with a title', () => {
  const box = html({ detail: 'A long second line' })
  expect(box.querySelector('.w-75.xl\\:w-90')).not.toBeNull()
  const line = box.querySelector('[title="A long second line"]')!
  expect(line.className).toContain('truncate')
})

test('the objective sits under the name, with the others in a title', () => {
  const box = html({ objective: 'Grow', objectiveMore: ['A', 'B'], lead: 'Maya Okafor', detail: 'Next M3' })
  expect(box.textContent).toContain('Grow')
  expect(box.querySelector('[title="A, B"]')!.textContent).toBe('+2')
  expect(box.textContent).toContain('Next M3')
  expect(html({ objective: 'No objective', objectiveNone: true }).querySelector('.border-dashed')).not.toBeNull()
})

test('the bar group is centred in the row, and date labels sit above and below the bar', () => {
  const box = html({ labels: [{ at: 30, text: 'Fri 18 Dec' }, { at: 35, text: 'Proposed Tue 22 Dec', below: true }], track: 1000 })
  expect(box.querySelector('g[data-centre]')!.getAttribute('style')).toContain('calc(50% - 16px)')
  expect(box.textContent).toContain('Fri 18 Dec')
  expect(box.textContent).toContain('Proposed Tue 22 Dec')
})

test('a list row has a break that puts progress, state and due on a second line when narrow', () => {
  const { container } = render(<ProjectRow project={{ rank: 1, name: 'Booking', serves: '', more: 0, done: 1, total: 2, badge: 'on-track', due: '12 Feb', lead: null, value: '', roi: '' } as never} />)
  const line = container.querySelector('span[aria-hidden].basis-full')
  expect(line?.className).toContain('@max-2xl:block')
  expect(line?.nextElementSibling).toBeTruthy()
})

test('a typed key result with no value yet says so inside the box', () => {
  const { getByRole } = render(<KeyResultRow name="People hired" actual="" target="10" percent={0} pace={0} owner="Maya Okafor" source="" note="" onEdit={() => {}} />)
  expect(getByRole('button', { name: /People hired/ }).textContent).toBe('No value yet')
})

test('the value and target share one right-aligned tabular cell', () => {
  const { getByRole } = render(<KeyResultRow name="Interviews held" actual="15" target="28" percent={50} pace={40} owner="Maya Okafor" source="" note="" onEdit={() => {}} />)
  const cell = getByRole('button', { name: /Interviews held/ }).parentElement!
  expect(cell.className).toContain('justify-end')
  expect(cell.className).toContain('tabular-nums')
  expect(cell.textContent).toContain('15')
  expect(cell.textContent).toContain('28')
})

test('a long key result name truncates inside its own cell and the Actual column keeps its width', () => {
  const { container } = render(<KeyResultRow name="OTA certification passed by week 24 with a very long name" actual="" target="100" percent={0} pace={0} owner="Maya" source="" note="" onEdit={() => {}} onOpen={() => {}} />)
  const cell = container.querySelector('[data-col="name"]')!
  expect(cell.className).toContain('min-w-36')
  expect(cell.querySelector('span')!.className).toContain('truncate')
  const css = readFileSync(new URL('../../../index.css', import.meta.url), 'utf8')
  const track = css.match(/\.kr-cols \{ --kr-columns: minmax\(9rem, 1fr\) ([\d.]+)rem/)![1]
  expect(Number(track)).toBeGreaterThanOrEqual(9.5)
})

test('the pace bar track is 6 px high with a rounded fill', () => {
  const { container } = render(<PaceBar percent={50} pace={40} />)
  const track = container.querySelector('[data-progress]')!
  expect(track.className).toContain('h-1.5')
  expect(track.querySelector('span')!.className).toContain('rounded-full')
})

test('the progress track keeps its width in a narrow row and the key result row never wraps', () => {
  const box = render(<PaceBar percent={40} pace={50} />).container
  expect(box.querySelector('[data-progress]')!.className).toMatch(/\bh-1\.5\b.*\bmin-w-16\b.*\bshrink-0\b/)
  expect(KR_COLS).toContain('@max-2xl:flex-wrap') // a narrow row stacks the state under the name
  expect(KR_COLS).not.toMatch(/(^|\s)flex-wrap/)
})

test('the Actual cell keeps a target slot so numbers line up with or without a target', () => {
  const slot = (target: string) => {
    const { container, unmount } = render(<KeyResultRow name="R" actual="9" target={target} percent={0} pace={0} owner="M" source="" note="" onEdit={() => {}} />)
    const last = container.querySelector('[data-col="actual"]')!.lastElementChild!
    unmount()
    return last.className
  }
  expect(slot('10')).toContain('w-20')
  expect(slot('')).toContain('w-20')
})

test('the Actual number ends at one x: no minimum width, right aligned, unit in its own slot', () => {
  const cell = (actual: string, onEdit?: () => void) => {
    const box = render(<KeyResultRow name="k" owner="Me" actual={actual} onEdit={onEdit} />).container.querySelector('[data-col="actual"]')!
    cleanup()
    return box
  }
  const editable = cell('99.7%', () => {})
  const button = editable.querySelector('button')!
  expect(button.className).toContain('min-w-0')
  expect(button.className).toContain('justify-end')
  expect(button.textContent).toBe('99.7')
  expect(editable.children[1].textContent).toBe('%')
  expect(cell('18').children[1].textContent).toBe('')
  expect(cell('18').querySelector('span')!.className).toContain('px-1')
})

test('an unstarted key result at 0% still draws the pace marker where it should be', () => {
  const { container } = render(<PaceBar percent={0} pace={40} />)
  const marker = container.querySelector<HTMLElement>('[data-pace-marker]')
  expect(marker?.style.left).toBe('40%')
})

