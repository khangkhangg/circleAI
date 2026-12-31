import { useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { cn } from 'cn'
import { Button, buttonVariants } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { PropertyRow } from '@/components/ui/PropertyRow'
import { Textarea } from '@/components/ui/textarea'
import { SearchPicker } from '@/components/common/SearchPicker'
import { useMilestones } from '@/features/tasks/api/milestones'
import { useProjects } from '@/features/tasks/api/projects'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { t } from '@/features/circleai/i18n'
import { useCommand } from '@/shortcuts/useCommand'
import { plainFailure } from '../components/failure'
import { GroupHeader } from '../components/lists'
import { EmptyState, LoadFailure, Skeleton } from '../components/states'
import { PanelShell } from '@/components/ui/PanelShell'
import { useWidthBelow } from '../shell/ShellFrame'
import { DownloadIcon, WarnIcon } from '../shell/icons'
import { shortDay } from '../inbox/words'
import { useDecideTicket, useSpamAction, useTicket, useTickets, type HeldTicket, type Ticket } from './api'

const chip = 'shrink-0 rounded-md bg-sunken px-1.5 text-xs text-muted-foreground'
/** The peek beside the list: panel width on a wide window, a sheet over the list below 1100 px, full screen on a phone. */
const SHEET = 'w-panel shrink-0 border-l border-border max-sheet:fixed max-sheet:inset-y-0 max-sheet:right-0 max-sheet:z-30 max-sheet:shadow-float max-panel:inset-0 max-panel:w-full'

// only a blocker gets a tint, the other levels stay grey so the list reads quietly
const severityChip = (severity: string) =>
  cn(chip, 'inline-flex items-center gap-1', severity.toLowerCase() === 'blocker' && 'bg-danger-tint text-destructive')
const Severity = ({ value }: { value: string }) => (
  <span className={severityChip(value)}>
    {value.toLowerCase() === 'blocker' ? <WarnIcon className="size-3" /> : null}
    {value}
  </span>
)
const KIND = () => ({ bug: t('Bug'), change: t('Change'), question: t('Question') })
const STATE = () => ({ new: t('New'), accepted: t('Accepted'), rejected: t('Rejected'), duplicate: t('Duplicate') })

function Row({ ticket, selected, phone, narrow, onPick }: { ticket: Ticket; selected: boolean; phone: boolean; narrow: boolean; onPick: () => void }) {
  const severity = ticket.severity ? <Severity value={ticket.severity} /> : null
  return (
    <button
      type="button"
      id={`ticket-${ticket.id}`}
      aria-current={selected}
      onClick={onPick}
      className={cn('flex min-h-row w-full items-center gap-x-3 gap-y-1 max-sm:gap-x-2 border-b border-border px-3 text-left text-sm',  selected ? 'bg-selected shadow-bar' : 'hover:bg-hover')}
    >
      {phone ? null : <span className="w-16 shrink-0 text-muted-foreground">{ticket.code}</span>}
      <span className={cn('min-w-0 truncate font-medium max-sm:min-w-2/5', 'flex-1')}>{ticket.title}</span>
      {phone ? severity : <span className="w-24 shrink-0">{severity}</span>}
      {phone ? null : <span className={chip}>{KIND()[ticket.kind]}</span>}
      {phone || ticket.status === 'new' ? null : <span className={chip}>{STATE()[ticket.status]}</span>}
      {narrow ? null : (
        <>
          <span className="w-36 shrink-0 truncate text-muted-foreground max-sm:w-12">{ticket.guest ? t('{name}, guest', { name: ticket.from }) : ticket.from}</span>
          <span className="w-20 shrink-0 text-right text-muted-foreground max-sm:w-12">{shortDay(ticket.created_at)}</span>
        </>
      )}
    </button>
  )
}

const REASON = () => ({ honeypot: t('Hidden field filled'), links: t('Many links') }) as Record<string, string>

/** Tickets the spam checks held: no task and no email until a member releases one, and Delete removes one for good. */
function SpamList({ rows }: { rows: HeldTicket[] }) {
  const { workspace } = useWorkspace()
  const act = useSpamAction(workspace.id)
  const [asking, setAsking] = useState<string | null>(null)
  if (!rows.length) return <EmptyState title={t('No held tickets')} sentence={t('Tickets caught by the spam checks wait here until you release or delete them.')} />
  return (
    <ul className="flex flex-col">
      {rows.map((row) => (
        <li key={row.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border px-3 py-2 text-sm">
          <span className="w-16 shrink-0 text-muted-foreground">{row.code}</span>
          <span className="min-w-0 flex-1 truncate font-medium">{row.title}</span>
          <span className={chip}>{REASON()[row.held] ?? row.held}</span>
          <span className="w-40 truncate text-muted-foreground">{row.email ?? row.from}</span>
          <span className="w-20 shrink-0 text-right text-muted-foreground">{shortDay(row.created_at)}</span>
          <Button type="button" size="sm" variant="outline" disabled={act.isPending} onClick={() => act.mutate({ id: row.id, action: 'release' })}>{t('Release')}</Button>
          {asking === row.id ? (
            <>
              <Button type="button" size="sm" variant="destructive" disabled={act.isPending} onClick={() => act.mutate({ id: row.id, action: 'delete' })}>{t('Delete this ticket')}</Button>
              <Button type="button" size="sm" variant="outline" onClick={() => setAsking(null)}>{t('Cancel')}</Button>
            </>
          ) : (
            <Button type="button" size="sm" variant="outline" onClick={() => setAsking(row.id)}>{t('Delete')}</Button>
          )}
        </li>
      ))}
    </ul>
  )
}

/** Read-only because the service only changes a ticket's status through accept, reject and duplicate. */
function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <PropertyRow label={label} readOnly renderEditor={() => null}>
      {children}
    </PropertyRow>
  )
}

