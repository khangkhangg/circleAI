import { PAGE_TITLE } from '../components/PageTitle'
import { Children, Fragment, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { isMention, notificationCopy, useNotifications } from '@/features/inbox/api'
import { useNotificationRows } from '@/features/inbox/useNotificationRows'
import { useTask } from '@/features/tasks/api/tasks'
import { useProjects } from '@/features/tasks/api/projects'
import { useCurrentUser } from '@/features/auth/api'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useTeamMembers } from '@/features/workspaces/api'
import { AiBadge, Avatar, StatusBadge, Tabs } from '../components/labels'
import { GroupHeader } from '../components/lists'
import { SidePanel } from '../components/overlays'
import { QuoteChip, TranscriptLine } from '../components/proof'
import { Banner, EmptyState, Skeleton } from '../components/states'
import { CheckIcon, CloseIcon, ExternalIcon, UndoIcon } from '../shell/icons'
import { useCommand } from '@/shortcuts/useCommand'
import { focusRing } from '../shell/Sidebar'
import { clock } from '../notes/upload'
import { useClip } from '../notes/useClip'
import { Comments } from '../work/ItemPage'
import { useWork } from '../work/useWork'
import { PANEL, shortDate, statusOf } from '../work/work'
import { useWidthBelow } from '../shell/ShellFrame'
import { useRailWhile } from '../shell/panelRail'
import { useDecide, useInbox, useProposal, useReadProposalNotices, useTaskProof, type Edit, type Inbox, type Item } from './api'
import { ai } from '../work/api'
import { Decision } from './Decision'
import { DuplicateLine } from './DuplicateLine'
import { Proof } from './Proof'
import { useTickets } from '../intake/api'
import { TicketsTab } from '../intake/TicketsTab'
import { Talk } from './Talk'
import { HelpInboxRow, HelpNotices } from '../workload/HelpInboxRow'
import { useHelp } from '../workload/hooks'
import { acceptedText, dayTime, daysBetween, firstName, inPlace, restoreNote, saidAbout, sentence, shortDay } from './words'
import { t, tn } from '@/features/circleai/i18n'
import { undoEnded } from './undoEnded'
import { plainFailure } from '../components/failure'

const TABS = ['decide', 'assigned', 'mentions', 'tickets', 'applied'] as const
const PRIMARY = 'inbox-accept'

const groups = (items: Item[]) => [...Map.groupBy([...items].sort((a, b) => (b.note?.date ?? '').localeCompare(a.note?.date ?? '')), (item) => item.project_id).entries()]

function Group({ items, meta, children, before }: { items: Item[]; meta: string[]; children: ReactNode; before?: ReactNode }) {
  const { workspace } = useWorkspace()
  const [open, setOpen] = useState(true)
  const phone = useWidthBelow(768)
  const project = useProjects(workspace.id).data?.find((item) => item.id === items[0].project_id)?.name
  const notes = new Set(items.map((item) => item.note?.id))
  const several = notes.size > 1
  const source = items[0].note && !several ? [items[0].note.title, shortDay(items[0].note.date), ...meta] : [items[0].private ?? '']
  return (
    <section>
      {phone ? (
        <div className="border-b border-border p-3">
          <h2 className="font-semibold">{several ? project ?? t('No project') : items[0].note?.title ?? project ?? t('No project')}</h2>
          <p className="text-sm text-muted-foreground">{[...(items[0].note ? [project, shortDay(items[0].note.date)] : []), ...meta].filter(Boolean).join(' · ')}</p>
        </div>
      ) : <GroupHeader name={project ?? t('No project')} meta={`· ${source.join(' · ')}`} open={open} onToggle={() => setOpen(!open)} />}
      {open || phone ? <>{before}{Children.toArray(children).map((child, index) => <Fragment key={items[index]?.id ?? index}>{several && items[index]?.note && items[index].note?.id !== items[index - 1]?.note?.id ? <p className="flex min-h-8 items-center justify-between gap-3 pl-8 pr-3 text-sm text-muted-foreground"><span className="truncate">{items[index].note?.title}</span><span className="shrink-0">{shortDay(items[index].note?.date)}</span></p> : null}{child}</Fragment>)}</> : null}
    </section>
  )
}

const Chip = ({ item, onClick }: { item: Item; onClick: () => void }) => item.quote
  ? <QuoteChip who={firstName(item.quote.speaker)} at={clock(item.quote.at)} text={item.quote.text} onClick={onClick} className="self-start" />
  : <span className="text-sm text-muted-foreground">{item.private}</span>

