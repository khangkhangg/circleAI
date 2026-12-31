import { OfflineBanner } from './OfflineBanner'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { ai } from '../work/api'
import { usePrivacy } from '../settings/api'
import { VisibilityChip } from './VisibilityChip'
import { RichField } from '../components/RichField'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { plainFailure } from '../components/failure'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useTeamMembers } from '@/features/workspaces/api'
import { useCurrentUser } from '@/features/auth/api'
import { HeaderActions } from '../shell/HeaderActions'
import { TranscriptLine } from '../components/proof'
import { ChangeVisibility } from './ChangeVisibility'
import { RecordingProgress } from './RecordingProgress'
import { SpeechBanner } from './SpeechBanner'
import { Banner, EmptyState, PrivacyLine, Skeleton } from '../components/states'
import { MoreIcon, ChevronRightIcon } from '../shell/icons'
import { useCommand } from '@/shortcuts/useCommand'
import { useCoarsePointer } from '@/features/chat/components/messages/environment'
import { useNote, useNoteAction } from './api'
import { clock } from './upload'
import { useClip } from './useClip'
import { DueCell } from './DueCell'
import { Breadcrumb, StatusBadge, AiBadge, Avatar } from '../components/labels'
import { useWidthBelow } from '../shell/ShellFrame'
import { useProjects } from '@/features/tasks/api/projects'
import { AudioPlayer } from './AudioPlayer'
import { SpeakerPanel } from './SpeakerPanel'
import { PAGE_TITLE } from '../components/PageTitle'
import { SECTION_TITLE } from '../components/SectionTitle'
import { QuoteChip } from '../components/proof'
import type { Item } from '../inbox/api'
import { dayTime, firstName, sentence, shortDay } from '../inbox/words'
import { t, tn } from '@/features/circleai/i18n'

const ITEM_GRID = 'grid gap-2 border-b border-border py-3 sm:grid-cols-(--item-columns)'

const Label = ({ children }: { children: string }) => <span className="text-xs font-medium text-muted-foreground sm:hidden">{children}</span>

const SampleChip = () => <span className="rounded-sm border border-border-strong px-1 text-xs font-medium text-muted-foreground">{t('Sample')}</span>

/** Note-default and Note-drafts: the tasks and date changes that came out of this meeting. */
function Items({ title, items, noteId, clip, onOwner, sample }: { title: string; items: Item[]; noteId: string; clip: ReturnType<typeof useClip>; onOwner?: () => void; sample?: boolean }) {
  return (
    <section className="flex flex-col">
      <h2 className={SECTION_TITLE}>{title}</h2>
      <div className={`${ITEM_GRID} bg-sunken px-2 text-xs font-medium text-muted-foreground max-sm:hidden`}><span>{t('Task or change')}</span><span>{t('Owner')}</span><span>{t('Due')}</span></div>
      {items.map((item) => {
        const name = item.kind === 'task' ? item.title : sentence(item)
        return (
          <div key={item.id} className={ITEM_GRID}>
            <span className="flex min-w-0 flex-col items-start gap-1">
              <span className="flex flex-wrap items-center gap-2 font-medium">
                {item.state === 'proposed' ? <Link to={`/inbox/${item.id}`} className="touch:inline-flex touch:min-h-control touch:items-center">{name}</Link> : name}
                {item.state === 'applied' ? <AiBadge /> : <StatusBadge kind={item.state} />}{sample ? <SampleChip /> : null}
              </span>
              {item.quote ? <QuoteChip who={firstName(item.quote.speaker)} at={clock(item.quote.at)} text={item.quote.text} playing={clip.second(noteId, item.quote.at) !== undefined} onClick={() => { if (item.quote) clip.toggle(noteId, item.quote.at, 10) }} /> : null}
            </span>
            <span className="flex items-center gap-2"><Label>{t('Owner')}</Label>{item.owner.name ? <Avatar name={item.owner.name} /> : null}{item.owner.name && onOwner ? <Button variant="ghost" className="h-auto px-0 font-normal text-foreground hover:bg-transparent touch:min-h-control" onClick={onOwner}>{item.owner.name}</Button> : item.owner.name ?? t('No owner')}</span>
            <span className="flex items-center gap-2"><Label>{t('Due')}</Label><DueCell item={item} /></span>
          </div>
        )
      })}
    </section>
  )
}

