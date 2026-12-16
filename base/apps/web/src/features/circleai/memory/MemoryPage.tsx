import { plainFailure } from '@/features/circleai/components/failure'
import { useMutation, useQuery } from '@tanstack/react-query'
import { SectionTitle } from '../components/SectionTitle'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { MemoryLine } from '../components/more'
import { SidePanel } from '../components/overlays'
import { Banner, EmptyState, Skeleton } from '../components/states'
import { dayTime, shortDay } from '../inbox/words'
import { useRailWhile } from '../shell/panelRail'
import { ai } from '../work/api'
import { PANEL } from '../work/work'
import { t, lazy } from '@/features/circleai/i18n'

interface Source { id: string; title: string; link: string; at: string; private: boolean }
export interface MemoryRow { kind: string; count: number; detail: string | null; last: string | null; sources: Source[] }
export interface Memory { rows: MemoryRow[]; ai: 'on' | 'off' | 'no_model'; waiting: string[]; unreadable: { title: string; at: string | null }[]; newest: string | null; recordings: string }
export interface Question { id: string; question: string; at: string; state: string; sources: number; kind?: string; sent_by?: string | null }

const KINDS: Record<string, string> = lazy(() => ({ answer: 'Answer', research: 'Research', suggest: t('Suggestions'), draft: 'Draft' }))
export const when = (at: string | null) => (at ? `${shortDay(at)}, ${dayTime(at)}` : '')

const LEFT_OUT = lazy(() => ([
  [t('Notes private to other people'), 'A 1:1 is read only for its 2 people. A voice memo that is not shared is read only for its author. This page does not count them.'],
  [t('Other projects'), t('Each project has its own memory. An answer here never reads another project.')],
  [t('Sound'), t('Memory reads the transcript. The proof clip plays from the source until the audio timer removes it.')],
  [t('Answers from Ask'), 'An answer is not a source. A doc saved from an answer joins memory only through the paragraphs a person edited.'],
]))
const GRID = 'memory-row grid w-full grid-cols-(--memory-columns) items-center gap-3 border-b border-border px-2 py-2 text-left'

