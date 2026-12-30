import { projectFlags } from './projectFlags'
import { useDeleteProject, useRestoreProject, useUpdateProject, useProjects } from '@/features/tasks/api/projects'
import { ResultRows } from './ResultRows'
import { useQueryClient } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { plainFailure } from '../components/failure'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { PanelShell } from '@/components/ui/PanelShell'
import { PropertyRow } from '@/components/ui/PropertyRow'
import { InlineEditableTitle } from '@/components/ui/InlineEditableTitle'
import { PRESS } from '@/components/ui/press'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { useIsPhone } from '@/features/chat/pages/useChatViewport'
import { LeadRow } from './LeadRow'
import { ChoiceRow } from '@/components/ui/ChoiceRow'
import { ItemMenu, copyLink } from '../components/ItemMenu'
import { PANEL_HEADING } from '../components/SectionTitle'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useCurrentUser } from '@/features/auth/api'
import { FinalFinding } from './FinalFinding'
import { ObjectivePicker, objectiveOptions } from './ObjectivePicker'
import { attribution, flagDetail, moveLine } from './panelText'
import { Avatar, ProgressBar, StatusBadge } from '../components/labels'
import { ArchiveConfirm, useCompleteProject } from './ProjectConfirms'
import { ChevronDownIcon, ChevronRightIcon, ChevronUpIcon, CopyIcon, DoneIcon, ExternalIcon, InboxIcon, LockIcon, SettingsIcon } from '../shell/icons'
import { usePlanning, useSave, type Portfolio, type ProjectFacts, type Team } from './api'
import { Comments } from './Comments'
import { Banner, ListSkeleton, LoadFailure, MissingProject } from '../components/states'
import { amount, count, day } from './words'
import { t, tn } from '@/features/circleai/i18n'

export const BADGE = { at_risk: 'at-risk', on_track: 'on-track', done: 'done' } as const

