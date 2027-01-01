import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { SectionTitle } from '../components/SectionTitle'
import { useEffect, useState } from 'react'
import { PageTitle } from '../components/PageTitle'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { cn } from 'cn'
import type { TaskMilestone, TaskRecord } from '@orbit/api/generated/types.gen'
import { useDeleteMilestone } from '@/features/tasks/api/milestones'
import { Peek } from '../planning/Peek'
import { focusRow, usePanelEscape } from '../planning/panelEscape'
import { useDeferredDelete } from '../planning/useDeferredDelete'
import { MilestonePanel } from './MilestonePanel'
import { Switch } from '@/components/ui/switch'
import { useOff } from '../switches'
import { useLinks, useProposed } from '../work/useLinks'
import { useReleases } from '../release/api'
import { launch } from '../home/home'
import { EmptyState, LoadFailure, PageLoading, isMissing, MissingProject } from '../components/states'
import { BlockedIcon } from '../shell/icons'
import { chains, SCALES, useZoom, type Zoom } from '../work/timeline'
import { TimelineView, ZoomBar } from '../work/TimelineView'
import { useWork } from '../work/useWork'
import { buildWork, overdueDays, statusOf, waitingFor } from '../work/work'
import { BLOCKING_COLUMNS, blockingShown, roadmapLines } from './headline'
import { locale, t } from '@/features/circleai/i18n'

