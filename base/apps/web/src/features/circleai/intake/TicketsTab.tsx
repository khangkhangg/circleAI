import { useEffect, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { cn } from 'cn';
import { Button, buttonVariants } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useMilestones } from '@/features/tasks/api/milestones';
import { useProjects } from '@/features/tasks/api/projects';
import { useWorkspace } from '@/features/workspaces/workspaceContext';
import { t } from '@/features/circleai/i18n';
import { plainFailure } from '../components/failure';
import { EmptyState, LoadFailure, Skeleton } from '../components/states';
import { PanelShell } from '@/components/ui/PanelShell'
import { useWidthBelow } from '../shell/ShellFrame'
import { DownloadIcon } from '../shell/icons';
import { shortDay } from '../inbox/words';
import { useDecideTicket, useTicket, useTickets, type Ticket } from './api';
import { selectClass } from './answers';

const chip = 'shrink-0 rounded-md bg-hover px-1.5 text-xs text-muted-foreground';
// blocker and high are red, medium is amber, low stays grey, as on the board
/** The peek beside the list: panel width on a wide window, a sheet over the list below 1100 px, full screen on a phone. */
const SHEET = 'w-panel shrink-0 border-l border-border max-sheet:fixed max-sheet:inset-y-0 max-sheet:right-0 max-sheet:z-30 max-sheet:shadow-float max-panel:inset-0 max-panel:w-full'

const severityChip = (severity: string) => cn(chip, { blocker: 'bg-danger-tint text-destructive', high: 'bg-danger-tint text-destructive', medium: 'bg-warn-tint text-warn' }[severity.toLowerCase()]);
const KIND = () => ({ bug: t('Bug'), change: t('Change'), question: t('Question') });
const STATE = () => ({ new: t('New'), accepted: t('Accepted'), rejected: t('Rejected'), duplicate: t('Duplicate') });

function Row({ ticket, selected, phone, onPick }: { ticket: Ticket; selected: boolean; phone: boolean; onPick: () => void }) {
  return (
    <button
      type="button"
      id={`ticket-${ticket.id}`}
      aria-current={selected}
      onClick={onPick}
      className={cn('flex min-h-row w-full items-center gap-x-3 gap-y-1 border-b border-border px-3 text-left text-sm', phone && 'flex-wrap py-2', selected ? 'bg-selected shadow-bar' : 'hover:bg-hover')}
    >
      <span className="w-16 shrink-0 text-muted-foreground">{ticket.code}</span>
      <span className={cn('min-w-0 truncate font-medium', phone ? 'order-first w-full' : 'flex-1')}>{ticket.title}</span>
      {ticket.severity ? <span className={severityChip(ticket.severity)}>{ticket.severity}</span> : null}
      <span className={chip}>{KIND()[ticket.kind]}</span>
      {ticket.status === 'new' ? null : <span className={chip}>{STATE()[ticket.status]}</span>}
      <span className="w-36 shrink-0 truncate text-muted-foreground">{ticket.guest ? t('{name}, guest', { name: ticket.from }) : ticket.from}</span>
      <span className="w-20 shrink-0 text-right text-muted-foreground">{shortDay(ticket.created_at)}</span>
    </button>
  );
}

function Panel({ id, all, canDecide, phone, onClose, onOpen }: { id: string; all: Ticket[]; canDecide: boolean; phone: boolean; onClose: () => void; onOpen: (id: string) => void }) {
  const { workspace } = useWorkspace();
  const ticket = useTicket(workspace.id, id);
  const decide = useDecideTicket(workspace.id);
  const [reply, setReply] = useState('');
  const run = (action: 'accept' | 'reject' | 'duplicate', body?: object) =>
    decide.mutate({ id, action, body }, { onSuccess: () => toast.success(t('Done')), onError: (error) => toast.error(plainFailure(error)) });
  const data = ticket.data;
  const milestone = useMilestones(workspace.id, data?.project_id).data?.find((item) => item.id === data?.milestone_id);
  return (
    <div className={SHEET}><PanelShell label={t('Ticket')} crumb={data?.code} phone={phone} className="w-full" onClose={onClose}>
      {ticket.isError ? <LoadFailure error={ticket.error} onRetry={() => void ticket.refetch()} /> : !data ? <Skeleton rows={3} /> : (
        <>
          <h2 className="text-xl font-semibold">{data.title}</h2>
          <dl className="flex flex-col gap-2 text-sm">
            {([[t('From'), data.guest ? t('{name}, guest', { name: data.from }) : data.from], ...(data.email ? [[t('Email'), data.email]] : []), [t('Form'), data.form], [t('Severity'), data.severity ? <span key="chip" className={severityChip(data.severity)}>{data.severity}</span> : '-'], [t('Milestone'), milestone?.name ?? '-'], [t('Status'), STATE()[data.status]]] as [string, ReactNode][]).map(([label, value]) => (
              <div key={label} className="flex gap-3"><dt className="w-20 shrink-0 text-muted-foreground">{label}</dt><dd className="min-w-0 break-words">{value}</dd></div>
            ))}
          </dl>
          <p className="whitespace-pre-wrap text-sm">{data.description}</p>
          {data.answers.map((answer) => <p key={answer.label} className="text-sm"><span className="text-muted-foreground">{answer.label}: </span>{String(answer.value)}</p>)}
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
          {data.duplicate_of && data.duplicate_of_id ? <Button variant="link" className="self-start px-0" onClick={() => onOpen(data.duplicate_of_id!)}>{t('Duplicate of {code}', { code: data.duplicate_of })}</Button> : null}
          {canDecide && data.status === 'new' ? (
            <>
              <label className="flex flex-col gap-1 text-sm">
                {t('Reply to {name}', { name: data.from })}
                <Textarea id="ticket-reply" value={reply} maxLength={500} placeholder={t('Sent to the sender. Required to reject.')} onChange={(event) => setReply(event.target.value)} />
              </label>
              <div className="flex flex-wrap gap-2">
                <Button id="ticket-accept" disabled={decide.isPending} onClick={() => run('accept', { reply })}>{t('Accept as task')}</Button>
                <Button variant="outline" disabled={decide.isPending || !reply.trim()} onClick={() => run('reject', { reply })}>{t('Reject with reply')}</Button>
                <select id="ticket-duplicate" aria-label={t('Duplicate of')} className={`${selectClass} w-auto`} value="" disabled={decide.isPending} onChange={(event) => event.target.value && run('duplicate', { of: event.target.value })}>
                  <option value="">{t('Duplicate of...')}</option>
                  {all.filter((other) => other.id !== id && other.project_id === data.project_id).map((other) => <option key={other.id} value={other.id}>{other.code} {other.title}</option>)}
                </select>
              </div>
              <p className="text-xs text-muted-foreground">{t('Accept makes a task with the title, description, priority and milestone filled in.')}</p>
            </>
          ) : null}
        </>
      )}
    </PanelShell></div>
  );
}

