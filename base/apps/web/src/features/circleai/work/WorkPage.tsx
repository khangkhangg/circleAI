import { useState } from 'react'
import { useParams, useSearchParams } from 'react-router'
import { cn } from 'cn'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { ViewSwitch } from '../components/labels'
import { ConditionChip, DisplayPanel, FeatureRow } from '../components/work'
import { GroupHeader, TableHeader, TaskRow } from '../components/lists'
import { Banner, EmptyState, Skeleton } from '../components/states'
import { PlusIcon } from '../shell/icons'
import { useRailWhile } from '../shell/panelRail'
import { Choose } from '../planning/common'
import { FEATURE_TEMPLATES, TASK_TEMPLATES, type Template } from '../templates/builtin'
import { ItemPage } from './ItemPage'
import { BoardView } from './BoardView'
import { TimelineView } from './TimelineView'
import { StatusMenu, useWork } from './useWork'
import { buildWork, overdueDays, PANEL, shortDate, shownRow, statusOf, type Completed } from './work'

const WORK_GRID = 'grid-cols-(--work-columns)'
const COMPLETED: [Completed, string][] = [['all', 'All'], ['week', 'Past week'], ['month', 'Past month'], ['none', 'None']]
const FIELDS = { status: 'Status', owner: 'Owner', milestone: 'Milestone' } as const
type Field = keyof typeof FIELDS

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

export function AddRow({ label, onAdd, start = false, onClose }: { label: string; onAdd: (title: string, template?: Template) => void; start?: boolean; onClose?: () => void }) {
  const [open, setOpen] = useState(start)
  const [template, setTemplate] = useState('')
  const choices = label === 'New feature' ? FEATURE_TEMPLATES : TASK_TEMPLATES
  if (!open) return <Button variant="ghost" className="ml-12 min-h-row text-muted-foreground" onClick={() => setOpen(true)}><PlusIcon />{label}</Button>
  return (
    <form className="flex min-h-row items-center gap-2 border-b border-border pl-12" onSubmit={(event) => { event.preventDefault(); const field = event.currentTarget.elements.namedItem('title') as HTMLInputElement; if (field.value.trim()) onAdd(field.value.trim(), choices.find((choice) => choice.name === template)); setTemplate(''); setOpen(false); onClose?.() }}>
      <Input name="title" aria-label={label} placeholder={label} autoFocus onKeyDown={(event) => event.key === 'Escape' && (setOpen(false), onClose?.())} />
      <Choose label="Template" value={template} onChange={setTemplate} options={[['', 'Template'], ...choices.map((choice): [string, string] => [choice.name, `${choice.name}: ${choice.fills}`])]} />
      <Button type="submit" variant="outline">Add</Button>
    </form>
  )
}

