import { OfflineBanner } from '../notes/OfflineBanner'
import { useVoice } from '../notes/voice'
import { AskMic } from './AskMic'
import { SECTION_TITLE } from '../components/SectionTitle'
import { plainFailure } from '@/features/circleai/components/failure'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useCurrentUser } from '@/features/auth/api'
import { useProjects } from '@/features/tasks/api/projects'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { Answer, AskInput, HowMade } from '../components/more'
import { ProofBlock } from '../components/proof'
import { ChevronRightIcon } from '../shell/icons'
import { Banner, EmptyState, LoadFailure, PageLoading, isMissing, MissingProject } from '../components/states'
import { PageTitle } from '../components/PageTitle'
import { dayTime, shortDay } from '../inbox/words'
import { MemoryPage, Questions, when, type Question } from '../memory/MemoryPage'
import { useClip } from '../notes/useClip'
import { clock } from '../notes/upload'
import { AnswerMore, PutInDoc, StartRows, SuggestedQuestions, Written } from './AskExtras'
import { SearchHits, type Hit } from './AskSearch'
import { download } from '../components/download'
import { ai } from '../work/api'
import { t, tn } from '@/features/circleai/i18n'

export interface Source { n: number; kind: string; title: string; link: string; at: string; private: string | null; note_id: string | null; text: string | null; speaker: string | null; start: number | null }
export interface Answered {
  id: string; project_id: string; question: string; at: string; state: 'writing' | 'done' | 'weak' | 'nothing' | 'failed' | 'stopped'; kind: 'answer' | 'research' | 'suggest' | 'draft'; target: string | null; sent_by: string | null; ai: 'on' | 'off' | 'no_model'
  sentences: { text: string; sources: number[]; at: number; heading?: string; title?: string; gap?: boolean; task_id?: string; declined?: boolean }[]; sources: Source[]; read: number; used: number; removed: number; deleted: number; seconds: number | null; remote: boolean; typical: number | null
}

const were = (count: number, why: string) => t('{count} removed, because {word} {why}.', { count: tn(count, '{count} sentence was', '{count} sentences were'), word: (count === 1 ? t('its source was') : t('their sources were')), why })