/** The note: processing state, who spoke, and the transcript with its times. */
export function NotePage() {
  const privacy = usePrivacy()
  const { noteId = '' } = useParams()
  const { workspace } = useWorkspace()
  const members = useTeamMembers(workspace.id)
  const query = useNote(workspace.id, noteId)
  const action = useNoteAction(workspace.id, noteId)
  const clip = useClip()
  const me = useCurrentUser().data?.id
  const [transcript, setTranscript] = useState<boolean>()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [changing, setChanging] = useState(false)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const remove = useMutation({
    mutationFn: () => ai(`${workspace.id}/notes/${noteId}`, 'DELETE'),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['circleai'] })
      navigate('/notes')
    },
  })
  const [shown, setShown] = useState<boolean>()
  const phone = useWidthBelow(768)
  const touch = useCoarsePointer()
  const [focus, setFocus] = useState<number | null>(null)
  const lineCount = query.data?.lines.length ?? 0
  const open = transcript ?? !query.data?.items?.length
  // J and K on a folded transcript open it first
  const keys = !touch && lineCount > 0
  useCommand('note.down', () => { setTranscript(true); setFocus((now) => (open ? Math.min(lineCount - 1, (now ?? -1) + 1) : 0)) }, { enabled: keys })
  useCommand('note.up', () => { setTranscript(true); setFocus((now) => (open ? Math.max(0, (now ?? lineCount) - 1) : 0)) }, { enabled: keys })
  useCommand('note.play', focus === null || !open ? null : () => { const line = query.data?.lines[focus]; if (line) clip.toggle(noteId, line.start) }, { enabled: keys })
  useEffect(() => { if (focus !== null) document.querySelector(`[data-line="${focus}"]`)?.scrollIntoView?.({ block: 'nearest' }) }, [focus])
  const projects = useProjects(workspace.id).data
  // the shell draws the project's tabs from the address
  const [search, setSearch] = useSearchParams()
  const project = query.data?.project_id
  useEffect(() => {
    if (project && search.get('project') !== project) setSearch({ project }, { replace: true })
  }, [project, search, setSearch])
  const run = { ...action, mutate: (input: Parameters<typeof action.mutate>[0], options?: Parameters<typeof action.mutate>[1]) => action.mutate(input, { ...options, onError: (error) => toast.error(plainFailure(error)) }) } as typeof action
  // only a refusal means no access, and anything else is a load that failed
  if (query.isError && !query.data && (query.error as Error & { status?: number }).status !== 404) {
    return <Banner tone="error" action={<Button variant="outline" onClick={() => void query.refetch()}>{t('Try again')}</Button>}>{t('The note could not load. Your changes are safe.')}</Banner>
  }
  if (query.isError) return <EmptyState locked title={workspace.role === 'guest' ? t('This meeting is internal to {name}.', { name: workspace.name }) : t('You cannot see this note.')} />
  const note = query.data
  if (!note) return <Skeleton />
  const sample = note.state === 'done' && !note.heard_by
  const labels = [...new Set(note.lines.map((line) => line.speaker))].sort()
  const nameOf = (label: string) => note.voices[label]?.name ?? label
  // the stored length, not the last spoken line: a sample transcript ends at 0
  const length = note.seconds || note.lines.at(-1)?.end || 0
  const items = note.items ?? []
  const waiting = items.filter((item) => item.state === 'proposed')
  const applied = items.filter((item) => item.state === 'applied' || item.state === 'accepted')
  const drafts = items.filter((item) => item.state === 'draft')
  // Note-default keeps the transcript folded under its items

  const unmatched = labels.filter((label) => !note.voices[label]).length
  const canName = note.can_name && note.lines.length > 0 && !note.held
  // the panel opens by itself beside a wide note that still needs names; a sheet waits for a tap
  const onOwner = canName ? () => setShown(true) : undefined
  const panelOpen = canName && (shown ?? false)
  const inProject = projects?.find((item) => item.id === note.project_id)
  return (
    <div className="flex min-h-0 flex-1">
    <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto">
      <SpeechBanner />
<OfflineBanner />
      {canName && note.names_confirmed && !panelOpen ? <HeaderActions><Button variant="ghost" onClick={() => setShown(true)}>{t('Change names')}</Button></HeaderActions> : null}
      {note.state === 'not_transcribed' ? <Banner tone="note" action={<><Link className="text-primary hover:underline" to="/settings/ai">{t('Set up a model')}</Link><Button variant="outline" onClick={() => run.mutate({ path: 'retry' })}>{t('Try again')}</Button></>}>{t('Not transcribed. No speech model is set up, so the audio is kept without text.')}</Banner> : null}
        {note.state === 'failed' ? <Banner tone="error" action={<Button variant="outline" onClick={() => run.mutate({ path: 'retry' })}>{t('Try again')}</Button>}>{t('The transcript failed. The audio is safe.')}</Banner> : null}
      <div className="flex flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        {inProject ? <Breadcrumb items={[{ label: inProject.name, to: `/projects/${inProject.id}/work` }, { label: note.title }]} /> : null}
          <h1 className={PAGE_TITLE}>{note.title}</h1>
        <p>{shortDay(note.created_at)}, {dayTime(note.created_at)}{note.seconds ? ` to ${dayTime(new Date(Date.parse(note.created_at) + note.seconds * 1000).toISOString())}` : ''}{labels.length ? t(' · {length} speakers', { length: labels.length }) : ''}</p>
        <p className="flex items-center gap-2"><VisibilityChip note={note} />{note.type === 'one_to_one' ? `Private to you and ${members.data?.find((member) => member.id !== me && (member.id === note.created_by || member.id === note.second_person))?.name ?? 'the other person'}` : null}</p>
        {privacy.text ? <PrivacyLine className="px-0" {...privacy} /> : null}
          {note.can_name && note.type === 'meeting' ? <Button variant="ghost" className="self-start" onClick={() => setChanging(true)}>{t('Who can see this')}</Button> : null}
            {note.can_name ? <Button variant="ghost" className="self-start text-destructive" onClick={() => setConfirmDelete(true)}>{t('Delete note')}</Button> : null}
          {drafts.length && !note.names_confirmed ? <p className="font-medium">{drafts.length} {drafts.length === 1 ? t('draft') : t('drafts')}, {labels.filter((label) => !note.voices[label]).length} {t('voices to name')}</p> : null}
      </header>
      {note.state !== 'done' ? <RecordingProgress state={note.state} stage={note.stage} /> : null}
      {note.state === 'done' && note.no_model && !items.length ? <Banner tone="note" action={workspace.role === 'owner' || workspace.role === 'admin' ? <Link className="text-primary hover:underline touch:inline-flex touch:min-h-11 touch:items-center" to="/settings/ai">{t('Open AI models')}</Link> : undefined}>{t('No language model set, so no proposals.')}</Banner> : null}
        {note.state === 'done' && !note.heard_by ? <Banner tone="warning">{t('Sample transcript. No speech model is set, so this is not what your recording says.')}</Banner> : null}
      {note.audio_deleted ? <Banner tone="note">{t('The audio was deleted. Only the 10-second proof clips still play.')}</Banner> : null}
      {note.held && note.can_name ? (
        <section className="flex max-w-3xl flex-col items-start gap-2">
          <h2 className={SECTION_TITLE}>{t('Only 2 people spoke. Is this a 1:1?')}</h2>
          <p>{t('The recording has 2 voices. A 1:1 is private to the 2 people. Nothing is applied until you answer.')}</p>
          <span className="flex gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button>{t('Make it a 1:1')}</Button>} />
              <DropdownMenuContent>{(members.data ?? []).filter((member) => member.id !== note.created_by).map((member) => <DropdownMenuItem key={member.id} onClick={() => run.mutate({ path: 'kind', body: { type: 'one_to_one', second_person: member.id } })}>{t('With {name}', { name: member.name })}</DropdownMenuItem>)}</DropdownMenuContent>
            </DropdownMenu>
            <Button variant="outline" onClick={() => run.mutate({ path: 'kind', body: { type: 'meeting' } })}>{t('Keep it a meeting')}</Button>
          </span>
        </section>
      ) : null}
      {canName && !note.names_confirmed && !panelOpen && unmatched ? <Button variant="outline" className="self-start text-warn" onClick={() => setShown(true)}>{tn(unmatched, '{count} speaker not matched', '{count} speakers not matched')}</Button> : null}
        {drafts.length ? <Items sample={sample} title={t('Tasks and changes, {length}', { length: tn(drafts.length, '{count} draft', '{count} drafts') })} items={drafts} noteId={note.id} clip={clip} onOwner={onOwner} /> : null}
        {waiting.length + applied.length ? <p className="font-medium">{waiting.length + applied.length} {waiting.length + applied.length === 1 ? t('task or change') : t('tasks and changes')}: {applied.length} {t('applied,')} {waiting.length} {waiting.length === 1 ? t('waits') : t('wait')} {t('for a decision')}</p> : null}
        {waiting.length ? <Items sample={sample} title={t('Waits for a decision')} items={waiting} noteId={note.id} clip={clip} onOwner={onOwner} /> : null}
        {applied.length ? <details className="group max-w-3xl"><summary className="flex min-h-row cursor-pointer list-none items-center gap-2 py-2"><ChevronRightIcon className="group-open:rotate-90" />{t('{length} applied', { length: applied.length })}</summary><Items sample={sample} title={t('Applied')} items={applied} noteId={note.id} clip={clip} onOwner={onOwner} /></details> : null}
        {note.summary ? <section className="flex max-w-3xl flex-col gap-1"><h2 className={SECTION_TITLE}>{t('Summary')}</h2><RichField framed={false} id={`note-summary-${note.id}`} value={note.summary} label={t('Summary')} readOnly /></section> : null}
      {!note.lines.length && note.state !== 'uploading' ? <AudioPlayer src={`/ai/workspaces/${workspace.id}/notes/${note.id}/audio`} /> : null}
      {note.lines.length ? (
        <section className="flex max-w-3xl flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2"><h2 className={SECTION_TITLE}>{t('Transcript')} <span className="text-sm font-normal text-muted-foreground">{length ? t('{n1} long', { n1: clock(length) }) : ''}</span></h2><Button variant="ghost" className="ml-auto" aria-expanded={open} onClick={() => setTranscript(!open)}>{open ? t('Close transcript') : t('Open transcript')}</Button>{touch ? null : <span data-key-hint className="text-sm font-normal text-muted-foreground"><Kbd>J</Kbd> <Kbd>K</Kbd> {t('to move,')} <Kbd>Enter</Kbd> {t('to play')}</span>}</div>
          <AudioPlayer src={`/ai/workspaces/${workspace.id}/notes/${note.id}/audio`} />
          {(open ? note.lines : []).map((line, index) => (
            <div key={line.seq} data-line={index}><TranscriptLine backs={focus === index} at={clock(line.start)} text={line.text} onPlay={() => clip.toggle(note.id, line.start)} playing={clip.second(note.id, line.start) !== undefined} speaker={note.lines[index - 1]?.speaker === line.speaker ? undefined : canName ? <Button variant="ghost" className="h-auto justify-start px-0 text-muted-foreground hover:bg-transparent hover:underline focus-visible:underline touch:min-h-control" onClick={() => setShown(true)}>{nameOf(line.speaker)}</Button> : nameOf(line.speaker)}>
            {sample ? <SampleChip /> : null}
              {note.can_name ? (
                <DropdownMenu>
                  <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={t('Change the speaker of the line at {n1}', { n1: clock(line.start) })}><MoreIcon /></Button>} />
                  <DropdownMenuContent align="end">{labels.filter((label) => label !== line.speaker).map((label) => <DropdownMenuItem key={label} onClick={() => run.mutate({ path: `lines/${line.seq}`, method: 'PUT', body: { speaker: label } })}>{t('Said by')} {nameOf(label)}</DropdownMenuItem>)}</DropdownMenuContent>
                </DropdownMenu>
              ) : null}
            </TranscriptLine></div>
          ))}
        </section>
      ) : note.state === 'failed' || note.state === 'not_transcribed' ? (
        <section className="flex flex-col gap-1">
          <h2 className={SECTION_TITLE}>{t('Transcript')}</h2>
          <p className="text-muted-foreground">{t('No transcript yet. The audio stays on this server.')}</p>
        </section>
      ) : null}
      </div>
    </main>
    {changing ? <ChangeVisibility note={note} busy={action.isPending} error={action.error ? plainFailure(action.error) : undefined} onClose={() => setChanging(false)} onSave={(body) => action.mutate({ path: 'visibility', body }, { onSuccess: () => setChanging(false) })} /> : null}
    <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent>
          <DialogHeader><DialogTitle>{t('Delete this note?')}</DialogTitle></DialogHeader>
          <p className="text-sm">{t('This deletes the audio and transcript. It cannot be undone.')}</p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setConfirmDelete(false)}>{t('Cancel')}</Button>
            <Button variant="destructive" autoFocus disabled={remove.isPending} onClick={() => remove.mutate()}>{t('Delete note')}</Button>
          </div>
          {remove.error ? <p role="alert" className="text-sm text-destructive">{plainFailure(remove.error)}</p> : null}
        </DialogContent>
      </Dialog>
      {panelOpen ? <SpeakerPanel note={note} run={run} clip={clip} labels={labels} phone={phone} onClose={() => setShown(false)} /> : null}
    </div>
  )
}
