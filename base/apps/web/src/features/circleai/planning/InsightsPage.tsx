import { Link } from 'react-router'
import { useEffect, useState, type ReactNode } from 'react'
import { ai } from '../work/api'
import { plainFailure } from '@/features/circleai/components/failure'
import { MoreIcon } from '../shell/icons'
import { useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { SectionHeader } from '../components/lists'
import { InsightRow } from '../components/okr'
import { Banner, EmptyState } from '../components/states'
import { ArrowUpRightIcon, CalendarIcon, ChevronDownIcon, SpinnerIcon, WarnIcon } from '../shell/icons'
import { usePlanning, useSave, type Insight, type InsightList, type Objectives, type Portfolio } from './api'
import { Choose } from './common'
import { ControlRow, PageHead } from './PageFrame'
import { count, currentPeriod, periodName, periods } from './words'
import { t, lazy } from '@/features/circleai/i18n'

/** A cold portfolio can list hundreds of rows; the page paints this many per section, the rest on request. */
const CAP = 50

const BUTTON = lazy(() => ({ project: t('Open project'), value: t('Add a value'), link: t('Link objective'), link_project: 'Link project', target: 'Set target' } as const))

/** The page header shows at once; only the body waits for the data. */
function InsightsFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto"><PageHead page="insights" title={t('Insights')} /><div className="flex flex-col gap-6 px-6 py-4">{children}</div></div>
  )
}

