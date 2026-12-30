import { afterEach, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { cleanup, render, screen } from '@testing-library/react'
import { TableHeader, TaskRow } from './lists'

afterEach(cleanup)
const css = readFileSync(new URL('../../../index.css', import.meta.url), 'utf8')
const narrow = css.slice(css.indexOf('@container work (width < 40rem) {'), css.indexOf('@media (max-width: 40rem)'))

test('at a narrow list width the Owner and Progress tracks leave the grid so the title gets the room', () => {
  expect(narrow).toContain('--work-columns: 44px minmax(0, 1fr) 128px;')
  expect(narrow).toContain('--task-columns: 44px minmax(0, 1fr) 140px;')
})

test('the Owner and Progress cells and headers are not drawn at that width', () => {
  render(<TableHeader className="grid-cols-(--work-columns)" columns={['', 'Name', 'Owner', 'Due', 'Progress']} narrowHidden={[2, 4]} />)
  expect(screen.getByRole('columnheader', { name: 'Owner' }).className).toContain('narrow-list:hidden')
  expect(screen.getByRole('columnheader', { name: 'Progress' }).className).toContain('narrow-list:hidden')
  expect(screen.getByRole('columnheader', { name: 'Name' }).className).not.toContain('narrow-list:hidden')
  cleanup()
  render(<TaskRow cursor={false} task={{ title: 'Pack', status: 'todo', owner: 'Maya Okafor', due: 'Wed 16 Dec', ai: false, unread: false }} onOpen={() => {}} onStatus={() => {}} selected={false} ticked={undefined} onTick={() => {}} rowId="t" actions={[]} />)
  expect(screen.getByRole('img', { name: 'Maya Okafor' }).parentElement!.className).toContain('narrow-list:hidden')
})

test('between 40rem and 48rem the Owner and Progress tracks stay, tighter', () => {
  const mid = css.slice(css.indexOf('@container work (40rem <= width < 48rem) {'), css.indexOf('@container work (width < 40rem) {'))
  expect(mid).toContain('--task-columns: 44px minmax(12rem, 1fr) 96px 128px;')
  expect(mid).toContain('--work-columns: 44px minmax(12rem, 1fr) 128px 140px 100px;')
  expect(css).toContain('@custom-variant narrow-list (@container work (width < 40rem))')
})

test('under 30rem the title keeps 8rem and the milestone chip is not drawn', () => {
  const tight = css.slice(css.indexOf('@container work (width < 30rem)'))
  expect(tight).toContain('--task-columns: 44px minmax(8rem, 1fr) 96px;')
  expect(tight).toContain('--milestone-columns: minmax(8rem, 1fr) 96px 80px;')
  expect(css).toContain('@custom-variant tight-list (@container work (width < 30rem))')
})

test('a task title is 44 px high under a coarse pointer', () => {
  render(<TaskRow cursor={false} task={{ title: 'Pack', status: 'todo', owner: '', due: '', ai: false, unread: false } as never} onOpen={() => {}} onStatus={() => {}} selected={false} />)
  expect(screen.getByRole('button', { name: 'Pack' }).className).toContain('touch:min-h-11')
})