/** Intake-triage-1440: the Tickets tab of the Inbox. Keys J and K move, 1 accepts, 2 goes to the reply, 3 to Duplicate of. */
export function TicketsTab({ bar }: { bar: ReactNode }) {
  const { workspace } = useWorkspace();
  const tickets = useTickets(workspace.id);
  if (tickets.isError) return <LoadFailure error={tickets.error} onRetry={() => void tickets.refetch()} />;
  if (!tickets.data) return <Skeleton rows={3} />;
  return <Loaded bar={bar} data={tickets.data} />;
}

function Loaded({ bar, data }: { bar: ReactNode; data: NonNullable<ReturnType<typeof useTickets>['data']> }) {
  const { workspace } = useWorkspace();
  const projects = useProjects(workspace.id).data;
  const phone = useWidthBelow(768);
  const sheet = useWidthBelow(1100);
  const [picked, setPicked] = useState<string | null>();
  const { waiting, decided, can_decide: canDecide } = data;
  const all = [...waiting, ...decided];
  // the first ticket is open until another is picked or the panel is closed
  // below 1100 px the peek is a sheet over the list, so nothing opens until a row is tapped
  const wanted = picked ?? (sheet ? undefined : all[0]?.id);
  const selected = picked === null || wanted === undefined ? undefined : all.find((ticket) => ticket.id === wanted);
  const move = (step: number) => {
    const next = all[Math.max(0, Math.min(all.length - 1, (selected ? all.indexOf(selected) : -1) + step))];
    if (next) { setPicked(next.id); document.getElementById(`ticket-${next.id}`)?.focus(); }
  };
  const onKey = (event: globalThis.KeyboardEvent) => {
    if ((event.target as HTMLElement).closest('input, textarea, select') || event.metaKey || event.ctrlKey || event.altKey) return;
    const keys: Record<string, () => void> = {
      j: () => move(1), k: () => move(-1),
      1: () => selected && canDecide && document.getElementById('ticket-accept')?.click(),
      2: () => document.getElementById('ticket-reply')?.focus(),
      3: () => document.getElementById('ticket-duplicate')?.focus(),
    };
    if (keys[event.key]) { event.preventDefault(); keys[event.key](); }
  };
  // the keys work from the page, so J and K need no click first
  useEffect(() => {
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });
  const group = (items: Ticket[], title: (n: number) => string) => {
    const byProject = Map.groupBy(items, (ticket) => ticket.project_id);
    return [...byProject.entries()].map(([projectId, rows]) => (
      <section key={`${title(0)}${projectId}`} aria-label={title(rows.length)}>
        <h2 className="flex items-center gap-2 px-3 py-2 text-sm font-semibold">{projects?.find((project) => project.id === projectId)?.name ?? t('No project')}<span className="text-xs font-normal text-muted-foreground">{title(rows.length)}</span></h2>
        {rows.map((ticket) => <Row key={ticket.id} ticket={ticket} phone={phone} selected={ticket.id === selected?.id} onPick={() => setPicked(ticket.id)} />)}
      </section>
    ));
  };
  return (
    <div className="flex min-h-0 flex-1">
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        {bar}
        {canDecide ? (
          <div className="px-3 pt-2"><a className={buttonVariants({ variant: 'outline', size: 'sm' })} download href={`/ai/workspaces/${workspace.id}/intake/export`}><DownloadIcon />{t('Export CSV')}</a></div>
        ) : null}
        {all.length ? (
          <>
            {group(waiting, (n) => t('{n} new', { n }))}
            {group(decided, () => t('Decided'))}
            <p className="px-3 py-3 text-xs text-muted-foreground">{t('Keys: J and K move, 1 accept, 2 reject, 3 duplicate.')}</p>
          </>
        ) : <EmptyState title={t('No tickets yet')} sentence={t('Tickets from your forms show here. Share the form link to get the first one.')} />}
      </div>
      {selected ? <Panel key={selected.id} id={selected.id} all={all} phone={phone} canDecide={canDecide} onClose={() => setPicked(null)} onOpen={setPicked} /> : null}
    </div>
  );
}
