import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'
import { ProgressBar } from '../components/labels'
import { EmptyState, Skeleton } from '../components/states'
import { shortDay } from '../inbox/words'
import { shortDate } from '../work/work'

interface Shared {
  project: string; guest: string; by: string; expires_at: string; done: number; total: number
  milestones: { name: string; due: string | null; done: number; total: number }[]
  scope: { title: string; in_scope: number; moved_to: string | null }[]
  tasks: { id: string; title: string; status?: string; owner: string | null; due: string | null; quote: { text: string; speaker: string; at: number } | null }[]
  decisions: { id: string; title: string; by: string; at: string }[]
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

/** Home-guest-1024 with no sign-in: what a lead shared, read only (D11, D91). */
export function GuestPage() {
  const { token = '' } = useParams()
  const found = useQuery({
    queryKey: ['circleai', 'guest', token],
    retry: false,
    queryFn: async () => {
      const response = await fetch(`/ai/guest/${token}`)
      const body = (await response.json().catch(() => null)) as (Shared & { error?: string }) | null
      if (!response.ok || !body) throw new Error(body?.error ?? 'This page could not load.')
      return body
    },
  })
  if (found.isError) return <EmptyState title="Cannot open this page" sentence={found.error.message} locked />
  if (!found.data) return <Skeleton />
  const page = found.data
  const scope = [['In scope', 1], ['Out of scope', 0]] as const
  return (
    <main className="mx-auto flex h-screen w-full max-w-240 flex-col gap-8 overflow-y-auto p-6">
      <header>
        <h1 className="text-2xl font-semibold">{page.project}</h1>
        <p className="text-sm text-muted-foreground">Shared with {page.guest} by {page.by}. The link works until {shortDay(page.expires_at)}.</p>
      </header>
      <section aria-label="Status" className="flex flex-col gap-2">
        <p className="text-xl font-semibold">{page.done} of {page.total} tasks done{page.total ? ` (${Math.round((page.done / page.total) * 100)}%)` : ''}</p>
        {page.total ? <ProgressBar done={page.done} total={page.total} count={false} className="w-full" /> : null}
      </section>
      {page.tasks.length ? (
        <section aria-label="Tasks">
          <h2 className="text-lg font-semibold">Tasks</h2>
          {page.tasks.map((task) => (
            <div key={task.id} className="border-b border-border py-2">
              <p className="font-medium">{task.title}</p>
              <p className="text-sm text-muted-foreground">{[task.status, task.owner, task.due ? `Due ${shortDate(task.due)}` : ''].filter(Boolean).join(' · ')}</p>
              {task.quote ? <p className="text-sm">{task.quote.speaker}, {clock(task.quote.at)}: “{task.quote.text}”</p> : null}
            </div>
          ))}
        </section>
      ) : null}
      {page.milestones.length ? (
        <section aria-label="Milestones">
          <h2 className="text-lg font-semibold">Milestones</h2>
          {page.milestones.map((milestone) => (
            <p key={milestone.name} className="flex min-h-row flex-wrap items-center gap-3 border-b border-border">
              <span className="min-w-0 flex-1 font-medium">{milestone.name}</span>
              <span className="text-sm">{shortDate(milestone.due)}</span>
              <span className="text-sm tabular-nums">{milestone.done} of {milestone.total}</span>
            </p>
          ))}
        </section>
      ) : null}
      {page.scope.length ? (
        <section aria-label="Scope">
          <h2 className="text-lg font-semibold">Scope</h2>
          {scope.map(([label, inside]) => (
            <div key={label}>
              <h3 className="text-sm font-medium text-muted-foreground">{label}</h3>
              {page.scope.filter((line) => line.in_scope === inside).map((line) => (
                <p key={line.title} className="border-b border-border py-2">{line.title}{line.moved_to ? <span className="text-sm text-muted-foreground"> · Moved to {line.moved_to}</span> : null}</p>
              ))}
            </div>
          ))}
        </section>
      ) : null}
      {page.decisions.length ? (
        <section aria-label="Decisions">
          <h2 className="text-lg font-semibold">Decisions</h2>
          {page.decisions.map((decision) => (
            <p key={decision.id} className="border-b border-border py-2">{decision.title}<span className="text-sm text-muted-foreground"> · {decision.by}, {shortDay(decision.at)}</span></p>
          ))}
        </section>
      ) : null}
    </main>
  )
}
