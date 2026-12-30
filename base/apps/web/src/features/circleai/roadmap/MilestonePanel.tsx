import { Link } from 'react-router'
import { toast } from 'sonner'
import type { TaskMilestone, TaskRecord } from '@orbit/api/generated/types.gen'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { InlineEditableTitle } from '@/components/ui/InlineEditableTitle'
import { PanelShell } from '@/components/ui/PanelShell'
import { PropRow } from '../work/PropValue'
import { PRESS } from '@/components/ui/press'
import { useIsPhone } from '@/features/chat/pages/useChatViewport'
import { t } from '@/features/circleai/i18n'
import { useUpdateMilestone } from '@/features/tasks/api/milestones'
import { writeClipboard } from '@/lib/clipboard'
import { StatusBadge, type BadgeKind } from '../components/labels'
import { MoreIcon, TrashIcon } from '../shell/icons'
import { DateField } from '../work/ItemPage'
import { dateFromInput, shortDate, statusOf } from '../work/work'

const STATE: Record<string, [BadgeKind, string]> = {
  done: ['done', 'Done'],
  started: ['in-progress', 'In progress'],
  none: ['not-started', 'Not started'],
}

/** Done tasks over all tasks, as a ring with the numbers beside it. */
function Ring({ done, total }: { done: number; total: number }) {
  const percent = total ? Math.round((done * 100) / total) : 0
  return (
    <div className="flex items-center gap-3">
      <svg viewBox="0 0 36 36" aria-hidden className="size-16 -rotate-90">
        <circle cx="18" cy="18" r="15.9" fill="none" strokeWidth="4" className="stroke-sunken" />
        <circle cx="18" cy="18" r="15.9" fill="none" strokeWidth="4" strokeDasharray={`${percent} 100`} pathLength={100} className="stroke-primary" />
      </svg>
      <div className="flex flex-col">
        <span className="text-xl font-semibold tabular-nums">{percent}%</span>
        <span className="text-sm text-muted-foreground">{t('{done} of {total} tasks done', { done, total })}</span>
      </div>
    </div>
  )
}

/** Roadmap-default-1440: one milestone in the side peek, edited in place. Owner has no field on the server, so it is not shown. */
export function MilestonePanel({
  milestone, workspaceId, projectId, projectName, tasks, statuses, today, canEdit, onClose, onDelete, onOpenTask,
}: {
  milestone: TaskMilestone
  workspaceId: string
  projectId: string
  projectName: string
  tasks: TaskRecord[]
  statuses: Parameters<typeof statusOf>[1]
  today: string
  canEdit: boolean
  onClose: () => void
  onDelete: (milestone: TaskMilestone) => void
  onOpenTask: (task: TaskRecord) => void
}) {
  const phone = useIsPhone()
  const update = useUpdateMilestone(workspaceId, projectId)
  const patch = (body: { name?: string; target_at?: string | null }) =>
    update.mutateAsync({ milestoneId: milestone.id, body: { ...body, expected_version: milestone.version } })
  const done = tasks.filter((task) => statusOf(task, statuses) === 'done').length
  const [kind, label] = STATE[done && done === tasks.length ? 'done' : done || tasks.some((task) => statusOf(task, statuses) === 'in-progress') ? 'started' : 'none']
  const link = `${window.location.origin}/projects/${projectId}/roadmap?milestone=${milestone.id}`
  const menu = (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className={PRESS} aria-label={t('More')} />}>
        <MoreIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => void writeClipboard(link).then(() => toast.success(t('Link copied')), () => toast.error(t('Could not copy to the clipboard.')))}>
          {t('Copy link')}
        </DropdownMenuItem>
        {canEdit ? <DropdownMenuItem variant="destructive" onClick={() => onDelete(milestone)}>
          <TrashIcon />
          {t('Delete milestone')}
        </DropdownMenuItem> : null}
      </DropdownMenuContent>
    </DropdownMenu>
  )
  return (
    <PanelShell
      label={t('Milestone')}
      phone={phone}
      className="w-full"
      onClose={onClose}
      menu={menu}
      crumb={<span className="flex min-w-0 items-center gap-1 text-sm text-muted-foreground"><span className="truncate">{projectName}</span><span aria-hidden>/</span><Link className="hover:underline touch:inline-flex touch:min-h-11 touch:items-center" to={`/projects/${projectId}/roadmap`}>{t('Roadmap')}</Link></span>}
    >
      <div className="flex flex-col gap-5 px-4 pb-6">
        {canEdit ? (
          <InlineEditableTitle label={t('Name')} value={milestone.name} onSave={(name) => void patch({ name })} />
        ) : (
          <h2 className="px-1 text-xl font-semibold">{milestone.name}</h2>
        )}
        <Ring done={done} total={tasks.length} />
        <div className="flex flex-col">
          {canEdit ? (
            <DateField inline bare label={t('Target date')} value={milestone.target_at} onPick={(day) => void patch({ target_at: dateFromInput(day) })} />
          ) : (
            <PropRow label={t('Target date')}>{milestone.target_at ? shortDate(milestone.target_at) : t('No date')}</PropRow>
          )}
          <PropRow label={t('Status')}><StatusBadge kind={kind}>{t(label)}</StatusBadge></PropRow>
          <PropRow label={t('Project')}>{projectName}</PropRow>
        </div>
        <section aria-label={t('Linked work')} className="flex flex-col gap-1">
          <h3 className="text-sm font-semibold text-muted-foreground">{t('Linked work')} <span className="font-normal">{tasks.length}</span></h3>
          {tasks.length ? (
            <ul className="flex flex-col">
              {tasks.slice(0, 12).map((task) => (
                <li key={task.id}>
                  <button type="button" onClick={() => onOpenTask(task)} className="flex min-h-control w-full items-center gap-2 rounded-md px-2 text-left text-sm hover:bg-hover">
                    <StatusBadge kind={statusOf(task, statuses)} />
                    <span className="min-w-0 flex-1 truncate">{task.title}</span>
                    {task.due_at && task.due_at.slice(0, 10) < today && statusOf(task, statuses) !== 'done' ? <span className="text-xs text-danger">{t('Overdue')}</span> : null}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">{t('No tasks linked yet.')}</p>
          )}
          <Button variant="ghost" className="self-start" render={<Link to={`/projects/${projectId}/work?milestone=${milestone.id}`} />} nativeButton={false}>{t('Open on Work')}</Button>
        </section>
      </div>
    </PanelShell>
  )
}