/** Ask-list: the question box and your earlier questions. With the AI off or no model, the memory page stands in (Ask-ai-off). */
export function AskPage() {
  const { projectId = '' } = useParams()
  const { workspace } = useWorkspace()
  const navigate = useNavigate()
  const path = `${workspace.id}/projects/${projectId}/asks`
  const project = useProjects(workspace.id).data?.find((item) => item.id === projectId)?.name ?? ''
  const found = useQuery({ queryKey: ['circleai', 'asks', path], queryFn: () => ai<{ questions: Question[]; ai: Answered['ai'] }>(path), retry: false })
  const send = useMutation({ mutationFn: (body: object) => ai<{ id: string }>(path, 'POST', body), onSuccess: (made) => navigate(`/projects/${projectId}/ask/${made.id}`, { replace: true }) })
  // the palette hands its words over in the history state, so a question never shows in an address
  const handed = (useLocation().state as { q?: string } | null)?.q
  const sent = useRef(false)
  // no model: the same box searches the project's memory
  const [params, setParams] = useSearchParams()
  const [typed, setTyped] = useState(params.get('q') ?? '')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  // the question lives in ?q= so a reload or a shared link keeps it; typing writes it after 300 ms
  const keep = (value: string, wait = 300) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setParams((old) => { const next = new URLSearchParams(old); if (value.trim()) next.set('q', value.trim()); else next.delete('q'); return next }, { replace: true }), wait)
  }
  const kinds = useQuery({ queryKey: ['circleai', 'memory', workspace.id, projectId], queryFn: () => ai<{ rows: { kind: string; count: number }[] }>(`${workspace.id}/projects/${projectId}/memory`), retry: false })
  const hits = useQuery({ queryKey: ['circleai', 'ask-search', workspace.id, projectId, typed], queryFn: () => ai<{ hits: Hit[] }>(`${workspace.id}/projects/${projectId}/search?q=${encodeURIComponent(typed)}`), enabled: typed.length > 0, retry: false })
  useEffect(() => {
    if (handed && found.data?.ai === 'on' && !sent.current) { sent.current = true; send.mutate({ question: handed }) }
  }, [handed, found.data?.ai, send])
  const voice = useVoice()
  const mic = voice.speech ? <AskMic projectId={projectId} onText={(question) => send.mutate({ question })} /> : undefined
  if (isMissing(found.error)) return <MissingProject />
  if (found.isError) return <LoadFailure error={found.error as Error} onRetry={() => void found.refetch()} />
  if (!found.data) return <PageLoading title={t('Ask')} />
  if (found.data.ai !== 'on') {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
          <div className="flex max-w-240 flex-col gap-4 px-6 pt-6">
            <PageTitle>{t('Ask')}</PageTitle>
            <Banner tone="note" action={<Link className="text-primary hover:underline" to="/settings/ai">{t('Open AI models')}</Link>}>{t('No AI model set up: searching what the team already recorded. Add a model in Settings, AI models for answers.')}</Banner>
            <SuggestedQuestions onAsk={setTyped} words={(kinds.data?.rows ?? []).filter((row) => row.count > 0).map((row) => row.kind).slice(0, 3)} />
            <SearchHits query={typed} hits={hits.data?.hits} loading={hits.isFetching} error={hits.error} onRetry={() => void hits.refetch()} />
          </div>
          {(kinds.data?.rows ?? []).some((row) => row.count > 0) ? (
          <details className="group shrink-0 border-t border-border px-6" open={Boolean(typed) && !hits.isFetching && hits.data?.hits.length === 0}>
            <summary className="flex min-h-control cursor-pointer list-none items-center gap-2 text-sm font-medium text-muted-foreground">
              <ChevronRightIcon className="group-open:rotate-90" />
              {t('What search covers')}
            </summary>
            <MemoryPage bare saved={found.data.questions} />
          </details>
        ) : null}
        </div>
        <div className="shrink-0 border-t border-border bg-background px-6 py-3">
          <AskInput extra={mic} placeholder={t('Search what the team recorded')} scope={project} initial={typed} onType={keep} onAsk={(question) => { if (question.trim()) { setTyped(question.trim()); keep(question, 0) } }} />
        </div>
      </div>
    )
  }

  const count = found.data.questions.length
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto p-6">
        <div className="flex max-w-240 flex-col gap-4">
          <PageTitle>{t('Ask')}</PageTitle>
            {count ? <h2 className={SECTION_TITLE}>{t('Your questions {length}', { length: count })}</h2> : null}
          <SuggestedQuestions onAsk={(question) => send.mutate({ question })} disabled={send.isPending} />
          <StartRows projectId={projectId} onStart={send.mutate} />
          {count ? <Questions projectId={projectId} questions={found.data.questions} /> : <EmptyState art title={t('Ask your first question')} sentence={t('CircleAI answers from this project\'s notes, docs, tasks and decisions, and shows where each sentence comes from.')} />}
        </div>
      </div>
      <div className="flex shrink-0 flex-col gap-2 border-t border-border bg-background px-6 py-3">
        {send.error ? <p role="alert" className="text-sm text-destructive">{plainFailure(send.error)}</p> : null}
        <AskInput extra={mic} placeholder={t('Ask about this project')} scope={project} disabled={send.isPending} onAsk={(question) => { if (question.trim()) send.mutate({ question }) }} />
      </div>
    </div>
  )
}

