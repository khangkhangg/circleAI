import { Button } from '@/components/ui/button'
import { SectionTitle } from '../components/SectionTitle'
import { SECTION_HEAD } from '../home/layout'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { PANEL } from '../work/work'
import { usePlanning, type Portfolio } from './api'
import { ProjectPanel } from './ProjectsPage'
import { amount, count, currentPeriod } from './words'
import { t } from '@/features/circleai/i18n'

function useValue(projectId: string) {
  const { workspace } = useWorkspace()
  const period = currentPeriod(new Date())
  const data = usePlanning<Portfolio>(workspace.id, `portfolio?period=${period}&project=${projectId}`, workspace.role !== 'guest').data
  return { period, data, row: data?.projects.find((project) => project.id === projectId) }
}

/** The first objective the project serves, for the headline of Home. */
export function useServes(projectId: string) {
  const { data, row } = useValue(projectId)
  return data?.objectives?.find((objective) => objective.id === row?.serves[0]?.id)
}

const amountsHidden = () => localStorage.getItem('circleai.hide-amounts') === '1'

/** Home-value-panel-1440: what the project serves and, for those who may see money, what it is worth. */
export function ValueSection({ projectId, onDetails }: { projectId: string; onDetails: () => void }) {
  const { data, row } = useValue(projectId)
  if (!data || !row) return null
  const first = data.objectives.find((objective) => objective.id === row.serves[0]?.id)
  const money = row.money && !amountsHidden()
  const line = (label: string, text: string) => <div className="flex min-h-row items-center gap-3 border-b border-border px-3"><dt className="w-30 shrink-0 text-muted-foreground">{t(label)}</dt><dd className="min-w-0 tabular-nums">{text}</dd></div>
  return (
    <section aria-label={t('Objectives and value')} className="flex flex-col">
      <div className={SECTION_HEAD}><SectionTitle>{t('Objectives and value')}</SectionTitle><Button variant="ghost" className="ml-auto h-auto px-0 text-muted-foreground hover:underline" onClick={onDetails}>{t('Details')}</Button></div>
      <dl className="border-t border-border">
        {line('Serves', first ? `${first.name}, ${first.on_track} of ${count(first.results, 'key result')} on track${row.serves.length > 1 ? t(' +{n1} more', { n1: row.serves.length - 1 }) : ''}` : row.hidden_objective ? 'An objective not shown to you' : t('No objective'))}
        {money ? line('Value', [row.value === null ? null : amount(row.value, 'money'), row.cost === null ? null : t('Cost {n1}', { n1: amount(row.cost, 'money') }), row.roi === null ? null : t('Return {roi}% (planned)', { roi: row.roi }), t('Rank {rank} of {length}', { rank: row.rank, length: data.projects.length })].filter(Boolean).join(' · ')) : null}
        {row.money && row.why ? line(t('Why'), row.why) : null}
      </dl>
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