const LoadError = ({ retry }: { retry: () => void }) => <Banner tone="error" action={<Button variant="outline" onClick={retry}>{t('Try again')}</Button>}>{t('The inbox did not load. Try again.')}</Banner>

const Facts = ({ rows }: { rows: [string, ReactNode][] }) => <dl className="flex flex-col gap-2">{rows.map(([label, value]) => <div key={label} className="flex gap-3"><dt className="w-24 shrink-0 text-muted-foreground">{t(label)}</dt><dd>{value}</dd></div>)}</dl>

function ProposalPanel({ item, onClose, onAccepted }: { item: Item; onClose: () => void; onAccepted: (edit: Edit) => void }) {
  const { workspace } = useWorkspace()
  const { data } = useProposal(workspace.id, item.id)
  const days = item.was && item.due ? daysBetween(item.was, item.due) : 0
  const clip = useClip()
  const who = item.kind === 'date_change' ? 'Only the project lead decides a milestone date.'
    : [item.mine ? 'Waits for you.' : item.owner.name ? t('Waits for {name}.', { name: item.owner.name }) : t('Has no owner.'), item.lead && !item.mine ? 'You can decide as project lead.' : ''].join(' ')
  return (
    <SidePanel label={t('Proposal')} className="flex-1" actions={<Button variant="ghost" size="icon" aria-label={t('Close panel')} className="ml-auto" onClick={onClose}><CloseIcon /></Button>} footer={<Decision key={item.id} item={item} primaryId={PRIMARY} onAccepted={onAccepted} />}>
      <p className="flex items-start gap-2"><AiBadge>{t('AI proposes')}</AiBadge><span className="min-w-0 flex-1">{who}</span></p>
      <h2 className="text-xl font-semibold">{item.kind === 'task' ? item.title : sentence(item)}</h2>
      <Proof item={item} />
      <section aria-label={t('What will change')} className="flex flex-col gap-2">
        <h3 className="text-xs font-medium text-muted-foreground">{t('What will change')}</h3>
        {item.kind === 'task'
          ? <Facts rows={[
              [t('Owner'), item.owner.name ? <span key="owner" className="flex items-center gap-2"><Avatar name={item.owner.name} />{item.owner.name}</span> : t('No owner')],
              [t('Due'), item.due ? <span key="due" className="flex flex-col"><span>{shortDay(item.due)}</span>{item.words ? <span className="text-sm text-muted-foreground">{item.words}: {shortDay(item.due)}</span> : null}</span> : t('No date')],
            ]} />
          : <>
              {days ? <p>{t('Moves')} {item.title} {t('by')} {Math.abs(days)} {Math.abs(days) === 1 ? t('day') : t('days')}{days < 0 ? t(' earlier') : ''}.</p> : null}
              {item.open_tasks === null ? null : <p>{item.open_tasks} {t('open')} {item.open_tasks === 1 ? t('task') : t('tasks')} {t('in')} {item.title}.</p>}
            </>}
      </section>
      {data?.lines.length && item.note ? (
        <section className="flex flex-col">
          <h3 className="text-sm text-muted-foreground"><Link to={`/notes/${item.note.id}`} className="text-primary underline">{item.note.title}</Link>, {shortDay(item.note.date)}</h3>
          {data.lines.map((line) => <TranscriptLine key={line.seq} at={clock(line.at)} speaker={line.speaker} text={line.text} backs={line.quoted} className={line.quoted ? 'bg-sunken' : undefined}
                onPlay={() => item.note && clip.toggle(item.note.id, line.at)} playing={clip.second(item.note?.id ?? '', line.at) !== undefined} />)}
        </section>
      ) : null}
      {item.reads ? <Talk key={item.id} id={item.id} comments={data?.comments ?? []} /> : null}
    </SidePanel>
  )
}

function useKept(listed: Item[]) {
  const [kept, setKept] = useState<Record<string, Item>>({})
  const [order, setOrder] = useState<string[]>([])
  const found = inPlace(order, listed, kept)
  if (found.order.length > order.length) setOrder(found.order)
  const keep = (item: Item) => setKept((old) => ({ ...old, [item.id]: item }))
  const drop = (id: string) => setKept((old) => Object.fromEntries(Object.entries(old).filter(([key]) => key !== id)))
  return { rows: found.rows, kept, keep, drop }
}

