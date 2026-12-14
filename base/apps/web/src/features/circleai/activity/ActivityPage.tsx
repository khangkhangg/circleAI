import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useTeamMembers } from '@/features/workspaces/api'
import { AiBadge, Avatar, FilterChips } from '../components/labels'
import { Banner, EmptyState, Skeleton } from '../components/states'
import { shortDay } from '../inbox/words'
import { useOff } from '../switches'
import { ai } from '../work/api'

export interface Activity { at: string | null; text: string; link: string | null; actor_id: string | null; by: string | null; ai: boolean; decision?: boolean; details: string[]; private: string | null }

const CHIPS = [{ id: 'all', label: 'All' }, { id: 'decisions', label: 'Decisions' }, { id: 'ai', label: 'By AI' }, { id: 'comments', label: 'Comments' }]
const time = (at: string) => new Date(at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

/** Notes-activity-default-1440 and -private-1440: newest first, by day. Private lines have no day or time (D233). */
export function ActivityPage() {
  const { projectId = '' } = useParams()
  const { workspace } = useWorkspace()
  const members = useTeamMembers(workspace.id).data ?? []
  const off = useOff(workspace.id)
  const [show, setShow] = useState('all')
  const feed = useQuery({ queryKey: ['circleai', 'activity', workspace.id, projectId], queryFn: () => ai<{ events: Activity[] }>(`${workspace.id}/projects/${projectId}/activity`), retry: false })
  if (feed.isError) return <Banner tone="error" action={<Button variant="outline" onClick={() => void feed.refetch()}>Try again</Button>}>Activity could not load.</Banner>
  if (!feed.data) return <Skeleton />
  const events = feed.data.events.filter((event) => show === 'all' || (show === 'ai' ? event.ai : show === 'decisions' ? event.decision : event.text.startsWith('commented')))
  const days = Map.groupBy(events, (event) => event.private ?? shortDay(event.at!))
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-6">
      <FilterChips value={show} onChange={setShow} chips={CHIPS.filter((chip) => !off.includes(chip.id))} />
      {!events.length ? <EmptyState title="No activity yet" sentence="Recordings, AI changes, comments and scope changes show here." /> : null}
      {[...days].map(([day, rows]) => (
        <section key={day} aria-label={day} className="flex max-w-240 flex-col">
          <h2 className="border-b border-border py-1 text-sm font-medium text-muted-foreground">{day}</h2>
          {rows.map((event, index) => {
            const name = event.by ?? members.find((member) => member.id === event.actor_id)?.name ?? 'Someone'
            return (
              <div key={index} className="flex min-h-row items-start gap-3 border-b border-border py-2">
                {event.ai ? <AiBadge /> : event.by || event.actor_id ? <Avatar name={name} /> : null}
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <p>{event.ai || !(event.by || event.actor_id) ? '' : <span className="font-medium">{name} </span>}{event.link ? <Link to={event.link} className="hover:underline">{event.text}</Link> : event.text}</p>
                  {event.details.map((detail, at) => <p key={at} className="text-sm text-muted-foreground">{detail}</p>)}
                </div>
                {event.at ? <time dateTime={event.at} className="text-sm text-muted-foreground tabular-nums">{time(event.at)}</time> : null}
              </div>
            )
          })}
        </section>
      ))}
    </div>
  )
}
