import { useMutation, useQuery } from '@tanstack/react-query'
import { Link, useParams, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { ProgressBar, StatusBadge } from '../components/labels'
import { EmptyState, Skeleton } from '../components/states'
import { shortDay } from '../inbox/words'
import { shortDate } from '../work/work'
import { t } from '@/features/circleai/i18n'

type Quote = { text: string; speaker: string; at: number } | null
type Said = { kind: string; text: string; at: string }[]
type Task = { id: string; title: string; status?: string; owner: string | null; due: string | null; quote: Quote; replies?: Said }
type Send = (reply: { item: string; kind: 'comment' | 'accept' | 'decline'; text?: string }) => Promise<unknown>
interface Shared {
  risk?: { reason: string | null } | null
  waiting?: { id: string; title: string; due: string | null; answer: string | null; quote: Quote; replies: Said }[]
  features?: { id: string; title: string; milestone: string | null; done: number; total: number; text: string; at_risk: boolean; tasks: string[] }[]
  project: string; guest: string; by: string; expires_at: string; done: number; total: number
  milestones: { name: string; due: string | null; done: number; total: number }[]
  scope: { title: string; in_scope: number; moved_to: string | null }[]
  tasks: Task[]
  decisions: { id: string; title: string; by: string; at: string }[]
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

const Said = ({ quote }: { quote: Quote }) => (quote ? <p className="text-sm">{quote.speaker}, {clock(quote.at)}: “{quote.text}”</p> : null)

/** The guest's own comments on 1 item, and the box to add one (D143). */
function Comments({ item, title, replies = [], send }: { item: string; title: string; replies?: Said; send: Send }) {
  const post = useMutation({ mutationFn: (text: string) => send({ item, kind: 'comment', text }) })
  return (
    <div className="flex flex-col gap-1">
      {replies.filter((reply) => reply.kind === 'comment').map((reply, at) => <p key={at} className="text-sm">{t('You,')} {shortDay(reply.at)}: {reply.text}</p>)}
      <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); const form = event.currentTarget; const text = String(new FormData(form).get('text') ?? '').trim(); if (text) post.mutate(text, { onSuccess: () => form.reset() }) }}>
        <input name="text" maxLength={2000} aria-label={t('Comment on {title}', { title })} placeholder={t('Add a comment')} className="min-h-control min-w-0 flex-1 rounded-md border border-control-edge bg-surface px-2 text-sm" />
        <Button type="submit" variant="outline" disabled={post.isPending}>{t('Comment')}</Button>
      </form>
      {post.error ? <p role="alert" className="text-sm text-destructive">{post.error.message}</p> : null}
    </div>
  )
}

/** Home-guest-1024 "Waiting on you": yes or no to what the lead put in front of this guest (D3). */
function Waiting({ item, by, send }: { item: NonNullable<Shared['waiting']>[number]; by: string; send: Send }) {
  const answer = useMutation({ mutationFn: (kind: 'accept' | 'decline') => send({ item: item.id, kind }) })
  return (
    <div className="flex flex-col gap-2 border-b border-border py-2">
      <p className="font-medium">{item.title}</p>
      {item.due ? <p className="text-sm text-muted-foreground">{t('Due')} {shortDate(item.due)}</p> : null}
      <Said quote={item.quote} />
      {item.answer ? <p role="status" className="text-sm">{item.answer === 'accept' ? t('You accepted. {by} adds it to the plan.', { by }) : t('You declined.')}</p> : (
        <div className="flex gap-2">
          <Button disabled={answer.isPending} onClick={() => answer.mutate('accept')}>{t('Accept task')}</Button>
          <Button variant="ghost" disabled={answer.isPending} onClick={() => answer.mutate('decline')}>{t('Decline')}</Button>
        </div>
      )}
      {answer.error ? <p role="alert" className="text-sm text-destructive">{answer.error.message}</p> : null}
      <Comments item={item.id} title={item.title} replies={item.replies} send={send} />
    </div>
  )
}

function Tasks({ tasks, send }: { tasks: Task[]; send: Send }) {
  return tasks.map((task) => (
    <div key={task.id} className="flex flex-col gap-1 border-b border-border py-2">
      <p className="font-medium">{task.title}</p>
      <p className="text-sm text-muted-foreground">{[task.status, task.owner, task.due ? t('Due {n1}', { n1: shortDate(task.due) }) : ''].filter(Boolean).join(' · ')}</p>
      <Said quote={task.quote} />
      <Comments item={task.id} title={task.title} replies={task.replies} send={send} />
    </div>
  ))
}

/** The open forms of the shared project: the guest may file a ticket in them. */
function GuestForms({ token }: { token: string }) {
  const forms = useQuery({
    queryKey: ['circleai', 'guest', token, 'intake'],
    queryFn: async () => (await (await fetch(`/ai/guest/${token}/intake`)).json()) as { forms?: { id: string; title: string }[] },
    retry: false,
  });
  if (!forms.data?.forms?.length) return null;
  return (
    <section aria-label={t('Forms')} className="flex flex-col gap-2">
      <h2 className="text-lg font-semibold">{t('Forms')}</h2>
      {forms.data.forms.map((form) => (
        <Link key={form.id} to={`intake/${form.id}`} className="min-h-control flex items-center border-b border-border text-primary underline">
          {form.title}
        </Link>
      ))}
    </section>
  );
}