function Decided({ item, named, busy, onUndo, onRestore }: { item: Item; named?: boolean; busy: boolean; onUndo: () => void; onRestore: () => void }) {
  return (
    <span className="flex shrink-0 items-center gap-2">
      {item.state === 'applied' || (named && item.state === 'accepted') ? null : <StatusBadge kind={item.state === 'undone' ? 'undone' : 'accepted'} />}
      {item.state === 'undone'
        ? <Button variant="ghost" disabled={busy} onClick={onRestore}>{t('Restore')}</Button>
        : <Button variant="ghost" disabled={busy} onClick={onUndo}><UndoIcon />{busy ? t('Undoing...') : t('Undo')}</Button>}
    </span>
  )
}

function ToDecide({ bar }: { bar: ReactNode }) {
  const { workspace } = useWorkspace()
  const navigate = useNavigate()
  const phone = useWidthBelow(768)
  const inbox = useInbox(workspace.id)
  const help = useHelp(workspace.id)
  const projects = useProjects(workspace.id).data
  const projectName = (pid: string) => projects?.find((item) => item.id === pid)?.name ?? ''
  useReadProposalNotices(workspace.id, Boolean(inbox.data?.proposal_notices?.length || inbox.data?.quality_notices?.length))
  const decide = useDecide(workspace.id)
  const members = useTeamMembers(workspace.id).data ?? []
  const [params] = useSearchParams()
  const [picked, setPicked] = useState<string | null>(params.get('item'))
  const [showDeclined, setShowDeclined] = useState(false)
  const [moreNotes, setMoreNotes] = useState(false)
  const [moreDue, setMoreDue] = useState(false)
  const [live, setLive] = useState('')
  const still = useKept(inbox.data?.waiting ?? [])
  useRailWhile(Boolean(inbox.data?.waiting.length))
  const open = still.rows.filter((item) => !still.kept[item.id])
  // a panel opens on load only for the item the link names, and only when its row is in the list
  const selected = picked ? open.find((item) => item.id === picked) : undefined
  const closePanel = () => {
    if (selected) document.getElementById(`row-${selected.id}`)?.focus()
    setPicked(null)
  }
  // J and K go to the next and previous proposal, Enter to its main button, Escape closes the detail
  const move = (step: number) => {
    const next = open[Math.max(0, Math.min(open.length - 1, (selected ? open.indexOf(selected) : -1) + step))]
    if (!next) return
    setPicked(next.id)
    document.getElementById(`row-${next.id}`)?.focus()
  }
  useCommand('inbox.down', () => move(1))
  useCommand('inbox.up', () => move(-1))
  useCommand('inbox.open', () => (selected ? document.getElementById(PRIMARY)?.focus() : setPicked(open[0]?.id)))
  useCommand('inbox.close', selected ? closePanel : null)
  if (!inbox.data && inbox.isError) return <LoadError retry={() => void inbox.refetch()} />
  if (!inbox.data) return <Skeleton rows={3} />
  const { unnamed } = inbox.data
  const notices = inbox.data.proposal_notices ?? []
  const quality = inbox.data.quality_notices ?? []
  const due = inbox.data.check_ins_due ?? []
  const declined = inbox.data.declined.filter((item) => !still.kept[item.id])
  const { rows, kept } = still
  const failed = (error: Error) => toast.error(plainFailure(error))
  const nameOf = (id: string | null) => members.find((member) => member.id === id)?.name ?? 'someone'

  function onAccepted(item: Item, edit: Edit) {
    const owner = edit.person_id === undefined ? item.owner : { person_id: edit.person_id || null, name: edit.owner_name || null }
    still.keep({ ...item, state: 'accepted', title: edit.title || item.title, due: edit.due ?? item.due, owner })
    const next = open[open.indexOf(item) + 1] ?? open.find((other) => other.id !== item.id)
    setPicked(next?.id)
    setLive(item.kind === 'task' ? acceptedText(owner) : t('Accepted.'))
    // the live region is for screen readers only, and a task with no owner needs to be seen
    if (item.kind === 'task' && owner.name && !owner.person_id) toast(acceptedText(owner))
    document.getElementById(next ? `row-${next.id}` : 'inbox-list')?.focus()
  }
  function onKeyDown(event: KeyboardEvent, index: number) {
    if (event.key === 'Enter') {
      event.preventDefault()
      // the row already open hands the focus to its main button, any other row opens
      if (selected?.id === open[index]?.id) document.getElementById(PRIMARY)?.focus()
      else setPicked(open[index]?.id)
      return
    }
    const next = open[index + (event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0)]
    if (!next || next === open[index]) return
    event.preventDefault()
    setPicked(next.id)
    document.getElementById(`row-${next.id}`)?.focus()
  }
  const undo = (item: Item) => void decide.mutateAsync({ id: item.id, action: 'undo' }).then(() => still.keep({ ...item, state: 'undone' }), failed)
  const restore = (item: Item) => void decide.mutateAsync({ id: item.id, action: 'restore' }).then(() => still.drop(item.id), failed)

  const noteRows = (pid: string) => unnamed.filter((note) => (note.project_id ?? '') === pid).map((note, index, all) => index === 5 && !moreNotes ? (
    <button key="more" type="button" onClick={() => setMoreNotes(true)} className={cn('min-h-8 touch:min-h-control pl-8 pr-3 text-left text-sm text-muted-foreground hover:underline', focusRing)}>{t('Show {n} more', { n: all.length - 5 })}</button>
  ) : index > 5 && !moreNotes ? null : (
    <button key={note.note_id} type="button" onClick={() => navigate(`/notes/${note.note_id}`)} className={cn('flex min-h-8 touch:min-h-control w-full items-center gap-3 pl-8 pr-3 text-left text-sm text-muted-foreground hover:bg-hover', focusRing)}><span className="min-w-0 truncate">{t('Name')} {note.voices} {t('speakers:')} {note.title}, {note.drafts} {note.drafts === 1 ? t('draft waits') : t('drafts wait')}</span></button>
  ))
  const rowProjects = new Set(rows.map((item) => item.project_id ?? ''))
  const unnamedOnly = [...new Set(unnamed.map((note) => note.project_id ?? ''))].filter((pid) => !rowProjects.has(pid)).sort((a, b) => projectName(a).localeCompare(projectName(b)))
  return (
    <div className="flex min-h-0 flex-1">
      <div id="inbox-list" tabIndex={-1} className="flex min-w-0 flex-1 flex-col gap-2 overflow-x-hidden overflow-y-auto px-6 pb-6">
        {bar}
        {help.requests.map((request) => <HelpInboxRow key={request.id} workspaceId={workspace.id} request={request} />)}
        <HelpNotices workspaceId={workspace.id} notices={help.notices} />
        <p aria-live="polite" className="sr-only">{live}</p>
        {[...rows, ...declined].some((item) => item.sample) ? <Banner tone="warning">{t('Sample proposals. No language model is installed on this server, so these are not taken from your recording.')}</Banner> : null}
        {notices.map((notice) => (
        <button key={`notice-${notice.note_id}`} type="button" onClick={() => navigate(`/notes/${notice.note_id}`)} className={cn('min-h-row w-full rounded-md px-3 text-left text-sm text-muted-foreground hover:bg-hover', focusRing)}>
          {tn(notice.count, '{count} proposal from {title} needs your review', '{count} proposals from {title} need your review', { title: notice.title })}
        </button>
      ))}
      {quality.map((notice) => (
              <button key={`quality-${notice.project_id}-${notice.week}`} type="button" onClick={() => navigate(`/projects/${notice.project_id}/release`)} className={cn('flex min-h-row w-full flex-col items-start rounded-md px-3 py-2 text-left text-sm text-muted-foreground hover:bg-hover', focusRing)}>
                <span className="font-medium text-foreground">{notice.title}</span>
                {notice.lines.map((line) => <span key={line}>{line}</span>)}
                <span className="text-primary">{t('Open the weekly summary')}</span>
              </button>
            ))}
            {(moreDue ? due : due.slice(0, 5)).map((item) => (
          <button key={`due-${item.id}`} type="button" onClick={() => navigate(`/objectives?result=${item.id}&focus=value`)} className="min-h-row w-full rounded-md px-3 text-left text-sm text-muted-foreground hover:bg-hover">
            {t('Time to check in on {name}', { name: item.name })} · {tn(item.days, 'No check-in for {count} day', 'No check-in for {count} days')}
          </button>
        ))}
        {due.length > 5 && !moreDue ? (
          <button type="button" onClick={() => setMoreDue(true)} className={cn('min-h-row touch:min-h-control w-full rounded-md px-3 text-left text-sm text-muted-foreground hover:bg-hover hover:underline', focusRing)}>{t('Show {n} more', { n: due.length - 5 })}</button>
        ) : null}
        {unnamedOnly.map((pid) => <section key={`u${pid}`}><h2 className="px-3 pt-3 font-semibold">{projects?.find((item) => item.id === pid)?.name ?? t('No project')}</h2>{noteRows(pid)}</section>)}
      {groups(rows).sort(([, a], [, b]) => (projects?.find((item) => item.id === a[0].project_id)?.name ?? '').localeCompare(projects?.find((item) => item.id === b[0].project_id)?.name ?? '')).map(([key, items]) => {
          const today = new Date().toLocaleDateString('en-CA')
          const age = items[0].note ? daysBetween(items[0].note.date, today) : 0
          const due = items.flatMap((item) => (item.due ? [item.due] : [])).sort()[0]
          const left = due ? daysBetween(today, due) : null
          return (
            <Group key={key} items={items} before={noteRows(items[0].project_id ?? '')} meta={[...(age > 0 ? [t('waiting {age}', { age: tn(age, '{count} day', '{count} days') })] : []), ...(left === null || left < 0 ? [] : [t('first due in {left}', { left: tn(left, '{count} day', '{count} days') })])]}>
              {items.map((item) => kept[item.id] ? (
                <div key={item.id} className="flex min-h-row items-center justify-between gap-3 border-b border-border p-3">
                  <span className="min-w-0">{sentence({ ...item, state: 'proposed' })}</span>
                  <Decided item={kept[item.id]!} busy={decide.isPending && decide.variables?.id === item.id} onUndo={() => undo(item)} onRestore={() => restore(item)} />
                </div>
              ) : (
                <div key={item.id} className={cn('flex flex-col border-b border-border px-3', !phone && selected?.id === item.id ? 'bg-selected font-medium shadow-bar' : 'font-medium hover:bg-hover')}>
                  <span className="flex items-center justify-between gap-3">
                    <button id={`row-${item.id}`} type="button" aria-current={selected?.id === item.id} onClick={() => setPicked(item.id)} onKeyDown={(event) => onKeyDown(event, open.indexOf(item))} className={cn('min-h-control min-w-0 flex-1 truncate rounded-sm text-left', focusRing)}>{sentence(item)}</button>
                    <span className="flex shrink-0 items-center gap-2">
                      <StatusBadge kind="proposed" />
                      <Chip item={item} onClick={() => setPicked(item.id)} />
                    </span>
                  </span>
                  {item.guest_answer ? <span className="text-sm text-muted-foreground">{item.guest_answer.kind === 'accept' ? t('Accepted by {name} (guest)', { name: item.guest_answer.name }) : t('Declined by {name} (guest)', { name: item.guest_answer.name })}</span> : null}
                  <DuplicateLine
                  item={item}
                  busy={decide.isPending}
                  onLink={() => void decide.mutateAsync({ id: item.id, action: 'link' }).then(() => still.keep({ ...item, state: 'declined' }), failed)}
                  onCreate={() => void decide.mutateAsync({ id: item.id, action: 'accept' }).then(() => onAccepted(item, {}), failed)}
                />
                {/* Inbox-default-390: a phone decides on the row */}
                  {phone && item.can_decide ? (
                    <span className="flex gap-2">
                      <Button variant="ghost" disabled={decide.isPending} onClick={() => void decide.mutateAsync({ id: item.id, action: 'decline' }).then(() => still.keep({ ...item, state: 'declined' }), failed)}>{t('Decline')}</Button>
                      <Button variant={item.id === open[0]?.id ? 'default' : 'outline'} className="flex-1" disabled={decide.isPending} onClick={() => (item.kind === 'task' && !item.project_id ? setPicked(item.id) : void decide.mutateAsync({ id: item.id, action: 'accept' }).then(() => onAccepted(item, {}), failed))}>{item.kind === 'task' ? t('Accept task') : t('Accept change')}</Button>
                    </span>
                  ) : null}
                </div>
              ))}
            </Group>
          )
        })}
        {!rows.length && !unnamed.length && !notices.length && !due.length && !help.requests.length && !help.notices.length ? <div className="pt-6"><EmptyState title={t('Nothing needs your decision.')} action={<Button render={<Link to={'/notes/upload'} />} nativeButton={false}>{t('Record a meeting')}</Button>} /></div> : null}
        {declined.length ? (
          <section className="flex flex-col">
            <Button variant="ghost" className="self-start" aria-expanded={showDeclined} onClick={() => setShowDeclined(!showDeclined)}>{t('Declined {length} · Restore for 30 days', { length: declined.length })}</Button>
            {showDeclined ? declined.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3 border-b border-border p-3">
                <span className="flex min-w-0 flex-col items-start gap-1">
                  <span>{sentence({ ...item, state: 'proposed' })}</span>
                  <span className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                    <StatusBadge kind={item.state === 'undone' ? 'undone' : 'declined'}>{item.state === 'undone' ? undefined : t('Declined by {n1}', { n1: firstName(nameOf(item.decided_by)) })}</StatusBadge>
                    {item.state === 'declined' && item.decided_at ? restoreNote(item.decided_at, item.reason) : item.reason}
                    </span>
                </span>
                <Button variant="outline" onClick={() => decide.mutate({ id: item.id, action: 'restore' }, { onError: failed })}>{t('Restore')}</Button>
              </div>
            )) : null}
          </section>
        ) : null}
      </div>
      {selected ? <div className={cn('flex min-h-0', PANEL, !picked && 'max-panel:hidden')}><ProposalPanel item={selected} onClose={closePanel} onAccepted={(edit) => onAccepted(selected, edit)} /></div> : null}
    </div>
  )
}

