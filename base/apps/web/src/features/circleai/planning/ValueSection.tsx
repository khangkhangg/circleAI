import { Button } from '@/components/ui/button'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { PANEL } from '../work/work'
import { usePlanning, type Portfolio } from './api'
import { ProjectPanel } from './ProjectsPage'
import { amount, count, currentPeriod } from './words'

function useValue(projectId: string) {
  const { workspace } = useWorkspace()
  const period = currentPeriod(new Date())
  const data = usePlanning<Portfolio>(workspace.id, `portfolio?period=${period}`, workspace.role !== 'guest').data
  return { period, data, row: data?.projects.find((project) => project.id === projectId) }
}

const amountsHidden = () => localStorage.getItem('circleai.hide-amounts') === '1'

/** Home-value-panel-1440: what the project serves and, for those who may see money, what it is worth. */
export function ValueSection({ projectId, onDetails }: { projectId: string; onDetails: () => void }) {
  const { data, row } = useValue(projectId)
  if (!data || !row) return null
  const first = data.objectives.find((objective) => objective.id === row.serves[0]?.id)
  const money = row.money && !amountsHidden()
  return (
    <section aria-label="Objectives and value" className="flex flex-col gap-1">
      <div className="flex items-baseline gap-3"><h2 className="text-lg font-semibold">Objectives and value</h2><Button variant="ghost" className="ml-auto" onClick={onDetails}>Details</Button></div>
      <p className="text-sm">{first ? `Serves ${first.name}, ${first.on_track} of ${count(first.results, 'key result')} on track${row.serves.length > 1 ? ` +${row.serves.length - 1} more` : ''}` : row.hidden_objective ? 'Serves an objective not shown to you' : 'Serves no objective'}</p>
      {money ? <p className="text-sm tabular-nums">{[row.value === null ? null : `Value ${amount(row.value, 'money')}`, row.cost === null ? null : `Cost ${amount(row.cost, 'money')}`, row.roi === null ? null : `Return ${row.roi}% (planned)`, `Rank ${row.rank} of ${data.projects.length}`].filter(Boolean).join(' · ')}</p> : null}
      {row.money && row.why ? <p className="text-sm text-muted-foreground">Why {row.why}</p> : null}
    </section>
  )
}

export function ValuePanel({ projectId, onClose }: { projectId: string; onClose: () => void }) {
  const { data, row, period } = useValue(projectId)
  if (!data || !row) return null
  return (
    <div className={`flex min-h-0 min-w-0 flex-col bg-surface ${PANEL}`}>
      <ProjectPanel row={row} data={data} period={period} hidden={amountsHidden()} admin={data.can_rank} onClose={onClose} />
    </div>
  )
}
