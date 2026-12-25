import { Button } from '@/components/ui/button'
import { t } from '@/features/circleai/i18n'
import { Banner, Skeleton } from '../components/states'
import { plainFailure } from '../components/failure'
import { useWorkloadObjectives, type MemberLoad, type ObjectiveCell } from './api'
import { CheckIcon, MinusIcon, TrendUpIcon, WarnIcon } from '../shell/icons'
import type { Range } from './model'

const GLYPH = {
  on_track: [TrendUpIcon, 'text-ok'],
  at_risk: [WarnIcon, 'text-warn'],
  achieved: [CheckIcon, 'text-ok'],
  none: [MinusIcon, 'text-muted-foreground'],
} as const

function Glyph({ state }: { state: keyof typeof GLYPH }) {
  const [Icon, tone] = GLYPH[state]
  return <Icon className={tone} />
}
const stateName = (state: keyof typeof GLYPH) =>
  state === 'on_track' ? t('On track') : state === 'at_risk' ? t('At risk') : state === 'achieved' ? t('Achieved') : t('Not started')

/** A status glyph, so the state does not depend on colour, with the percent in its tooltip. */
function Status({ cell }: { cell?: ObjectiveCell }) {
  const state = cell?.state && cell.state in GLYPH ? (cell.state as keyof typeof GLYPH) : 'none'
  const label = cell?.percent == null ? stateName(state) : `${stateName(state)}, ${cell.percent}%`
  return (
    <span role="img" title={label} aria-label={label} className="inline-flex min-h-6 items-center gap-1 text-sm tabular-nums">
      <Glyph state={state} />
    {cell?.percent == null ? '' : `${cell.percent}%`}</span>
  )
}

/** Members by objectives. */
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
            <Glyph state={state} />
            {stateName(state)}
          </li>
        ))}
      </ul>
      <table aria-label={t('Objectives by member')} className="w-max min-w-full text-sm">
        <thead>
          <tr>
            <th scope="col" className="sticky left-0 bg-surface py-2 pr-4 text-left font-medium text-muted-foreground">{t('Member')}</th>
            {objectives.map((o) => <th key={o.objective_id} scope="col" className="min-w-32 px-2 py-2 text-left font-medium text-muted-foreground">{o.title}</th>)}
          </tr>
        </thead>
        <tbody>
          {members.map((m) => (
            <tr key={m.user.id} className="border-t border-border">
              <th scope="row" className="sticky left-0 whitespace-nowrap bg-surface py-2 pr-4 text-left font-medium">{m.user.name}</th>
              {objectives.map((o) => <td key={o.objective_id} className="px-2 py-2"><Status cell={o.members.find((c) => c.user_id === m.user.id)} /></td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