function Applied({ bar }: { bar: ReactNode }) {
  const { workspace } = useWorkspace()
  const navigate = useNavigate()
  const inbox = useInbox(workspace.id, true)
  const decide = useDecide(workspace.id)
  const members = useTeamMembers(workspace.id).data ?? []
  const [more, setMore] = useState<{ items: Item[]; cursor: string | null | undefined }>({ items: [], cursor: undefined })
  const [loading, setLoading] = useState(false)
  const cursor = more.cursor === undefined ? inbox.data?.next_cursor : more.cursor
  const still = useKept([...(inbox.data?.applied ?? []), ...more.items])
  const loadMore = () => {
    if (!cursor) return
    setLoading(true)
    ai<Inbox>(`${workspace.id}/inbox?tab=applied&cursor=${cursor}`)
      .then((page) => setMore((old) => ({ items: [...old.items, ...page.applied], cursor: page.next_cursor ?? null })))
      .catch((error: Error) => toast.error(plainFailure(error)))
      .finally(() => setLoading(false))
  }
  if (!inbox.data && inbox.isError) return <LoadError retry={() => void inbox.refetch()} />
  if (!inbox.data) return <Skeleton rows={3} />
  const items = still.rows
  const failed = (error: Error) => toast.error(plainFailure(error))
  const undo = (item: Item) => void decide.mutateAsync({ id: item.id, action: 'undo' }).then(() => still.keep({ ...item, state: 'undone' }), failed)
  const restore = (item: Item) => void decide.mutateAsync({ id: item.id, action: 'restore' }).then(() => still.drop(item.id), failed)
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-6 pb-6">
      {bar}
      {items.some((item) => item.sample) ? <Banner tone="warning">{t('Sample items. No language model is installed on this server, so these are not taken from your recording.')}</Banner> : null}
      {groups(items).map(([key, group]) => (
        <Group key={key} items={group} meta={group[0].decided_at ? [t('applied at {n1}', { n1: dayTime(group[0].decided_at) })] : []}>
          {group.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-3 border-b border-border p-3">
              <span className="flex min-w-0 flex-col items-start gap-1">
                <button type="button" disabled={!item.task_id} onClick={() => navigate(`/work/${item.project_id}/${item.task_id}`)} className={cn('min-h-control rounded-sm text-left font-medium', focusRing)}>{sentence(item)}</button>
                <span className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                  {item.decided_by ? <StatusBadge kind="accepted">{t('Accepted by')} {firstName(members.find((member) => member.id === item.decided_by)?.name ?? 'someone')}</StatusBadge> : item.state === 'undone' ? null : <AiBadge>{t('Applied by AI')}</AiBadge>}
                  {item.quote ? t('Said by {n1}', { n1: firstName(item.quote.speaker) }) : null}
                </span>
                <Chip item={item} onClick={() => item.note && navigate(`/notes/${item.note.id}`)} />
              </span>
              {still.kept[item.id] || item.can_undo
                ? <Decided item={item} named busy={decide.isPending && decide.variables?.id === item.id} onUndo={() => undo(item)} onRestore={() => restore(item)} />
                : <span className="max-w-44 shrink-0 text-right text-sm text-muted-foreground">{undoEnded(item.undo_ended)}</span>}
            </div>
          ))}
        </Group>
      ))}
      {cursor ? <Button variant="outline" disabled={loading} onClick={loadMore}>{t('Load more')}</Button> : null}
      {items.length ? <p className="text-sm text-muted-foreground">{t('Undo removes a new task, or puts a date back. It ends when a person edits, starts or finishes the task.')}</p>
        : <EmptyState title={t('The AI has applied nothing yet.')} />}
    </div>
  )
}

