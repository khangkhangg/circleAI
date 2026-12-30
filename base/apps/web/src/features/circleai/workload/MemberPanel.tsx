import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { ItemMenu } from '../components/ItemMenu'
import { Input } from '@/components/ui/input'
import { useUpdateTask } from '@/features/tasks/api/tasks'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { shortDate } from '@/lib/format'
import { locale, t, tn } from '@/features/circleai/i18n'
import { DateWords } from '../home/MilestoneEdit'
import { SidePanel } from '../components/overlays'
import { Banner, Skeleton } from '../components/states'
import { plainFailure } from '../components/failure'
import { todayIso } from '../planning/keyResultStatus'
import { dateFromInput } from '../work/work'
import { useSetCapacity, useSetEstimate, useWorkloadMember, type MemberLoad, type Person, type WorkTask } from './api'
import { groupByDue, unitLabel, type Range, type Unit } from './model'
import { CloseIcon } from '../shell/icons'

/** The unit next to a number: "1 pt", "2 pts", "h" for hours. */
const countUnit = (unit: Unit, n: number | null) => (unit === 'hours' ? unitLabel(unit) : tn(n ?? 0, 'pt', 'pts'))

const dueLabel = (key: 'overdue' | 'week' | 'next' | 'later') =>
  key === 'overdue' ? t('Overdue') : key === 'week' ? t('This week') : key === 'next' ? t('Next week') : t('Later')

export type PanelTab = 'workload' | 'objectives' | 'delivery'
const TABS: [PanelTab, string][] = [['workload', 'Workload'], ['objectives', 'Objectives'], ['delivery', 'Delivery']]
type Query = { period: Range; from: string; project_id: string }

function TaskLine({ task, owner, others, unit, workspaceId }: { task: Omit<WorkTask, 'version'> & { version?: number | null }; owner: Person; others: Person[]; unit: Unit; workspaceId: string }) {
  const update = useUpdateTask(workspaceId)
  const queryClient = useQueryClient()
  // a moved task or a new date changes every load figure, so refetch them all
  const refresh = () => void queryClient.invalidateQueries({ queryKey: ['circleai', 'workload', workspaceId] })
  const estimate = useSetEstimate(workspaceId)
  const [dating, setDating] = useState(false)
  const late = task.due && task.due.slice(0, 10) < todayIso() ? Math.round((Date.parse(todayIso()) - Date.parse(task.due.slice(0, 10))) / 864e5) : 0
  // a task read from the workload list carries its version, so the same guard as the Work page applies
  const patch = (body: { assignee_ids?: string[]; due_at?: string | null }) => update.mutate({ taskId: task.id, body: { expected_version: task.version ?? 0, ...body } }, { onSuccess: refresh })
  return (
    <li className="flex flex-wrap items-center gap-x-2 gap-y-1 py-2">
      <span className="line-clamp-2 min-w-0 flex-1" title={task.title}>{task.title}</span>
        <ItemMenu name={task.title} items={others.filter((p) => p.id !== owner.id).map((p) => ({ label: t('Move to {name}', { name: p.name }), onSelect: () => patch({ assignee_ids: [p.id] }) }))} />
        <div className="flex w-full flex-wrap items-center gap-2">
      <Input type="number" min={0} aria-label={t('Estimate for {title}', { title: task.title })} className="touch:min-h-11 w-16 border-transparent bg-transparent hover:border-border focus-visible:border-border" defaultValue={task.points}
        onBlur={(event) => { const next = Number(event.target.value); if (event.target.value !== '' && next !== task.points) estimate.mutate({ task_id: task.id, estimate: next }) }} />
      <span className="w-8 shrink-0 text-sm text-muted-foreground">{countUnit(unit, task.points)}</span>
      {dating ? (
        <DateWords value={task.due} optional onSave={(day) => { patch({ due_at: dateFromInput(day) }); setDating(false) }} onCancel={() => setDating(false)} />
      ) : <Button variant="ghost" size="sm" aria-label={t('Change due date')} onClick={() => setDating(true)}>{task.due ? shortDate(task.due) : t('No date')}</Button>}
        {late ? <span className="text-sm text-danger">{t(late === 1 ? 'Overdue {count} day' : 'Overdue {count} days', { count: late })}</span> : null}
        </div>
    </li>
  )
}

/** Open points per due day for a week or sprint; the board keeps it off the 1024 panel. */
function DayStrip({ days, unit }: { days: { date: string; points: number }[]; unit: Unit }) {
  const top = Math.max(1, ...days.map((d) => d.points))
  const today = todayIso()
  return (
    <ul aria-label={t('Points by day')} className="hidden h-20 items-end gap-1 xl:flex">
      {days.map((d) => (
        <li key={d.date} title={`${d.date}: ${d.points} ${countUnit(unit, d.points)}`} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
          <span className="w-full rounded-t bg-accent" style={{ height: `${(d.points / top) * 100}%`, minHeight: d.points ? 2 : 0 }} />
          <span className={`text-xs ${d.date === today ? 'border-b-2 border-foreground font-medium' : 'text-muted-foreground'}`}>
            {new Date(`${d.date}T00:00:00`).toLocaleDateString(locale(), { weekday: 'narrow' })}
          </span>
        </li>
      ))}
    </ul>
  )
}

