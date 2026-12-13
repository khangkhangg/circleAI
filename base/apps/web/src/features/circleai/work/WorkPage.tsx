import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ViewSwitch } from '../components/labels'
import { FeatureRow } from '../components/work'
import { GroupHeader, TableHeader, TaskRow } from '../components/lists'
import { Banner, EmptyState, Skeleton } from '../components/states'
import { PlusIcon } from '../shell/icons'
import { StatusMenu, useWork } from './useWork'
import { buildWork, overdueDays, shortDate, statusOf } from './work'

const WORK_GRID = 'grid-cols-(--work-columns)'
const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

export function AddRow({ label, onAdd, start = false }: { label: string; onAdd: (title: string) => void; start?: boolean }) {
  const [open, setOpen] = useState(start)
  if (!open) return <Button variant="ghost" className="ml-12 min-h-row text-muted-foreground" onClick={() => setOpen(true)}><PlusIcon />{label}</Button>
  return (
    <form className="flex min-h-row items-center gap-2 border-b border-border pl-12" onSubmit={(event) => { event.preventDefault(); const field = event.currentTarget.elements.namedItem('title') as HTMLInputElement; if (field.value.trim()) onAdd(field.value.trim()); setOpen(false) }}>
      <Input name="title" aria-label={label} placeholder={label} autoFocus onKeyDown={(event) => event.key === 'Escape' && setOpen(false)} />
      <Button type="submit" variant="outline">Add</Button>
    </form>
  )
}

/** Work-list-1440: milestones, their features and the tasks that stand alone. */
export function WorkPage() {
  const { projectId = '' } = useParams()
  const navigate = useNavigate()
  const work = useWork(projectId)
  const [toggled, setToggled] = useState<ReadonlySet<string>>(new Set())
  const [adding, setAdding] = useState<string>()
  const today = new Date().toLocaleDateString('en-CA')
  const groups = buildWork(work.all, work.featureIds, work.milestones, work.statuses, today)
  const current = groups.find((group) => group.milestone && group.done < group.total) ?? groups[0]
  const open = (id: string, byDefault: boolean) => byDefault !== toggled.has(id)
  const toggle = (id: string) => setToggled((ids) => { const next = new Set(ids); if (!next.delete(id)) next.add(id); return next })
  const show = (task: TaskRecord) => navigate(`/work/${projectId}/${task.id}`)
  const guest = work.workspace.role === 'guest'

  const row = (task: TaskRecord, indent: boolean) => {
    const late = overdueDays(task, work.statuses, today)
    const status = statusOf(task, work.statuses)
    return (
      <TaskRow key={task.id} grid={WORK_GRID} indent={indent} onOpen={() => show(task)}
        leading={guest ? undefined : <StatusMenu task={task} statuses={work.statuses} onPick={(id) => void work.patch(task, { status_id: id })} />}
        task={{ title: task.title, status, owner: work.nameOf(task), due: shortDate(task.due_at), overdue: late ? `Overdue ${late} ${late === 1 ? 'day' : 'days'}` : undefined, badge: status === 'blocked' ? 'blocked' : undefined, subtasks: task.sub_issue_count ? `${task.sub_issue_closed_count} of ${task.sub_issue_count}` : undefined }} />
    )
  }

  const body = () => {
    if (work.failed) return <Banner tone="error" action={<Button variant="outline" onClick={work.failed}>Try again</Button>}>Tasks could not load. Your changes are safe.</Banner>
    if (work.loading) return <Skeleton />
    if (!work.all.length && adding !== 'empty') {
      return <EmptyState title="No work yet" sentence="Add a task or a feature, or record a meeting and CircleAI adds the tasks people take on." action={guest ? undefined : <Button onClick={() => setAdding('empty')}>New task</Button>} />
    }
    if (!work.all.length) return <AddRow start label="New task" onAdd={(title) => void work.add(title, {})} />
    return (
      <div role="table" aria-label="Work">
        <TableHeader className={WORK_GRID} columns={['', 'Name', 'Owner', 'Due', 'Progress']} />
        {groups.map((group) => {
          const id = group.milestone?.id ?? 'none'
          const groupOpen = open(id, group === current)
          const parts = [group.features.length ? count(group.features.length, 'feature') : '', group.tasks.length ? count(group.tasks.length, 'task') : '', group.blocked ? `${group.blocked} blocked` : ''].filter(Boolean).join(', ')
          return (
            <div key={id} role="rowgroup">
              <GroupHeader grid="grid-cols-(--group-columns)" name={group.milestone?.name ?? 'No milestone'} meta={parts} open={groupOpen} onToggle={() => toggle(id)}
                due={shortDate(group.milestone?.target_at)} done={group.done} total={group.total} onAdd={guest ? undefined : () => { setAdding(id); if (!groupOpen) toggle(id) }} />
              {groupOpen ? (
                <>
                  {group.features.map((feature) => {
                    const isOpen = open(feature.task.id, feature.badge === 'at-risk')
                    return (
                      <div key={feature.task.id}>
                        <FeatureRow dueCell grid={WORK_GRID} open={isOpen} onToggle={() => toggle(feature.task.id)} onOpen={() => show(feature.task)}
                          onAdd={guest ? undefined : () => { setAdding(feature.task.id); if (!isOpen) toggle(feature.task.id) }}
                          feature={{ name: feature.task.title, owner: work.nameOf(feature.task), done: feature.done, total: feature.total, badge: feature.badge === 'not-started' || feature.badge === 'started' ? undefined : feature.badge, reason: feature.reason }} />
                        {isOpen ? feature.children.filter((task) => statusOf(task, work.statuses) !== 'done').map((task) => row(task, true)) : null}
                        {adding === feature.task.id ? <AddRow start label="New task" onAdd={(title) => { setAdding(undefined); void work.add(title, { parent_task_id: feature.task.id }) }} /> : null}
                      </div>
                    )
                  })}
                  {group.tasks.map((task) => row(task, false))}
                  {adding === id ? <AddRow start label="New task" onAdd={(title) => { setAdding(undefined); void work.add(title, { milestone_id: group.milestone?.id }) }} /> : null}
                  {guest ? null : <div><AddRow label="New feature" onAdd={(title) => void work.add(title, { milestone_id: group.milestone?.id }, true)} /></div>}
                </>
              ) : null}
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 pb-8">
      <div className="flex py-2">
        <ViewSwitch views={[{ id: 'list', label: 'List' }, { id: 'board', label: 'Board' }, { id: 'timeline', label: 'Timeline' }]} value="list"
          onChange={(view) => view !== 'list' && navigate(`/tasks?project=${projectId}`)} />
      </div>
      {work.featureError ? <Banner tone="warning">Features cannot load. {work.featureError}.</Banner> : null}
      {body()}
    </div>
  )
}
