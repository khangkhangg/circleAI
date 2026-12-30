import { Link } from 'react-router'
import { t } from '@/features/circleai/i18n'
import { Button } from '@/components/ui/button'
import { Avatar, StatusBadge } from '../components/labels'
import { CloseIcon } from '../shell/icons'
import { cn } from 'cn'
import type { Objective, Objectives } from './api'
import { LevelChip } from './LevelChip'
import { levelName } from './levels'
import { ProgressRing } from './ProgressRing'
import { BADGE } from './resultConstants'
import { amount } from './words'

/** A short read-only summary of one objective, beside the tree. */
export function AlignmentPanel({ objective, objectives, data, period, onClose, mode = 'side' }: { mode?: 'side' | 'overlay'; objective: Objective; objectives: Objective[]; data: Objectives; period: string; onClose: () => void }) {
  const parent = objectives.find((o) => o.id === objective.parent_id)
  const badge = objective.state ? BADGE[objective.state] : undefined
  const projects = data.projects.filter((p) => objective.project_ids.includes(p.id))
  return (
    <aside data-panel aria-label={objective.name} className={cn('flex min-h-0 min-w-0 flex-col gap-4 overflow-y-auto border-l border-border bg-surface p-4 align-panel', mode === 'overlay' ? 'fixed inset-y-0 right-0 z-30 max-w-full animate-panel-enter' : 'shrink-0')}>
      <div className="flex items-center justify-between gap-2">
        <LevelChip level={objective.level} />
        <Button variant="ghost" size="icon-sm" aria-label={t('Close panel')} onClick={onClose}><CloseIcon className="size-4" /></Button>
      </div>
      <h2 className="text-xl font-semibold wrap-break-word">{objective.name}</h2>
      <div className="flex items-center gap-2 text-sm">
        <ProgressRing percent={objective.score} tone={objective.state === 'at_risk' ? 'text-warn' : 'text-ok'} />
        <span className="tabular-nums">{objective.score == null ? t('No value yet') : `${Math.round(objective.score)}%`}</span>
        {badge ? <StatusBadge kind={badge[0]}>{badge[1]}</StatusBadge> : null}
      </div>
      {objective.risk_reason ? <p className="text-sm text-muted-foreground">{objective.risk_reason}</p> : null}
      {objective.key_results.length ? <p className="text-sm text-muted-foreground">{t('{n1} of {n2} key results on track', { n1: objective.on_track, n2: objective.key_results.length })}</p> : null}
      <dl className="flex flex-col gap-2 text-sm">
        <div className="flex items-center gap-4"><dt className="w-16 text-muted-foreground">{t('Lead')}</dt><dd className="flex items-center gap-2"><Avatar name={objective.owner.name ?? ''} />{objective.owner.name}</dd></div>
        <div className="flex items-center gap-4"><dt className="w-16 text-muted-foreground">{t('Team')}</dt><dd>{levelName(objective, data.teams)}</dd></div>
        <div className="flex items-center gap-4"><dt className="w-16 text-muted-foreground">{t('Serves')}</dt><dd>{parent ? <span className="flex flex-wrap items-center gap-2">{parent.name}<LevelChip level={parent.level} /></span> : '-'}</dd></div>
      </dl>
      <section>
        <h3 className="text-sm font-semibold">{t('Key results')} {objective.key_results.length}</h3>
        <ul>{objective.key_results.map((kr) => (
          <li key={kr.id} className="flex justify-between gap-2 border-b border-border py-1 text-sm"><span>{kr.name}</span>
            <span className="text-muted-foreground tabular-nums">{kr.target == null ? '' : t('{a} of {b}', { a: amount(kr.actual ?? 0, kr.unit), b: amount(kr.target, kr.unit) })}</span></li>
        ))}</ul>
      </section>
      <section>
        <h3 className="text-sm font-semibold">{t('Projects')} {projects.length}</h3>
        <ul>{projects.map((p) => <li key={p.id} className="border-b border-border py-1 text-sm">{p.name}</li>)}</ul>
      </section>
      <div className="mt-auto flex gap-2">
        <Button render={<Link to={`/objectives?objective=${objective.id}&period=${period}`} />} nativeButton={false}>{t('Open objective')}</Button>
        <Button variant="outline" render={<Link to="/projects/new" />} nativeButton={false}>{t('Add project')}</Button>
      </div>
    </aside>
  )
}
