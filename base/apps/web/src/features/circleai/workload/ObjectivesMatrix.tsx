import { Button } from '@/components/ui/button'
import { t } from '@/features/circleai/i18n'
import { Banner, Skeleton } from '../components/states'
import { plainFailure } from '../components/failure'
import { useWorkloadObjectives, type MemberLoad, type ObjectiveCell } from './api'
import type { Range } from './model'

const GLYPH = { on_track: 'fa-arrow-trend-up text-ok', at_risk: 'fa-exclamation text-warn', achieved: 'fa-check text-ok', none: 'fa-minus text-muted-foreground' } as const
const stateName = (state: keyof typeof GLYPH) =>
  state === 'on_track' ? t('On track') : state === 'at_risk' ? t('At risk') : state === 'achieved' ? t('Achieved') : t('Not started')

/** A status glyph, so the state does not depend on colour, with the percent in its tooltip. */
function Status({ cell }: { cell?: ObjectiveCell }) {
  const state = cell?.state && cell.state in GLYPH ? (cell.state as keyof typeof GLYPH) : 'none'
  const label = cell?.percent == null ? stateName(state) : `${stateName(state)}, ${cell.percent}%`
  return (
    <span role="img" title={label} aria-label={label} className="inline-flex size-6 items-center justify-center">
      <i className={`fa-solid ${GLYPH[state]}`} aria-hidden />
    </span>
  )
}

/** Members by objectives. Nudge waits for the service. */
export function ObjectivesMatrix({ workspaceId, query, members }: {
  workspaceId: string; query: { period: Range; from: string; team: string }; members: MemberLoad[]
}) {
  const found = useWorkloadObjectives(workspaceId, query)
  if (found.isError) return <Banner tone="error" action={<Button variant="outline" onClick={() => void found.refetch()}>{t('Try again')}</Button>}>{plainFailure(found.error)}</Banner>
  if (!found.data) return <Skeleton rows={5} />
  const objectives = found.data.objectives ?? []
  if (!objectives.length) return <p className="py-3 text-muted-foreground">{t('No objectives in this range.')}</p>
  return (
    <div className="overflow-x-auto">
      <ul aria-label={t('Legend')} className="flex flex-wrap gap-x-4 gap-y-1 pb-2 text-sm text-muted-foreground">
        {(['on_track', 'at_risk', 'achieved', 'none'] as const).map((state) => (
          <li key={state} className="inline-flex items-center gap-1.5">
            <i className={`fa-solid ${GLYPH[state]}`} aria-hidden />
            {stateName(state)}
          </li>
        ))}
      </ul>
      <table aria-label={t('Objectives by member')} className="w-max min-w-full text-sm">
        <thead>
          <tr>
            <th scope="col" className="sticky left-0 bg-surface py-2 pr-4 text-left font-medium text-muted-foreground">{t('Member')}</th>
            {objectives.map((o) => <th key={o.objective_id} scope="col" className="min-w-32 px-2 py-2 text-left font-medium text-muted-foreground">{o.title}</th>)}
            <th scope="col" className="w-24 font-medium"><span className="sr-only">{t('Nudge')}</span></th>
          </tr>
        </thead>
        <tbody>
          {members.map((m) => (
            <tr key={m.user.id} className="border-t border-border">
              <th scope="row" className="sticky left-0 whitespace-nowrap bg-surface py-2 pr-4 text-left font-medium">{m.user.name}</th>
              {objectives.map((o) => <td key={o.objective_id} className="px-2 py-2"><Status cell={o.members.find((c) => c.user_id === m.user.id)} /></td>)}
              <td className="py-2 text-right"><Button variant="outline" size="sm" disabled title={t('Coming soon')}>{t('Nudge')}</Button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