/** Ask-answer, -sources-first, -check-failed, -error and -audience-check. */
export function AnswerPage() {
  const { projectId = '', questionId = '' } = useParams()
  const { workspace } = useWorkspace()
  const user = useCurrentUser().data
  const navigate = useNavigate()
  const path = `${workspace.id}/asks/${questionId}`
  const found = useQuery({
    queryKey: ['circleai', 'ask', path], queryFn: () => ai<Answered>(path), retry: false,
    refetchInterval: (query) => (query.state.data?.state === 'writing' ? 3000 : false),
  })
  const project = useProjects(workspace.id).data?.find((item) => item.id === projectId)?.name ?? ''
  const clip = useClip()
  const [open, setOpen] = useState<number>()
  const [check, setCheck] = useState<string>()
  const again = useMutation({ mutationFn: () => ai(`${path}/retry`, 'POST', {}), onSuccess: () => found.refetch() })
  const follow = useMutation({ mutationFn: (question: string) => ai<{ id: string }>(`${workspace.id}/projects/${projectId}/asks`, 'POST', { question }), onSuccess: (made) => navigate(`/projects/${projectId}/ask/${made.id}`) })
  const stop = useMutation({ mutationFn: () => ai(`${path}/stop`, 'POST', {}), onSuccess: () => found.refetch() })
  const deeper = useMutation({ mutationFn: () => ai<{ id: string }>(`${path}/deeper`, 'POST', {}), onSuccess: (made) => navigate(`/projects/${projectId}/ask/${made.id}`) })
  const remove = useMutation({ mutationFn: () => ai(path, 'DELETE'), onSuccess: () => navigate(`/projects/${projectId}/ask`) })
  const sourceList = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/ai/workspaces/${path}/sources`, { credentials: 'same-origin' })
      if (!response.ok) throw new Error(t('The source list could not be built. Try again.'))
      download('sources.csv', await response.blob())
    },
  })
  const save = useMutation({
    mutationFn: (rewrite: boolean) => ai<{ check?: string; doc_id?: string }>(`${path}/doc`, 'POST', { rewrite }),
    onSuccess: (made) => { if (made.doc_id) navigate(`/docs/${made.doc_id}`); else setCheck(made.check) },
  })
  if (found.isError) return <LoadFailure error={found.error as Error} onRetry={() => void found.refetch()} />
  if (!found.data) return <PageLoading title={t('Ask')} />
  const answer = found.data
  const shown = open ?? answer.sources[0]?.n
  const place = answer.remote ? t('Written by the remote model. {read} passages left this server.', { read: answer.read }) : t('Written on this server.')
  const note = [
    answer.removed ? were(answer.removed, 'not found') : '',
    answer.deleted ? were(answer.deleted, 'deleted') : '',
  ].filter(Boolean).join(' ')
  const sources = (
    <section aria-label={t('Sources')} className="flex flex-col">
      <h2 className={`py-2 ${SECTION_TITLE}`}>{t('Sources {length}', { length: answer.sources.length })}</h2>
      {answer.sources.map((source) => {
        const said = source.speaker ? `${source.speaker}, ${shortDay(source.at)}` : source.title
        return (
          <div key={source.n} className="flex flex-col gap-2 border-b border-border py-2">
            <button type="button" aria-expanded={shown === source.n} className="flex min-h-control items-start gap-2 text-left text-sm" onClick={() => setOpen(source.n)}>
              <span className="tabular-nums">{source.n}</span>
              <span className="min-w-0 flex-1">
                <span className="block">{said}</span>
                <span className="block truncate text-muted-foreground">{source.text === null ? t('Changed since this answer') : `"${source.text}"`}</span>
              </span>
              <span className="text-muted-foreground">{source.speaker ? t('Quote') : source.kind}</span>
            </button>
            {shown !== source.n || source.text === null ? null : source.note_id && source.start !== null ? (
              <ProofBlock
                quote={{ text: source.text, speaker: source.speaker ?? '', said: `${shortDay(source.at)}, ${clock(source.start)}`, meeting: source.title }}
                playing={clip.second(source.note_id, source.start) !== undefined} played={clip.second(source.note_id, source.start)}
                onPlay={() => clip.toggle(source.note_id!, source.start!, 10)} onOpen={() => navigate(source.link)}
              />
            ) : <><p className="text-sm">{source.text}</p><Link className="flex min-h-control items-center text-sm text-primary hover:underline" to={source.link}>{t('Open')}</Link></>}
            {source.private ? <p className="text-sm text-muted-foreground">{source.private === 'a private 1:1' ? t('Private 1:1. Only its 2 people can see this.') : t('Private voice memo. Only you can see this.')}</p> : null}
          </div>
        )
      })}
    </section>
  )
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto xl:flex-row xl:overflow-hidden">
      <OfflineBanner />
      <div className="flex min-w-0 flex-col gap-4 p-6 xl:flex-1 xl:overflow-y-auto">
        <div>
          <h1 className="text-xl font-semibold">{answer.question}</h1>
          <p className="text-sm text-muted-foreground">{t('Asked by you')} {shortDay(answer.at)} {t('at')} {dayTime(answer.at)}{t('. Only you can see this.')}{answer.sent_by ? t(' Sent by {sent_by}.', { sent_by: answer.sent_by }) : ''}</p>
          <AnswerMore path={path} onDelete={() => remove.mutate()} />
        </div>
        {answer.state === 'failed' ? (
          <Banner tone="error" action={answer.ai === 'on' ? <Button variant="outline" disabled={again.isPending} onClick={() => again.mutate()}>{t('Try again')}</Button> : undefined}>{t('The language model did not answer. Your question is kept.')}</Banner>
        ) : null}
        {answer.state === 'writing' ? <Answer line={`Writing the answer.${answer.typical ? t(' The last jobs of this kind took {n1} seconds here.', { n1: Math.round(answer.typical) }) : ''}`} sentences={[]} /> : null}
        {answer.state === 'writing' ? <Button variant="outline" className="self-start" disabled={stop.isPending} onClick={() => stop.mutate()}>{t('Stop')}</Button> : null}
        {answer.state === 'stopped' ? <Banner tone="error" action={answer.ai === 'on' ? <Button variant="outline" disabled={again.isPending} onClick={() => again.mutate()}>{t('Ask again')}</Button> : undefined}>{t('Stopped')}</Banner> : null}
        {answer.state === 'nothing' ? <p className="text-lg">{t('Nothing in this project\'s memory answers that.')}</p> : null}
        {answer.state === 'weak' ? (
          <Answer line={place} sentences={[{ text: t('Not enough in this project\'s memory to answer.') }]} note={t('The search found these sources. No sentence was written from them.')} />
        ) : null}
        {answer.state === 'done' ? (
          <div className="flex flex-col gap-2">
            <p className="text-sm text-muted-foreground">{t('Answer by AI. From this project\'s memory. {place}', { place })}</p>
            <Written answer={answer} path={path} shown={shown} onSource={setOpen} onChange={() => void found.refetch()} />
            {note ? <p className="text-sm text-muted-foreground">{note}</p> : null}
          </div>
        ) : null}
        {answer.state === 'done' || answer.state === 'weak' ? (
          <HowMade summary={`${answer.state === 'weak' ? t('{read} sources found, none used', { read: answer.read }) : t('{read} pieces of text read, {used} used', { read: answer.read, used: answer.used })}${answer.seconds === null ? '' : t(', {n1} seconds', { n1: Math.round(answer.seconds) })}, ${answer.remote ? 'by the remote model' : 'on this server'}`} rows={[]} />
        ) : null}
        {answer.state === 'done' && answer.kind === 'answer' && answer.ai === 'on' ? <Button variant="outline" className="self-start" disabled={deeper.isPending} onClick={() => deeper.mutate()}>{t('Go deeper')}</Button> : null}
        {deeper.error ? <p role="alert" className="text-sm text-destructive">{plainFailure(deeper.error)}</p> : null}
        {answer.state === 'done' && answer.kind === 'draft' && answer.target ? <PutInDoc answer={answer} path={path} asker={user?.display_name ?? 'you'} /> : null}
        {answer.state === 'done' && answer.sentences.length ? <Button variant="ghost" className="self-start" disabled={save.isPending} onClick={() => save.mutate(false)}>{t('Save as doc')}</Button> : null}
        {save.error ? <p role="alert" className="text-sm text-destructive">{plainFailure(save.error)}</p> : null}
        {answer.ai === 'on' ? <AskInput placeholder={t('Ask a follow-up')} scope={project} disabled={follow.isPending} onAsk={(question) => { if (question.trim()) follow.mutate(question) }} /> : null}
        {follow.error ? <p role="alert" className="text-sm text-destructive">{plainFailure(follow.error)}</p> : null}
      </div>
      {answer.sources.length ? (
        <aside className="shrink-0 px-6 pb-6 xl:w-panel xl:overflow-y-auto xl:border-l xl:border-border xl:px-4">
          {sources}
        <Button variant="outline" disabled={sourceList.isPending} onClick={() => sourceList.mutate()}>{t('Download the source list')}</Button>
        {sourceList.error ? <p role="alert" className="text-sm text-destructive">{plainFailure(sourceList.error)}</p> : null}
          <p className="py-2 text-sm text-muted-foreground">{t('Memory was checked at')} {when(new Date(found.dataUpdatedAt).toISOString())}.</p>
        </aside>
      ) : null}
      {check ? (
        <Dialog open onOpenChange={(still) => { if (!still) setCheck(undefined) }}>
          <DialogContent>
            <DialogHeader><DialogTitle>{t('Save as a doc for the team?')}</DialogTitle></DialogHeader>
            <p className="text-sm">{t('This answer used {check}. It will be written again for the team without it.', { check })}</p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setCheck(undefined)}>{t('Cancel')}</Button>
              <Button autoFocus disabled={save.isPending} onClick={() => save.mutate(true)}>{t('Write it again without it')}</Button>
            </div>
            {save.error ? <p role="alert" className="text-sm text-destructive">{plainFailure(save.error)}</p> : null}
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  )
}