function MentionPanel({ taskId, onClose }: { taskId: string; onClose: () => void }) {
  const { workspace } = useWorkspace()
  const task = useTask(workspace.id, taskId).data
  const work = useWork(task?.project_id ?? '')
  const proof = useTaskProof(workspace.id, taskId).data?.proposal
  const me = useCurrentUser().data?.id ?? ''
  const navigate = useNavigate()
  const actions = (
    <>
      <Button variant="ghost" className="ml-auto" disabled={!task} onClick={() => navigate(`/work/${task?.project_id}/${taskId}`)}><ExternalIcon />{t('Open as page')}</Button>
      <Button variant="ghost" size="icon" aria-label={t('Close panel')} onClick={onClose}><CloseIcon /></Button>
    </>
  )
  if (!task) return <SidePanel label={t('Task')} className="flex-1" actions={actions}><Skeleton rows={3} /></SidePanel>
  return (
    <SidePanel label={t('Task')} className="flex-1" actions={actions}>
      <h2 className="text-xl font-semibold">{task.title}</h2>
      {proof ? <><p className="flex flex-wrap items-center gap-2"><AiBadge>{t('Applied by AI')}</AiBadge>{saidAbout(proof, me)}</p><Proof item={proof} note={proof.undo_ended ?? undefined} /></> : null}
      <Facts rows={[
        ['Status', work.statuses.find((status) => status.id === task.status_id)?.name ?? statusOf(task, work.statuses)],
        [t('Owner'), work.nameOf(task) ?? t('No owner')],
        [t('Due'), shortDate(task.due_at) || t('No date')],
        [t('Milestone'), work.milestones.find((item) => item.id === task.milestone_id)?.name ?? t('No milestone')],
      ]} />
      <Comments task={task} workspaceId={workspace.id} nameOf={(id) => work.members.find((member) => member.id === id)?.name ?? 'Someone'} />
    </SidePanel>
  )
}

