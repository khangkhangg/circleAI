import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { useUpdateTask } from '@/features/tasks/api/tasks'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { t } from '@/features/circleai/i18n'
import { DateWords } from '../home/MilestoneEdit'
import { SidePanel } from '../components/overlays'
import { Banner, Skeleton } from '../components/states'
import { plainFailure } from '../components/failure'
import { dateFromInput } from '../work/work'
import { useSetCapacity, useSetEstimate, useWorkloadMember, type MemberLoad, type Person, type WorkTask } from './api'
import { unitLabel, type Range, type Unit } from './model'

export type PanelTab = 'workload' | 'objectives' | 'delivery'
const TABS: [PanelTab, string][] = [['workload', 'Workload'], ['objectives', 'Objectives'], ['delivery', 'Delivery']]
type Query = { period: Range; from: string; project_id: string }

function TaskLine({ task, owner, others, unit, workspaceId }: { task: WorkTask; owner: Person; others: Person[]; unit: Unit; workspaceId: string }) {
  const update = useUpdateTask(workspaceId)
  const estimate = useSetEstimate(workspaceId)
  const [dating, setDating] = useState(false)
  // a task read from the workload list carries its version, so the same guard as the Work page applies
  const patch = (body: { assignee_ids?: string[]; due_at?: string | null }) => update.mutate({ taskId: task.id, body: { expected_version: task.version ?? 0, ...body } })
  return (
    <li className="flex flex-wrap items-center gap-2 py-2">
      <span className="min-w-0 flex-1 truncate">{task.title}</span>
      <Input type="number" min={0} aria-label={t('Estimate for {title}', { title: task.title })} className="w-16" defaultValue={task.points}
        onBlur={(event) => { const next = Number(event.target.value); if (event.target.value !== '' && next !== task.points) estimate.mutate({ task_id: task.id, estimate: next }) }} />
      <span className="text-sm text-muted-foreground">{unitLabel(unit)}</span>
      {dating ? (
        <DateWords value={task.due} optional onSave={(day) => { patch({ due_at: dateFromInput(day) }); setDating(false) }} onCancel={() => setDating(false)} />
      ) : <Button variant="ghost" size="sm" aria-label={t('Change due date')} onClick={() => setDating(true)}>{task.due || t('No date')}</Button>}
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>{t('Move to')}</DropdownMenuTrigger>
        <DropdownMenuContent>
          {others.filter((p) => p.id !== owner.id).map((p) => <DropdownMenuItem key={p.id} onClick={() => patch({ assignee_ids: [p.id] })}>{p.name}</DropdownMenuItem>)}
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  )
}

