import { usePrivacy } from '../settings/api'
import { RichField } from '../components/RichField'
import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { plainFailure } from '../components/failure'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useTeamMembers } from '@/features/workspaces/api'
import { useCurrentUser } from '@/features/auth/api'
import { SpeakerField } from '../components/more'
import { HeaderActions } from '../shell/HeaderActions'
import { ProcessingSteps, TranscriptLine } from '../components/proof'
import { Banner, EmptyState, PrivacyLine, Skeleton } from '../components/states'
import { MoreIcon, ChevronRightIcon } from '../shell/icons'
import { useNote, useNoteAction, type Note } from './api'
import { clock } from './upload'
import { useClip } from './useClip'
import { DueCell } from './DueCell'
import { StatusBadge, AiBadge, Avatar } from '../components/labels'
import { QuoteChip } from '../components/proof'
import type { Item } from '../inbox/api'
import { dayTime, firstName, sentence, shortDay } from '../inbox/words'
import { t, tn } from '@/features/circleai/i18n'

type Name = { name: string; person_id?: string | null }

function Speakers({ note, run, changing, setChanging }: { note: Note; run: ReturnType<typeof useNoteAction>; changing: boolean; setChanging: (on: boolean) => void }) {
  const { workspace } = useWorkspace()
  const members = useTeamMembers(workspace.id)
  const me = useCurrentUser()
  const [picked, setPicked] = useState<Record<string, Name>>({})
  const clip = useClip()
  const open = !note.names_confirmed || changing
  // a named note keeps no list on the page: Change names sits in the top bar
  if (!open && note.can_name) return null
  const labels = [...new Set(note.lines.map((line) => line.speaker))].sort()
  const people = [...new Set([...note.suggested, ...(members.data ?? []).map((member) => member.name)])]
  const choose = (label: string, name: string) => setPicked((old) => ({ ...old, [label]: { name, person_id: members.data?.find((member) => member.name === name)?.id } }))
  const names = Object.fromEntries(labels.flatMap((label) => {
    const who = picked[label] ?? note.voices[label]
    return who ? [[label, who]] : []
  }))
  const spoke = Object.values(note.voices).some((voice) => voice.person_id === me.data?.id)
  const recorder = members.data?.find((member) => member.id === note.created_by)

  return (
    <section className="flex flex-col gap-2">
      <h2 className="flex items-center gap-3 text-xl font-semibold">{open ? t('Who spoke?') : t('Who spoke')}{note.can_name && !open ? <Button variant="ghost" onClick={() => setChanging(true)}>{t('Change names')}</Button> : null}</h2>
      {open && note.can_name ? <p className="text-sm text-muted-foreground">{t('Tasks are given to the person who spoke.')}</p> : null}
      {open && note.can_name && recorder ? <div role="group" aria-label={t('Recorder')} className="flex flex-wrap items-center gap-3 border-b border-border py-2"><span className="w-20 shrink-0 font-medium">{t('Recorder')}</span><Avatar name={recorder.name} /><span className="text-sm text-muted-foreground">{recorder.name}</span></div> : null}
      <div>
        {labels.map((label) => {
          const sample = note.lines.find((line) => line.speaker === label)!
          const known = note.voices[label]
          const choice = picked[label]?.name
          return (
            <SpeakerField key={label} label={t(label)} at={clock(sample.start)} sample={sample.text}
              state={known && (!open || !note.can_name) ? { kind: 'named', name: known.name }
                : { kind: 'open', people: note.can_name ? people : [], suggested: choice ?? known?.name, me: note.can_name && !spoke && !note.names_confirmed }}
              onPick={(name) => choose(label, name)} onOutside={(name) => choose(label, name)}
              onMe={() => run.mutate({ path: 'me', body: { label } })} playing={clip.second(note.id, sample.start) !== undefined} onPlay={() => clip.toggle(note.id, sample.start, 10)} />
          )
        })}
      </div>
      {note.can_name && open ? <Button className="self-start" disabled={!Object.keys(names).length || run.isPending} onClick={() => { setChanging(false); run.mutate({ path: 'names', body: { names } }) }}>{run.isPending ? t('Confirming...') : t('Confirm names')}</Button> : null}
      {changing ? <Button variant="ghost" className="self-start" onClick={() => { setChanging(false); setPicked({}) }}>{t('Cancel')}</Button> : null}
    </section>
  )
}

const ITEM_GRID = 'grid gap-2 border-b border-border py-3 sm:grid-cols-(--item-columns)'

