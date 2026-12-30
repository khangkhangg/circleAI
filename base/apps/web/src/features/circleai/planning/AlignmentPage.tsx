import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { useCurrentUser } from '@/features/auth/api'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { t, tn } from '@/features/circleai/i18n'
import { CalendarIcon } from '../shell/icons'
import { EmptyState, LoadFailure, PageLoading } from '../components/states'
import { ViewSwitch } from '../components/labels'
import { Choose, PageHeader } from './common'
import { usePlanning, useSave, type Lead, type Objective, type Objectives } from './api'
import { AlignmentPanel } from './AlignmentPanel'
import { AlignmentTree } from './AlignmentTree'
import { ObjectiveChips, ObjectivePicker } from './ObjectiveChips'
import { AlignmentMap } from './AlignmentMap'
import { useMapAllowed } from './useMapAllowed'
import { buildTree, walk, type Scope, type TreeNode } from './alignmentNodes'
import { CoverageCards } from './CoverageCards'
import { LeadStack } from './LeadStack'
import { NotAligned } from './NotAligned'
import { periodName, periodOf, periods } from './words'
import { usePanelEscape } from './panelEscape'
import { usePanelMode } from './panelMode'

const QUIET_DAYS = 14

type Over = { parent: Record<string, string>; link: Record<string, string[]> }
const NONE: Over = { parent: {}, link: {} }

/** Alignment: who contributes to which objective, from the company down. */
export function AlignmentPage() {
  const { workspace } = useWorkspace()
  const [params] = useSearchParams()
  const period = params.get('period') ?? periodOf('quarter', new Date())
  const found = usePlanning<Objectives>(workspace.id, `objectives?period=${period}`)
  if (found.isError) return <LoadFailure error={found.error as Error} onRetry={() => void found.refetch()} />
  if (!found.data) return <PageLoading title={t('Alignment')} />
  return <Body data={found.data} period={period} />
}

