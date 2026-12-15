import type { ReactNode } from 'react'
import { useParams } from 'react-router'
import { useCurrentUser } from '@/features/auth/api'
import { useProjects } from '@/features/tasks/api/projects'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { AiBadge, Breadcrumb, StatusBadge } from '../components/labels'
import { QuoteChip } from '../components/proof'
import { EmptyState, Skeleton } from '../components/states'
import { clock } from '../notes/upload'
import { useProposal } from './api'
import { Decision } from './Decision'
import { Proof } from './Proof'
import { Talk } from './Talk'
import { firstName, saidAbout, shortDay } from './words'
import { t } from '@/features/circleai/i18n'

/** TaskPage-proposed: a task that does not exist in Orbit until a person accepts it. */
export function ProposalPage({ sampleId }: { sampleId?: string }) {
  const { proposalId = sampleId } = useParams()
  const { workspace } = useWorkspace()
  const me = useCurrentUser().data?.id ?? ''
  const query = useProposal(workspace.id, proposalId)
  const projects = useProjects(workspace.id).data
  const item = query.data
  if (!item && query.isError) return <EmptyState locked title={t('You cannot see this task.')} />
  if (!item) return <Skeleton />
  const project = projects?.find((found) => found.id === item.project_id)?.name ?? t('No project')
  const due = item.due ? shortDay(item.due) : null
  const status = item.state === 'proposed' || item.state === 'declined' || item.state === 'undone' ? item.state : 'accepted'
  const fields: [string, ReactNode][] = [
    ['Status', <StatusBadge key="status" kind={status} />],
    [t('Owner'), item.owner.name ?? t('No owner')],
    [t('Due'), due ? <span key="due" className="flex flex-col">{due}{item.words ? <span className="text-sm text-muted-foreground">{item.words}: {due}</span> : null}</span> : t('No date')],
    ['Added by', item.created_at ? `AI, ${shortDay(item.created_at)}` : 'AI'],
  ]
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <header className="flex h-header shrink-0 items-center gap-3 border-b border-border px-6">
        <Breadcrumb items={[{ label: project, to: item.project_id ? `/projects/${item.project_id}/work` : '/inbox' }, { label: item.title }]} />
      </header>
      <div className="flex flex-col gap-6 p-6 lg:flex-row">
        <div className="flex min-w-0 max-w-3xl flex-1 flex-col gap-4">
          <h1 className="text-2xl font-semibold">{item.title}</h1>
          {item.state === 'proposed' ? (
            <section aria-label={t('Proposed task')} className="flex flex-col items-start gap-2 rounded-md border border-border p-3">
              <p className="flex flex-wrap items-center gap-2 font-medium">{item.mine ? t('Add a task for you') : `Add a task for ${item.owner.name ?? 'no one yet'}`}{due ? t(', due {due}', { due }) : ''}<StatusBadge kind="proposed" /></p>
              {item.quote ? <QuoteChip who={firstName(item.quote.speaker)} at={clock(item.quote.at)} text={item.quote.text} /> : null}
              {item.can_decide ? <Decision item={item} /> : null}
            </section>
          ) : null}
          <p className="flex flex-wrap items-center gap-2"><AiBadge>{t('AI proposes')}</AiBadge>{saidAbout(item, me)}</p>
          <Proof item={item} />
          <section className="flex flex-col gap-2">
            <h2 className="text-xl font-semibold">{t('Comments and activity')}</h2>
            <p className="flex flex-wrap items-center gap-2"><AiBadge />{t('AI proposed this task')}{item.note ? t(' from {title}', { title: item.note.title }) : ''}{item.created_at ? <span className="text-sm text-muted-foreground">{shortDay(item.created_at)}</span> : null}</p>
            {item.reads ? <Talk id={item.id} comments={item.comments ?? []} /> : null}
          </section>
        </div>
        <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-72 lg:border-l lg:border-border lg:pl-6">
          {fields.map(([label, value]) => <div key={label} className="flex flex-col gap-1"><span className="font-medium">{t(label)}</span><span>{value}</span></div>)}
        </aside>
      </div>
    </div>
  )
}