/** Note-default and Note-drafts: the tasks and date changes that came out of this meeting. */
function Items({ title, items, noteId, clip }: { title: string; items: Item[]; noteId: string; clip: ReturnType<typeof useClip> }) {
  return (
    <section className="flex flex-col">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className={`${ITEM_GRID} bg-sunken px-2 text-xs font-medium text-muted-foreground`}><span>{t('Task or change')}</span><span>{t('Owner')}</span><span>{t('Due')}</span></div>
      {items.map((item) => {
        const name = item.kind === 'task' ? item.title : sentence(item)
        return (
          <div key={item.id} className={ITEM_GRID}>
            <span className="flex min-w-0 flex-col items-start gap-1">
              <span className="flex flex-wrap items-center gap-2 font-medium">
                {item.state === 'proposed' ? <Link to={`/inbox/${item.id}`} className="touch:inline-flex touch:min-h-control touch:items-center">{name}</Link> : name}
                {item.state === 'applied' ? <AiBadge /> : <StatusBadge kind={item.state} />}
              </span>
              {item.quote ? <QuoteChip who={firstName(item.quote.speaker)} at={clock(item.quote.at)} text={item.quote.text} playing={clip.second(noteId, item.quote.at) !== undefined} onClick={() => { if (item.quote) clip.toggle(noteId, item.quote.at, 10) }} /> : null}
              {item.words && item.due ? <span className="text-sm text-muted-foreground">{item.words}: {shortDay(item.due)}</span> : null}
            </span>
            <span className="flex items-center gap-2">{item.owner.name ? <Avatar name={item.owner.name} /> : null}{item.owner.name ?? t('No owner')}</span>
            <DueCell item={item} />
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
  const [changing, setChanging] = useState(false)
  // the shell draws the project's tabs from the address
  const [search, setSearch] = useSearchParams()
  const project = query.data?.project_id
  useEffect(() => {
    if (project && search.get('project') !== project) setSearch({ project }, { replace: true })
  }, [project, search, setSearch])
  const run = { ...action, mutate: (input: Parameters<typeof action.mutate>[0]) => action.mutate(input, { onError: (error) => toast.error(plainFailure(error)) }) } as typeof action
  // only a refusal means no access, and anything else is a load that failed
  if (query.isError && !query.data && (query.error as Error & { status?: number }).status !== 404) {
    return <Banner tone="error" action={<Button variant="outline" onClick={() => void query.refetch()}>{t('Try again')}</Button>}>{t('The note could not load. Your changes are safe.')}</Banner>
  }
  if (query.isError) return <EmptyState locked title={workspace.role === 'guest' ? t('This meeting is internal to {name}.', { name: workspace.name }) : t('You cannot see this note.')} />
  const note = query.data
  if (!note) return <Skeleton />
  const labels = [...new Set(note.lines.map((line) => line.speaker))].sort()
  const nameOf = (label: string) => note.voices[label]?.name ?? label
  const last = note.lines.at(-1)
  const items = note.items ?? []
  const waiting = items.filter((item) => item.state === 'proposed')
  const applied = items.filter((item) => item.state === 'applied' || item.state === 'accepted')
  const drafts = items.filter((item) => item.state === 'draft')
  // Note-default keeps the transcript folded under its items
  const open = transcript ?? !items.length

  return (
    <main className="flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto">
      {note.can_name && note.names_confirmed && !changing && note.lines.length && !note.held ? <HeaderActions><Button variant="ghost" onClick={() => setChanging(true)}>{t('Change names')}</Button></HeaderActions> : null}
      {note.state === 'failed' ? <Banner tone="error" action={<Button variant="outline" onClick={() => run.mutate({ path: 'retry' })}>{t('Try again')}</Button>}>{t('The transcript failed. The audio is safe.')}</Banner> : null}
      <div className="flex flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">{note.title}</h1>
        <p>{shortDay(note.created_at)}, {dayTime(note.created_at)}{note.seconds ? ` to ${dayTime(new Date(Date.parse(note.created_at) + note.seconds * 1000).toISOString())}` : ''}{labels.length ? t(' · {length} speakers', { length: labels.length }) : ''}</p>
        {note.type === 'meeting' ? null : <p className="flex items-center gap-2"><StatusBadge kind="private" />{note.type === 'one_to_one' ? `Private to you and ${members.data?.find((member) => member.id !== me && (member.id === note.created_by || member.id === note.second_person))?.name ?? 'the other person'}` : t('Private to you')}</p>}
        <PrivacyLine className="px-0" {...privacy} />
          {drafts.length && !note.names_confirmed ? <p className="font-medium">{drafts.length} {drafts.length === 1 ? t('draft') : t('drafts')}, {labels.filter((label) => !note.voices[label]).length} {t('voices to name')}</p> : null}
      </header>
      {note.state === 'queued' || note.state === 'running' || note.state === 'uploading' ? <ProcessingSteps states={[note.state === 'running' ? 'running' : 'waiting', 'waiting', 'waiting']} /> : null}
      {note.state === 'done' && !note.heard_by ? <Banner tone="warning">{t('Sample transcript. No speech model is set, so this is not what your recording says.')}</Banner> : null}
      {note.audio_deleted ? <Banner tone="note">{t('The audio was deleted. Only the 10-second proof clips still play.')}</Banner> : null}
      {note.held && note.can_name ? (
        <section className="flex max-w-3xl flex-col items-start gap-2">
          <h2 className="text-xl font-semibold">{t('Only 2 people spoke. Is this a 1:1?')}</h2>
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
      {note.lines.length && !note.held ? <Speakers note={note} run={run} changing={changing} setChanging={setChanging} /> : null}
        {drafts.length ? <Items title={t('Tasks and changes, {length}', { length: tn(drafts.length, '{count} draft', '{count} drafts') })} items={drafts} noteId={note.id} clip={clip} /> : null}
        {waiting.length + applied.length ? <p className="font-medium">{waiting.length + applied.length} {waiting.length + applied.length === 1 ? t('task or change') : t('tasks and changes')}: {applied.length} {t('applied,')} {waiting.length} {waiting.length === 1 ? t('waits') : t('wait')} {t('for a decision')}</p> : null}
        {waiting.length ? <Items title={t('Waits for a decision')} items={waiting} noteId={note.id} clip={clip} /> : null}
        {applied.length ? <details className="group max-w-3xl"><summary className="flex min-h-row cursor-pointer list-none items-center gap-2 py-2"><ChevronRightIcon className="group-open:rotate-90" />{t('{length} applied', { length: applied.length })}</summary><Items title={t('Applied')} items={applied} noteId={note.id} clip={clip} /></details> : null}
        {note.summary ? <section className="flex max-w-3xl flex-col gap-1"><h2 className="text-xl font-semibold">{t('Summary')}</h2><RichField framed={false} id={`note-summary-${note.id}`} value={note.summary} label={t('Summary')} readOnly /></section> : null}
      {!note.lines.length && note.state !== 'uploading' ? <audio controls preload="none" aria-label={t('Recording')} src={`/ai/workspaces/${workspace.id}/notes/${note.id}/audio`} className="w-full max-w-3xl" /> : null}
      {note.lines.length ? (
        <section className="flex max-w-3xl flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2"><h2 className="text-xl font-semibold">{t('Transcript')} <span className="text-sm font-normal text-muted-foreground">{last ? t('{n1} long', { n1: clock(last.end) }) : ''}</span></h2><Button variant="link" className="ml-auto" aria-expanded={open} onClick={() => setTranscript(!open)}>{open ? t('Close transcript') : t('Open transcript')}</Button></div>
          <audio controls preload="none" aria-label={t('Recording')} src={`/ai/workspaces/${workspace.id}/notes/${note.id}/audio`} className="w-full max-w-3xl" />
          {(open ? note.lines : []).map((line, index) => (
            <TranscriptLine key={line.seq} at={clock(line.start)} text={line.text} onPlay={() => clip.toggle(note.id, line.start)} playing={clip.second(note.id, line.start) !== undefined} speaker={note.lines[index - 1]?.speaker === line.speaker ? undefined : nameOf(line.speaker)}>
              {note.can_name ? (
                <DropdownMenu>
                  <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={t('Change the speaker of the line at {n1}', { n1: clock(line.start) })}><MoreIcon /></Button>} />
                  <DropdownMenuContent align="end">{labels.filter((label) => label !== line.speaker).map((label) => <DropdownMenuItem key={label} onClick={() => run.mutate({ path: `lines/${line.seq}`, method: 'PUT', body: { speaker: label } })}>{t('Said by')} {nameOf(label)}</DropdownMenuItem>)}</DropdownMenuContent>
                </DropdownMenu>
              ) : null}
            </TranscriptLine>
          ))}
        </section>
      ) : note.state === 'failed' ? (
        <section className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold">{t('Transcript')}</h2>
          <p className="text-muted-foreground">{t('No transcript yet. The audio stays on this server.')}</p>
        </section>
      ) : null}
      </div>
    </main>
  )
}
