import { useState } from 'react'
import { useNavigate } from 'react-router'
import { StatusMenu } from './useWork'
import { useCommand } from '@/shortcuts/useCommand'
import { toast } from 'sonner'
import { listTaskRelations } from '@orbit/api/generated/sdk.gen'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { apiClient } from '@/api/client'
import { useAddTaskRelation, useRemoveTaskRelation, useTaskRelations } from '@/features/tasks/api/tasks'
import { TaskPickerDialog } from '@/features/tasks/components/TaskPickerDialog'
import { relatedTaskIds, relationGroupOf } from '@/features/tasks/relationsLib'
import { StatusBadge } from '../components/labels'
import { LinkedTasks, type LinkedTask, type LinkSide } from '../components/work'
import { makesLoop } from './links'
import { useOff } from '../switches'
import type { useWork } from './useWork'
import { reason, shortDate, statusOf } from './work'
import { lazy, t } from '@/features/circleai/i18n'

type Side = LinkSide

const ADDING_TITLE = lazy((): Record<Side, string> => ({ blocks: t('This task blocks...'), blocked_by: t('This task is blocked by...'), tests: t('This task tests...'), tested_by: t('This task is tested by...'), caused_by: t('This task is caused by...'), causes: t('This task causes...') }))

/** TaskPage-links-1440: the tasks this one waits on and the tasks that wait on it. */
export function LinkedSection({ task, work, readOnly }: { task: TaskRecord; work: ReturnType<typeof useWork>; readOnly?: boolean }) {
  const workspaceId = work.workspace.id
  const relationsQuery = useTaskRelations(workspaceId, task.id)
  const relations = relationsQuery.data ?? []
  const add = useAddTaskRelation(workspaceId, task.id)
  const remove = useRemoveTaskRelation(workspaceId, task.id)
  const navigate = useNavigate()
  const [adding, setAdding] = useState<Side>()
  const [menuOpen, setMenuOpen] = useState(false)
  useCommand('task.link', () => { if (!readOnly) setMenuOpen(true) })
  const off = useOff(workspaceId).includes('task_links')
  const side = (key: Side) => relations.filter((relation) => relationGroupOf(relation) === key).map((relation): LinkedTask => {
    const other = work.all.find((item) => item.id === relation.task.id)
    const due = other?.due_at
    return {
      id: relation.id, taskId: relation.task.id, title: relation.task.title, status: other ? statusOf(other, work.statuses) : 'todo',
      owner: other ? work.nameOf(other) : undefined, due: shortDate(due),
      warning: key === 'blocked_by' && due && task.due_at && due > task.due_at ? t('Due after this task') : undefined,
    }
  })

  // shortcut: the loop is checked in the browser only, move it to the server when the server can refuse it
  const blockedBy = async (id: string) => {
    const { data } = await listTaskRelations({ client: apiClient, path: { workspace_id: workspaceId, task_id: id }, throwOnError: true })
    return data.filter((relation) => relationGroupOf(relation) === 'blocked_by').map((relation) => relation.task.id)
  }
  async function link(kind: Side, other: string) {
    const [blocker, blocked] = kind === 'blocks' ? [task.id, other] : [other, task.id]
    if ((kind === 'blocks' || kind === 'blocked_by') && (await makesLoop(blocker, blocked, blockedBy))) return void toast.error(t('Not linked. These tasks would wait on each other.'))
    await add.mutateAsync({ type: kind, task_id: other })
  }
  const failed = (error: Error) => toast.error(t('Not saved. {n1}', { n1: reason(error) }))

  if (off) return null
  return (
    <>
      <LinkedTasks loading={relationsQuery.isPending} onOpen={(item) => item.taskId && navigate(`/projects/${work.all.find((other) => other.id === item.taskId)?.project_id ?? task.project_id}/work?task=${item.taskId}`)} statusSlot={(item) => { const other = work.all.find((record) => record.id === item.taskId); return other && !readOnly ? <StatusMenu task={other} statuses={work.statuses} onPick={(id) => void work.patch(other, { status_id: id })} /> : undefined }} menuOpen={menuOpen} onMenuOpenChange={setMenuOpen} blockedBy={side('blocked_by')} blocks={side('blocks')} extra={{ caused_by: side('caused_by'), causes: side('causes'), tests: side('tests'), tested_by: side('tested_by') }} onAdd={readOnly ? undefined : setAdding}
        onRemove={readOnly ? undefined : (linked) => {
        const gone = relations.find((relation) => relation.id === linked.id)
        remove.mutate(linked.id, { onError: failed, onSuccess: () => {
          if (gone) toast(t('Link removed'), { action: { label: t('Undo'), onClick: () => void link(relationGroupOf(gone) as Side, gone.task.id).catch(failed) } })
        } })
      }} />
      {adding ? <TaskPickerDialog open onOpenChange={(open) => { if (!open) setAdding(undefined) }} title={ADDING_TITLE[adding]}
        statuses={work.statuses} excludeIds={[task.id, ...relatedTaskIds(relations)]} onSelect={(target) => { void link(adding, target.id).catch(failed) }} /> : null}
    </>
  )
}

/** LT1: how many tasks that block this one are still open (the red Blocked mark by the title). */
export function useOpenBlockers(task: TaskRecord, work: ReturnType<typeof useWork>) {
  const relations = useTaskRelations(work.workspace.id, task.id).data ?? []
  return relations.filter((relation) => {
    if (relationGroupOf(relation) !== 'blocked_by') return false
    const other = work.all.find((item) => item.id === relation.task.id)
    return !other || statusOf(other, work.statuses) !== 'done'
  }).length
}

export function BlockedMark({ task, work }: { task: TaskRecord; work: ReturnType<typeof useWork> }) {
  return useOpenBlockers(task, work) ? <StatusBadge kind="blocked">{t('Blocked')}</StatusBadge> : null
}
