import { useState } from 'react'
import { Link } from 'react-router'
import { useCurrentUser } from '@/features/auth/api'
import { t } from '@/features/circleai/i18n'
import { SectionTitle } from '../components/SectionTitle'
import { Skeleton } from '@/components/ui/skeleton'
import { Choose } from '../planning/common'
import { useWorkloadTeams } from './api'
import { unitWord, useWeekLoad } from './hooks'

/** Home, owner and admin: the 3 most loaded and the 3 with most room this week. */
export function TeamLoadBlock({ workspaceId, role, projectId = '' }: { workspaceId: string; role: string; projectId?: string }) {
  const manager = ['owner', 'admin'].includes(role.toLowerCase())
  const me = useCurrentUser().data?.id ?? ''
  const key = `circleai.workload.team.${me}`
  const [team, setTeam] = useState(() => { try { return localStorage.getItem(key) ?? '' } catch { return '' } })
  const teams = useWorkloadTeams(workspaceId, manager).data?.teams ?? []
  const picked = teams.some((x) => x.id === team) ? team : ''
  const choose = (next: string) => {
    const value = next === 'all' ? '' : next
    setTeam(value)
    try { if (value) localStorage.setItem(key, value); else localStorage.removeItem(key) } catch { /* storage off: the choice lasts until reload */ }
  }
  const load = useWeekLoad(workspaceId, manager, picked, projectId)
  const data = load.data
  if (manager && load.isPending) return <Skeleton aria-hidden className="team-load-box" />
  if (!manager || !data?.members || (!picked && data.members.length < 2)) return null
  const ratio = (member: (typeof data.members)[number]) => (member.capacity ? member.load / member.capacity : 0)
  const sorted = [...data.members].sort((a, b) => ratio(b) - ratio(a))
  const busy = sorted.slice(0, 3).filter((member) => ratio(member) > 0)
  const room = sorted.filter((member) => !busy.includes(member)).slice(-3).reverse()
  const list = (title: string, rows: typeof sorted) => (
    <div className="min-w-0 flex-1 basis-60">
      <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
      <ul>
        {rows.map((member) => (
          <li key={member.user.id} className="flex min-h-8 items-center justify-between gap-2 text-sm">
            <span className="truncate">{member.user.name}</span>
            <span className="tabular-nums text-muted-foreground">{Math.round(ratio(member) * 100)}% · {member.load} / {member.capacity} {unitWord(data.unit)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
  return (
    <section aria-label={t('Team load')} className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3 border-b border-border">
        <SectionTitle>{t('Team load')}</SectionTitle>
        {teams.length ? <Choose label={t('Team')} value={picked || 'all'} onChange={choose} options={[['all', t('All teams')], ...teams.map((x) => [x.id, x.name] as [string, string])]} /> : null}
        <Link to={projectId ? `/workload?project=${projectId}` : '/workload'} className="flex min-h-11 items-center text-sm text-primary underline">{t('Open Workload')}</Link>
      </div>
      <div className="flex flex-wrap gap-6">{list(t('Most loaded'), busy)}{list(t('Most room'), room)}</div>
    </section>
  )
}
