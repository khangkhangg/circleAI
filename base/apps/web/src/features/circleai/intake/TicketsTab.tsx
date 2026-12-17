import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { toast } from 'sonner';
import { cn } from 'cn';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useProjects } from '@/features/tasks/api/projects';
import { useWorkspace } from '@/features/workspaces/workspaceContext';
import { t } from '@/features/circleai/i18n';
import { plainFailure } from '../components/failure';
import { EmptyState, LoadFailure, Skeleton } from '../components/states';
import { SidePanel } from '../components/overlays';
import { shortDay } from '../inbox/words';
import { useDecideTicket, useTicket, useTickets, type Ticket } from './api';
import { selectClass } from './answers';

const chip = 'shrink-0 rounded-md bg-hover px-1.5 text-xs text-muted-foreground';
const KIND = () => ({ bug: t('Bug'), change: t('Change'), question: t('Question') });
const STATE = () => ({ new: t('New'), accepted: t('Accepted'), rejected: t('Rejected'), duplicate: t('Duplicate') });

function Row({ ticket, selected, onPick }: { ticket: Ticket; selected: boolean; onPick: () => void }) {
  return (
    <button
      type="button"
      id={`ticket-${ticket.id}`}
      aria-current={selected}
      onClick={onPick}
      className={cn('flex min-h-row w-full items-center gap-3 border-b border-border px-3 text-left text-sm', selected ? 'bg-selected shadow-bar' : 'hover:bg-hover')}
    >
      <span className="w-16 shrink-0 text-muted-foreground">{ticket.code}</span>
      <span className="min-w-0 flex-1 truncate font-medium">{ticket.title}</span>
      {ticket.severity ? <span className={chip}>{ticket.severity}</span> : null}
      <span className={chip}>{KIND()[ticket.kind]}</span>
      {ticket.status === 'new' ? null : <span className={chip}>{STATE()[ticket.status]}</span>}
      <span className="w-36 shrink-0 truncate text-muted-foreground">{ticket.guest ? t('{name}, guest', { name: ticket.from }) : ticket.from}</span>
      <span className="w-20 shrink-0 text-right text-muted-foreground">{shortDay(ticket.created_at)}</span>
    </button>
  );
}

function Panel({ id, others, canDecide, onClose }: { id: string; others: Ticket[]; canDecide: boolean; onClose: () => void }) {
  const { workspace } = useWorkspace();
  const ticket = useTicket(workspace.id, id);
  const decide = useDecideTicket(workspace.id);
  const [reply, setReply] = useState('');
  const run = (action: 'accept' | 'reject' | 'duplicate', body?: object) =>
    decide.mutate({ id, action, body }, { onSuccess: () => toast.success(t('Done')), onError: (error) => toast.error(plainFailure(error)) });
  const data = ticket.data;
  return (
    <SidePanel label={t('Ticket')} crumb={data?.code} onClose={onClose}>
      {!data ? <Skeleton rows={3} /> : (
        <>
          <h2 className="text-xl font-semibold">{data.title}</h2>
          <dl className="flex flex-col gap-2 text-sm">
            {([[t('From'), data.guest ? t('{name}, guest', { name: data.from }) : data.from], ...(data.email ? [[t('Email'), data.email]] : []), [t('Form'), data.form], [t('Severity'), data.severity ?? '-'], [t('Status'), STATE()[data.status]]] as [string, string][]).map(([label, value]) => (
              <div key={label} className="flex gap-3"><dt className="w-20 shrink-0 text-muted-foreground">{label}</dt><dd className="min-w-0 break-words">{value}</dd></div>
            ))}
          </dl>
          <p className="whitespace-pre-wrap text-sm">{data.description}</p>
          {data.answers.map((answer) => <p key={answer.label} className="text-sm"><span className="text-muted-foreground">{answer.label}: </span>{String(answer.value)}</p>)}
          {data.reply ? <p className="rounded-md bg-hover p-3 text-sm">{t('Reply: {reply}', { reply: data.reply })}</p> : null}
          {data.duplicate_of ? <p className="text-sm text-muted-foreground">{t('Duplicate of {code}', { code: data.duplicate_of })}</p> : null}
          {canDecide && data.status === 'new' ? (
            <>
              <label className="flex flex-col gap-1 text-sm">
                {t('Reply to {name}', { name: data.from })}
                <Textarea id="ticket-reply" value={reply} maxLength={500} placeholder={t('Required to reject.')} onChange={(event) => setReply(event.target.value)} />
              </label>
              <div className="flex flex-wrap gap-2">
                <Button id="ticket-accept" disabled={decide.isPending} onClick={() => run('accept')}>{t('Accept as task')}</Button>
                <Button variant="outline" disabled={decide.isPending || !reply.trim()} onClick={() => run('reject', { reply })}>{t('Reject with reply')}</Button>
                <select id="ticket-duplicate" aria-label={t('Duplicate of')} className={`${selectClass} w-auto`} value="" disabled={decide.isPending} onChange={(event) => event.target.value && run('duplicate', { of: event.target.value })}>
                  <option value="">{t('Duplicate of...')}</option>
                  {others.filter((other) => other.id !== id).map((other) => <option key={other.id} value={other.id}>{other.code} {other.title}</option>)}
                </select>
              </div>
              <p className="text-xs text-muted-foreground">{t('Accept makes a task with the title, description, priority and milestone filled in.')}</p>
            </>
          ) : null}
        </>
      )}
    </SidePanel>
  );
}

