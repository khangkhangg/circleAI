import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { t, tn } from '@/features/circleai/i18n'
import { SectionTitle } from '../components/SectionTitle'
import { useQuality, useQualityOn, useRelease } from '../release/api'
import { Burnup } from '../release/Burnup'
import { readiness } from './readiness'
import { dayLocal } from '../release/dayTime'
import { Skeleton } from '@/components/ui/skeleton'
import { VerdictChip } from '../release/VerdictChip'
import { Avatar } from '../components/labels'

const TILE = 'flex min-w-0 flex-col gap-1 border-b border-border p-3 md:border-b-0 md:border-l first:md:border-l-0'

function Trend({ points }: { points: number[] }) {
  if (points.length < 2) return null
  const step = 112 / (points.length - 1)
  const at = (value: number, index: number): [number, number] => [4 + index * step, 28 - (value / 100) * 24]
  const [x, y] = at(points[points.length - 1]!, points.length - 1)
  return (
    <svg viewBox="0 0 120 32" width="120" height="32" className="shrink-0" role="img" aria-label={t('Pass rate trend, last {n} builds', { n: points.length })}>
      <polyline points={points.map((value, index) => at(value, index).join(',')).join(' ')} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground" />
      <circle cx={x} cy={y} r="3" fill="currentColor" className="text-primary" />
    </svg>
  )
}

/** QA-PLAN 4: four tiles, what needs attention, one verdict line that links to Release. Phone: top 3 rows and See all. */
export function QualityBlock({ workspaceId, projectId, guest }: { workspaceId: string; projectId: string; guest: boolean }) {
  const on = useQualityOn(workspaceId, projectId, !guest)
  const found = useQuality(workspaceId, projectId, !guest)
  // the release read holds who owns each blocker; the rows wait for it only to show the owner
  const gate = useRelease(workspaceId, projectId, !guest && !!on)
  const [all, setAll] = useState(false)
  const navigate = useNavigate()
  const quality = found.data
  // keeps the block's height while it loads, so the milestones below do not jump
  if (!quality && on && found.isLoading) return <Skeleton aria-hidden className="h-88" />
  if (!quality?.tracking || !quality.bugs || !quality.tests || !quality.verdict) return null
  const { bugs, tests, verdict } = quality
  const rows = quality.attention ?? []
  const shown = all ? rows : rows.slice(0, 3)
  const rate = tests.pass_rate
  const before = tests.previous?.rate
  const sev = bugs.by_severity
  const release = `/projects/${projectId}/release`
  return (
    <section aria-label={t('Quality')} className="flex flex-col gap-2">
      <div className="flex items-baseline gap-3">
        <SectionTitle>{t('Quality')}</SectionTitle>
        {tests.build && tests.at ? <span className="text-xs text-muted-foreground">{t('Build {build}, updated {day}', { build: tests.build, day: dayLocal(tests.at) })}</span> : null}
        <Link to={release} className="ml-auto text-sm text-primary hover:underline touch:inline-flex touch:min-h-11 touch:items-center">{t('Open Release')}</Link>
      </div>
      <div className="grid grid-cols-2 rounded-md border border-border md:grid-cols-5">
        <div className={TILE}>
          <span className="text-xs text-muted-foreground">{t('Open bugs')}</span>
          <span className="text-xl font-semibold tabular-nums">{bugs.open}</span>
          <span className="text-xs text-muted-foreground">{`${sev.Sev1} Sev1, ${sev.Sev2} Sev2, ${sev.Sev3} Sev3, ${sev.Sev4} Sev4`}</span>
          {bugs.oldest_days === null ? null : <span className="text-xs text-muted-foreground">{tn(bugs.oldest_days, 'Oldest open {count} day', 'Oldest open {count} days')}</span>}
        </div>
        <div className={TILE}>
          <span className="text-xs text-muted-foreground">{t('Opened and closed, last 7 days')}</span>
          <span className="text-xl font-semibold tabular-nums">{bugs.opened_week} / {bugs.closed_week}</span>
          <span className="text-xs text-muted-foreground">{t('{opened} opened, {closed} closed', { opened: bugs.opened_week, closed: bugs.closed_week })}</span>
        </div>
        <div className={TILE}>
          <span className="text-xs text-muted-foreground">{tests.build ? t('Pass rate, build {build}', { build: tests.build }) : t('Pass rate')}</span>
          <span className="flex items-center gap-2 text-xl font-semibold tabular-nums">{rate == null ? t('No run yet') : `${rate}%`}<Trend points={tests.trend ?? []} /></span>
          {rate != null && before != null ? (
            <span className="text-xs text-muted-foreground">
              {rate === before ? t('Same as build {build}', { build: tests.previous?.build }) : rate > before ? t('Up from {rate}% on build {build}', { rate: before, build: tests.previous?.build }) : t('Down from {rate}% on build {build}', { rate: before, build: tests.previous?.build })}
            </span>
          ) : null}
        </div>
        <div className={TILE}>
          <span className="text-xs text-muted-foreground">{t('Blocked tests')}</span>
          <span className="text-xl font-semibold tabular-nums">{tests.blocked ?? 0}</span>
                  </div>
          <div className={TILE}>
            <span className="text-xs text-muted-foreground">{t('Requirement coverage')}</span>
            <span className="text-xl font-semibold tabular-nums">{quality.requirements?.total ? `${quality.requirements.covered}/${quality.requirements.total}` : '-'}</span>
            <span className="text-xs text-muted-foreground">{quality.requirements?.total ? t('{covered} of {total} requirements have a test', { covered: quality.requirements.covered, total: quality.requirements.total }) : t('Requirement coverage is not tracked yet')}</span>
          </div>
      </div>
      <Burnup points={quality.burnup ?? []} />
      {rows.length ? (
        <div className="flex flex-col">
          <span className="py-1 text-xs text-muted-foreground">{t('Needs attention')}</span>
          {shown.map((row) => (
            <div key={`${row.kind}-${row.title}`} className="flex min-h-row items-center gap-3 border-b border-border py-2">
              <span className={row.label === 'Blocked' ? 'rounded-md bg-warn-tint px-2 text-xs text-warn' : 'rounded-md px-2 text-xs text-destructive'}>{row.label}</span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium">{row.title}</span>
                <span className="text-xs text-muted-foreground">{row.detail}</span>
              </span>
              {(() => {
              const owner = gate.data?.blockers.find((item) => item.kind === row.kind && item.title === row.title)?.owner
              return owner ? <Avatar name={owner.name} /> : <span aria-hidden className="size-6 shrink-0 rounded-full border border-dashed border-border" />
            })()}
            <Button variant="outline" onClick={() => navigate(row.task_id ? `/projects/${projectId}/work?task=${row.task_id}` : release)}>{row.kind === 'bug' ? t('Open bug') : row.kind === 'requirement' ? t('Open requirement') : t('Open test')}</Button>
            </div>
          ))}
          {!all && rows.length > 3 ? <Button variant="ghost" className="self-start" onClick={() => setAll(true)}>{t('See all')}</Button> : null}
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md bg-sunken px-3 py-2 text-sm">
        <span className="font-medium">{t('Release readiness')}</span>
        <VerdictChip state={verdict.state} />
        <span className="min-w-0 basis-full text-muted-foreground sm:flex-1 sm:basis-0">{readiness(quality)}</span>
        <Link to={release} className="text-sm text-primary hover:underline touch:inline-flex touch:min-h-11 touch:items-center">{t('Open Release')}</Link>
      </div>
    </section>
  )
}