/** The member's side panel: capacity and tasks, key results, and what they delivered. */
export function MemberPanel({ userId, tab, onTab, filter, onFilter, phone, query, members, unit, onClose }: {
  userId: string; tab: PanelTab; onTab: (tab: PanelTab) => void; filter: string; onFilter: (filter: string) => void; phone: boolean; query: Query; members: MemberLoad[]; unit: Unit; onClose: () => void
}) {
  const { workspace } = useWorkspace()
  const found = useWorkloadMember(workspace.id, userId, { ...query, filter })
  const setCapacity = useSetCapacity(workspace.id)
  const [capacity, setCapacityText] = useState('')
  const row = members.find((m) => m.user.id === userId)
  const data = found.data
  const name = data?.user.name ?? row?.user.name ?? ''
  const people = members.map((m) => m.user)
  const months = data ? Object.entries(data.features_by_month) : []
  const top = Math.max(1, ...months.map(([, n]) => n))
  return (
    <SidePanel label={name} phone={phone} className="w-panel shrink-0 border-l border-border max-lg:absolute max-lg:inset-y-0 max-lg:right-0 max-lg:max-w-full max-sm:w-full" onClose={onClose}>
      <div role="tablist" aria-label={t('Member views')} className="flex gap-4 border-b border-border">
        {TABS.map(([id, label]) => <button key={id} role="tab" type="button" aria-selected={tab === id} onClick={() => onTab(id)} className={`min-h-control border-b-2 px-1 font-medium ${tab === id ? 'border-foreground' : 'border-transparent text-muted-foreground'}`}>{t(label)}</button>)}
      </div>
      {filter ? (
        <span className="inline-flex min-h-control items-center gap-1 self-start rounded-md bg-hover pl-2 text-sm">
          {t('From the team table: {filter}', { filter: { overdue: t('Overdue'), blocked: t('Blocked'), features: t('Features done'), open: t('Open') }[filter] })}
          <Button variant="ghost" size="icon" aria-label={t('Clear filter')} onClick={() => onFilter('')}><i className="fa-solid fa-xmark" aria-hidden /></Button>
        </span>
      ) : null}
      {found.isError ? <Banner tone="error" action={<Button variant="outline" onClick={() => void found.refetch()}>{t('Try again')}</Button>}>{plainFailure(found.error)}</Banner>
        : !data ? <Skeleton rows={6} />
          : filter && data.tasks ? (
            data.tasks.length ? (
              <ul aria-label={t('Tasks')} className="divide-y divide-border">
                {data.tasks.map((task) => (
                  <li key={task.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-sm">
                    <span className="min-w-0 flex-1 truncate">{task.title}</span>
                    <span className="text-muted-foreground">{task.project}</span>
                    <span className="tabular-nums text-muted-foreground">{task.due || '\u2013'}</span>
                    <span className="tabular-nums">{task.points} {unitLabel(unit)}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="text-muted-foreground">{t('No tasks match.')}</p>
          ) : tab === 'workload' ? (
            <>
              <form className="flex items-center gap-2" onSubmit={(event) => { event.preventDefault(); if (capacity !== '') setCapacity.mutate({ user_id: userId, amount: Number(capacity) }) }}>
                <label htmlFor="panel-capacity" className="text-sm text-muted-foreground">{t('Capacity a week')}</label>
                <Input id="panel-capacity" type="number" min={0} max={1000} className="w-24" placeholder={String(row?.capacity ?? '')} value={capacity} onChange={(event) => setCapacityText(event.target.value)} onBlur={() => { if (capacity !== '') setCapacity.mutate({ user_id: userId, amount: Number(capacity) }) }} />
                <span className="text-sm text-muted-foreground">{unitLabel(unit)}</span>
              </form>
              {data.weeks.length ? data.weeks.map((w) => (
                <section key={w.week} aria-label={w.week}>
                  <h3 className="text-sm font-medium text-muted-foreground">{t('Week of {date}', { date: w.week })}</h3>
                  <ul className="divide-y divide-border">{w.tasks.map((task) => <TaskLine key={task.id} task={task} owner={data.user} others={people} unit={unit} workspaceId={workspace.id} />)}</ul>
                </section>
              )) : <p className="text-muted-foreground">{t('No open tasks with a due date.')}</p>}
            </>
          ) : tab === 'objectives' ? (
            data.key_results.length ? (
              <ul className="divide-y divide-border">
                {data.key_results.map((k) => (
                  <li key={k.id} className="flex flex-col gap-1 py-2">
                    <span className="font-medium">{k.name}</span>
                    <span className="text-sm text-muted-foreground">{k.objective.name} · {k.percent === null ? '\u2013' : `${k.percent}%`} · {t(k.state === 'at_risk' ? 'At risk' : k.state === 'on_track' ? 'On track' : k.state === 'achieved' || k.state === 'done' ? 'Achieved' : 'Not started')}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="text-muted-foreground">{t('No key results owned in this range.')}</p>
          ) : (
            <>
              <div className="flex h-24 items-end gap-2" aria-hidden>
                {months.map(([month, n]) => <div key={month} className="flex flex-1 flex-col items-center gap-1"><span className="w-full rounded-t bg-accent" style={{ height: `${(n / top) * 100}%` }} /><span className="text-sm text-muted-foreground">{month.slice(5)}</span></div>)}
              </div>
              {data.features_done.length ? (
                <ul className="divide-y divide-border">{data.features_done.map((f) => <li key={f.id} className="flex gap-2 py-2"><span className="min-w-0 flex-1 truncate">{f.title}</span><span className="text-sm text-muted-foreground">{f.done}</span></li>)}</ul>
              ) : <p className="text-muted-foreground">{t('No features done in this range.')}</p>}
            </>
          )}
    </SidePanel>
  )
}