/** Intake-triage-1440: the Tickets tab of the Inbox. Keys J and K move, 1 accepts, 2 goes to the reply, 3 to Duplicate of. */
export function TicketsTab({ bar }: { bar: ReactNode }) {
  const { workspace } = useWorkspace();
  const tickets = useTickets(workspace.id);
  const projects = useProjects(workspace.id).data;
  const [picked, setPicked] = useState<string>();
  const list = useRef<HTMLDivElement>(null);
  if (tickets.isError) return <LoadFailure error={tickets.error} onRetry={() => void tickets.refetch()} />;
  if (!tickets.data) return <Skeleton rows={3} />;
  const { waiting, decided, can_decide: canDecide } = tickets.data;
  const all = [...waiting, ...decided];
  const selected = all.find((ticket) => ticket.id === picked);
  const move = (step: number) => {
    const next = all[Math.max(0, Math.min(all.length - 1, (selected ? all.indexOf(selected) : -1) + step))];
    if (next) { setPicked(next.id); document.getElementById(`ticket-${next.id}`)?.focus(); }
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if ((event.target as HTMLElement).closest('input, textarea, select') || event.metaKey || event.ctrlKey || event.altKey) return;
    const keys: Record<string, () => void> = {
      j: () => move(1), k: () => move(-1),
      1: () => selected && canDecide && document.getElementById('ticket-accept')?.click(),
      2: () => document.getElementById('ticket-reply')?.focus(),
      3: () => document.getElementById('ticket-duplicate')?.focus(),
    };
    if (keys[event.key]) { event.preventDefault(); keys[event.key](); }
  };
  const group = (items: Ticket[], title: string) => {
    const byProject = Map.groupBy(items, (ticket) => ticket.project_id);
    return [...byProject.entries()].map(([projectId, rows]) => (
      <section key={`${title}${projectId}`} aria-label={title}>
        <h2 className="flex items-center gap-2 px-3 py-2 text-sm font-semibold">{projects?.find((project) => project.id === projectId)?.name ?? t('No project')}<span className="text-xs font-normal text-muted-foreground">{title}</span></h2>
        {rows.map((ticket) => <Row key={ticket.id} ticket={ticket} selected={ticket.id === picked} onPick={() => setPicked(ticket.id)} />)}
      </section>
    ));
  };
  return (
    <div className="flex min-h-0 flex-1">
      <div ref={list} className="flex min-w-0 flex-1 flex-col overflow-y-auto" role="presentation" onKeyDown={onKeyDown}>
        {bar}
        {all.length ? (
          <>
            {group(waiting, t('{n} new', { n: waiting.length }))}
            {group(decided, t('Decided'))}
            <p className="px-3 py-3 text-xs text-muted-foreground">{t('Keys: J and K move, 1 accept, 2 reject, 3 duplicate.')}</p>
          </>
        ) : <EmptyState title={t('No tickets yet')} sentence={t('Tickets from your forms show here. Share the form link to get the first one.')} />}
      </div>
      {selected ? <Panel key={selected.id} id={selected.id} others={waiting} canDecide={canDecide} onClose={() => setPicked(undefined)} /> : null}
    </div>
  );
}
