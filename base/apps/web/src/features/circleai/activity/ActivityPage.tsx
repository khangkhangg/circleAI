import { PageTitle } from '../components/PageTitle'
import { Fragment, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useTeamMembers } from '@/features/workspaces/api'
import { AiBadge, Avatar, FilterChips } from '../components/labels'
import { EmptyState, LoadFailure, PageLoading } from '../components/states'
import { GroupHeader } from '../components/lists'
import { useNotes } from '../notes/api'
import { dayTime, shortDay } from '../inbox/words'
import { useOff } from '../switches'
import { ai } from '../work/api'
import { ChevronDownIcon, ChevronRightIcon, QuoteIcon } from '../shell/icons'
import { locale, t, lazy } from '@/features/circleai/i18n'

export interface Activity { at: string | null; text: string; link: string | null; actor_id: string | null; by: string | null; guest?: boolean; ai: boolean; decision?: boolean; details: string[]; private: string | null }

const CHIPS = lazy(() => ([{ id: 'all', label: 'All' }, { id: 'decisions', label: t('Decisions') }, { id: 'ai', label: 'By AI' }, { id: 'comments', label: 'Comments' }]))
const time = (at: string) => {
  const ms = Date.parse(at) - Date.now()
  if (Math.abs(ms) >= 7 * 864e5) return clock(at)
  const [unit, size] = Math.abs(ms) >= 864e5 ? (['day', 864e5] as const) : Math.abs(ms) >= 36e5 ? (['hour', 36e5] as const) : (['minute', 6e4] as const)
  return new Intl.RelativeTimeFormat(locale(), { numeric: 'auto' }).format(Math.round(ms / size), unit)
}
const clock = (at: string) => new Date(at).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })

/** Notes-activity-default-1440 and -private-1440: newest first, by day. Private lines have no day or time (D233). */
export function ActivityPage() {
  const { projectId = '' } = useParams()
  const { workspace } = useWorkspace()
  const members = useTeamMembers(workspace.id).data ?? []
  const off = useOff(workspace.id)
  const [show, setShow] = useState('all')
  const [closed, setClosed] = useState<string[]>([])
  const [opened, setOpened] = useState<string[]>([])
  const meeting = useNotes(workspace.id, projectId).data?.notes?.find((note) => note.type === 'meeting' && note.state === 'done')
  const feed = useQuery({ queryKey: ['circleai', 'activity', workspace.id, projectId], queryFn: () => ai<{ events: Activity[] }>(`${workspace.id}/projects/${projectId}/activity`), retry: false })
  if (feed.isError) return <LoadFailure error={feed.error as Error} onRetry={() => void feed.refetch()} />
  if (!feed.data) return <PageLoading title={t('Activity')} />
  const events = feed.data.events.filter((event) => show === 'all' || (show === 'ai' ? event.ai : show === 'decisions' ? event.decision : event.text.startsWith('commented')))
  const days = Map.groupBy(events, (event) => event.private ?? shortDay(event.at!))
  const ended = meeting ? new Date(Date.parse(meeting.created_at) + (meeting.seconds ?? 0) * 1000).toISOString() : ''
  // the feed is newest first, so the line sits above the first thing older than the meeting's end
  const since = ended ? events.find((event) => !event.private && event.at! < ended) : undefined
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-6">
      <PageTitle>{t('Activity')}</PageTitle>
      <FilterChips value={show} onChange={setShow} chips={CHIPS.filter((chip) => !off.includes(chip.id))} />
      {!events.length ? <EmptyState title={t('No activity yet')} sentence={t('Recordings, AI changes, comments and scope changes show here.')} /> : null}
      {[...days].map(([day, rows]) => (
        <section key={day} aria-label={day} className="flex flex-col">
          <h2 className="text-base"><GroupHeader heading={false} name={day} open={!closed.includes(day)} onToggle={() => setClosed((days) => (days.includes(day) ? days.filter((other) => other !== day) : [...days, day]))} /></h2>
          {(closed.includes(day) ? [] : rows).map((event, index) => {
            const who = event.by ?? members.find((member) => member.id === event.actor_id)?.name ?? 'Someone'
            const name = event.guest ? t('{name} (guest)', { name: who }) : who
            return (
              <Fragment key={index}>
              {event === since ? <p className="flex items-center gap-3 px-2 py-2 text-xs text-muted-foreground after:flex-1 after:border-b after:border-border">{t('Since the last meeting,')} {shortDay(ended)}, {dayTime(ended)}</p> : null}
              <div className="flex min-h-row items-start gap-3 border-b border-border py-2">
                {event.details.length ? <button type="button" aria-expanded={opened.includes(`${day}/${index}`)} aria-label={t('Show details')} onClick={() => setOpened((list) => (list.includes(`${day}/${index}`) ? list.filter((key) => key !== `${day}/${index}`) : [...list, `${day}/${index}`]))} className="inline-flex size-control shrink-0 items-center justify-center rounded-md">{opened.includes(`${day}/${index}`) ? <ChevronDownIcon /> : <ChevronRightIcon />}</button> : null}{event.ai ? <AiBadge /> : event.decision ? <QuoteIcon className="size-5 shrink-0" /> : event.by || event.actor_id ? <Avatar name={name} /> : null}
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <p>{event.ai || !(event.by || event.actor_id) ? '' : <span className="font-medium">{name} </span>}{event.link ? <Link to={event.link} className="hover:underline">{event.text}</Link> : event.text}</p>
                  {(opened.includes(`${day}/${index}`) ? event.details : []).map((detail, at) => <p key={at} className="text-sm text-muted-foreground">{detail}</p>)}
                </div>
                {event.at ? <time dateTime={event.at} title={new Date(event.at).toLocaleString(locale())} className="text-sm text-muted-foreground tabular-nums">{time(event.at)}</time> : null}
              </div>
              </Fragment>
            )
          })}
        </section>
      ))}
    </div>
  )
}