/** Work-list-1440: milestones, their features and the tasks that stand alone. */
export function WorkPage() {
  const { projectId = '' } = useParams()
  const work = useWork(projectId)
  const [toggled, setToggled] = useState<ReadonlySet<string>>(new Set())
  const [adding, setAdding] = useState<string>()
  const [params, setParams] = useSearchParams()
  const [filter, setFilter] = useState<Partial<Record<Field, string>>>({})
  const [display, setDisplay] = useState(false)
  const [completed, setCompleted] = useState<Completed>('week')
  const [emptyGroups, setEmptyGroups] = useState(true)
  const [hidden, setHidden] = useState<string[]>([])
  const today = new Date().toLocaleDateString('en-CA')
  const groups = buildWork(work.all, work.featureIds, work.milestones, work.statuses, today)
  const current = groups.find((group) => group.milestone && group.done < group.total) ?? groups[0]
  const open = (id: string, byDefault: boolean) => byDefault !== toggled.has(id)
  const toggle = (id: string) => setToggled((ids) => { const next = new Set(ids); if (!next.delete(id)) next.add(id); return next })
  const picked = params.get('task')
  useRailWhile(Boolean(picked))
  const show = (task: TaskRecord) => setParams((old) => { old.set('task', task.id); return old })
  const choices: Record<Field, [string, string][]> = {
    status: work.statuses.map((status) => [status.id, status.name]),
    owner: work.members.map((member) => [member.id, member.name]),
    milestone: work.milestones.map((milestone) => [milestone.id, milestone.name]),
  }
  const filtered = Object.keys(filter).length > 0
  const matches = (task: TaskRecord) => (!filter.status || task.status_id === filter.status)
    && (!filter.owner || task.assignee_ids.includes(filter.owner))
  const listed = (task: TaskRecord) => shownRow(task, completed, work.statuses, today) && matches(task)
  const shows = (name: string) => !hidden.includes(name)
  const guest = work.workspace.role === 'guest'

  const row = (task: TaskRecord, indent: boolean) => {
    const late = overdueDays(task, work.statuses, today)
    const status = statusOf(task, work.statuses)
    return (
      <TaskRow key={task.id} grid={WORK_GRID} indent={indent} onOpen={() => show(task)}
        leading={guest ? undefined : <StatusMenu task={task} statuses={work.statuses} onPick={(id) => void work.patch(task, { status_id: id })} />}
        task={{ title: task.title, note: work.private[task.id], ai: work.aiIds.has(task.id), status, owner: shows('Owner') ? work.nameOf(task) : undefined, due: shows('Due') ? shortDate(task.due_at) : '', overdue: late ? `Overdue ${late} ${late === 1 ? 'day' : 'days'}` : undefined, badge: status === 'blocked' ? 'blocked' : undefined, subtasks: shows('Sub-tasks') && task.sub_issue_count ? `${task.sub_issue_closed_count} of ${task.sub_issue_count}` : undefined }} />
    )
  }

  const view = params.get('view') ?? 'list'
  const leaves = groups.flatMap((group) => [...group.features.flatMap((feature) => feature.children), ...group.tasks]).filter(listed)
  const conditions = (task: TaskRecord) => {
    const late = overdueDays(task, work.statuses, today)
    return { status: statusOf(task, work.statuses), overdue: late ? `Overdue ${late} ${late === 1 ? 'day' : 'days'}` : undefined }
  }

  // the header's "New task" button (AppShell) opens this row at the top of the current milestone
  const fromHeader = !guest && params.get('new') === 'task'
  const inGroup = view === 'list' && work.all.length > 0 && current !== undefined
  const headerRow = <AddRow start label="New task" onClose={() => setParams((old) => { old.delete('new'); return old })} onAdd={(title, template) => void work.add(title, { milestone_id: current?.milestone?.id }, false, template)} />

  const body = () => {
    if (work.failed) return <Banner tone="error" action={<Button variant="outline" onClick={work.failed}>Try again</Button>}>Tasks could not load. Your changes are safe.</Banner>
    if (work.loading) return <Skeleton />
    if (!work.all.length && adding !== 'empty') {
      return <EmptyState title="No work yet" sentence="Add a task or a feature, or record a meeting and CircleAI adds the tasks people take on." action={guest ? undefined : <Button onClick={() => setAdding('empty')}>New task</Button>} />
    }
    if (view === 'board') {
      return (
        <BoardView statuses={work.statuses} tasks={leaves} emptyColumns={emptyGroups} onOpen={show}
          card={(task) => {
            const feature = work.all.find((item) => item.id === task.parent_task_id)?.title ?? work.milestones.find((item) => item.id === task.milestone_id)?.name
            return { title: task.title, ai: work.aiIds.has(task.id), ...conditions(task), owner: shows('Owner') ? work.nameOf(task) : undefined, feature, due: shows('Due') ? shortDate(task.due_at) : undefined }
          }}
          onMove={guest ? undefined : (task, id) => void work.patch(task, { status_id: id })}
          onAdd={guest ? undefined : (id) => setAdding(`status ${id}`)}
          adding={(id) => adding === `status ${id}` ? <AddRow start label="New task" onAdd={(title, template) => { setAdding(undefined); void work.add(title, { status_id: id }, false, template) }} /> : null} />
      )
    }
    if (view === 'timeline') return <TimelineView groups={groups} today={today} info={conditions} onOpen={show} />
    if (!work.all.length) return <AddRow start label="New task" onAdd={(title, template) => void work.add(title, {}, false, template)} />
    return (
      <div role="table" aria-label="Work">
        <TableHeader className={WORK_GRID} columns={['', 'Name', 'Owner', 'Due', 'Progress']} />
        {groups.map((group) => {
          const features = group.features.filter((feature) => !filtered || feature.children.some(listed))
          const alone = group.tasks.filter(listed)
          const empty = !features.length && !alone.length
          if (filtered && (empty || (filter.milestone && group.milestone?.id !== filter.milestone))) return null
          if (empty && !emptyGroups) return null
          const id = group.milestone?.id ?? 'none'
          const groupOpen = filtered || open(id, group === current)
          const parts = [group.features.length ? count(group.features.length, 'feature') : '', group.tasks.length ? count(group.tasks.length, 'task') : '', group.blocked ? `${group.blocked} blocked` : ''].filter(Boolean).join(', ')
          return (
            <div key={id} role="rowgroup">
              <GroupHeader grid="grid-cols-(--group-columns)" name={group.milestone?.name ?? 'No milestone'} meta={parts} open={groupOpen} onToggle={() => toggle(id)}
                due={shortDate(group.milestone?.target_at)} done={group.done} total={group.total} onAdd={guest ? undefined : () => { setAdding(id); if (!groupOpen) toggle(id) }} />
              {fromHeader && group === current ? headerRow : null}
              {groupOpen ? (
                <>
                  {features.map((feature) => {
                    const isOpen = filtered || open(feature.task.id, feature.badge === 'at-risk')
                    return (
                      <div key={feature.task.id}>
                        <FeatureRow dueCell grid={WORK_GRID} open={isOpen} onToggle={() => toggle(feature.task.id)} onOpen={() => show(feature.task)}
                          onAdd={guest ? undefined : () => { setAdding(feature.task.id); if (!isOpen) toggle(feature.task.id) }}
                          feature={{ name: feature.task.title, owner: shows('Owner') ? work.nameOf(feature.task) : undefined, done: feature.done, total: feature.total, badge: feature.badge === 'not-started' || feature.badge === 'started' ? undefined : feature.badge, reason: feature.reason }} />
                        {isOpen ? feature.children.filter(listed).map((task) => row(task, true)) : null}
                        {adding === feature.task.id ? <AddRow start label="New task" onAdd={(title, template) => { setAdding(undefined); void work.add(title, { parent_task_id: feature.task.id }, false, template) }} /> : null}
                      </div>
                    )
                  })}
                  {alone.map((task) => row(task, false))}
                  {adding === id ? <AddRow start label="New task" onAdd={(title, template) => { setAdding(undefined); void work.add(title, { milestone_id: group.milestone?.id }, false, template) }} /> : null}
                  {guest ? null : <div><AddRow label="New feature" onAdd={(title, template) => void work.add(title, { milestone_id: group.milestone?.id }, true, template)} /></div>}
                </>
              ) : null}
            </div>
          )
        })}
      </div>
    )
  }

  const nothing = filtered && !groups.some((group) => (!filter.milestone || group.milestone?.id === filter.milestone)
    && (group.tasks.some(listed) || group.features.some((feature) => feature.children.some(listed))))

  return (
    <div className="flex min-h-0 min-w-0 flex-1">
    <div className="work-list flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto px-6 pb-8">
      <div className="flex flex-wrap items-center gap-2 py-2">
        <ViewSwitch views={[{ id: 'list', label: 'List' }, { id: 'board', label: 'Board' }, { id: 'timeline', label: 'Timeline' }]} value={view}
          onChange={(next) => setParams(next === 'list' ? {} : { view: next })} />
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline">Filter</Button>} />
          <DropdownMenuContent>
            {(Object.keys(FIELDS) as Field[]).map((field) => (
              <DropdownMenuSub key={field}>
                <DropdownMenuSubTrigger>{FIELDS[field]}</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>{choices[field].map(([id, name]) => <DropdownMenuItem key={id} onClick={() => setFilter((old) => ({ ...old, [field]: id }))}>{name}</DropdownMenuItem>)}</DropdownMenuSubContent>
              </DropdownMenuSub>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <Button variant="outline" aria-expanded={display} onClick={() => setDisplay(!display)}>Display</Button>
      </div>
      {filtered ? (
        <div className="flex flex-wrap gap-2 pb-2">
          {(Object.keys(filter) as Field[]).map((field) => <ConditionChip key={field} field={FIELDS[field]} value={choices[field].find(([id]) => id === filter[field])?.[1] ?? ''} onRemove={() => setFilter(({ [field]: _, ...rest }) => rest)} />)}
        </div>
      ) : null}
      {display ? (
        <div className="pb-2">
          <DisplayPanel rows={[{ label: 'Completed tasks', value: COMPLETED.find(([id]) => id === completed)![1] }]}
            // shortcut: a press moves to the next value, use a menu when a second setting has values
            onRow={() => setCompleted(COMPLETED[(COMPLETED.findIndex(([id]) => id === completed) + 1) % COMPLETED.length]![0])}
            emptyGroups={emptyGroups} onEmptyGroups={setEmptyGroups}
            properties={['Owner', 'Due', 'Sub-tasks'].map((name): [string, boolean] => [name, shows(name)])}
            onProperty={(name) => setHidden((old) => (old.includes(name) ? old.filter((item) => item !== name) : [...old, name]))} />
        </div>
      ) : null}
      {work.adding ? <p role="status" className="text-sm text-muted-foreground">Adding "{work.adding}"...</p> : null}
      {work.addError ? <Banner tone="error">{work.addError}</Banner> : null}
      {work.featureError ? <Banner tone="warning">Features cannot load. {work.featureError}.</Banner> : null}
      {fromHeader && !inGroup ? headerRow : null}
      {body()}
      {nothing ? <EmptyState title="No work matches these filters." action={<Button variant="outline" onClick={() => setFilter({})}>Clear filters</Button>} /> : null}
    </div>
    {picked ? <div className={cn('flex min-h-0 min-w-0 flex-col bg-surface', PANEL)}><ItemPage key={picked} panel={{ taskId: picked, onClose: () => setParams((old) => { old.delete('task'); return old }) }} /></div> : null}
    </div>
  )
}
