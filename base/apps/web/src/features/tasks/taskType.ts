import type { TaskField, TaskFieldValue } from '@orbit/api/generated/types.gen'

export const TASK_TYPES = ['Task', 'Story', 'Bug', 'Test', 'Epic', 'Decision']

/** The Type field is the one source: its option name for this task, or null when the project has no Type field. */
export function typeFromField(fields: TaskField[] | undefined, values: TaskFieldValue[] | undefined): string | null {
  const field = (fields ?? []).find((item) => item.name.toLowerCase() === 'type')
  const picked = (values ?? []).find((value) => value.field_id === field?.id)?.value
  return field?.options?.find((option) => option.id === picked)?.name ?? null
}
