import type { TaskRelationRecord } from '@orbit/api/generated/types.gen'
import type { Task, TaskStatusDef } from '@/features/tasks/api/models'
import { t, lazy } from '@/features/circleai/i18n'

/** What the picker chooses a task for. `blocked_by` is stored server-side as "the other task blocks this one". */
export type RelationKind = 'duplicate' | 'blocks' | 'blocked_by' | 'related' | 'tests' | 'tested_by' | 'caused_by' | 'causes'
export type RelationGroupKey = 'duplicate_of' | 'blocked_by' | 'blocks' | 'related' | 'duplicated_by' | 'tests' | 'tested_by' | 'caused_by' | 'causes'

export const RELATION_GROUP_LABEL: Record<RelationGroupKey, string> = lazy(() => ({
  duplicate_of: t('Duplicate of'),
  blocked_by: t('Blocked by'),
  blocks: t('Blocks'),
  related: t('Related'),
  duplicated_by: t('Duplicated by'),
  tests: t('Tests'),
  tested_by: t('Tested by'),
  caused_by: t('Caused by'),
  causes: t('Causes'),
}))

const GROUP_ORDER: RelationGroupKey[] = ['duplicate_of', 'blocked_by', 'blocks', 'caused_by', 'causes', 'tests', 'tested_by', 'related', 'duplicated_by']

export interface RelationGroup {
  key: RelationGroupKey
  label: string
  relations: TaskRelationRecord[]
}

/** Section of a relation seen from the viewed task; null for types this client does not know. */
export function relationGroupOf({ type, direction }: Pick<TaskRelationRecord, 'type' | 'direction'>): RelationGroupKey | null {
  if (type === 'duplicate') return direction === 'outgoing' ? 'duplicate_of' : 'duplicated_by'
  if (type === 'blocks') return direction === 'outgoing' ? 'blocks' : 'blocked_by'
  if (type === 'tests') return direction === 'outgoing' ? 'tests' : 'tested_by'
  if (type === 'causes') return direction === 'outgoing' ? 'causes' : 'caused_by'
  if (type === 'related') return 'related'
  return null
}

/** Non-empty groups in the fixed order, oldest relation first inside a group. */
export function groupRelations(relations: TaskRelationRecord[]): RelationGroup[] {
  return GROUP_ORDER.flatMap((key) => {
    const own = relations
      .filter((relation) => relationGroupOf(relation) === key)
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
    return own.length > 0 ? [{ key, label: RELATION_GROUP_LABEL[key], relations: own }] : []
  })
}

/** Other-side task ids of every known relation (excluded from the blocks/related picker). */
export function relatedTaskIds(relations: TaskRelationRecord[]): string[] {
  return relations.filter((relation) => relationGroupOf(relation) !== null).map((relation) => relation.task.id)
}

/** `subject` is an identifier, or a count for the bulk duplicate picker. */
export function pickerTitle(kind: RelationKind, subject: string | number): string {
  switch (kind) {
    case 'duplicate':
      return typeof subject === 'number' ? `Mark ${subject} tasks as duplicate of…` : `Mark ${subject} as duplicate of…`
    case 'blocks':
      return `${subject} blocks…`
    case 'blocked_by':
      return `${subject} is blocked by…`
    case 'tests':
      return `${subject} tests…`
    case 'tested_by':
      return `${subject} is tested by…`
    case 'caused_by':
      return `${subject} is caused by…`
    case 'causes':
      return `${subject} causes…`
    case 'related':
      return `Relate ${subject} to…`
  }
}

export const ADD_RELATION_OPTIONS: Array<{ kind: RelationKind; label: string }> = lazy(() => ([
  { kind: 'blocks', label: t('Blocks…') },
  { kind: 'blocked_by', label: t('Blocked by…') },
  { kind: 'tests', label: t('Tests…') },
  { kind: 'tested_by', label: t('Tested by…') },
  { kind: 'caused_by', label: t('Caused by…') },
  { kind: 'causes', label: t('Causes…') },
  { kind: 'related', label: t('Related to…') },
  { kind: 'duplicate', label: t('Mark as duplicate of…') },
]))

/** Deduped picker rows: identifier, title or description contain the query; excluded ids and (optionally) duplicates dropped. */
export function pickerCandidates({ tasks, query, excludeIds, excludeDuplicates, statuses = [], limit = 20 }: {
  tasks: Task[]
  query: string
  excludeIds: readonly string[]
  excludeDuplicates: boolean
  /** A task in a Duplicate status still holds its relation even when `duplicateOf` is hidden (trashed target). */
  statuses?: readonly TaskStatusDef[]
  limit?: number
}): Task[] {
  const needle = query.trim().toLowerCase()
  const skip = new Set(excludeIds)
  const duplicateStatusIds = new Set(statuses.filter((status) => status.category === 'duplicate').map((status) => status.id))
  const seen = new Set<string>()
  const result: Task[] = []
  for (const task of tasks) {
    if (seen.has(task.id) || skip.has(task.id)) continue
    seen.add(task.id)
    if (excludeDuplicates && (task.duplicateOf || duplicateStatusIds.has(task.statusId))) continue
    if (needle && !`${task.identifier} ${task.title} ${task.description}`.toLowerCase().includes(needle)) continue
    result.push(task)
    if (result.length === limit) break
  }
  return result
}

export function duplicateToastMessage(count: number, targetIdentifier: string): string {
  return count === 1
    ? t('Marked as duplicate of {n1}', { n1: targetIdentifier })
    : t('Marked {n1} tasks as duplicate of {n2}', { n1: count, n2: targetIdentifier })
}

export function duplicateErrorMessage(verb: 'mark' | 'unmark', error: unknown): string {
  const reason = error instanceof Error && error.message ? ` ${error.message}` : ''
  return verb === 'mark' ? t("Couldn't mark as duplicate.{n1}", { n1: reason }) : t("Couldn't unmark as duplicate.{n1}", { n1: reason })
}
