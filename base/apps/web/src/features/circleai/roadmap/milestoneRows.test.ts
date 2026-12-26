import { expect, test } from 'bun:test'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { milestoneRows, SHOWN } from './milestoneRows'

const task = (id: string) => ({ id, title: id }) as TaskRecord
const group = (features: { task: TaskRecord; children: TaskRecord[] }[], tasks: TaskRecord[]) => ({ features, tasks }) as never

test('a feature heads its children, then plain tasks follow', () => {
  const rows = milestoneRows(group([{ task: task('f'), children: [task('a'), task('b')] }], [task('p')]))
  expect(rows.map((row) => [row.task.id, row.depth])).toEqual([['f', 0], ['a', 1], ['b', 1], ['p', 0]])
})

test('only the first rows show until the list is opened, and the rest is counted', () => {
  const tasks = Array.from({ length: 8 }, (_, i) => task(`t${i}`))
  const all = milestoneRows(group([], tasks))
  expect(all).toHaveLength(8)
  expect(SHOWN).toBe(5)
  expect(all.slice(SHOWN)).toHaveLength(3)
})

test('a task already listed under a feature is not listed again as a plain task', () => {
  const rows = milestoneRows(group([{ task: task('f'), children: [task('a')] }], [task('f'), task('a'), task('p')]))
  expect(rows.map((row) => row.task.id)).toEqual(['f', 'a', 'p'])
})