export function ProjectPanel({ row, data, period, hidden, admin, ids = [], onClose, onArchive, onPick }: {
  onArchive?: (row: ProjectFacts, archived: boolean) => void
  row: ProjectFacts
  data: Portfolio
  period: string
  hidden: boolean
  admin: boolean
  ids?: string[]; onPick?: (id: string) => void
  onClose: () => void
}) {
  const { workspace } = useWorkspace()
  const complete = useCompleteProject(workspace.id, period)
  const [confirmArchive, setConfirmArchive] = useState(false)
  const save = useSave(workspace.id)
  const me = useCurrentUser().data?.id
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const phone = useIsPhone()
  const renameProject = useUpdateProject(workspace.id, row.id)
  const deleteProject = useDeleteProject(workspace.id)
  const restoreProject = useRestoreProject(workspace.id)
  const record = useProjects(workspace.id).data?.find((project) => project.id === row.id)
  const [details, setDetails] = useState(row.can_value)
  const [confirmDelete, setConfirmDelete] = useState(false)
  // the new lead shows at once; a refused save puts the old one back
  const [pendingLead, setPendingLead] = useState<{ from?: string; id: string }>()
  // the chip shows at once: the portfolio refetch that confirms it can take many seconds
  const [pendingServes, setPendingServes] = useState<{ from: string; ids: string[] }>()
  const servedIds = row.serves.map((item) => item.id)
  const served = pendingServes && pendingServes.from === servedIds.join() ? pendingServes.ids : servedIds
  const leadId = pendingLead && pendingLead.from === row.lead?.id ? pendingLead.id : (row.lead?.id ?? '')
  const teams = usePlanning<{ teams: Team[] }>(workspace.id, 'teams').data?.teams ?? []
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['circleai'] })
  const openLink = (to: string) => () => void navigate(to)
  const link = copyLink(`/projects?project=${row.id}`)
  const copy = () => { link(); toast.success(t('Link copied')) }
  const remove = () => deleteProject.mutateAsync({ projectId: row.id, version: record?.version ?? 0 })
    .then(() => { toast.success(t('Deleted "{title}"', { title: row.name }), { action: { label: t('Undo'), onClick: () => restoreProject.mutate({ projectId: row.id, version: (record?.version ?? 0) + 1 }, { onSuccess: () => void refresh() }) } }); void refresh(); onClose() })
    .catch((error: Error) => toast.error(plainFailure(error)))
  const next = row.milestones.find((milestone) => milestone.state !== 'done' && milestone.due)
  const items = [
    { label: t('Open project'), icon: <ExternalIcon />, hint: 'O', onSelect: openLink(`/projects/${row.id}/home`) },
    ...(admin ? [{ label: t('Project settings'), icon: <SettingsIcon />, hint: 'S', onSelect: openLink(`/tasks/projects/${row.id}/settings`) }] : []),
    { label: t('Copy link'), icon: <CopyIcon />, hint: 'C', onSelect: copy },
    ...(row.can_value && !row.archived ? [{ label: row.completed ? t('Reopen project') : t('Complete project'), icon: <DoneIcon />, onSelect: () => void complete.run(row.id, row.name, !row.completed) }] : []),
    ...(row.can_value ? [{ label: row.archived ? t('Restore') : t('Archive'), icon: <InboxIcon />, hint: 'A', onSelect: () => { if (row.archived) { onArchive?.(row, false); onClose() } else setConfirmArchive(true) } }] : []),
    ...(admin ? [{ label: t('Delete'), onSelect: () => setConfirmDelete(true), danger: true }] : []),
  ]
  // J and K on the page step through these rows, so the header says where this one is
  const place = ids.indexOf(row.id)
  const step = (by: number) => { const next = ids[place + by]; if (next) onPick?.(next) }
  const field = (key: 'why' | 'value' | 'cost', label: string) => (
    <ValueRow
      key={key}
      label={label}
      value={row[key] === null ? '' : String(row[key])}
      display={key === 'why' ? row.why : row[key] === null ? null : amount(row[key], 'money')}
      readOnly={!row.can_value}
      maxLength={key === 'why' ? 120 : undefined}
      inputMode={key === 'why' ? 'text' : 'decimal'}
      onSave={(next) => save.mutateAsync({ path: `projects/${row.id}/value`, method: 'PATCH', body: { [key]: next } })}
    />
  )
  return (
    <PanelShell
      label={t('Project')}
      crumb={<span className="truncate text-sm text-muted-foreground">{t('Projects')} / {row.name}</span>}
      phone={phone}
      onClose={onClose}
      menu={<ItemMenu name={row.name} items={items} />}
      footer={<Comments key={row.id} kind="project" id={row.id} part="form" />}
      actions={
        <>
          {place >= 0 ? (
            <span className="shrink-0 whitespace-nowrap text-sm tabular-nums text-muted-foreground">
              {t('Project {n1} of {n2}', { n1: place + 1, n2: ids.length })}
            </span>
          ) : null}
          <Button variant="ghost" size="icon" className={cn(PRESS, phone && 'size-11')} aria-label={t('Previous project')} disabled={place < 1} onClick={() => step(-1)}><ChevronUpIcon /></Button><Button variant="ghost" size="icon" className={cn(PRESS, phone && 'size-11')} aria-label={t('Next project')} disabled={place < 0 || place >= ids.length - 1} onClick={() => step(1)}><ChevronDownIcon /></Button><Button variant="ghost" size="icon" className={cn(PRESS, phone && 'size-11')} aria-label={t('Copy link')} onClick={copy}><CopyIcon /></Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {admin ? (
          <InlineEditableTitle
            label={t('Name')}
            value={row.name}
            className="shrink-0 line-clamp-2 text-panel!"
            onSave={(name) => void renameProject.mutateAsync({ expected_version: record?.version ?? 0, key: record?.key ?? '', color: record?.color ?? '', name })
              .then(refresh).catch((error: Error) => toast.error(plainFailure(error)))}
          />
        ) : <h2 className="shrink-0 line-clamp-2 break-words px-1 text-panel font-semibold" title={row.name}>{row.name}</h2>}
        {row.finished ? <Banner tone="note">{t('This project is done.')}</Banner> : null}
        {row.total ? (
          <div className="flex shrink-0 flex-col gap-2">
            <p className="flex flex-wrap items-center gap-2 text-sm">
              <StatusBadge kind={row.completed ? 'completed' : BADGE[row.state]} />{row.reason}
            </p>
            {projectFlags(row, ['late', 'links']).length ? <p className="flex flex-wrap gap-x-3">{projectFlags(row, ['late', 'links'])}</p> : null}
            <ProgressBar done={row.done} total={row.total} />
          </div>
        ) : <p className="shrink-0 text-sm text-muted-foreground">{t('No tasks yet')}</p>}
        <section className="flex shrink-0 flex-col gap-1">
          <LeadRow value={leadId} readOnly={!admin} members={data.members} onChange={(id) => {
              setPendingLead({ from: row.lead?.id, id })
              save.mutate({ path: `projects/${row.id}/value`, method: 'PATCH', body: { lead_id: id || null } }, { onError: () => setPendingLead(undefined) })
            }} />
          {teams.length || row.team_id ? <ChoiceRow label={t('Team')} value={row.team_id ?? ''} readOnly={!admin} options={[['', t('No team')], ...teams.map((x) => [x.id, x.name] as [string, string])]} onChange={(id) => save.mutate({ path: `projects/${row.id}/team`, method: 'PATCH', body: { team_id: id || null } }, { onSuccess: refresh })} /> : null}
          <PropertyRow className="min-h-control!" label={t('Dates')} readOnly renderEditor={() => null}>
            <span className="inline-flex items-center gap-2" title={t('Dates follow the milestones')}>
              {row.due ? t('Due {n1}', { n1: day(row.due, true) }) : t('No due date')}<LockIcon className="size-3.5" />
            </span>
          </PropertyRow>
          {record?.private && row.people.length ? <PropertyRow className="min-h-control!" label={t('Access')} readOnly renderEditor={() => null}>{tn(row.people.length, '{n1} person', '{n1} people', { n1: row.people.length })}</PropertyRow> : null}{row.meeting ? <PropertyRow className="min-h-control" label={t('Last meeting')} readOnly renderEditor={() => null}>{row.meeting.title}, {day(row.meeting.at)}</PropertyRow> : null}
        </section>
        <section className="flex shrink-0 flex-col gap-1">
          <PropertyRow className="min-h-control! items-start" label={t('Serves')} readOnly renderEditor={() => null}><ObjectivePicker
            disabled={!row.can_value}
            selected={served}
            options={objectiveOptions(data, row, me, period)}
            onChange={(ids) => {
                setPendingServes({ from: servedIds.join(), ids })
                save.mutate({ path: `projects/${row.id}/serves`, method: 'PATCH', body: { period, objective_ids: ids } }, { onError: () => setPendingServes(undefined) })
              }}
          /></PropertyRow>
          {row.serves.length ? <h3 className={PANEL_HEADING}>{t('Key results')}</h3> : null}
          {row.serves.map((item) => {
            const goal = data.objectives.find((objective) => objective.id === item.id)
            return (
              <div key={item.id} className="flex flex-col gap-1 text-sm">
                <p className="font-medium">{item.name}{goal ? <span className="font-normal text-muted-foreground"> {t('{n1} of {n2} key results on track', { n1: goal.on_track, n2: goal.results })}</span> : null}</p>
                <ResultRows results={item.key_results} />
                
              </div>
            )
          })}
          {row.serves.length ? <Link to={`/objectives?period=${period}`} className="self-start text-primary underline outline-none focus-visible:shadow-focus touch:inline-flex touch:min-h-11 touch:items-center">{t('Open objectives')}</Link> : null}
        </section>
        {row.proposal ? (
          <section className="flex shrink-0 flex-col gap-1">
            <h3 className={PANEL_HEADING}>{t('Proposed date')}</h3>
            <p className="text-sm">{moveLine(row.proposal)}</p>
            {row.proposal.quote ? (
              <p className="grid gap-1 rounded-md bg-sunken px-3 py-2 ring-2 ring-warn ring-inset">
                <span className="text-sm">&ldquo;{row.proposal.quote}&rdquo;</span>
                <span className="text-xs text-muted-foreground">{attribution(row.proposal)}</span>
              </p>
            ) : null}
          </section>
        ) : null}
        {row.flags?.length ? (
          <section className="flex shrink-0 flex-col gap-1">
            <h3 className={PANEL_HEADING}>{t('Late and blocked')}</h3>
            {row.flags.slice(0, 3).map((flag) => (
              <div key={flag.task_id} className="text-sm">
                <p className="font-medium">{flag.title}</p>
                <p className="text-muted-foreground">{[flagDetail(flag), flag.owner].filter(Boolean).join(' · ')}</p>
              </div>
            ))}
            {row.flags_total > (row.flags?.length ?? 0) ? <p className="text-sm text-muted-foreground">{t('and {more} more', { more: row.flags_total - row.flags.length })}</p> : null}
          </section>
        ) : null}
        <FinalFinding finding={row.finding} projectId={row.id} period={period} panel />
        <section className="flex shrink-0 flex-col gap-1">
            <PropertyRow className="min-h-control!" label={t('Milestones')} readOnly renderEditor={() => null}><span className="flex min-w-0 flex-wrap items-center gap-x-2"><span className="min-w-0">{next ? tn(row.milestones.length, '{n1} milestone, next {name}, {date}', '{n1} milestones, next {name}, {date}', { n1: row.milestones.length, name: next.name, date: day(next.due ?? '') }) : tn(row.milestones.length, '{n1} milestone, none left', '{n1} milestones, none left', { n1: row.milestones.length })}</span><Link to={`/projects/${row.id}/roadmap`} className="shrink-0 text-primary underline outline-none focus-visible:shadow-focus touch:inline-flex touch:min-h-11 touch:items-center">{t('Open roadmap')}</Link></span></PropertyRow>{row.proposal ? <div className="pt-1"><Button variant="outline" render={<Link to={`/inbox/${row.proposal.id}`} />} nativeButton={false}>{t('Review proposed date')}</Button></div> : null}
        </section>
        <section className="flex shrink-0 flex-col gap-1">
            <h3 className={PANEL_HEADING}>{t('People')}</h3>
            {row.people.map((person) => <p key={person.id} className="flex items-center gap-2 text-sm"><Avatar name={person.name ?? ''} />{person.name}</p>)}
          {row.people.length ? null : <p className="text-sm text-muted-foreground">{t('No one yet')}</p>}
          </section>
        {row.can_value ? (
          <section className="flex shrink-0 flex-col gap-1">
            <button
              type="button"
              aria-expanded={details}
              onClick={() => setDetails(!details)}
              className={cn(PANEL_HEADING, 'flex min-h-control items-center gap-1 rounded-md px-1 text-left outline-none hover:bg-hover focus-visible:shadow-focus')}
            >
              {details ? <ChevronDownIcon className="size-4" /> : <ChevronRightIcon className="size-4" />}{t('Details')}
            </button>
            {details ? (
              <>
                {row.feeds.length ? <PropertyRow className="min-h-control!" label={t('Feeds')} readOnly renderEditor={() => null}>{count(row.feeds.length, 'key result')}: {row.feeds.join(', ')}</PropertyRow> : null}
                {(data.total_projects ?? data.projects.length) > 1 ? <PropertyRow className="min-h-control!" label={t('Rank')} readOnly renderEditor={() => null}>{t('{rank} of {length}', { rank: row.rank, length: data.total_projects ?? data.projects.length })}</PropertyRow> : null}
                {row.money && !hidden ? (
                  <>
                    {field('why', t('Why it matters'))}
                    {field('value', t('Value'))}
                    {field('cost', t('Cost'))}
                    {row.roi === null ? null : <PropertyRow className="min-h-control!" label={t('Expected ROI')} readOnly renderEditor={() => null}>{row.roi}%</PropertyRow>}
                  </>
                ) : null}
                {row.typed_by && row.typed_at ? <p className="text-sm text-muted-foreground">{t('Value minus cost, over cost. Typed by')} {row.typed_by} {t('on')} {day(row.typed_at)}.</p> : null}
              </>
            ) : null}
          </section>
        ) : null}
        <Comments key={row.id} kind="project" id={row.id} part="list" />
      </div>
      {complete.dialog}
      <ArchiveConfirm name={row.name} open={confirmArchive} onOpenChange={setConfirmArchive} onConfirm={() => { onArchive?.(row, true); onClose() }} />
      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('Delete this project?')}</AlertDialogTitle>
            <AlertDialogDescription>{t('This removes {name} and its tasks for good.', { name: row.name })}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('Cancel')}</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => void remove()}>{t('Delete')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PanelShell>
  )
}