function Mentions({ mentions, bar, empty, help }: { bar: ReactNode; mentions: NonNullable<ReturnType<typeof useNotifications>['data']>; empty: string; help?: string }) {
  const rows = useNotificationRows(mentions)
  const [picked, setPicked] = useState<string | null>()
  const selected = picked === null ? undefined : mentions.find((item) => item.id === picked) ?? mentions.find((item) => item.task_id)
  const [cursor, setCursor] = useState<string | null>(null)
  const [ticked, setTicked] = useState<string[]>([])
  const cursorRow = mentions.find((item) => item.id === cursor)
  const closePanel = () => {
    if (selected) document.getElementById(`mention-${selected.id}`)?.focus()
    setPicked(null)
  }
  const openMention = (mention: (typeof mentions)[number]) => {
    if (!mention.task_id) {
      rows.open(mention)
      return
    }
    rows.markRead(mention)
    setPicked(mention.id)
  }
  const move = (step: number) => {
    const next = mentions[Math.max(0, Math.min(mentions.length - 1, mentions.findIndex((item) => item.id === cursor) + step))]
    if (!next) return
    setCursor(next.id)
    document.getElementById(`mention-${next.id}`)?.focus()
  }
  // E archives: the ticked rows, or the focused one, are marked read
  const archive = (ticked.length ? mentions.filter((item) => ticked.includes(item.id)) : cursorRow ? [cursorRow] : []).filter((item) => !item.read_at)
  useCommand('inbox.down', () => move(1))
  useCommand('inbox.up', () => move(-1))
  useCommand('inbox.open', cursorRow ? () => openMention(cursorRow) : null)
  useCommand('inbox.close', selected ? closePanel : null)
  useCommand('inbox.select', cursorRow ? () => setTicked((old) => (old.includes(cursorRow.id) ? old.filter((id) => id !== cursorRow.id) : [...old, cursorRow.id])) : null)
  useCommand('inbox.archive', archive.length ? () => {
    archive.forEach((item) => rows.markRead(item))
    setTicked([])
  } : null)
  return (
    <div className="flex min-h-0 flex-1">
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto px-6 pb-6">
        {bar}
        {mentions.map((mention) => {
          const actor = rows.actor(mention)?.name
          const copy = notificationCopy(mention, rows.pageTitle(mention), actor, rows.taskTitle(mention))
          return (
            <button key={mention.id} id={`mention-${mention.id}`} type="button" aria-current={selected?.id === mention.id} onClick={() => openMention(mention)}
              className={cn('flex items-start gap-3 border-b border-border p-3 text-left', focusRing, selected?.id === mention.id ? 'bg-selected shadow-bar' : 'hover:bg-hover')}>
                {ticked.includes(mention.id) ? <CheckIcon aria-label={t('Selected')} className="mt-2 size-4 shrink-0" /> : null}
              <Avatar name={actor ?? 'Someone'} />
              {mention.read_at ? null : <span role="img" aria-label={t('Unread')} className="mt-2 size-2 shrink-0 rounded-full bg-primary" />}
<span className="min-w-0 flex-1"><span className="block font-medium">{copy.title}</span><span className="block text-muted-foreground">{copy.body}</span>
{mention.comment_excerpt && ['task_commented', 'comment_mentioned'].includes(mention.kind) ? <span className="block truncate text-sm text-muted-foreground">&ldquo;{mention.comment_excerpt}&rdquo;</span> : null}</span>
              <span className="shrink-0 text-sm text-muted-foreground">{shortDay(mention.created_at)}, {dayTime(mention.created_at)}</span>
            </button>
          )
        })}
        {mentions.length ? null : <EmptyState title={empty} sentence={help} />}
      </div>
      {selected?.task_id ? <div className={cn('flex min-h-0', PANEL, !picked && 'max-panel:hidden')}><MentionPanel key={selected.task_id} taskId={selected.task_id} onClose={closePanel} /></div> : null}
    </div>
  )
}

