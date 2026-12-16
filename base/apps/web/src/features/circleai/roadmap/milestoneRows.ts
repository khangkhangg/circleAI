import type { TaskRecord } from '@orbit/api/generated/types.gen'
import type { Group } from '../work/work'

export const SHOWN = 5

/** The rows under a milestone: each feature with its own children in this milestone, then plain tasks. */
export const milestoneRows = (group: Pick<Group, 'features' | 'tasks'>) => [
  ...group.features.flatMap((feature) => [{ task: feature.task as TaskRecord, depth: 0 }, ...feature.children.map((child) => ({ task: child, depth: 1 }))]),
  ...group.tasks.map((task) => ({ task, depth: 0 })),
]
