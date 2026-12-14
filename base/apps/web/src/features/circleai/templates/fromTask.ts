import type { Draft } from './TemplateForm'
import { headingsOf } from './saved'

/** What "Save as template" takes from a task or feature: its headings and sub-task titles. */
export const draftFromTask = (task: { id: string; project_id: string; description: string }, feature: boolean, children: { title: string }[]): Draft => ({
  kind: feature ? 'feature' : 'task', name: '', scope: 'me', project_id: task.project_id, headings: headingsOf(task.description),
  tasks: children.map((child) => child.title), pick: true, source_task_id: task.id,
})
