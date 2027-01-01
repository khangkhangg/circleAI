import { Link, Navigate, useParams } from 'react-router'
import { t, tn } from '@/features/circleai/i18n'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { PageTitle } from '../components/PageTitle'
import { isMissing, LoadFailure, PageLoading } from '../components/states'
import { rowState, TableHeader } from '../components/lists'
import { fullDay } from './dayTime'
import { useQualityOn, useReleases, type ReleaseStatus } from './api'

const GRID = 'grid-cols-2 gap-3 px-3 sm:grid-cols-4'
const STATUS: Record<ReleaseStatus, () => string> = {
  planned: () => t('Planned'),
  shipped: () => t('Shipped'),
  cancelled: () => t('Cancelled'),
}

/** RJ16: every release of the project, one row each, opening the gate for that release. */
export function ReleasesPage() {
  const { projectId = '' } = useParams()
  const { workspace } = useWorkspace()
  const manager = workspace.role === 'owner' || workspace.role === 'admin'
  const list = useReleases(workspace.id, projectId, workspace.role !== 'guest')
  const trackingOff = useQualityOn(workspace.id, projectId, workspace.role !== 'guest') === false
  if (workspace.role === 'guest') return <Navigate to={`/projects/${projectId}/home`} replace />
  if (isMissing(list.error)) return <Navigate to={`/projects/${projectId}/home`} replace />
  if (list.isError) return <div className="p-6"><LoadFailure error={list.error} onRetry={() => void list.refetch()} /></div>
  if (!list.data) return <PageLoading title={t('Releases')} />
  const { releases, task_counts: counts = {} } = list.data
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 px-6 py-6">
      <PageTitle>{t('Releases')}</PageTitle>
      {trackingOff ? <p className="text-sm text-muted-foreground">{t('Release tracking is off for this project.')}</p> : releases.length === 0 ? <p className="flex flex-wrap gap-x-2 text-sm text-muted-foreground"><span>{t('No releases yet')}</span>{manager ? <Link to={`/projects/${projectId}/home`} className="text-primary underline">{t('Set a launch date')}</Link> : <span>{t('Ask a manager to turn on release tracking.')}</span>}</p> : (
        <div role="table" aria-label={t('Releases')}>
          <TableHeader className={GRID} narrowHidden={[]} columns={[t('Version'), t('Launch date'), t('Scope'), t('Status')]} />
          {releases.map((r) => {
            const n = r.milestone_ids.reduce((sum, id) => sum + (counts[id] ?? 0), 0)
            return (
              <Link role="row" key={r.id} to={`/projects/${projectId}/release?release=${r.id}`} className={`grid min-h-row items-center border-b border-border ${GRID} ${rowState(false)}`}>
                <span className="truncate font-medium">{r.name}</span>
                <span className="text-muted-foreground">{r.launch_date ? fullDay(r.launch_date) : t('No launch date')}</span>
                <span className="tabular-nums">{tn(n, '{count} task', '{count} tasks')}</span>
                <span>{STATUS[r.status]()}</span>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