/** Home-guest-1024 with no sign-in: what a lead shared, read only (D11, D91). */
export function GuestPage() {
  const { token = '' } = useParams()
  const found = useQuery({
    queryKey: ['circleai', 'guest', token],
    retry: false,
    queryFn: async () => {
      const response = await fetch(`/ai/guest/${token}`)
      const body = (await response.json().catch(() => null)) as (Shared & { error?: string }) | null
      if (!response.ok || !body) throw new Error(body?.error ?? t('This page could not load.'))
      return body
    },
  })
  const [params] = useSearchParams()
  const send: Send = async (reply) => {
    const response = await fetch(`/ai/guest/${token}/replies`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(reply) })
    const body = (await response.json().catch(() => null)) as { error?: string } | null
    if (!response.ok) throw new Error(body?.error ?? t('Not sent. Try again.'))
    await found.refetch()
  }
  if (found.isError) return <EmptyState title={t('Cannot open this page')} sentence={found.error.message} locked />
  if (!found.data) return <Skeleton />
  const page = found.data
  const scope = [['In scope', 1], ['Out of scope', 0]] as const
  const feature = page.features?.find((item) => item.id === params.get('feature'))
  if (feature) {
    const seen = page.tasks.filter((task) => feature.tasks.includes(task.id))
    return (
      <main className="mx-auto flex h-screen w-full max-w-240 flex-col gap-6 overflow-y-auto p-6">
        <header className="flex flex-col gap-1">
          <Link to="." className="flex min-h-control items-center self-start text-sm text-primary underline">{page.project}</Link>
          {feature.milestone ? <p className="text-sm text-muted-foreground">{feature.milestone}</p> : null}
          <h1 className="flex flex-wrap items-center gap-3 text-2xl font-semibold">{feature.title}{feature.at_risk ? <StatusBadge kind="at-risk" /> : null}</h1>
          <p>{t('{done} of {total} tasks done. You see {length} of the {total2} tasks.', { done: feature.done, total: feature.total, length: seen.length, total2: feature.total })}</p>
        </header>
        <section aria-label={t('Breakdown')}><h2 className="text-lg font-semibold">{t('Breakdown')}</h2><Tasks tasks={seen} send={send} /></section>
        {feature.text ? <section aria-label={t('Doc')}><p className="whitespace-pre-wrap">{feature.text}</p></section> : null}
      </main>
    )
  }
  return (
    <main className="mx-auto flex h-screen w-full max-w-240 flex-col gap-8 overflow-y-auto p-6">
      <header>
        <h1 className="text-2xl font-semibold">{page.project}</h1>
        <p className="text-sm text-muted-foreground">{t('Shared with')} {page.guest} {t('by')} {page.by}{t('. The link works until')} {shortDay(page.expires_at)}.</p>
      </header>
      <section aria-label={t('Status')} className="flex flex-col gap-2">
        <p className="text-xl font-semibold">{page.done} {t('of')} {page.total} {t('tasks done')}{page.total ? ` (${Math.round((page.done / page.total) * 100)}%)` : ''}</p>
        {page.total ? <ProgressBar done={page.done} total={page.total} count={false} className="w-full" /> : null}
        {page.risk ? <p className="flex flex-wrap items-center gap-2"><StatusBadge kind="at-risk" />{page.risk.reason ? <span className="text-sm">{page.risk.reason}</span> : null}</p> : null}
      </section>
      {page.waiting?.length ? (
        <section aria-label={t('Waiting on you')}>
          <h2 className="text-lg font-semibold">{t('Waiting on you')}</h2>
          {page.waiting.map((item) => <Waiting key={item.id} item={item} by={page.by} send={send} />)}
        </section>
      ) : null}
      <GuestForms token={token} />
      {page.features?.length ? (
        <section aria-label={t('Features')}>
          <h2 className="text-lg font-semibold">{t('Features')}</h2>
          {page.features.map((item) => <Link key={item.id} to={`?feature=${item.id}`} className="flex min-h-row items-center gap-3 border-b border-border text-primary underline">{item.title}{item.at_risk ? <StatusBadge kind="at-risk" /> : null}</Link>)}
        </section>
      ) : null}
      {page.tasks.length ? (
        <section aria-label={t('Tasks')}>
          <h2 className="text-lg font-semibold">{t('Tasks')}</h2>
          <Tasks tasks={page.tasks} send={send} />
        </section>
      ) : null}
      {page.milestones.length ? (
        <section aria-label={t('Milestones')}>
          <h2 className="text-lg font-semibold">{t('Milestones')}</h2>
          {page.milestones.map((milestone) => (
            <p key={milestone.name} className="flex min-h-row flex-wrap items-center gap-3 border-b border-border">
              <span className="min-w-0 flex-1 font-medium">{milestone.name}</span>
              <span className="text-sm">{shortDate(milestone.due)}</span>
              <span className="text-sm tabular-nums">{t('{done} of {total}', { done: milestone.done, total: milestone.total })}</span>
            </p>
          ))}
        </section>
      ) : null}
      {page.scope.length ? (
        <section aria-label={t('Scope')}>
          <h2 className="text-lg font-semibold">{t('Scope')}</h2>
          {scope.map(([label, inside]) => (
            <div key={label}>
              <h3 className="text-sm font-medium text-muted-foreground">{t(label)}</h3>
              {page.scope.filter((line) => line.in_scope === inside).map((line) => (
                <p key={line.title} className="border-b border-border py-2">{line.title}{line.moved_to ? <span className="text-sm text-muted-foreground"> {t('· Moved to {moved_to}', { moved_to: line.moved_to })}</span> : null}</p>
              ))}
            </div>
          ))}
        </section>
      ) : null}
      {page.decisions.length ? (
        <section aria-label={t('Decisions')}>
          <h2 className="text-lg font-semibold">{t('Decisions')}</h2>
          {page.decisions.map((decision) => (
            <p key={decision.id} className="border-b border-border py-2">{decision.title}<span className="text-sm text-muted-foreground"> · {decision.by}, {shortDay(decision.at)}</span></p>
          ))}
        </section>
      ) : null}
    </main>
  )
}