function Body({ data, period }: { data: Objectives; period: string }) {
  const { workspace } = useWorkspace()
  const [params, setParams] = useSearchParams()
  const viewer = useCurrentUser().data?.id ?? ''
  const save = useSave(workspace.id)
  const mode = usePanelMode()
  const [scope, setScope] = useState<Scope>('all')
  const [leads, setLeads] = useState<string[]>([])
  const [onlyLoose, setOnlyLoose] = useState(false)
  const byObjective = (params.get('objective') ?? '').split(',').filter((id) => data.objectives.some((o) => o.id === id))
  const teams = data.teams ?? []
  const team = teams.find((x) => x.id === params.get('team'))?.id ?? 'all'
  const narrowed = byObjective.length > 0 || team !== 'all'
  const setParam = (key: string, value: string) =>
    setParams((prev) => { const next = new URLSearchParams(prev); if (value && value !== 'all') next.set(key, value); else next.delete(key); return next }, { replace: true })
  const pickable = data.objectives.map((o) => ({ ...o, projects: o.project_ids.length }))
  const [view, setView] = useState('tree')
  const canMap = useMapAllowed()
  const showMap = canMap && view === 'map'
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set())
  const [picked, setPicked] = useState<{ key: string; id: string } | null>(null)
  const [flash, setFlash] = useState<string | null>(null)
  useEffect(() => {
    if (!flash) return
    const id = setTimeout(() => setFlash(null), 2500)
    return () => clearTimeout(id)
  }, [flash])
  const [over, setOver] = useState<Over>(NONE)
  const [seen, setSeen] = useState(data)
  if (seen !== data) { setSeen(data); setOver(NONE) }
  usePanelEscape(!!picked, () => setPicked(null))

  // The changes the person made stay on screen until the server's answer arrives.
  const objectives = useMemo(() => data.objectives.map((o) => ({
    ...o,
    parent_id: over.parent[o.id] ?? o.parent_id,
    project_ids: [...o.project_ids, ...(over.link[o.id] ?? []).filter((id) => !o.project_ids.includes(id))],
  })), [data.objectives, over])
  const ids = new Set(objectives.map((o) => o.id))
  const mine = scope === 'mine' ? [viewer] : leads
  const roots = buildTree(data, objectives, scope, mine, byObjective, team)
  const loose = objectives.filter((o) => o.level !== 'company' && !(o.parent_id && ids.has(o.parent_id)) && (!mine.length || mine.includes(o.owner.id)) && (!byObjective.length || byObjective.includes(o.id)) && (team === 'all' || o.team_id === team))
  const cov = data.coverage
  const linked = Object.values(over.link).flat()
  const listed = cov?.not_aligned.projects ?? []
  const looseProjects = mine.length || narrowed ? [] : listed.filter((p) => !linked.includes(p.id))
  // the server sends the full total: the name list is cut at 200
  const looseTotal = mine.length || narrowed ? 0 : (cov?.not_aligned.projects_count ?? listed.length) - (listed.length - looseProjects.length)
  const coverage = cov && {
    ...cov,
    projects_serving: cov.projects_serving + cov.not_aligned.projects.filter((p) => linked.includes(p.id)).length,
    team_with_parent: cov.team_with_parent + Object.keys(over.parent).filter((id) => data.objectives.find((o) => o.id === id)?.level === 'team' && !data.objectives.find((o) => o.id === id)?.parent_id).length,
  }

  const shown = { objectives: new Set<string>(), projects: new Set<string>() }
  // with Not aligned only the tree is gone, so it adds nothing to the count
  if (!onlyLoose) walk(roots, (n) => (n.kind === 'objective' ? shown.objectives.add(n.objective.id) : n.kind === 'project' ? shown.projects.add(n.name) : null))
  loose.forEach((o) => shown.objectives.add(o.id))
  const projectsShown = shown.projects.size + looseTotal
  const none = shown.objectives.size === 0 && projectsShown === 0

  const leadList: Lead[] = useMemo(() => {
    const byId = new Map<string, Lead>()
    data.objectives.forEach((o) => {
      const lead = byId.get(o.owner.id) ?? { id: o.owner.id, name: o.owner.name ?? '', projects: 0, objectives: 0 }
      byId.set(o.owner.id, { ...lead, objectives: lead.objectives + 1, projects: lead.projects + o.project_ids.length })
    })
    return [...byId.values()]
  }, [data.objectives])

  const patch = (o: Objective, body: object, onFail: () => void) => save.mutate({ path: `objectives/${o.id}`, method: 'PATCH', body }, { onError: onFail })
  const setParent = (o: Objective, parent: Objective) => {
    setOver((prev) => ({ ...prev, parent: { ...prev.parent, [o.id]: parent.id } }))
    patch(o, { parent_id: parent.id }, () => setOver(NONE))
    toast(t('{name} now serves {parent}.', { name: o.name, parent: parent.name }), { action: { label: t('Undo'), onClick: () => {
      setOver((prev) => ({ ...prev, parent: Object.fromEntries(Object.entries(prev.parent).filter(([id]) => id !== o.id)) }))
      patch(o, { parent_id: o.parent_id ?? null }, () => undefined)
    } } })
  }
  const link = (project: { id: string; name: string }, o: Objective) => {
    // show where the project went: open its objective, scroll to the row, flash it
    setFlash(`p:${o.id}:${project.id}`)
    setCollapsed((prev) => { const next = new Set(prev); next.delete(`o:${o.id}`); return next })
    setOver((prev) => ({ ...prev, link: { ...prev.link, [o.id]: [...(prev.link[o.id] ?? []), project.id] } }))
    patch(o, { project_ids: [...o.project_ids, project.id] }, () => setOver(NONE))
    const message = coverage
      ? t('Linked {project} to {objective}. {n} of {total} projects serve an objective.', { project: project.name, objective: o.name, n: coverage.projects_serving + 1, total: coverage.projects_total })
      : t('Linked {project} to {objective}.', { project: project.name, objective: o.name })
    toast(message, { action: { label: t('Undo'), onClick: () => {
      setOver((prev) => ({ ...prev, link: { ...prev.link, [o.id]: (prev.link[o.id] ?? []).filter((id) => id !== project.id) } }))
      patch(o, { project_ids: o.project_ids }, () => undefined)
    } } })
  }

  const clear = () => { setLeads([]); setScope('all'); setOnlyLoose(false); setParam('objective', ''); setParam('team', '') }
  const quiet = data.objectives.filter((o) => o.key_results.some((kr) => (kr.quiet_days ?? 0) >= QUIET_DAYS)).length
  const toggle = (key: string) => setCollapsed((prev) => { const next = new Set(prev); if (!next.delete(key)) next.add(key); return next })
  const onPick = (n: TreeNode) => setPicked({ key: n.key, id: n.objective.id })
  const periodOptions = [...new Set([period, ...periods(new Date()).filter((p) => /-Q/.test(p))])].map((p): [string, string] => [p, periodName(p)])
  const count = (n: number, word: string) => tn(n, `{count} ${word}`, `{count} ${word}s`)
  const panelObjective = picked ? objectives.find((o) => o.id === picked.id) : undefined
  const targets = objectives.filter((o) => o.level !== 'person')
  const empty = data.objectives.length === 0

  return (
    <div className="flex min-h-0 flex-1">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <PageHeader page="alignment" />
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
          <div className="flex flex-col gap-3 px-6 pt-4">
            <h1 className="text-xl font-semibold">{coverage ? t('{n} of {total} projects serve an objective', { n: coverage.projects_serving, total: coverage.projects_total }) : t('Alignment, {period}', { period: periodName(period) })}</h1>
            <p className="text-sm text-muted-foreground">{t('{period}, {days}. Company objectives down to team objectives, projects and key results.', { period: periodName(period), days: tn(data.days_left, '{count} day left', '{count} days left') })}</p>
            {coverage && !empty ? <CoverageCards coverage={coverage} objectives={loose.length} projects={looseTotal} objectivesTotal={data.objectives.length} /> : null}
          </div>
          <div className="sticky top-0 z-10 flex flex-col gap-2 border-b border-border bg-background px-6 py-2">
            <div className="flex items-center justify-between gap-4">
              <p aria-live="polite" className="text-sm">{t('Showing {objectives} and {projects}', { objectives: count(shown.objectives.size, 'objective'), projects: count(projectsShown, 'project') })}</p>
              <LeadStack leads={leadList} selected={leads} viewerId={viewer} onToggle={(id) => setLeads((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))} onClear={() => setLeads([])} />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Choose label={t('Scope')} value={scope} onChange={(v) => setScope(v as Scope)} options={[
                ['all', t('All levels {n}', { n: objectives.length })], ['company', t('Company objectives {n}', { n: objectives.filter((o) => o.level === 'company').length })],
                ['team', t('Team objectives {n}', { n: objectives.filter((o) => o.level === 'team').length })], ['mine', t('Mine {n}', { n: objectives.filter((o) => o.owner.id === viewer).length })],
              ]} />
              <ObjectivePicker objectives={pickable} rows={[]} none={null} picked={byObjective} onChange={(ids) => setParam('objective', ids.join(','))} />
          {teams.length ? <Choose label={t('Team')} value={team} onChange={(v) => setParam('team', v)} options={[['all', t('All teams')], ...teams.map((x) => [x.id, `${x.name} ${data.objectives.filter((o) => o.team_id === x.id).length}`] as [string, string])]} /> : null}
          <ObjectiveChips objectives={pickable} picked={byObjective} onChange={(ids) => setParam('objective', ids.join(','))} />
          <Choose label={t('Period')} icon={<CalendarIcon className="size-4" aria-hidden />} value={period} onChange={(next) => setParams({ period: next })} options={periodOptions} />
              {canMap ? <ViewSwitch label={t('View')} views={[{ id: 'tree', label: t('Tree') }, { id: 'map', label: t('Map') }]} value={view} onChange={setView} /> : null}
<label className="flex min-h-control items-center gap-2 text-sm"><Switch checked={onlyLoose} onCheckedChange={setOnlyLoose} />{t('Not aligned only')}</label>
            </div>
          </div>
          <div className="flex flex-col gap-4 px-6 pb-6">
            {empty ? (
              <EmptyState title={t('No objectives for {n1}', { n1: periodName(period) })} sentence={t('An objective says what you want to reach. Its key results are the numbers that show it.')}
                action={<Button render={<Link to={`/objectives?period=${period}&new=1`} />} nativeButton={false}>{t('New objective')}</Button>} />
            ) : none ? (
              <EmptyState title={t('Nothing matches these filters')} sentence={t('Remove a lead or widen the scope.')} action={<Button onClick={clear}>{t('Clear filters')}</Button>} />
            ) : (
              <>
                {showMap ? <AlignmentMap roots={onlyLoose ? [] : roots} loose={loose} looseProjects={looseProjects} picked={picked?.key ?? null} onPick={onPick} period={period} /> : onlyLoose ? null : <AlignmentTree roots={roots} collapsed={collapsed} onToggle={toggle} picked={picked?.key ?? null} onPick={onPick} flashKey={flash} />}
                {!showMap && loose.length + looseTotal ? (
                  <NotAligned objectives={loose} projects={looseProjects} total={looseTotal} targets={targets} onSetParent={setParent} onLink={link}
                    parents={(o) => objectives.filter((c) => c.id !== o.id && (o.level === 'team' ? c.level === 'company' : c.level !== 'person'))} />
                ) : null}
              </>
            )}
            {quiet ? <p className="flex items-center gap-3 text-sm text-muted-foreground"><CalendarIcon className="size-4 shrink-0" aria-hidden />{tn(quiet, '{count} objective has no check-in for 14 days. It shows as Quiet.', '{count} objectives have no check-in for 14 days. They show as Quiet.')}</p> : null}
          </div>
        </div>
      </div>
      {panelObjective ? (
        <>
          <button type="button" tabIndex={-1} aria-hidden className={cn('fixed inset-0 z-20 bg-foreground/10', mode === 'overlay' ? '' : 'scrim-overlay-only')} onClick={() => setPicked(null)} />
          <AlignmentPanel mode={mode} key={panelObjective.id} objective={panelObjective} objectives={objectives} data={data} period={period} onClose={() => setPicked(null)} />
        </>
      ) : null}
    </div>
  )
}
