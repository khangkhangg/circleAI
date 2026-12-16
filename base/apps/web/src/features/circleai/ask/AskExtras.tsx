import { plainFailure } from '@/features/circleai/components/failure'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useTeamMembers } from '@/features/workspaces/api'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { SourceChip } from '../components/more'
import { MoreIcon } from '../shell/icons'
import { DOC_TEMPLATES } from '../templates/builtin'
import { useWork } from '../work/useWork'
import { ai } from '../work/api'
import type { Answered } from './AskPage'
import { t } from '@/features/circleai/i18n'
import { SECTION_TITLE } from '../components/SectionTitle'

const STATUS = ['Progress', 'Waiting on you', 'Next', 'Decided this week', 'Proposed change'] // D227
const PRD = DOC_TEMPLATES.find((item) => item.name.startsWith('Product requirements'))?.headings ?? []

/** The start rows of Ask-list: research, suggested work and drafts. */
export function StartRows({ projectId, onStart }: { projectId: string; onStart: (body: object) => void }) {
  const [words, setWords] = useState<'research' | 'suggest'>()
  const work = useWork(projectId)
  const features = work.all.filter((task) => work.featureIds.has(task.id))
  const row = 'min-h-row w-full justify-start'
  return (
    <div className="flex flex-col gap-1">
      <Button variant="ghost" className={row} onClick={() => setWords('research')}>{t('Research a question')}</Button>
      <Button variant="ghost" className={row} onClick={() => setWords('suggest')}>{t('Suggest work')}</Button>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" className={row}>{t('Draft from a template')}</Button>} />
        <DropdownMenuContent>
          <DropdownMenuItem onClick={() => onStart({ kind: 'draft', question: 'Status update', headings: STATUS })}>{t('Status update')}</DropdownMenuItem>
          {features.map((feature) => <DropdownMenuItem key={feature.id} onClick={() => onStart({ kind: 'draft', question: `PRD for ${feature.title}`, headings: PRD, target: feature.id })}>{t('PRD for {title}', { title: feature.title })}</DropdownMenuItem>)}
        </DropdownMenuContent>
      </DropdownMenu>
      {words ? (
        <Dialog open onOpenChange={(still) => { if (!still) setWords(undefined) }}>
          <DialogContent>
            <DialogHeader><DialogTitle>{words === 'research' ? t('Research a question') : t('Suggest work')}</DialogTitle></DialogHeader>
            <form className="flex flex-col gap-3" onSubmit={(event) => { event.preventDefault(); const question = String(new FormData(event.currentTarget).get('q') ?? '').trim(); if (question || words === 'suggest') { onStart({ kind: words, question }); setWords(undefined) } }}>
              <input name="q" autoFocus className="min-h-control rounded-md border border-control-edge bg-surface px-2" aria-label={words === 'research' ? t('Question') : t('Goal')} placeholder={words === 'research' ? t('Question') : t('Goal. Empty means the current milestone')} />
              <Button type="submit" className="self-end">{t('Ask')}</Button>
            </form>
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  )
}

/** The sentences of an answer, research, draft or list of suggestions. */
export function Written({ answer, path, shown, onSource, onChange }: { answer: Answered; path: string; shown?: number; onSource: (n: number) => void; onChange: () => void }) {
  const decide = useMutation({ mutationFn: ({ action, at }: { action: 'accept' | 'decline'; at: number }) => ai(`${path}/${action}`, 'POST', { n: at }), onSuccess: onChange })
  const chips = (sources: number[]) => sources.map((n) => <SourceChip key={n} n={n} open={shown === n} onClick={() => onSource(n)} />)
  const gaps = answer.sentences.filter((sentence) => sentence.gap)
  return (
    <>
      {answer.sentences.filter((sentence) => !sentence.gap).map((sentence, place, all) => (
        <div key={place} className="flex flex-col gap-1">
          {sentence.heading && sentence.heading !== all[place - 1]?.heading ? <h2 className={`pt-2 ${SECTION_TITLE}`}>{sentence.heading}</h2> : null}
          {sentence.title ? <p className="text-lg font-medium">{sentence.title}</p> : null}
          <p className="text-lg">{sentence.text}{chips(sentence.sources)}</p>
          {!sentence.title ? null : sentence.task_id ? <Link className="flex min-h-control items-center text-sm text-primary hover:underline" to={`/work/${answer.project_id}/${sentence.task_id}`}>{t('Open the task')}</Link>
            : sentence.declined ? <p className="text-sm text-muted-foreground">{t('Declined')}</p>
              : <div className="flex gap-2">
                  <Button variant="outline" disabled={decide.isPending} onClick={() => decide.mutate({ action: 'accept', at: sentence.at })}>{t('Accept task')}</Button>
                  <Button variant="ghost" disabled={decide.isPending} onClick={() => decide.mutate({ action: 'decline', at: sentence.at })}>{t('Decline')}</Button>
                </div>}
        </div>
      ))}
      {gaps.length ? <section><h2 className={`pt-2 ${SECTION_TITLE}`}>{t('What the material does not say')}</h2>{gaps.map((gap) => <p key={gap.text} className="text-base">{gap.text}</p>)}</section> : null}
      {decide.error ? <p role="alert" className="text-sm text-destructive">{plainFailure(decide.error)}</p> : null}
    </>
  )
}

/** "Put in the doc of <feature>": the draft shows first, and enters the doc on "Keep" only (D169). */
export function PutInDoc({ answer, path, asker }: { answer: Answered; path: string; asker: string }) {
  const navigate = useNavigate()
  const work = useWork(answer.project_id)
  const feature = work.all.find((task) => task.id === answer.target)
  const [seen, setSeen] = useState<{ draft?: string; check?: string; rewrite?: boolean }>()
  const put = useMutation({
    mutationFn: (body: { keep?: boolean; rewrite?: boolean }) => ai<{ draft?: string; check?: string; task_id?: string }>(`${path}/put`, 'POST', body),
    onSuccess: (made, body) => { if (body.keep && !made.check) navigate(`/work/${answer.project_id}/${answer.target}`); else setSeen({ ...made, rewrite: body.rewrite }) },
  })
  if (!feature) return null
  return (
    <>
      <Button variant="outline" className="self-start" disabled={put.isPending} onClick={() => put.mutate({})}>{t('Put in the doc of {title}', { title: feature.title })}</Button>
      {put.error && !seen ? <p role="alert" className="text-sm text-destructive">{plainFailure(put.error)}</p> : null}
      {seen ? (
        <Dialog open onOpenChange={(still) => { if (!still) setSeen(undefined) }}>
          <DialogContent>
            <DialogHeader><DialogTitle>{seen.check ? t('Put in the doc?') : t('Draft by AI, asked by {asker}', { asker })}</DialogTitle></DialogHeader>
            {seen.check ? <p className="text-sm">{t('This answer used {check}. It will be written again for the team without it.', { check: seen.check })}</p> : <p className="whitespace-pre-wrap text-sm">{seen.draft}</p>}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setSeen(undefined)}>{seen.check ? t('Cancel') : t('Discard')}</Button>
              {seen.check ? <Button autoFocus disabled={put.isPending} onClick={() => put.mutate({ rewrite: true })}>{t('Write it again without it')}</Button>
                : <Button disabled={put.isPending} onClick={() => put.mutate({ keep: true, rewrite: seen.rewrite })}>{t('Keep')}</Button>}
            </div>
            {put.error ? <p role="alert" className="text-sm text-destructive">{plainFailure(put.error)}</p> : null}
          </DialogContent>
        </Dialog>
      ) : null}
    </>
  )
}

/** The "More" menu of an answer: "Send to a person" writes a copy checked for that person (D167). */
export function AnswerMore({ path, onDelete }: { path: string; onDelete: () => void }) {
  const { workspace } = useWorkspace()
  const members = useTeamMembers(workspace.id)
  const [sending, setSending] = useState(false)
  const send = useMutation({ mutationFn: (body: { to: string; rewrite?: boolean }) => ai<{ sent?: string; check?: string; name?: string }>(`${path}/send`, 'POST', body) })
  const close = () => { setSending(false); send.reset() }
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={t('More')}><MoreIcon /></Button>} />
        <DropdownMenuContent>
          <DropdownMenuItem onClick={() => setSending(true)}>{t('Send to a person')}</DropdownMenuItem>
          <DropdownMenuItem onClick={onDelete}>{t('Delete')}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {sending ? (
        <Dialog open onOpenChange={(still) => { if (!still) close() }}>
          <DialogContent>
            <DialogHeader><DialogTitle>{t('Send to a person')}</DialogTitle></DialogHeader>
            {send.data?.sent ? <p role="status" className="text-sm">{t('Sent to {sent}. It is under their questions in Ask.', { sent: send.data.sent })}</p> : (
              <form className="flex flex-col gap-3" onSubmit={(event) => { event.preventDefault(); send.mutate({ to: String(new FormData(event.currentTarget).get('to')), rewrite: Boolean(send.data?.check) }) }}>
                <select name="to" required aria-label={t('Person')} className="min-h-control rounded-md border border-control-edge bg-surface px-2" onChange={() => send.reset()}>
                  {(members.data ?? []).map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
                </select>
                {send.data?.check ? <p className="text-sm">{t('This answer used {check}. It will be written again for {name} without it.', { check: send.data.check, name: send.data.name })}</p> : null}
                <Button type="submit" className="self-end" disabled={send.isPending}>{send.data?.check ? t('Write it again without it') : t('Send')}</Button>
              </form>
            )}
            {send.error ? <p role="alert" className="text-sm text-destructive">{plainFailure(send.error)}</p> : null}
          </DialogContent>
        </Dialog>
      ) : null}
    </>
  )
}

/** Questions a team asks most, one click each. */
/** `words` replaces the questions when no model is set: each word names a kind of record the project has. */
export function SuggestedQuestions({ onAsk, disabled, words }: { onAsk: (question: string) => void; disabled?: boolean; words?: string[] }) {
  const questions = words ?? [t('What changed this week?'), t('Which tasks are late?'), t('What did we decide this week?')]
  if (!questions.length) return null
  return (
    <div role="group" aria-label={t('Suggested questions')} className="flex flex-wrap gap-2">
      {questions.map((question) => (
        <Button key={question} type="button" variant="outline" disabled={disabled} onClick={() => onAsk(question)}>{question}</Button>
      ))}
    </div>
  )
}