/** The member's side panel: capacity and tasks, key results, and what they delivered. */
export function MemberPanel(props: Parameters<typeof MemberPanelBody>[0]) {
  // the capacity box keeps its own text, so a new member starts with fresh state
  return <MemberPanelBody key={props.userId} {...props} />
}

function MemberPanelBody({ userId, tab, onTab, filter, onFilter, phone, query, members, unit, onClose }: {
  userId: string; tab: PanelTab; onTab: (tab: PanelTab) => void; filter: string; onFilter: (filter: string) => void; phone: boolean; query: Query; members: MemberLoad[]; unit: Unit; onClose: () => void
}) {
  const { workspace } = useWorkspace()
  useEffect(() => {
    // a menu or dialog on top has already handled its own Escape
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape' && !event.defaultPrevented) onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])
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
          <Button variant="ghost" size="icon" aria-label={t('Clear filter')} onClick={() => onFilter('')}><CloseIcon /></Button>
        </span>
      ) : null}
      {found.isError ? <Banner tone="error" action={<Button variant="outline" onClick={() => void found.refetch()}>{t('Try again')}</Button>}>{plainFailure(found.error)}</Banner>
        : !data ? <Skeleton rows={6} />
          : filter && data.tasks ? (
            data.tasks.length ? (
              <ul aria-label={t('Tasks')} className="divide-y divide-border">{data.tasks.map((task) => <TaskLine key={task.id} task={task} owner={data.user} others={people} unit={unit} workspaceId={workspace.id} />)}</ul>
            ) : <p className="text-muted-foreground">{t('No tasks match.')}</p>
          ) : tab === 'workload' ? (
            <>
              <form className="flex items-center gap-2" onSubmit={(event) => { event.preventDefault(); if (capacity !== '') setCapacity.mutate({ user_id: userId, amount: Number(capacity) }) }}>
                <label htmlFor="panel-capacity" className="text-sm text-muted-foreground">{t('Capacity a week')}</label>
                <Input id="panel-capacity" type="number" min={0} max={1000} className="touch:min-h-11 w-24" placeholder={String(row?.capacity ?? '')} value={capacity} onChange={(event) => setCapacityText(event.target.value)} onBlur={() => { if (capacity !== '') setCapacity.mutate({ user_id: userId, amount: Number(capacity) }) }} />
                <span className="text-sm text-muted-foreground">{unitLabel(unit)}</span>
              </form>{data.days?.length ? <DayStrip days={data.days} unit={unit} /> : null}
              {data.weeks.length ? groupByDue(data.weeks.flatMap((w) => w.tasks), todayIso()).map((group) => (
            <section key={group.key} aria-label={dueLabel(group.key)}>
              <h3 className={`text-sm font-medium ${group.key === 'overdue' ? 'text-danger' : 'text-muted-foreground'}`}>{dueLabel(group.key)}</h3>
              <ul className="divide-y divide-border">{group.tasks.map((task) => <TaskLine key={task.id} task={task} owner={data.user} others={people} unit={unit} workspaceId={workspace.id} />)}</ul>
            </section>
          )) : <p className="text-muted-foreground">{t('No open tasks with a due date.')}</p>}
            </>
          ) : tab === 'objectives' ? (
            data.key_results.length ? (
              <ul className="divide-y divide-border">
                {data.key_results.map((k) => (
                  <li key={k.id} className="flex flex-col gap-1 py-2">
                    <span className="font-medium">{k.name}</span>
                    <span className="text-sm text-muted-foreground">{[k.objective.name, k.percent == null ? null : `${k.percent}%`, t(k.state === 'at_risk' ? 'At risk' : k.state === 'on_track' ? 'On track' : k.state === 'achieved' || k.state === 'done' ? 'Achieved' : 'Not started')].filter(Boolean).join(' \u00b7 ')}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="text-muted-foreground">{t('No key results owned in this range.')}</p>
          ) : (
            <>
              {data.features_done.length ? <div className="flex h-24 items-end gap-2" aria-hidden>
                {months.map(([month, n]) => <div key={month} className="flex flex-1 flex-col items-center gap-1"><span className="w-full rounded-t bg-accent" style={{ height: `${(n / top) * 100}%` }} /><span className="text-sm text-muted-foreground">{(d => Number.isNaN(d.getTime()) ? month : d.toLocaleDateString(locale(), { month: 'short' }))(new Date(`${month}-01T00:00:00`))}</span></div>)}
              </div> : null}
              {data.features_done.length ? (
                <ul className="divide-y divide-border">{data.features_done.map((f) => <li key={f.id} className="flex gap-2 py-2"><span className="min-w-0 flex-1 truncate">{f.title}</span><span className="text-sm text-muted-foreground">{f.done}</span></li>)}</ul>
              ) : <p className="text-muted-foreground">{t('No features done in this range.')}</p>}
            </>
          )}
    </SidePanel>
  )
}
