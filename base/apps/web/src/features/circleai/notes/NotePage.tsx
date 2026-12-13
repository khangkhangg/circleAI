import { useState } from 'react'
import { useParams } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useTeamMembers } from '@/features/workspaces/api'
import { useCurrentUser } from '@/features/auth/api'
import { SpeakerField } from '../components/more'
import { ProcessingSteps, TranscriptLine } from '../components/proof'
import { Banner, EmptyState, PrivacyLine, Skeleton } from '../components/states'
import { MoreIcon } from '../shell/icons'
import { useNote, useNoteAction, type Note } from './api'
import { clock } from './upload'

type Name = { name: string; person_id?: string | null }

function Speakers({ note, run }: { note: Note; run: ReturnType<typeof useNoteAction> }) {
  const { workspace } = useWorkspace()
  const members = useTeamMembers(workspace.id)
  const me = useCurrentUser()
  const [picked, setPicked] = useState<Record<string, Name>>({})
  const [changing, setChanging] = useState(false)
  const open = !note.names_confirmed || changing
  const labels = [...new Set(note.lines.map((line) => line.speaker))].sort()
  const people = [...new Set([...note.suggested, ...(members.data ?? []).map((member) => member.name)])]
  const choose = (label: string, name: string) => setPicked((old) => ({ ...old, [label]: { name, person_id: members.data?.find((member) => member.name === name)?.id } }))
  const names = Object.fromEntries(labels.flatMap((label) => {
    const who = picked[label] ?? note.voices[label]
    return who ? [[label, who]] : []
  }))
  const spoke = Object.values(note.voices).some((voice) => voice.person_id === me.data?.id)

  return (
    <section className="flex flex-col gap-2">
      <h2 className="flex items-center gap-3 text-xl font-semibold">{open ? 'Who spoke?' : 'Who spoke'}{note.can_name && !open ? <Button variant="ghost" onClick={() => setChanging(true)}>Change names</Button> : null}</h2>
      <div>
        {labels.map((label) => {
          const sample = note.lines.find((line) => line.speaker === label)!
          const known = note.voices[label]
          const choice = picked[label]?.name
          return (
            <SpeakerField key={label} label={label} at={clock(sample.start)} sample={sample.text}
              state={known && (!open || !note.can_name) ? { kind: 'named', name: known.name }
                : { kind: 'open', people: note.can_name ? people : [], suggested: choice ?? known?.name, me: !spoke && !note.names_confirmed }}
              onPick={(name) => choose(label, name)} onOutside={(name) => choose(label, name)}
              onMe={() => run.mutate({ path: 'me', body: { label } })} />
          )
        })}
      </div>
      {note.can_name && open ? <Button className="self-start" disabled={!Object.keys(names).length || run.isPending} onClick={() => { setChanging(false); run.mutate({ path: 'names', body: { names } }) }}>Confirm names</Button> : null}
    </section>
  )
}

/** The note: processing state, who spoke, and the transcript with its times. */
export function NotePage() {
  const { noteId = '' } = useParams()
  const { workspace } = useWorkspace()
  const members = useTeamMembers(workspace.id)
  const query = useNote(workspace.id, noteId)
  const action = useNoteAction(workspace.id, noteId)
  const run = { ...action, mutate: (input: Parameters<typeof action.mutate>[0]) => action.mutate(input, { onError: (error) => toast.error(error.message) }) } as typeof action
  if (query.isError) return <EmptyState locked title={workspace.role === 'guest' ? `This meeting is internal to ${workspace.name}.` : 'You cannot see this note.'} />
  const note = query.data
  if (!note) return <Skeleton />
  const labels = [...new Set(note.lines.map((line) => line.speaker))].sort()
  const nameOf = (label: string) => note.voices[label]?.name ?? label
  const last = note.lines.at(-1)

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      {note.state === 'failed' ? <Banner tone="error" action={<Button variant="outline" onClick={() => run.mutate({ path: 'retry' })}>Try again</Button>}>The transcript failed. The audio is safe.</Banner> : null}
      <div className="flex flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">{note.title}</h1>
        <p>{new Date(note.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}{labels.length ? `, ${labels.length} speakers` : ''}</p>
        <PrivacyLine className="px-0" />
      </header>
      {note.state === 'queued' || note.state === 'running' || note.state === 'uploading' ? <ProcessingSteps states={[note.state === 'running' ? 'running' : 'waiting', 'waiting', 'waiting']} /> : null}
      {note.state === 'done' ? <Banner tone="warning">Sample transcript. No speech model is installed on this server, so this is not what your recording says.</Banner> : null}
      {note.held && note.can_name ? (
        <section className="flex max-w-3xl flex-col items-start gap-2">
          <h2 className="text-xl font-semibold">Only 2 people spoke. Is this a 1:1?</h2>
          <p>The recording has 2 voices. A 1:1 is private to the 2 people. Nothing is applied until you answer.</p>
          <span className="flex gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button>Make it a 1:1</Button>} />
              <DropdownMenuContent>{(members.data ?? []).filter((member) => member.id !== note.created_by).map((member) => <DropdownMenuItem key={member.id} onClick={() => run.mutate({ path: 'kind', body: { type: 'one_to_one', second_person: member.id } })}>With {member.name}</DropdownMenuItem>)}</DropdownMenuContent>
            </DropdownMenu>
            <Button variant="outline" onClick={() => run.mutate({ path: 'kind', body: { type: 'meeting' } })}>Keep it a meeting</Button>
          </span>
        </section>
      ) : null}
      {note.lines.length && !note.held ? <Speakers note={note} run={run} /> : null}
      {note.lines.length ? (
        <section className="flex max-w-3xl flex-col gap-1">
          <h2 className="text-xl font-semibold">Transcript <span className="text-sm font-normal text-muted-foreground">{last ? `${clock(last.end)} long` : ''}</span></h2>
          {note.lines.map((line, index) => (
            <TranscriptLine key={line.seq} at={clock(line.start)} text={line.text} speaker={note.lines[index - 1]?.speaker === line.speaker ? undefined : nameOf(line.speaker)}>
              {note.can_name ? (
                <DropdownMenu>
                  <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={`Change the speaker of the line at ${clock(line.start)}`}><MoreIcon /></Button>} />
                  <DropdownMenuContent align="end">{labels.filter((label) => label !== line.speaker).map((label) => <DropdownMenuItem key={label} onClick={() => run.mutate({ path: `lines/${line.seq}`, method: 'PUT', body: { speaker: label } })}>Said by {nameOf(label)}</DropdownMenuItem>)}</DropdownMenuContent>
                </DropdownMenu>
              ) : null}
            </TranscriptLine>
          ))}
        </section>
      ) : note.state === 'failed' ? (
        <section className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold">Transcript</h2>
          <p className="text-muted-foreground">No transcript yet. The audio stays on this server.</p>
        </section>
      ) : null}
      </div>
    </div>
  )
}
