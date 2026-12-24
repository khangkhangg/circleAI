import { expect, test } from 'bun:test'
import type { Task } from '@/features/tasks/api/models'
import { activityChangeText, cappedProjects, quickSearchTasks, statusProjects } from './tasksLib'

function task(id: string, statusId: string, position: number, version: number): Task {
  return {
    id, statusId, position, version, projectId: 'project-1', title: id, description: '',
    identifier: id, priority: 'none', assigneeIds: [], creatorId: 'user-1', labels: [],
    attachments: [], dueAt: null, createdAt: '', updatedAt: '', comments: [], activity: [],
  }
}

test('quick search matches title, description and identifier in memory', () => {
  const title = task('ORB-1', 'todo', 0, 1)
  title.title = 'Ship release'
  const description = task('ORB-2', 'todo', 1, 1)
  description.description = 'Prepare launch notes'

  expect(quickSearchTasks([title, description], ' Launch ').map(({ id }) => id)).toEqual(['ORB-2'])
  expect(quickSearchTasks([title, description], 'orb-1').map(({ id }) => id)).toEqual(['ORB-1'])
  const all = [title, description]
  expect(quickSearchTasks(all, '  ')).toBe(all)
})

test('activity sentences name the changed values', () => {
  const state = {
    users: [{ id: 'u1', name: 'Ada' }, { id: 'u2', name: 'Bo' }],
    statuses: [{ id: 's1', name: 'Backlog' }, { id: 's2', name: 'Done' }],
    labels: [{ id: 'l1', name: 'bug' }],
  } as unknown as Parameters<typeof activityChangeText>[1]
  expect(activityChangeText({ field: 'status', from: 's1', to: 's2' }, state)).toBe('changed status from Backlog to Done')
  expect(activityChangeText({ field: 'status', from: 'gone', to: 's2' }, state)).toBe('changed status to Done')
  expect(activityChangeText({ field: 'priority', from: 'none', to: 'high' }, state)).toBe('set priority to High')
  expect(activityChangeText({ field: 'priority', from: 'high', to: 'none' }, state)).toBe('removed priority')
  expect(activityChangeText({ field: 'assignees', added: ['u1'], removed: ['u2'] }, state)).toBe('assigned Ada and unassigned Bo')
  expect(activityChangeText({ field: 'labels', added: [], removed: ['l1', 'gone'] }, state)).toBe('removed labels bug, a deleted label')
    expect(activityChangeText({ field: 'labels', added: ['gone', 'gone2'], removed: [] }, state)).toBe('added labels 2 deleted labels')
  expect(activityChangeText({ field: 'due', start: null, end: null }, state)).toBe('removed due date')
  expect(activityChangeText({ field: 'title', from: 'A', to: 'B' }, state)).toBe('changed title from "A" to "B"')
})

test('statuses are asked only for projects that show tasks, the filtered one, and the first', () => {
  const projects = ['p1', 'p2', 'p3', 'p4'].map((id) => ({ id })) as never
  const ids = (list: { id: string }[]) => list.map((item) => item.id)
  expect(ids(statusProjects(projects, [{ project_id: 'p3' }] as never, null))).toEqual(['p1', 'p3'])
  expect(ids(statusProjects(projects, [{ project_id: 'p3' }] as never, 'p2'))).toEqual(['p2'])
})

test('statuses of rows past the first 10 projects wait for the project menu', () => {
  const projects = Array.from({ length: 30 }, (_, n) => ({ id: `p${n}` })) as never
  const tasks = Array.from({ length: 30 }, (_, n) => ({ project_id: `p${n}` }))
  expect(statusProjects(projects, tasks, null)).toHaveLength(10)
  expect(statusProjects(projects, tasks, null, true)).toHaveLength(30)
})

test('My tasks reads statuses only for the projects of its rows', () => {
  const projects = [{ id: 'p1' }, { id: 'p2' }, { id: 'p3' }]
  expect(statusProjects(projects, [{ project_id: 'p3' }] as never, null, false, true).map((item) => item.id)).toEqual(['p3'])
})

test('cappedProjects keeps 10 distinct projects (UE02)', () => {
  const ids = Array.from({ length: 133 }, (_, index) => `p${index % 50}`)
  expect(cappedProjects(ids)).toHaveLength(10)
})
