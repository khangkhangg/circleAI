import { t } from '@/features/circleai/i18n'
import { Avatar, ProgressBar, StatusBadge } from '../components/labels'
import type { ProjectFacts } from './api'
import { flagCounts } from './filters'
import { attribution } from './panelText'
import { day } from './words'

export const CARD = 384 // w-96

/** Left edge of the card: where it wants to sit, pulled back to fit inside the visible width. */
export const placeCard = (want: number, visible: number) => (visible ? Math.max(0, Math.min(want, visible - CARD)) : want)

const BADGE = { at_risk: 'at-risk', on_track: 'on-track', done: 'done' } as const

/** The words on the "N late, N blocked" pill; empty at 0. */
export const flagText = (row: ProjectFacts) => {
  const { late, blocked } = flagCounts(row)
  return [late ? t('{n1} late', { n1: late }) : '', blocked ? t('{n1} blocked', { n1: blocked }) : ''].filter(Boolean).join(', ')
}

const Line = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex gap-3 text-sm"><dt className="w-20 shrink-0 text-muted-foreground">{label}</dt><dd className="min-w-0 flex-1">{children}</dd></div>
)

/** A card for the row the pointer rests on or focus is on. The same facts are in the side panel on click. */
export function ProjectCard({ row, top, left }: { row: ProjectFacts; top: number; left: number }) {
  const next = row.milestones.find((milestone) => milestone.total === 0 || milestone.done < milestone.total)
  return (
    <div id="project-card" role="tooltip" style={{ top, left }} className="pointer-events-none absolute z-10 flex w-96 flex-col gap-2 rounded-md border border-border bg-surface p-4 shadow-md">
      <p className="flex items-center gap-2 font-semibold"><span className="truncate">{row.name}</span><StatusBadge kind={BADGE[row.state]} /></p>
      <ProgressBar done={row.done} total={row.total} />
      <dl className="flex flex-col gap-1">
        <Line label={t('Lead')}>{row.lead ? <span className="inline-flex items-center gap-1.5"><Avatar name={row.lead.name ?? ""} />{row.lead.name}</span> : t('No lead')}</Line>
        <Line label={t('Dates')}>{row.start ? `${day(row.start)} - ` : ''}{row.due ? day(row.due) : t('No due date')}</Line>
        {next ? <Line label={t('Next')}>{next.name}{next.due ? `, ${day(next.due)}` : ''}</Line> : null}
        {flagText(row) ? <Line label={t('Late')}>{flagText(row)}</Line> : null}
        <Line label={t('Serves')}>{row.serves.length ? row.serves.map((item) => item.name).join(', ') : t('No objective')}</Line>
        {row.meeting ? <Line label={t('Meeting')}>{row.meeting.title}, {day(row.meeting.at)}</Line> : null}
      </dl>
      {row.proposal?.quote ? (
        <p className="grid gap-1 rounded-md bg-sunken px-3 py-2 ring-2 ring-warn ring-inset">
          <span className="text-sm">&ldquo;{row.proposal.quote}&rdquo;</span>
          <span className="text-xs text-muted-foreground">{attribution(row.proposal)}</span>
        </p>
      ) : null}
      <p className="border-t border-border pt-2 text-xs text-muted-foreground">{t('Select the row for details and actions.')}</p>
    </div>
  )
}

/** Only a mouse hovers. A tap opens the panel, which holds the same facts. */
export const finePointer = (pointerType: string, media: (query: string) => { matches: boolean } = (query) => window.matchMedia?.(query) ?? { matches: true }) =>
  pointerType === 'mouse' && media('(hover: hover) and (pointer: fine)').matches