const longDay = (date?: string | null) => (date ? new Date(`${date.slice(0, 10)}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '') : '')

const Arrow = ({ className }: { className?: string }) => (
  <svg width={28} height={8} aria-hidden="true" className={className}><path d="M0 4H22" className="stroke-current" /><path d="M28 4l-8 -4v8z" fill="currentColor" /></svg>
)

/** Roadmap-default-1440: the milestones, features and tasks of 1 project on a Gantt chart, then what blocks what. */
export function RoadmapPage() {
  const { projectId = '' } = useParams()
  const [search, setSearch] = useSearchParams()
  const navigate = useNavigate()
  const work = useWork(projectId)
  const links = useLinks(work.workspace.id, work.all, work.statuses)
  const proposed = useProposed(work.workspace.id, projectId)
  const releases = useReleases(work.workspace.id, projectId)
  const linksOff = useOff(work.workspace.id).includes('task_links')
  const [only, setOnlyState] = useState(search.get('linked') === '1')
  const [zoom, setZoomState] = useZoom('circleai.roadmap-zoom', 'quarter')
  // C52: the view choices live in the address, so a shared link opens the same chart
  const remember = (name: string, value: string | null) => setSearch((old) => { const next = new URLSearchParams(old); if (value) next.set(name, value); else next.delete(name); return next }, { replace: true })
  const setOnly = (next: boolean) => { setOnlyState(next); remember('linked', next ? '1' : null) }
  const setZoom = (next: Zoom) => { setZoomState(next); remember('zoom', next) }
  const urlZoom = search.get('zoom')
  useEffect(() => { if (urlZoom && urlZoom in SCALES && urlZoom !== zoom) setZoomState(urlZoom as Zoom) }, [urlZoom])
  const [jump, setJump] = useState(0)
  const [selected, setSelected] = useState<string>()
  const removal = useDeferredDelete()
  const del = useDeleteMilestone(work.workspace.id, projectId)
  const milestones = work.milestones.filter((milestone) => !removal.hidden.has(milestone.id))
  const openId = search.get('milestone') ?? ''
  // the milestone panel lives in the address, so Back closes it and a link opens it
  const setMilestone = (id: string | null, replace = false) =>
    setSearch((old) => { const next = new URLSearchParams(old); if (id) next.set('milestone', id); else next.delete('milestone'); return next }, { replace })
  const closePanel = () => { setMilestone(null, true); focusRow(`[data-milestone-row="${openId}"]`) }
  usePanelEscape(Boolean(openId), closePanel)
  const removeMilestone = (milestone: TaskMilestone) => {
    setMilestone(null, true)
    removal.remove({ id: milestone.id, message: t('Deleted milestone {name}', { name: milestone.name }), send: () => del.mutateAsync(milestone) })
  }
  useEffect(() => {
    const clear = (event: KeyboardEvent) => event.key === 'Escape' && setSelected(undefined)
    window.addEventListener('keydown', clear)
    return () => window.removeEventListener('keydown', clear)
  }, [])

  if (isMissing(work.error)) return <MissingProject />
  if (work.failed) return <LoadFailure error={work.error ?? new Error()} onRetry={work.failed} />
  if (work.loading) return <PageLoading title={t('Roadmap')} />
  const today = new Date().toLocaleDateString('en-CA')
  const groups = buildWork(work.all, work.featureIds, milestones, work.statuses, today)
  if (!milestones.length) return <div className="flex flex-1 flex-col gap-4 p-6"><PageTitle>{t('Roadmap')}</PageTitle><EmptyState title={t('No milestones yet')} sentence={t('Add milestones on the project Home, and they show here on weeks.')} action={<Button render={<Link to={`/projects/${projectId}/home`} />} nativeButton={false}>{t('Project home')}</Button>} /></div>

  const byId = new Map(work.all.map((task) => [task.id, task]))
  const stuck = work.all.filter((task) => statusOf(task, work.statuses) === 'blocked' && waitingFor(task.description))
  const table = chains(links, stuck.map((task) => task.id), (id) => byId.get(id)?.due_at)
  const chain = selected ? table.find((rows) => rows.some((row) => row.id === selected || row.on === selected)) : undefined
  const picked = chain ? [...new Set(chain.flatMap((row) => [row.id, row.on ?? row.id]))] : []
  const late = table.flat().filter((row) => row.on && row.pushes).sort((a, b) => b.pushes - a.pushes).find((row) => links.some((link) => link.blocked === row.id && link.late))
  const keep = new Set([...links.flatMap((link) => [link.blocker, link.blocked]), ...work.all.filter((task) => statusOf(task, work.statuses) === 'blocked').map((task) => task.id)])
  const open = (task: TaskRecord) => navigate(`/work/${projectId}/${task.id}`)
  // the first press lights the chain, the second opens the task
  const pick = (task: TaskRecord) => (task.id !== selected && table.some((rows) => rows.some((row) => row.id === task.id || row.on === task.id)) ? setSelected(task.id) : open(task))

  const current = groups.find((group) => group.milestone && group.done < group.total)
  const said = roadmapLines(work.project?.name ?? 'This project', groups.map((group) => ({ name: group.milestone?.name, due: group.milestone?.target_at?.slice(0, 10), done: group.done, total: group.total })), today, {
    launch: launch(releases.data?.releases ?? [], today)?.date, late: late ? { title: byId.get(late.id)?.title ?? '', pushes: late.pushes } : undefined,
    waiting: stuck.filter((task) => !links.some((link) => link.blocked === task.id)).length,
    proposed: proposed[current?.milestone?.name ?? ''],
  })
  const total = groups.reduce((sum, group) => sum + group.total, 0)
  const legend = [
    links.length > 0 && <><Arrow />{t('Blocks')}</>,
    links.some((link) => link.late) && <><Arrow className="text-destructive" />{t('Blocker is due after the task it blocks')}</>,
    <><svg width="22" height="14" aria-hidden="true" className="shrink-0"><rect width="22" height="14" fill="url(#timeline-late)" /></svg>{t('Overdue')}</>,
    <><BlockedIcon className="size-3 text-destructive" />{t('Blocked')}</>,
    <><span aria-hidden="true" className="text-base text-foreground">&#9670;</span>{t('Date')}</>,
    Object.keys(proposed).length > 0 && <><span aria-hidden="true" className="text-base">&#9671;</span>{t('Proposed date')}</>,
  ].filter(Boolean)

  const shown = blockingShown(Boolean(openId))
  const panelMilestone = milestones.find((milestone) => milestone.id === openId)
  return (
    <div className="flex min-h-0 min-w-0 flex-1">
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto px-6 py-5">
      <PageTitle>{said.line}</PageTitle>
      <p className="text-sm text-muted-foreground">{only ? t('{size} tasks of {total} have a link or are blocked.', { size: keep.size, total }) : said.note}</p>
      <div role="toolbar" aria-label={t('View options')} className="flex flex-wrap items-center gap-2 py-2">
        <ZoomBar zoom={zoom} onZoom={setZoom} onToday={() => setJump(jump + 1)} names={{ week: 'Weeks', month: 'Months', quarter: 'Quarter' }} />
        {linksOff ? null : <label className="ml-2 flex min-h-control items-center gap-2 text-sm"><Switch checked={only} onCheckedChange={setOnly} />{t('Only linked and blocked')}</label>}
      </div>
      <TimelineView kind="roadmap" zoom={zoom} jump={jump} links={links} proposed={proposed} only={only ? keep : undefined} picked={picked} selected={selected} onPick={pick}
        groups={groups} today={today} onOpen={open} onOpenMilestone={(id) => setMilestone(id)}
        info={(task) => ({ status: statusOf(task, work.statuses), late: overdueDays(task, work.statuses, today), owner: work.nameOf(task) })} />
      <ul aria-label={t('Legend')} className="flex flex-wrap gap-x-6 gap-y-1 py-2 text-xs text-muted-foreground">
        {legend.map((item, index) => <li key={index} className="flex items-center gap-2">{item}</li>)}
      </ul>
      {linksOff ? null : (
        <section aria-label={t('Blocking')} className="flex flex-col pt-3">
          <SectionTitle>{t('Blocking')}</SectionTitle>
          {table.length ? (
            <>
              <p className="pb-2 text-sm text-muted-foreground">{t('Pushes is how far past its due date a task lands if it waits for its blocker.')}</p>
              <table className="w-full table-fixed text-left text-sm">
                <thead className="bg-sunken text-xs text-muted-foreground">
                  <tr className="h-8">{['What is stuck', 'Waits on', t('Owner'), t('Due'), 'Pushes'].map((name, index) => shown.includes(index) && <th key={name} className={cn('px-2 font-medium', BLOCKING_COLUMNS[index])}>{name}</th>)}</tr>
                </thead>
                {table.map((rows, number) => (
                  <tbody key={rows[0]?.id}>
                    <tr className="h-8 border-b border-border text-xs font-semibold"><th colSpan={shown.length} className="px-2">{t('Chain')} {number + 1}. {byId.get(rows[0]?.on ?? rows[0]?.id)?.title}</th></tr>
                    {rows.map((row) => {
                      const task = byId.get(row.id)!
                      return (
                        <tr key={row.id} onClick={() => pick(task)} className={cn('h-12 cursor-pointer border-b border-border', selected === row.id ? 'bg-selected shadow-bar' : picked.includes(row.id) ? 'bg-sunken' : 'hover:bg-hover')}>
                          <td className={cn('px-2 font-medium', ['pl-2', 'pl-6', 'pl-10'][Math.min(row.depth, 2)])}><button type="button" className="inline-flex min-h-control items-center text-left">{task.title}</button></td>
                          <td className="px-2">{row.on ? byId.get(row.on)?.title : waitingFor(task.description)}</td>
                          {shown.includes(2) && <td className="px-2">{work.nameOf(task)}</td>}
                          <td className="px-2">{longDay(task.due_at)}</td>
                          <td className={cn('px-2', row.pushes ? 'font-semibold text-destructive' : 'text-muted-foreground')}>{row.pushes ? `${row.pushes} ${row.pushes === 1 ? 'day' : 'days'}` : row.blocks ? t('Nothing yet') : t('Nothing linked')}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                ))}
              </table>
            </>
          ) : <p className="border-y border-border px-2 py-3 text-sm text-muted-foreground">{t('Nothing is blocking anything here.')}</p>}
        </section>
      )}
    </div>
      {panelMilestone ? (
        <Peek onClose={closePanel}>
          <MilestonePanel
            milestone={panelMilestone}
            workspaceId={work.workspace.id}
            projectId={projectId}
            projectName={work.project?.name ?? ''}
            tasks={work.all.filter((task) => task.milestone_id === panelMilestone.id)}
            statuses={work.statuses}
            today={today}
            canEdit={work.workspace.role !== 'guest'}
            onClose={closePanel}
            onDelete={removeMilestone}
            onOpenTask={open}
          />
        </Peek>
      ) : null}
    </div>
  )
}
