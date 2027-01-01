import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { t } from '@/features/circleai/i18n'
import { Avatar, ProgressBar, StatusBadge, type BadgeKind } from '../components/labels'
import type { ProjectFacts } from './api'
import { ResultRows } from './ResultRows'
import { attribution, flagDetail, moveLine } from './panelText'
import { day } from './words'

const BADGE = { at_risk: 'at-risk', on_track: 'on-track', done: 'done' } as const
const MILESTONE: Record<string, BadgeKind> = { Done: 'done', 'At risk': 'at-risk', Started: 'on-track', 'Not started': 'not-started' }

const Line = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex min-h-control items-center gap-3 text-sm">
    <span className="w-24 shrink-0 text-muted-foreground">{label}</span>
    <span className="min-w-0 flex-1">{children}</span>
  </div>
)
const Title = ({ children }: { children: string }) => <h3 className="pt-2 text-sm font-semibold">{children}</h3>

/** Portfolio-timeline-click-modal-1440: what a click on a project bar opens, from the facts the row already has. */
export function ProjectModal({ row, onClose }: { row: ProjectFacts; onClose: () => void }) {
  const base = `/projects/${row.id}`
  const proposed = row.proposal?.milestone ?? row.milestones.find((milestone) => milestone.proposed)?.name
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent showCloseButton={false} className="flex max-h-full w-210 max-w-full sm:max-w-210 flex-col gap-0 overflow-hidden p-0">
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border px-5">
          <DialogTitle className="text-xl font-semibold text-balance">{row.name}</DialogTitle>
          <StatusBadge kind={BADGE[row.state]} />
          <Button variant="outline" className="ml-auto" onClick={onClose}>{t('Close')}</Button>
        </header>
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-x-8 gap-y-1 overflow-y-auto px-5 pb-4 pt-5 md:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-1">
            <ProgressBar done={row.done} total={row.total} />
            <Line label={t('Lead')}>{row.lead ? <span className="inline-flex items-center gap-1.5"><Avatar name={row.lead.name ?? ''} />{row.lead.name}</span> : t('No lead')}</Line>
            <Line label={t('Dates')}>{row.start ? `${day(row.start)} - ` : ''}{row.due ? day(row.due) : t('No due date')}</Line>
            {row.meeting ? <Line label={t('Last meeting')}>{row.meeting.title}, {day(row.meeting.at)}</Line> : null}
            <Title>{t('Serves')}</Title>
            {row.serves.map((item) => (
              <div key={item.id} className="flex flex-col gap-1 border-b border-border py-2">
                <p className="text-sm font-medium">{item.name}</p>
                <ResultRows results={item.key_results} />
                <Link to={`/objectives?objective=${item.id}`} className="self-start text-sm text-primary underline touch:inline-flex touch:min-h-11 touch:items-center">{t('Open objective')}</Link>
              </div>
            ))}
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <Title>{t('Milestones')}</Title>
            {row.milestones.map((milestone) => (
              <div key={milestone.name} className="flex min-h-control items-center gap-2 text-sm">
                <span className="min-w-0 flex-1 truncate">{milestone.name}</span>
                <span className="tabular-nums text-muted-foreground">{t('{done} of {total}', { done: milestone.done, total: milestone.total })}</span>
                <StatusBadge kind={MILESTONE[milestone.state] ?? 'not-started'} />
              </div>
            ))}
            {row.proposal ? (
              <>
                <Title>{t('Proposed date')}</Title>
                <p className="text-sm">{moveLine(row.proposal)}</p>
                {row.proposal.quote ? <p className="grid gap-1 rounded-md bg-sunken px-3 py-2 ring-1 ring-warn ring-inset"><span className="text-sm">&ldquo;{row.proposal.quote}&rdquo;</span><span className="text-xs text-muted-foreground">{attribution(row.proposal)}</span></p> : null}
              </>
            ) : null}
            {row.flags?.length ? <Title>{t('Late and blocked')}</Title> : null}
            {row.flags?.slice(0, 3).map((flag) => (
              <div key={flag.task_id} className="text-sm">
                <p className="font-medium">{flag.title}</p>
                <p className="text-muted-foreground">{[flagDetail(flag), flag.owner].filter(Boolean).join(' · ')}</p>
              </div>
            ))}
            {row.people?.length ? <Title>{t('People')}</Title> : null}
            <div className="flex flex-wrap gap-3 text-sm">
              {row.people?.map((person) => <span key={person.id} className="inline-flex items-center gap-1.5"><Avatar name={person.name ?? ''} />{person.name}</span>)}
            </div>
          </div>
        </div>
        <footer className="flex shrink-0 justify-end gap-2 border-t border-border px-5 py-3">
          <Button variant="outline" render={<Link to={`${base}/roadmap`} />} nativeButton={false}>{t('Open roadmap')}</Button>
          {proposed ? <Button variant="outline" render={<Link to={`${base}/roadmap?milestone=${encodeURIComponent(proposed)}`} />} nativeButton={false}>{t('Review proposed date')}</Button> : null}
          <Button render={<Link to={`${base}/home`} />} nativeButton={false}>{t('Open project')}</Button>
        </footer>
      </DialogContent>
    </Dialog>
  )
}