/** A headline bar, then the 3 sections the page really has, each with a title and a few rows. */
function InsightsSkeleton({ onRetry }: { onRetry: () => void }) {
  const [slow, setSlow] = useState(false)
  const [tries, setTries] = useState(0)
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 10_000)
    return () => clearTimeout(timer)
  }, [tries])
  if (slow) return <EmptyState title={t('This is taking longer than usual.')} action={<Button onClick={() => { setSlow(false); setTries((n) => n + 1); onRetry() }}>{t('Try again')}</Button>} />
  return (
    <div role="status" aria-busy="true" aria-label={t('Loading')} className="flex flex-col gap-6">
      <div aria-hidden className="h-7 w-full max-w-md rounded-md bg-hover" />
      {[0, 1, 2].map((section) => (
        <div key={section} aria-hidden className="flex flex-col">
          <div className="mb-2 h-4 w-full max-w-40 rounded-full bg-hover" />
          {[0, 1].map((row) => (
            <div key={row} className="flex h-row items-center gap-3 border-b border-border">
              <span className="size-4 rounded-full bg-hover" />
              <span className="h-2 w-full max-w-md rounded-full bg-hover" />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

/** Insights-default-1440: problems, improvements and due soon, computed by rules. */
export function InsightsPage() {
  const { workspace } = useWorkspace()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const period = params.get('period') ?? currentPeriod(new Date())
  const found = usePlanning<InsightList>(workspace.id, `insights?period=${period}`)
  const goals = usePlanning<Objectives>(workspace.id, `objectives?period=${period}`, found.data !== undefined).data
  const save = useSave(workspace.id)
  const [more, setMore] = useState<Record<string, boolean>>({})
  if (found.isError) return <InsightsFrame><Banner tone="error" action={<Button variant="outline" disabled={found.isFetching} onClick={() => void found.refetch()}>{found.isFetching ? <SpinnerIcon className="animate-spin" /> : null}{t('Try again')}</Button>}>{plainFailure(found.error)}</Banner></InsightsFrame>
  const data = found.data
  if (!data) return <InsightsFrame><InsightsSkeleton onRetry={() => void found.refetch()} /></InsightsFrame>

  const open = (row: Insight) => void navigate(row.result_id ? `/objectives?period=${period}&result=${row.result_id}` : row.objective_id ? `/objectives?period=${period}` : `/projects?period=${period}&project=${row.project_id}`)
  // one project's page, read when a row is linked: the page must not load every project's work
  const link = async (row: Insight, id: string, name: string) => {
    const project = row.action === 'link' && row.project_id
      ? await ai<Portfolio>(`${workspace.id}/portfolio?period=${period}&project=${row.project_id}`).then((found) => found.projects[0], (error) => void toast.error(plainFailure(error)))
      : undefined
    // a failed read stops here, because saving without the current list would drop the project's other objectives
    if (row.action === 'link' && !project) return
    const objective = goals?.objectives.find((item) => item.id === row.objective_id)
    const served = project?.serves.map((item) => item.id) ?? []
    const change = row.action === 'link'
      ? (ids: string[]) => ({ path: `projects/${row.project_id}/serves`, method: 'PATCH', body: { period, objective_ids: ids } })
      : (ids: string[]) => ({ path: `objectives/${row.objective_id}`, method: 'PATCH', body: { project_ids: ids } })
    const before = row.action === 'link' ? served : objective?.project_ids ?? []
    save.mutate(change([...before, id]), {
      onSuccess: () => toast(row.action === 'link' ? t('{name} now serves {name2}.', { name: project?.name, name2: name }) : t('{name} now serves {name2}.', { name, name2: objective?.name }), { action: { label: t('Undo'), onClick: () => save.mutate(change(before)) } }),
    })
  }

  const action = (row: Insight) => {
    if (row.action === 'link' || row.action === 'link_project') {
      const choices = (row.action === 'link' ? goals?.objectives : goals?.projects) ?? []
      return (
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="secondary" />}>{t(BUTTON[row.action])}<ChevronDownIcon /></DropdownMenuTrigger>
          <DropdownMenuContent>
            {choices.map((choice) => <DropdownMenuItem key={choice.id} onClick={() => link(row, choice.id, choice.name)}>{choice.name}</DropdownMenuItem>)}
            {row.action === 'link' ? <DropdownMenuItem onClick={() => save.mutate({ path: 'insights/hide', body: { key: row.key, forever: true } })}>{t('Needs none')}</DropdownMenuItem> : null}
          </DropdownMenuContent>
        </DropdownMenu>
      )
    }
    if (!row.action) return null
    return <Button variant="secondary" onClick={() => row.action === 'project' ? void navigate(`/projects/${row.project_id}/home`) : open(row)}>{t(BUTTON[row.action])}</Button>
  }

  const section = (title: string, rows: Insight[]) => rows.length ? (
    <section aria-label={title} className="flex flex-col">
      <SectionHeader title={title} meta={String(rows.length)} />
      {(more[title] ? rows : rows.slice(0, CAP)).map((row) => (
        <InsightRow key={row.key} icon={title === 'Problems' ? <WarnIcon className="text-warn" /> : title === 'Improvements' ? <ArrowUpRightIcon /> : <CalendarIcon />} title={row.title} detail={row.detail} owner={row.owner?.name ?? ''}
          control={(
            <span className="flex items-center gap-2">
              {row.waiting_for ? <span className="text-sm text-muted-foreground">{t('Waiting for {waiting_for}', { waiting_for: row.waiting_for })}</span> : action(row)}
              {row.can_hide ? (
                <DropdownMenu>
                  <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={t('More')} />}><MoreIcon /></DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => save.mutate({ path: 'insights/hide', body: { key: row.key, forever: true } })}>{t('Needs none')}</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => save.mutate({ path: 'insights/hide', body: { key: row.key, period } })}>{t('Hide until next quarter')}</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : null}
            </span>
          )}
          onOpen={() => open(row)} />
      ))}
    {rows.length > CAP && !more[title] ? <Button type="button" variant="ghost" size="sm" className="self-start" onClick={() => setMore((was) => ({ ...was, [title]: true }))}>{t('Show {n} more', { n: rows.length - CAP })}</Button> : null}
    </section>
  ) : null

  const total = data.problems.length + data.improvements.length + data.due.length
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto"><PageHead page="insights" title={t('Insights')} subtitle={[data.problems.length ? count(data.problems.length, 'problem') : '', data.improvements.length ? count(data.improvements.length, 'improvement') : '', data.due.length ? t('{length} due soon', { length: data.due.length }) : ''].filter(Boolean).join(', ') || periodName(period)} insights={period === currentPeriod(new Date()) ? data.problems.length : undefined} /><ControlRow fold={false} count={count(total, 'item')} filters={<Choose className="ml-auto" label={t('Period')} value={period} onChange={(next) => setParams({ period: next })} options={periods(new Date()).map((item) => [item, periodName(item)])} />} /><div className="flex flex-col gap-6 px-6 py-4">
        {total ? null : <EmptyState title={t('Nothing needs you today')} sentence={t('No project is at risk and no key result is behind.')} action={<Button render={<Link to={'/objectives'} />} nativeButton={false}>{t('Objectives')}</Button>} />}
        {data.summary ? <p className="text-sm text-muted-foreground">{data.summary}</p> : null}
          {data.partial ? <p className="text-sm text-muted-foreground">{t('Still counting {skipped} projects. Numbers update on refresh.', { skipped: data.skipped ?? 0 })}</p> : null}
        {section('Problems', data.problems)}
        {section('Improvements', data.improvements)}
        {section('Due soon', data.due)}
      </div></div>
    </div>
  )
}