/** Borderless value row: Enter or blur saves, Escape puts the old text back. */
function ValueRow({ label, value, display, readOnly, maxLength, inputMode, onSave }: {
  label: string
  value: string
  display: ReactNode
  readOnly: boolean
  maxLength?: number
  inputMode: 'text' | 'decimal'
  onSave: (next: string) => Promise<unknown>
}) {
  const [text, setText] = useState(value)
  return (
    <PropertyRow
      className="min-h-control!"
      label={label}
      readOnly={readOnly}
      onSave={() => (text === value ? false : onSave(text))}
      onCancel={() => setText(value)}
      renderEditor={() => (
        <input
          aria-label={label}
          autoFocus
          maxLength={maxLength}
          inputMode={inputMode}
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="h-control w-full rounded-md border border-border bg-transparent px-2 text-sm outline-none focus-visible:shadow-focus"
        />
      )}
    >
      {display || <span className="text-muted-foreground">{t('Not set')}</span>}
    </PropertyRow>
  )
}

/** An address for a project that is gone or hidden: the panel opens and says so. */
export function ProjectPanelMissing({ onClose }: { onClose: () => void }) {
  const phone = useIsPhone()
  return (
    <PanelShell label={t('Project')} crumb={<span className="truncate text-sm text-muted-foreground">{t('Projects')}</span>} phone={phone} onClose={onClose}>
      <MissingProject />
    </PanelShell>
  )
}

/** The panel of a deep link while the list is still loading or has failed. */
export function ProjectPanelPending({ onClose, error, onRetry }: { onClose: () => void; error?: Error; onRetry?: () => void }) {
  const phone = useIsPhone()
  return (
    <PanelShell label={t('Project')} crumb={<span className="truncate text-sm text-muted-foreground">{t('Projects')}</span>} phone={phone} onClose={onClose}>
      {error ? <LoadFailure error={error} onRetry={onRetry ?? (() => {})} /> : <ListSkeleton rows={5} />}
    </PanelShell>
  )
}
