import { t, tn } from '@/features/circleai/i18n'
import { PaceBar } from '../components/okr'
import type { Coverage } from './api'

const pct = (n: number, total: number) => (total ? Math.round((n / total) * 100) : 0)

function Card({ title, n, total }: { title: string; n: number; total: number }) {
  return (
    <div className="flex flex-col gap-1 rounded-md border border-border px-3 py-2">
      <span className="text-xs text-muted-foreground">{title}</span>
      <span className="text-base font-semibold">{t('{a} of {b}', { a: n, b: total })}</span>
      <PaceBar percent={pct(n, total)} pace={0} />
    </div>
  )
}

/** Four small cards under the title. They scroll away with it. */
export function CoverageCards({ coverage, objectives, projects, objectivesTotal }: { coverage: Coverage; objectives: number; projects: number; objectivesTotal: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Card title={t('Projects serving an objective')} n={coverage.projects_serving} total={coverage.projects_total} />
      <Card title={t('Team objectives with a parent')} n={coverage.team_with_parent} total={coverage.team_total} />
      <Card title={t('Objectives with a key result')} n={coverage.with_key_result} total={objectivesTotal} />
      <div className="flex flex-col gap-1 rounded-md border border-warn bg-warn-tint px-3 py-2">
        <span className="flex items-baseline justify-between gap-2"><span className="text-xs">{t('Not aligned')}</span><span className="text-base font-semibold">{objectives + projects}</span></span>
        <span className="text-xs text-muted-foreground">{t('{o}, {p}', { o: tn(objectives, '{count} objective', '{count} objectives'), p: tn(projects, '{count} project', '{count} projects') })}</span>
        <a href="#not-aligned" className="text-xs text-primary underline">{t('Go to the list')}</a>
      </div>
    </div>
  )
}