/** Memory-default and -ai-off boards: what this reader's memory of 1 project reads. With the AI off it also lists the saved answers (Ask-ai-off). */
export function MemoryPage({ saved, bare }: { saved?: Question[]; bare?: boolean }) {
  const { projectId = '' } = useParams()
  const { workspace } = useWorkspace()
  const found = useQuery({ queryKey: ['circleai', 'memory', workspace.id, projectId], queryFn: () => ai<Memory>(`${workspace.id}/projects/${projectId}/memory`), retry: false })
  const [picked, setPicked] = useState<string>()
  const [hidden, setHidden] = useState(false)
  useRailWhile(Boolean(picked))
  if (found.isError) {
    return /cannot see|Not found/.test(found.error.message)
      ? <EmptyState locked title={t('You cannot see this project\'s memory.')} action={workspace.role === 'guest' ? undefined : <AskForAccess path={`${workspace.id}/projects/${projectId}`} />} />
      : <Banner tone="error" action={<Button variant="outline" onClick={() => void found.refetch()}>{t('Try again')}</Button>}>{t('Memory could not load. Your changes are safe.')}</Banner>
  }
  if (!found.data) return <Skeleton />
  const { rows, ai: state, waiting, unreadable, newest, recordings } = found.data
  if (!waiting.length && !unreadable.length && !saved?.length && rows.every((row) => !row.count)) {
    return <EmptyState title={t('Nothing to remember yet')} sentence={t('Notes, docs, tasks and decisions join the memory as you add them.')} />
  }
  const change = newest ? t('The newest change in memory is from {n1}.', { n1: when(newest) }) : ''
  const open = rows.find((row) => row.kind === picked)
  return (
    <div className="flex min-h-0 min-w-0 flex-1">
      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto p-6">
        <div className="memory-list flex max-w-180 flex-col gap-4">
          <div role="status">
            {state !== 'on'
              ? <MemoryLine className="flex-wrap" state="off" title={state === 'off' ? t('AI is off.') : t('No model is set.')} detail={t('Search finds words in everything below. Nothing is sent to a model. {change}', { change })} />
              : unreadable.length
                ? <MemoryLine className="flex-wrap" state="failed" title={`${unreadable.length === 1 ? '1 doc' : t('{length} docs', { length: unreadable.length })} could not be read: ${unreadable.map((item) => item.title).join(', ')}.`} detail={t('Answers use the version of {n1}.', { n1: when(unreadable[0]!.at) })} />
                : <MemoryLine className="flex-wrap" state={waiting.length ? 'names' : 'ok'} title={waiting.length ? `Memory is up to date, except ${waiting.length === 1 ? '1 recording that waits' : t('{length} recordings that wait', { length: waiting.length })} for names.` : t('Memory is up to date.')} note={t('Checked today at {n1}.', { n1: dayTime(new Date(found.dataUpdatedAt).toISOString()) })} detail={t('{change} The memory is kept on this server, with the notes it was read from.', { change })} />}
            {unreadable.length ? <Button variant="outline" onClick={() => void found.refetch()}>{t('Try again')}</Button> : null}
            {waiting.length && state === 'on' ? <Button variant="outline" nativeButton={false} render={<Link to={`/notes/${waiting[0]}`} />}>{t('Name the voices')}</Button> : null}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {bare && state !== 'on' ? null : <SectionTitle>{state === 'on' ? t('In memory for you') : t('Search covers')}</SectionTitle>}
            <span className="ml-auto flex min-h-control items-center gap-2 text-sm"><Switch aria-label={t('Hide my private items')} checked={hidden} onCheckedChange={setHidden} />{t('Hide my private items')}</span>
          </div>
          <div>
            <p className={`${GRID} bg-sunken text-xs font-medium text-muted-foreground`}><span>{t('Kind')}</span><span>{t('Count')}</span><span>{t('Last change read')}</span></p>
            {rows.map((row) => (
              <button key={row.kind} type="button" className={`${GRID} min-h-row text-sm hover:bg-hover`} onClick={() => setPicked(row.kind)}>
                <span>{row.kind}{row.detail ? <span className="block text-muted-foreground">{row.detail}</span> : null}</span>
                <span className="tabular-nums">{row.count}</span>
                <span className="text-muted-foreground tabular-nums">{when(row.last)}</span>
              </button>
            ))}
          </div>
          {state === 'on' ? null : <p className="text-sm text-muted-foreground">{recordings}</p>}
          {saved?.length ? <SavedAnswers projectId={projectId} questions={saved} /> : null}
          <section className="flex flex-col">
            <SectionTitle>{t('Left out')}</SectionTitle>
            {LEFT_OUT.map(([name, why]) => (
              <p key={name} className="border-b border-border px-3 py-2 text-sm"><span className="block text-base font-medium">{name}</span><span className="text-muted-foreground">{why}</span></p>
            ))}
          </section>
        </div>
      </div>
      {open ? (
        <div className={`flex min-h-0 flex-col bg-surface ${PANEL}`}>
          <SidePanel label={`${open.kind} ${open.count}`} className="w-full" actions={<Button variant="ghost" className="ml-auto" onClick={() => setPicked(undefined)}>{t('Close panel')}</Button>}>
            {open.sources.map((source) => (
              <p key={source.id} className="flex min-h-row items-center gap-3 border-b border-border text-sm">
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{hidden && source.private ? t('Private to you') : source.title}</span>
                  <span className="text-muted-foreground">{when(source.at)}</span>
                </span>
                <Link className="flex min-h-control items-center text-primary underline" to={source.link}>{t('Open')}</Link>
              </p>
            ))}
          {open.sources.length < open.count ? <p className="px-3 py-2 text-sm text-muted-foreground">{t('Showing {n1} of {n2}.', { n1: open.sources.length, n2: open.count })}</p> : null}
        </SidePanel>
        </div>
      ) : null}
    </div>
  )
}

/** D232: the secondary button of a no-access screen. */
function AskForAccess({ path }: { path: string }) {
  const send = useMutation({ mutationFn: () => ai<{ sent: boolean }>(`${path}/access-request`, 'POST', {}) })
  if (send.data) return <p role="status" className="text-sm">{send.data.sent ? t('The workspace owner and admins were emailed.') : t('No email was sent. Ask the workspace owner to add you.')}</p>
  return (
    <>
      <Button variant="outline" disabled={send.isPending} onClick={() => send.mutate()}>{t('Ask for access')}</Button>
      {send.error ? <p role="alert" className="text-sm text-destructive">{plainFailure(send.error)}</p> : null}
    </>
  )
}

export function SavedAnswers({ projectId, questions }: { projectId: string; questions: Question[] }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-xl font-semibold">{t('Saved answers {length}', { length: questions.length })}</h2>
      <p className="text-sm text-muted-foreground">{t('Read only. AI is off, so no new question can be asked.')}</p>
      <Questions projectId={projectId} questions={questions} />
    </section>
  )
}

export function Questions({ projectId, questions }: { projectId: string; questions: Question[] }) {
  const grid = 'grid grid-cols-(--question-columns) items-center gap-3 border-b border-border px-2'
  return (
    <div>
      <p className={`${grid} bg-sunken py-2 text-xs font-medium text-muted-foreground`}><span>{t('Kind')}</span><span>{t('Question')}</span><span>{t('Sources')}</span><span>{t('When')}</span></p>
      {questions.map((item) => (
        <Link key={item.id} to={`/projects/${projectId}/ask/${item.id}`} className={`${grid} min-h-row text-sm hover:bg-hover`}>
          <span className="text-muted-foreground">{t(KINDS[item.kind ?? 'answer'])}</span>
          <span className="min-w-0 truncate">{item.question}</span>
          <span className="tabular-nums">{item.sources}</span>
          <span className="text-muted-foreground tabular-nums">{when(item.at)}</span>
        </Link>
      ))}
    </div>
  )
}
