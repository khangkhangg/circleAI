import { useState } from 'react'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import type { TaskStatusDef } from '@/features/tasks/api/models'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { ProjectSquare } from '../components/ProjectSquare'
import { StatusBadge } from '../components/labels'
import { Skeleton } from '../components/states'
import { FromMeetings } from '../inbox/FromMeetings'
import { useInbox } from '../inbox/api'
import { fromMeetings } from '../inbox/words'
import { MyLoadCard } from '../workload/MyLoadCard'
import { PlusIcon } from '../shell/icons'
import { focusRing } from '../shell/Sidebar'
import { StatusMenu } from './useWork'
import { statusOf } from './work'
import { locale, t } from '@/features/circleai/i18n'
import { undoToast } from '../home/undoToast'

const day = (date: string) => new Date(`${date.slice(0, 10)}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', ...(date.slice(0, 4) === String(new Date().getFullYear()) ? {} : { year: 'numeric' }) })

/** Tasks-mytasks-default-1440: meeting work first, then my open tasks by project. */
export function MyTasks({ records, loading = false, statuses, projects, milestones, onOpen, onStatus, onNew }: { records: readonly TaskRecord[]; loading?: boolean; statuses: TaskStatusDef[]; projects: readonly { id: string; name: string }[]; milestones: readonly { id: string; name: string }[]; onOpen: (taskId: string) => void; onStatus: (task: TaskRecord, statusId: string) => void; onNew: () => void }) {
  const { workspace } = useWorkspace()
  const today = new Date().toLocaleDateString('en-CA')
  const [view, setView] = useState<'all' | 'overdue' | 'today' | 'upcoming'>('all')
  const inboxQuery = useInbox(workspace.id, true)
  const inbox = inboxQuery.data
  const open = records.filter((task) => !['completed', 'cancelled', 'duplicate'].includes(statuses.find((status) => status.id === task.status_id)?.category ?? ''))
  const met = new Set(fromMeetings(inbox?.applied ?? [], new Date().toLocaleDateString('en-CA')).map((entry) => entry.task_id))
  const dayOf = (task: TaskRecord) => task.due_at?.slice(0, 10) ?? ''
  const views = { all: () => true, overdue: (task: TaskRecord) => !!dayOf(task) && dayOf(task) < today, today: (task: TaskRecord) => dayOf(task) === today, upcoming: (task: TaskRecord) => dayOf(task) > today }
  const late = open.filter((task) => views.overdue(task)).length
  // Undo puts the task back where it was, because the row leaves the list when it is done.
  const complete = (task: TaskRecord) => {
    const done = statuses.find((status) => status.projectId === task.project_id && status.category === 'completed')
    if (!done) return
    const before = task.status_id
    onStatus(task, done.id)
    undoToast(t('Marked {n1} done', { n1: task.title }), () => onStatus(task, before))
  }
  const shown = open.filter(views[view])
  const buckets = [
    { key: 'overdue', label: t('Overdue'), match: views.overdue },
    { key: 'today', label: t('Today'), match: views.today },
    { key: 'upcoming', label: t('Upcoming'), match: views.upcoming },
    { key: 'none', label: t('No date'), match: (task: TaskRecord) => !dayOf(task) },
  ]
  const groups = buckets.map((bucket) => ({ ...bucket, rows: shown.filter((task) => !met.has(task.id) && bucket.match(task)).sort((a, b) => (a.due_at ?? '9').localeCompare(b.due_at ?? '9')) })).filter((group) => group.rows.length)
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col text-base">
      <header className="flex h-header shrink-0 items-center gap-3 border-b border-border px-6">
        <h1 className="text-xl font-semibold">{t('My tasks')}</h1>
        {loading ? null : <span className="text-sm text-muted-foreground">{t('{length} open, {late} overdue', { length: open.length, late })}</span>}
        <Button className="ml-auto" onClick={onNew}><PlusIcon />{t('New task')}</Button>
      </header>
      <MyLoadCard workspaceId={workspace.id} overdue={loading ? undefined : late} />
      <Tabs value={view} onValueChange={(value) => setView(value as typeof view)} className="shrink-0 gap-0 px-6">
        <TabsList variant="line" className="min-h-10 w-full justify-start gap-1.5 border-b px-0">
          {(['all', 'overdue', 'today', 'upcoming'] as const).map((key) => (
            <TabsTrigger key={key} value={key} count={loading ? undefined : open.filter(views[key]).length} className="h-7 flex-none px-2.5">
              {key === 'all' ? t('All') : key === 'overdue' ? t('Overdue') : key === 'today' ? t('Today') : t('Upcoming')}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <div className="work-list flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto px-6 py-4">
        {loading || inboxQuery.isPending ? <Skeleton /> : <>
        <FromMeetings />
        {groups.length ? <div>
{groups.map(({ key, label, rows }) => (
          <section key={key} aria-label={label}>
            <h2 className={`flex items-center gap-2 px-3 pb-1 pt-4 text-xs font-medium uppercase tracking-wide ${key === 'overdue' ? 'text-danger' : 'text-muted-foreground'}`}>{label}<span className="tabular-nums">{rows.length}</span></h2>
{rows.map((task) => {
                const state = statusOf(task, statuses)
                return (
                  <div key={task.id} role="row" data-task-id={task.id} tabIndex={-1} onClick={() => onOpen(task.id)} className={`box-content flex min-h-row cursor-pointer items-center gap-3 border-b border-border px-2 outline-none hover:bg-hover focus-visible:shadow-focus`}>
                    <label onClick={(event) => event.stopPropagation()} className="-ml-2 flex shrink-0 items-center p-2.5 touch:p-3.5">
                    <Checkbox aria-label={t('Mark {n1} done', { n1: task.title })} checked={false} onCheckedChange={() => complete(task)} />
                  </label>
                  <StatusMenu task={task} statuses={statuses.filter((status) => status.projectId === task.project_id)} onPick={(statusId) => onStatus(task, statusId)} />
                    <span className="flex min-w-0 flex-1 flex-col justify-center py-1 pl-3"><span className="flex min-w-0 items-center gap-2">
                      <button type="button" className={`truncate rounded-sm text-left max-md:whitespace-normal ${focusRing}`}>{task.title}</button>
                      {state === 'blocked' ? <StatusBadge kind="blocked" /> : null}</span><span className="flex items-center gap-1.5 text-sm text-muted-foreground"><ProjectSquare id={task.project_id} /><span className="truncate">{projects.find((project) => project.id === task.project_id)?.name}</span></span>
                    </span>
                    <span className="w-36 shrink-0 tabular-nums">{task.due_at ? <span {...(views.overdue(task) ? { 'data-due-late': '' } : {})} className={views.overdue(task) ? 'rounded-full bg-danger-tint px-2 py-0.5 text-xs font-medium text-danger' : ''}>{day(task.due_at)}</span> : ''}</span>
                    <span className="w-56 shrink-0 truncate text-muted-foreground narrow-list:hidden">{milestones.find((milestone) => milestone.id === task.milestone_id)?.name}</span>
                  </div>
                )
              })}
            </section>
          ))}
        </div> : open.length ? null : <p className="text-muted-foreground">{t('No open tasks are yours.')}</p>}
        </>}
      </div>
    </div>
  )
}
