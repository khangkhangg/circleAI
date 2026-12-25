import { useState } from 'react'
import { toast } from 'sonner'
import { SearchPicker, type SearchPickerOption } from '@/components/common/SearchPicker'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PanelShell } from '@/components/ui/PanelShell'
import { useCurrentUser } from '@/features/auth/api'
import { t, tn } from '@/features/circleai/i18n'
import { useTeamMembers } from '@/features/workspaces/api'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { Avatar } from '../components/labels'
import { ChevronDownIcon, PauseIcon, PlayIcon } from '../shell/icons'
import type { Note, useNoteAction } from './api'
import { clock } from './upload'
import type { useClip } from './useClip'

type Voice = { name: string; person_id: string | null }

/** The peek beside the note: panel width on a wide window, a sheet over it below 1100 px, full screen on a phone. */
const SHEET = 'w-panel shrink-0 border-l border-border max-sheet:fixed max-sheet:inset-y-0 max-sheet:right-0 max-sheet:z-30 max-sheet:shadow-float max-panel:inset-0 max-panel:w-full'

/** What each voice was called before this panel, in the shape the names route takes. */
function namesOf(voices: Note['voices']): Record<string, Voice> {
  return Object.fromEntries(Object.entries(voices).map(([label, voice]) => [label, { name: voice.name, person_id: voice.person_id }]))
}

/**
 * Note-speakers-panel-1440: one card per voice. A pick is a draft in this panel; nothing
 * reaches the tasks or the summary until Confirm names.
 */