const hint = (key: string) => (
  <span aria-hidden className="ml-2 touch:hidden">
    <Kbd>{key}</Kbd>
  </span>
)

function Panel({ id, all, canDecide, phone, onClose, onOpen, onDecided }: {
  id: string; all: Ticket[]; canDecide: boolean; phone: boolean; onClose: () => void; onOpen: (id: string) => void; onDecided: (id: string) => void
}) {
  const { workspace } = useWorkspace()
  const navigate = useNavigate()
  const ticket = useTicket(workspace.id, id)
  const decide = useDecideTicket(workspace.id)
  const [reply, setReply] = useState('')
  const [pickOpen, setPickOpen] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const data = ticket.data
  const duplicateId = data?.duplicate_of_id
  const milestone = useMilestones(workspace.id, data?.project_id).data?.find((item) => item.id === data?.milestone_id)
  const others = data ? all.filter((other) => other.id !== id && other.project_id === data.project_id) : []
  const run = (action: 'accept' | 'reject' | 'duplicate', body?: object) => {
    const title = data?.title ?? ''
    decide.mutate({ id, action, body }, {
      onSuccess: (result) => {
        const message = { accept: t('Accepted: {title}', { title }), reject: t('Rejected: {title}', { title }), duplicate: t('Marked as duplicate: {title}', { title }) }[action]
        const project = data?.project_id
        const task = result.task_id
        toast.success(message, action === 'accept' && project && task ? { action: { label: t('Open task'), onClick: () => navigate(`/work/${project}/${task}`) } } : undefined)
        onDecided(id)
      },
      onError: (error) => toast.error(plainFailure(error)),
    })
  }
  const open = canDecide && data?.status === 'new' && !decide.isPending
  useCommand('tickets.accept', open ? () => run('accept', { reply }) : null)
  useCommand('tickets.reject', open ? () => (reply.trim() ? run('reject', { reply }) : document.getElementById('ticket-reply')?.focus()) : null)
  useCommand('tickets.duplicate', open && others.length ? () => setPickOpen(true) : null)
  // the header chip is gone, so Severity shows once, in its row
  const answers = (data?.answers ?? []).filter((answer) => ![t('Severity').toLowerCase(), 'severity'].includes(answer.label.toLowerCase()))
  return (
    <div className={`${SHEET} ${expanded ? 'xl:w-2/3' : ''}`}>
      <PanelShell label={t('Ticket')} crumb={data?.code} phone={phone} className="w-full" onClose={onClose} onExpand={() => setExpanded(!expanded)}>
        {ticket.isError ? <LoadFailure error={ticket.error} onRetry={() => void ticket.refetch()} /> : !data ? <Skeleton rows={3} /> : (
          <>
            <h2 title={data.title} className="line-clamp-2 break-words text-xl font-semibold">{data.title}</h2>
            <div className="flex flex-col">
              <Fact label={t('From')}>{data.guest ? t('{name}, guest', { name: data.from }) : data.from}</Fact>
              {data.email ? <Fact label={t('Email')}>{data.email}</Fact> : null}
              <Fact label={t('Form')}>{data.form}</Fact>
              {data.severity ? <Fact label={t('Severity')}><Severity value={data.severity} /></Fact> : null}
              <Fact label={t('Milestone')}>{milestone?.name ?? t('No milestone')}</Fact>
              <Fact label={t('Status')}>{STATE()[data.status]}</Fact>
            </div>
            <p className="whitespace-pre-wrap text-sm">{data.description}</p>
            {answers.map((answer) => <p key={answer.label} className="text-sm"><span className="text-muted-foreground">{answer.label}: </span>{String(answer.value)}</p>)}
            {data.files?.length ? (
              <ul className="flex flex-col gap-1 text-sm">
                {data.files.map((file) => (
                  <li key={file.id}>
                    <a className="text-primary underline" download href={`/ai/workspaces/${workspace.id}/intake/tickets/${id}/files/${file.id}`}>{file.name}</a>
                    <span className="text-xs text-muted-foreground"> {Math.ceil(file.size / 1024)} KB</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {data.reply ? <p className="rounded-md bg-hover p-3 text-sm">{t('Reply: {reply}', { reply: data.reply })}</p> : null}
            {data.duplicate_of && duplicateId ? <Button variant="link" className="self-start px-0" onClick={() => onOpen(duplicateId)}>{t('Duplicate of {code}', { code: data.duplicate_of })}</Button> : null}
            {canDecide && data.status === 'new' ? (
              <>
                <label className="flex flex-col gap-1 text-sm">
                  <span className="text-muted-foreground">{t('Reply to {name}', { name: data.from })}</span>
                  <Textarea id="ticket-reply" value={reply} maxLength={500} placeholder={t('Sent to the sender. Required to reject.')} onChange={(event) => setReply(event.target.value)} />
                </label>
                <div className="flex flex-wrap gap-2">
                  <Button id="ticket-accept" disabled={decide.isPending} onClick={() => run('accept', { reply })}>{t('Accept as task')}{hint('1')}</Button>
                  <Button variant="outline" disabled={decide.isPending || !reply.trim()} onClick={() => run('reject', { reply })}>{t('Reject with reply')}{hint('2')}</Button>
                  <SearchPicker
                    label={t('Duplicate of')}
                    placeholder={t('Search')}
                    emptyText={t('No matches')}
                    options={others.map((other) => ({ value: other.id, label: `${other.code} ${other.title}` }))}
                    selected={[]}
                    onSelect={(value) => run('duplicate', { of: value })}
                    open={pickOpen}
                    onOpenChange={setPickOpen}
                    trigger={<Button id="ticket-duplicate" variant="outline" disabled={decide.isPending}>{t('Duplicate of...')}{hint('3')}</Button>}
                  />
                </div>
                {reply.trim() ? null : <p className="text-xs text-muted-foreground">{t('Reply required to reject')}</p>}
                <p className="text-xs text-muted-foreground">{t('Accept makes a task with the title, description, priority and milestone filled in.')}</p>
              </>
            ) : null}
          </>
        )}
      </PanelShell>
    </div>
  )
}

/** The tab strip stays while the list loads or fails, so a person can leave Tickets. */
function Frame({ bar, children }: { bar: ReactNode; children: ReactNode }) {
  return <div className="flex min-w-0 flex-1 flex-col gap-2 overflow-y-auto px-6 pb-6">{bar}{children}</div>
}

/** Intake-triage-1440: the Tickets tab of the Inbox. J and K move, Enter and Escape open and close, 1 accepts, 2 goes to the reply, 3 picks the duplicate. */
export function TicketsTab({ bar }: { bar: ReactNode }) {
  const { workspace } = useWorkspace()
  const tickets = useTickets(workspace.id)
  if (tickets.isError) return <Frame bar={bar}><LoadFailure error={tickets.error} onRetry={() => void tickets.refetch()} /></Frame>
  if (!tickets.data) return <Frame bar={bar}><Skeleton rows={3} /></Frame>
  return <Loaded bar={bar} data={tickets.data} />
}

function TicketGroup({ name, meta, label, children }: { name: string; meta: string; label: string; children: ReactNode }) {
  const [open, setOpen] = useState(true)
  return (
    <section aria-label={label}>
      <GroupHeader name={name} meta={meta} open={open} onToggle={() => setOpen(!open)} />
      {open ? children : null}
    </section>
  )
}

function Loaded({ bar, data }: { bar: ReactNode; data: NonNullable<ReturnType<typeof useTickets>['data']> }) {
  const { workspace } = useWorkspace()
  const projects = useProjects(workspace.id).data
  const phone = useWidthBelow(768)
  const sheet = useWidthBelow(1100)
  // R4-14: the open ticket lives in the address (?ticket=), so a reload keeps it; null is "closed on purpose"
  const [params, setParams] = useSearchParams()
  const [closed, setClosed] = useState(false)
  const picked = params.get('ticket') ?? (closed ? null : undefined)
  const setPicked = (id: string | null) => {
    setClosed(id === null)
    setParams((old) => { if (id) old.set('ticket', id); else old.delete('ticket'); return old }, { replace: true })
  }
  const { waiting, decided, can_decide: canDecide } = data
  const spam = data.spam ?? []
  const [view, setView] = useState<'tickets' | 'spam'>('tickets')
  const all = [...waiting, ...decided]
  // the first ticket is open until another is picked or the panel is closed
  // below 1100 px the peek is a sheet over the list, so nothing opens until a row is tapped
  const wanted = picked ?? (sheet ? undefined : all[0]?.id)
  const selected = picked === null || wanted === undefined ? undefined : all.find((ticket) => ticket.id === wanted)
  const focusRow = (id: string) => document.getElementById(`ticket-${id}`)?.focus()
  const move = (step: number) => {
    const next = all[Math.max(0, Math.min(all.length - 1, (selected ? all.indexOf(selected) : -1) + step))]
    if (next) {
      setPicked(next.id)
      focusRow(next.id)
    }
  }
  // after a decision the next waiting ticket takes the focus, or the list when none is left
  const afterDecide = (id: string) => {
    const rest = waiting.filter((ticket) => ticket.id !== id)
    const next = rest[Math.min(waiting.findIndex((ticket) => ticket.id === id), rest.length - 1)]
    setPicked(next && !sheet ? next.id : null)
    if (next) focusRow(next.id)
    else document.getElementById('ticket-list')?.focus()
  }
  useCommand('tickets.down', () => move(1))
  useCommand('tickets.up', () => move(-1))
  useCommand('tickets.close', selected ? () => setPicked(null) : null)
  // Enter inside the list moves to Accept; the panel's own buttons keep Enter
  useCommand('tickets.open', selected && canDecide ? () => document.getElementById('ticket-accept')?.focus() : null, {
    available: () => document.activeElement?.closest('#ticket-list') != null,
  })
  const group = (items: Ticket[], title: (n: number) => string) => {
    const byProject = Map.groupBy(items, (ticket) => ticket.project_id)
    return [...byProject.entries()].map(([projectId, rows]) => {
      const name = projects?.find((project) => project.id === projectId)?.name ?? t('No project')
      return (
        <TicketGroup key={`${title(0)}${projectId}`} name={name} meta={title(rows.length)} label={`${name} ${title(rows.length)}`}>
          {rows.map((ticket) => <Row key={ticket.id} ticket={ticket} phone={phone} narrow={sheet && !phone && Boolean(selected)} selected={ticket.id === selected?.id} onPick={() => setPicked(ticket.id)} />)}
        </TicketGroup>
      )
    })
  }
  return (
    <div className="flex min-h-0 flex-1">
      <div id="ticket-list" tabIndex={-1} className="flex min-w-0 flex-1 flex-col gap-2 overflow-y-auto px-6 pb-6 outline-none">
        {bar}
        {canDecide ? <div className="pt-2"><a className={buttonVariants({ variant: 'outline', size: 'sm' })} download href={`/ai/workspaces/${workspace.id}/intake/export`}><DownloadIcon />{t('Export CSV')}</a></div> : null}
        {canDecide ? (
          <div className="flex gap-1 pt-2" role="group" aria-label={t('Ticket lists')}>
            {(['tickets', 'spam'] as const).map((id) => (
              <Button key={id} type="button" size="sm" variant={view === id ? 'secondary' : 'ghost'} aria-pressed={view === id} onClick={() => setView(id)}>
                {id === 'spam' ? t('Spam {n}', { n: spam.length }) : t('Tickets')}
              </Button>
            ))}
          </div>
        ) : null}
        {view === 'spam' ? (
          <SpamList rows={spam} />
        ) : all.length ? (
          <>
            {group(waiting, (n) => t('{n} new', { n }))}
            {group(decided, () => t('Decided'))}
          </>
        ) : <EmptyState title={t('No tickets yet')} sentence={t('Tickets from your forms show here. Share the form link to get the first one.')} />}
      </div>
      {selected && view === 'tickets' ? <Panel key={selected.id} id={selected.id} all={all} phone={phone} canDecide={canDecide} onClose={() => setPicked(null)} onOpen={setPicked} onDecided={afterDecide} /> : null}
    </div>
  )
}
