import { Link } from 'react-router'
import { t } from '@/features/circleai/i18n'
import { SectionTitle } from '../components/SectionTitle'
import { unitWord, useWeekLoad } from './hooks'

/** Home, owner and admin: the 3 most loaded and the 3 with most room this week. */
export function TeamLoadBlock({ workspaceId, role }: { workspaceId: string; role: string }) {
  const manager = ['owner', 'admin'].includes(role.toLowerCase())
  const data = useWeekLoad(workspaceId, manager).data
  if (!manager || !data?.members || data.members.length < 2) return null
  const ratio = (member: (typeof data.members)[number]) => (member.capacity ? member.load / member.capacity : 0)
  const sorted = [...data.members].sort((a, b) => ratio(b) - ratio(a))
  const busy = sorted.slice(0, 3)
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
        <Link to="/workload" className="flex min-h-11 items-center text-sm text-primary underline">{t('Open Workload')}</Link>
      </div>
      <div className="flex flex-wrap gap-6">{list(t('Most loaded'), busy)}{list(t('Most room'), room)}</div>
    </section>
  )
}
