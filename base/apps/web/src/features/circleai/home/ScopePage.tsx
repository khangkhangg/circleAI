import { useState } from 'react'
import { useParams } from 'react-router'
import { cn } from '@/lib/utils'
import { Skeleton } from '../components/states'
import { useRailWhile } from '../shell/panelRail'
import { useWork } from '../work/useWork'
import { buildWork, PANEL } from '../work/work'
import { useHome, useHomeAction } from './api'
import { ScopePanel, ScopeSection } from './ScopeSection'

/** Scope-list-1440: the scope list on its own page, with a line's panel beside it. */
export function ScopePage() {
  const { projectId = '' } = useParams()
  const work = useWork(projectId)
  const home = useHome(work.workspace.id, projectId)
  const action = useHomeAction(work.workspace.id, projectId)
  const [picked, setPicked] = useState<string>()
  const line = home.data?.scope.find((item) => item.id === picked)
  useRailWhile(Boolean(line))
  if (work.loading) return <Skeleton />
  const today = new Date().toLocaleDateString('en-CA')
  const features = buildWork(work.all, work.featureIds, work.milestones, work.statuses, today).flatMap((group) => group.features)
  return (
    <div className="flex min-h-0 min-w-0 flex-1">
      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto px-6 py-6">
        <div className="work-list flex max-w-240 flex-col"><ScopeSection home={home} action={action} features={features} onPick={setPicked} /></div>
      </div>
      {line ? <div className={cn('flex min-h-0 min-w-0 flex-col bg-surface', PANEL)}><ScopePanel key={line.id} line={line} canEdit={Boolean(home.data?.can_edit)} action={action} onClose={() => setPicked(undefined)} /></div> : null}
    </div>
  )
}