export function SpeakerPanel({ note, run, clip, labels, phone, onClose }: {
  note: Note
  run: ReturnType<typeof useNoteAction>
  clip: ReturnType<typeof useClip>
  labels: string[]
  phone: boolean
  onClose: () => void
}) {
  const { workspace } = useWorkspace()
  const members = useTeamMembers(workspace.id).data ?? []
  const me = useCurrentUser().data
  const [picked, setPicked] = useState<Record<string, Voice>>({})
  const [typing, setTyping] = useState<string | null>(null)
  const meMember = members.find((member) => member.id === me?.id)
  const who = (label: string): Voice | undefined => picked[label] ?? note.voices[label]
  const recorder = members.find((member) => member.id === note.created_by)
  const matched = labels.filter((label) => who(label)).length

  const set = (label: string, voice: Voice | undefined) => setPicked((old) => {
    const next = { ...old }
    if (voice) next[label] = voice
    else delete next[label]
    return next
  })

  const optionsFor = (label: string): SearchPickerOption[] => {
    const people = members.filter((member) => member.id !== me?.id)
    const names = new Set(members.map((member) => member.name))
    return [
      ...(me ? [{ value: 'me', label: t('This is me') }] : []),
      ...people.map((member) => ({ value: `p:${member.id}`, label: member.name, hint: t(member.role) })),
      ...note.suggested.filter((name) => !names.has(name)).map((name) => ({ value: `s:${name}`, label: name })),
      { value: 'other', label: t('Someone else') },
      ...labels.filter((other) => other !== label && who(other)).map((other) => ({
        value: `m:${other}`, label: t(other), hint: who(other)?.name, group: t('Same person as another speaker'),
      })),
    ]
  }

  const pick = (label: string, value: string) => {
    const before = picked[label]
    if (value === 'other') return setTyping(label)
    setTyping(null)
    if (value === 'me') return set(label, { name: meMember?.name ?? t('Me'), person_id: me?.id ?? null })
    if (value.startsWith('p:')) {
      const member = members.find((item) => item.id === value.slice(2))
      return member ? set(label, { name: member.name, person_id: member.id }) : undefined
    }
    if (value.startsWith('s:')) return set(label, { name: value.slice(2), person_id: null })
    const other = value.slice(2)
    const voice = who(other)
    if (!voice) return undefined
    set(label, voice)
    toast(t('{n1} merged into {n2}', { n1: t(label), n2: t(other) }), {
      duration: 6000,
      action: { label: t('Undo'), onClick: () => set(label, before) },
    })
  }

  const confirm = () => {
    const names = Object.fromEntries(labels.flatMap((label) => { const voice = who(label); return voice ? [[label, voice]] : [] }))
    const was = note.names_confirmed ? namesOf(note.voices) : null
    run.mutate({ path: 'names', body: { names } }, {
      onSuccess: () => {
        onClose()
        // shortcut: the server has no way to retract a first confirm, so Undo only restores earlier names, when to replace it: an unconfirm route
        toast(t('Names confirmed'), was && Object.keys(was).length ? {
          duration: 6000,
          action: { label: t('Undo'), onClick: () => run.mutate({ path: 'names', body: { names: was } }) },
        } : { duration: 6000 })
      },
    })
  }

  return (
    <div className={SHEET}>
      <PanelShell
        label={t('Who spoke?')}
        crumb={t('{n1} of {n2} matched', { n1: matched, n2: labels.length })}
        phone={phone}
        className="w-full"
        onClose={onClose}
        primary={<>
          <Button variant="ghost" onClick={onClose}>{t('Cancel')}</Button>
          <Button disabled={!matched || run.isPending} onClick={confirm}>{run.isPending ? t('Confirming...') : t('Confirm names')}</Button>
        </>}
      >
        <p className="text-sm text-muted-foreground">{t('A name applies to every line of that voice. Tasks are given to the person who spoke.')}</p>
        {recorder ? (
          <div role="group" aria-label={t('Recorder')} className="flex flex-wrap items-center gap-3 border-b border-border py-2">
            <span className="w-20 shrink-0 font-medium">{t('Recorder')}</span>
            <Avatar name={recorder.name} />
            <span className="text-sm text-muted-foreground">{recorder.name}</span>
          </div>
        ) : null}
        <div className="flex flex-col gap-3">
          {labels.map((label) => {
            const sample = note.lines.find((line) => line.speaker === label)
            const voice = who(label)
            const count = note.lines.filter((line) => line.speaker === label).length
            const playing = sample ? clip.second(note.id, sample.start) !== undefined : false
            return (
              <section key={label} aria-label={t(label)} className="flex flex-col gap-2 rounded-lg border border-border p-3">
                <div className="flex items-center gap-2">
                  <Avatar name={label} />
                  <span className="font-medium">{t(label)}</span>
                  <span className="text-sm text-muted-foreground">{tn(count, '{count} line', '{count} lines')}</span>
                  <span className={voice ? 'ml-auto text-xs text-muted-foreground' : 'ml-auto text-xs text-warn'}>{voice ? t('Matched') : t('Not matched')}</span>
                </div>
                {sample ? (
                  <div className="flex items-start gap-2">
                    <blockquote className="min-w-0 flex-1 border-l-2 border-control-edge pl-3 text-sm">{sample.text}</blockquote>
                    <Button variant="outline" aria-pressed={playing} onClick={() => clip.toggle(note.id, sample.start, 10)}>
                      {playing ? <PauseIcon /> : <PlayIcon />}{playing ? t('Pause') : t('Play 10 s')}
                    </Button>
                  </div>
                ) : null}
                {sample ? <p className="text-xs text-muted-foreground tabular-nums">{clock(sample.start)}</p> : null}
                <SearchPicker
                  label={t('Who is this?')}
                  placeholder={t('Search people')}
                  emptyText={t('No matches')}
                  options={optionsFor(label)}
                  selected={[]}
                  onSelect={(value) => pick(label, value)}
                  trigger={<button type="button" role="combobox" aria-expanded={false} aria-label={t('Who is this?')} className="flex min-h-control w-full items-center justify-between rounded-md border border-control-edge bg-surface px-3 text-left text-sm"><span className={voice ? 'truncate' : 'truncate text-muted-foreground'}>{voice?.name ?? t('Who is this?')}</span><ChevronDownIcon /></button>}
                />
                {typing === label ? (
                  <Input
                    autoFocus
                    aria-label={t('Name of the speaker')}
                    onKeyDown={(event) => {
                      const value = event.currentTarget.value.trim()
                      if (event.key === 'Enter' && value) { set(label, { name: value, person_id: null }); setTyping(null) }
                    }}
                    onBlur={(event) => {
                      const value = event.currentTarget.value.trim()
                      if (value) set(label, { name: value, person_id: null })
                      setTyping(null)
                    }}
                  />
                ) : null}
                {voice ? <p className="text-xs text-muted-foreground">{t('Applies to all {n1} lines of this voice.', { n1: count })}</p> : null}
              </section>
            )
          })}
        </div>
      </PanelShell>
    </div>
  )
}
