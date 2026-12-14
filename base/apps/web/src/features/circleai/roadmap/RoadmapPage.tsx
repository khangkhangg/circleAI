import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Switch } from '@/components/ui/switch'
import { useOff } from '../switches'
import { useLinks } from '../work/useLinks'
import { EmptyState, Skeleton } from '../components/states'
import { TimelineView } from '../work/TimelineView'
import { useWork } from '../work/useWork'
import { buildWork, overdueDays, shortDate, statusOf } from '../work/work'
import { onlyLinked } from './headline'
import { roadmapLines } from './headline'

/** Roadmap-default-1440 without task links: the milestones, features and tasks of 1 project on weeks. */
export function RoadmapPage() {
  const { projectId = '' } = useParams()
  const navigate = useNavigate()
  const work = useWork(projectId)
  const links = useLinks(work.workspace.id, work.all, work.statuses)
  const linksOff = useOff(work.workspace.id).includes('task_links')
  const [only, setOnly] = useState(false)
  if (work.loading) return <Skeleton />
  const today = new Date().toLocaleDateString('en-CA')
  const groups = buildWork(work.all, work.featureIds, work.milestones, work.statuses, today)
  if (!work.milestones.length) return <EmptyState title="No milestones yet" sentence="Add milestones on the project Home, and they show here on weeks." />
  const said = roadmapLines(work.project?.name ?? 'This project', groups.map((group) => ({ name: group.milestone?.name, due: group.milestone?.target_at?.slice(0, 10), done: group.done, total: group.total })), today)
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2 overflow-y-auto p-6">
      <h1 className="text-xl font-semibold">{said.line}</h1>
      <p className="text-sm text-muted-foreground">{said.note}</p>
      {linksOff ? null : (
        <>
          <section aria-label="Blocking" className="flex max-w-240 flex-col">
            <h2 className="text-lg font-semibold">Blocking</h2>
            {links.map((link) => {
              const [stuck, on] = [link.blocked, link.blocker].map((id) => work.all.find((task) => task.id === id)!)
              return (
                <button key={`${link.blocker} ${link.blocked}`} type="button" onClick={() => navigate(`/work/${projectId}/${stuck!.id}`)} className="flex min-h-row flex-wrap items-center gap-x-3 border-b border-border text-left text-sm hover:bg-hover">
                  <span className="font-medium">{stuck!.title}</span>
                  <span>waits on {on!.title}</span>
                  <span className="text-muted-foreground">{[work.nameOf(on!), shortDate(on!.due_at)].filter(Boolean).join(' · ')}</span>
                  {link.pushes ? <span className="text-destructive">Pushes {link.pushes} {link.pushes === 1 ? 'day' : 'days'}</span> : null}
                </button>
              )
            })}
            {links.length ? null : <p className="text-sm text-muted-foreground">Nothing is blocking anything here.</p>}
          </section>
          <label className="flex min-h-control items-center gap-2 text-sm"><Switch checked={only} onCheckedChange={setOnly} />Only linked and blocked</label>
        </>
      )}
      <TimelineView links={links} groups={only ? onlyLinked(groups, new Set([...links.flatMap((link) => [link.blocker, link.blocked]), ...work.all.filter((task) => statusOf(task, work.statuses) === 'blocked').map((task) => task.id)])) : groups} today={today} onOpen={(task) => navigate(`/work/${projectId}/${task.id}`)}
        info={(task) => ({ status: statusOf(task, work.statuses), overdue: overdueDays(task, work.statuses, today) ? 'Overdue' : undefined })} />
    </div>
  )
}
