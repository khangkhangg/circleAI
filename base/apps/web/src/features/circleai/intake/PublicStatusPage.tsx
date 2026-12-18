import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router';
import { Button } from '@/components/ui/button';
import { t } from '@/features/circleai/i18n';
import { EmptyState, Skeleton } from '../components/states';
import { shortDate } from '../work/work';
import { publicConfirm, publicNote, publicStatus, type PublicStatus } from './api';

const WORDS = {
  new: 'Waiting for the team',
  accepted: 'Accepted, in progress',
  rejected: 'Closed, not taken on',
  duplicate: 'Closed, already reported',
} as const;

/** Intake-submitter-status-390: the page behind the link in the email. It opens by the secret token and shows no internal comment. */
export function PublicStatusPage() {
  const { token = '' } = useParams();
  const client = useQueryClient();
  const key = ['circleai', 'intake', 'status', token];
  const found = useQuery({ queryKey: key, queryFn: () => publicStatus(token), retry: false });
  const confirm = useMutation({ mutationFn: () => publicConfirm(token), onSuccess: (next) => client.setQueryData(key, next) });
  const note = useMutation({
    mutationFn: (text: string) => publicNote(token, text),
    onSuccess: () => client.invalidateQueries({ queryKey: key }),
  });

  if (found.isError) return <EmptyState title={t('This page does not exist')} sentence={t('The link may be wrong. Use the one in your email.')} />;
  if (!found.data) return <Skeleton rows={4} />;
  const ticket: PublicStatus = found.data;
  const steps = [
    { done: true, label: t('Received'), at: ticket.sent_at },
    { done: !!ticket.verified_at, label: t('Email confirmed'), at: ticket.verified_at },
    { done: ticket.status !== 'new', label: t(ticket.status === 'accepted' || ticket.status === 'new' ? 'Accepted as a task' : 'Decided'), at: ticket.decided_at },
  ];
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 p-6">
      <p className="text-sm text-muted-foreground">{ticket.form}</p>
      <h1 className="text-xl font-semibold">
        {ticket.code}, {t('sent {date}', { date: shortDate(ticket.sent_at) })}
      </h1>
      <p className="text-base">{ticket.title}</p>
      <p className="w-fit rounded-md bg-hover px-2 py-1 text-sm">{t(WORDS[ticket.status])}</p>
      {!ticket.verified_at ? (
        <div className="flex flex-col gap-2 rounded-md border border-border p-4">
          <p className="text-sm">{t('Confirm your email so the team reads your report.')}</p>
          <Button type="button" disabled={confirm.isPending} onClick={() => confirm.mutate()}>
            {t('Confirm my email')}
          </Button>
        </div>
      ) : null}
      <ol className="flex flex-col gap-2 rounded-md border border-border p-4 text-sm">
        {steps.map((step) => (
          <li key={step.label} className={step.done ? '' : 'text-muted-foreground'}>
            {step.label}
            {step.done && step.at ? `, ${shortDate(step.at)}` : ''}
          </li>
        ))}
      </ol>
      <section className="flex flex-col gap-2" aria-label={t('Replies')}>
        <h2 className="text-sm font-medium">{t('Replies')}</h2>
        {ticket.replies.length ? (
          ticket.replies.map((reply, at) => (
            <p key={at} className="text-sm">
              <span className="font-medium">{reply.mine ? t('You') : reply.author}</span>, {shortDate(reply.at)}
              <br />
              <span>{reply.body}</span>
            </p>
          ))
        ) : (
          <p className="text-sm text-muted-foreground">{t('No replies yet.')}</p>
        )}
      </section>
      {ticket.can_note ? (
        <form
          className="flex flex-col gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const text = String(new FormData(form).get('note') ?? '').trim();
            if (text) note.mutate(text, { onSuccess: () => form.reset() });
          }}
        >
          <textarea
            name="note"
            aria-label={t('Add a note')}
            maxLength={2000}
            className="min-h-20 rounded-md border border-control-edge bg-surface p-3 text-sm"
          />
          {note.error ? (
            <p role="alert" className="text-sm text-destructive">
              {note.error.message}
            </p>
          ) : null}
          <Button type="submit" variant="outline" disabled={note.isPending}>
            {t('Send note')}
          </Button>
        </form>
      ) : null}
      <p className="text-xs text-muted-foreground">
        {t('Only you can see this page, through the link in your email. Internal comments are never shown here.')}
      </p>
    </main>
  );
}
