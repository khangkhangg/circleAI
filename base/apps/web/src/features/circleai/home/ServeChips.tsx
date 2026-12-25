import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { t } from '@/features/circleai/i18n'
import { ItemMenu, copyLink } from '../components/ItemMenu'
import { StatusBadge } from '../components/labels'
import type { ProjectFacts } from '../planning/api'
import { keyResultStatus, todayIso } from '../planning/keyResultStatus'

/** The objectives this project serves: each links to the objective and shows if its key results are on track. */
export function ServeChips({ serves, period, onRemove, add, quiet }: { quiet?: boolean; serves: ProjectFacts['serves']; period: string; onRemove?: (id: string) => void; /** The "+ Add" chip that opens the objective list. */ add?: ReactNode }) {
  const today = todayIso()
  const navigate = useNavigate()
  const link = (id: string) => `/objectives?period=${period}&objective=${id}`
  return (
    <ul className="flex flex-wrap items-center gap-2">
      {serves.map((item) => {
        const late = item.state ? item.state === 'at_risk' : item.key_results.some((row) => ['missed', 'at_risk'].includes(keyResultStatus(row, today)))
        return (
          <li key={item.id} className="flex items-center gap-1 text-sm">
            <Link to={link(item.id)} className={`${quiet ? 'text-muted-foreground' : 'text-primary'} underline underline-offset-2`}>{item.name}</Link>
            {late ? <StatusBadge kind="at-risk" /> : null}
            <ItemMenu name={item.name} items={[
              { label: t('Open'), onSelect: () => navigate(link(item.id)) },
              { label: t('Copy link'), onSelect: copyLink(link(item.id)) },
              ...(onRemove ? [{ label: t('Remove'), onSelect: () => onRemove(item.id), danger: true }] : []),
            ]} />
          </li>
        )
      })}
    {add ? <li className="flex items-center">{add}</li> : null}
    </ul>
  )
}