/** Inbox-default, -applied, -declined, -date-change, -mentions and -empty: what waits for this person. */
export function InboxPage() {
  const { workspace } = useWorkspace()
  const [params, setParams] = useSearchParams()
  const tab = TABS.find((item) => item === params.get('tab')) ?? 'decide'
  const inbox = useInbox(workspace.id).data
  const notices = useNotifications(workspace.id).data ?? []
  const mentions = notices.filter(isMention)
  const tickets = useTickets(workspace.id);
  const assigned = notices.filter((item) => item.kind === 'task_assigned')
  const counted = (label: string, count: number) => (count ? `${label} ${count}` : label)
  const tabs = [
    { id: 'decide', label: counted('To decide', (inbox?.waiting.length ?? 0) + (inbox?.unnamed.length ?? 0) + (inbox?.proposal_notices?.length ?? 0) + (inbox?.check_ins_due?.length ?? 0)) },
    { id: 'assigned', label: counted(t('Assigned'), assigned.filter((item) => !item.read_at).length) },
    { id: 'mentions', label: counted('Mentions', mentions.filter((item) => !item.read_at).length) },
    { id: 'tickets', label: counted(t('Tickets'), tickets.data?.waiting?.length ?? 0) },
    { id: 'applied', label: counted(t('Applied by AI'), inbox?.applied.length ?? 0) },
  ]
  // the tabs sit in the list's column, so that the side panel starts under the header
  const bar = <div className="max-w-full min-w-0 shrink-0"><Tabs tabs={tabs} value={tab} onChange={(id) => setParams(id === 'decide' ? {} : { tab: id }, { replace: true })} /></div>
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex h-header shrink-0 items-center border-b border-border px-6"><h1 className={PAGE_TITLE}>{t('Inbox')}</h1></header>
      {tab === 'decide' ? <ToDecide bar={bar} /> : tab === 'tickets' ? <TicketsTab bar={bar} /> : tab === 'applied' ? <Applied bar={bar} /> : tab === 'assigned' ? <Mentions bar={bar} mentions={assigned} empty={t('Nothing is assigned to you.')} help={t('Tasks other people assign to you show here.')} /> : <Mentions bar={bar} mentions={mentions} empty={t('Nobody has mentioned you.')} help={t('Type @ in a doc or chat to mention someone.')} />}
    </div>
  )
}
