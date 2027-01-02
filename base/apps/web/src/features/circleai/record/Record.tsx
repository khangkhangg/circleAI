import { OfflineBanner } from '../notes/OfflineBanner'
import { SpeechBanner } from '../notes/SpeechBanner'
import { usePrivacy } from '../settings/api'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { useCurrentUser } from '@/features/auth/api'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useTeamMembers } from '@/features/workspaces/api'
import { useProjects } from '@/features/tasks/api/projects'
import { cn } from '@/lib/utils'
import { Banner, LevelMeter, PrivacyLine, RecordingBar } from '../components/states'
import { clock } from '../notes/upload'
import { TYPE_LABEL, useNotes, type NoteSummary, type NoteType } from '../notes/api'
import { ai } from '../work/api'
import { canRecordTab, heard, openSound, record, type Sound } from './capture'
import { useWidthBelow } from '../shell/ShellFrame'
import { RecordContext } from './context'
import { locale, t } from '@/features/circleai/i18n'

const BLOCKED = 'The browser blocked the microphone. Allow it in the address bar, then try again.'
const SILENT = "This tab has no sound. Share again and tick 'Also share tab audio'."
const TAB_QUIET = "Only your microphone is being recorded. If you cannot hear the other side, stop and share the tab again with 'Also share tab audio' ticked."
const NO_TAB = "This browser cannot record a call in another tab. Use Chrome or Edge, or upload the call's recording."
const RESUME_SECONDS = 10

interface Live { noteId: string; recordingId: string; title: string; project: string; where: string; tab: boolean }
interface Unfinished { recording_id: string; note_id: string; title: string; created_at: string; pieces: number }
interface Notice { note_id: string; title: string; by_name: string }

const time = (iso: string) => new Date(iso).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })
const today = () => new Date().toLocaleDateString(locale(), { day: 'numeric', month: 'short' })

/** A meeting that repeats keeps its name: same project, weekday and hour. */
export function seriesTitle(notes: NoteSummary[], now = new Date()) {
  return notes.find((note) => {
    const at = new Date(note.created_at)
    return note.type === 'meeting' && at.getDay() === now.getDay() && Math.abs(at.getHours() - now.getHours()) <= 1
  })?.title
}

function Choice({ label, value, items, onPick }: { label: string; value: string; items: { value: string; label: string }[]; onPick: (value: string) => void }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="font-medium">{t(label)}</span>
      <Select items={items} value={value} onValueChange={(next) => onPick(String(next ?? ''))}>
        <SelectTrigger aria-label={t(label)} className="w-full"><SelectValue /></SelectTrigger>
        <SelectContent>{items.map((item) => <SelectItem key={item.value} value={item.value}>{t(item.label)}</SelectItem>)}</SelectContent>
      </Select>
    </div>
  )
}

/** D6, D7: the Record panel and the recording bar live above every page, so a meeting can start anywhere. */
export function RecordProvider({ children }: { children: ReactNode }) {
  const privacy = usePrivacy()
  const phone = useWidthBelow(768)
  const projectId = useLocation().pathname.match(/\/projects\/([^/]+)/)?.[1]
  const { workspace } = useWorkspace()
  const queryClient = useQueryClient()
  const projects = useProjects(workspace.id).data ?? []
  const members = useTeamMembers(workspace.id).data ?? []
  const [panel, setPanel] = useState(false)
  const [anyway, setAnyway] = useState(false)
  const [title, setTitle] = useState<string>()
  const [type, setType] = useState<NoteType | ''>('')
  const [project, setProject] = useState('')
  const [second, setSecond] = useState('')
  const [people, setPeople] = useState<string[]>([])
  const [tab, setTab] = useState(canRecordTab())
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState<string>()
  const [warning, setWarning] = useState<string>()
  const [live, setLive] = useState<Live>()
  const [phase, setPhase] = useState<'idle' | 'starting' | 'recording' | 'paused' | 'stopped' | 'saving'>('idle')
  const [seconds, setSeconds] = useState(0)
  const [levels, setLevels] = useState({ you: 0, call: 0 })
  const [callEnded, setCallEnded] = useState(false)
  const [waiting, setWaiting] = useState(false)
  const [willLock, setWillLock] = useState(false)
  const [saved, setSaved] = useState<Live>()
  const sound = useRef<Sound>(undefined)
  const recording = useRef<ReturnType<typeof record>>(undefined)
  const notes = useNotes(workspace.id, project || undefined).data?.notes ?? []
  const others = useQuery({
    queryKey: ['circleai', 'recordings', workspace.id],
    queryFn: () => ai<{ unfinished: Unfinished[]; notices: Notice[] }>(`${workspace.id}/recordings`),
    refetchInterval: 15_000,
    retry: false,
    enabled: workspace.role !== 'guest',
  }).data

  const me = useCurrentUser().data
  const paste = `${me?.display_name?.split(' ')[0] ?? 'Someone'} is recording this meeting with CircleAI.`

  const open = () => {
    setProject(projectId ?? localStorage.getItem('record.project') ?? '')
    // D46: on a phone nothing is chosen, so that a voice memo with 2 voices cannot skip consent
    setType(phone ? '' : 'meeting')
    setTitle(undefined)
    setConsent(false)
    setError(undefined)
    setWarning(undefined)
    setSaved(undefined)
    setAnyway(false)
    setPanel(true)
  }

  const named = title ?? (type === 'meeting' ? seriesTitle(notes) : undefined) ?? `${type === 'voice_memo' ? 'Voice memo' : type === 'one_to_one' ? '1:1' : t('Meeting')}, ${today()}`
  const where = projects.find((item) => item.id === project)?.name ?? ''
  const running = phase === 'recording' || phase === 'paused' || phase === 'stopped'

  async function start() {
    if (!type) return
    setError(undefined)
    setPhase('starting')
    const withTab = tab && type !== 'voice_memo' && canRecordTab()
    try {
      sound.current = await openSound(withTab)
    } catch {
      setPhase('idle')
      return setError(BLOCKED)
    }
    try {
      if (withTab) {
        const meters = setInterval(() => setLevels({ you: sound.current?.you() ?? 0, call: sound.current?.call?.() ?? 0 }), 200)
        const audible = await heard(sound.current.call!)
        clearInterval(meters)
        setWarning(audible ? undefined : TAB_QUIET)
      }
      const made = await ai<{ note_id: string; recording_id: string }>(`${workspace.id}/notes`, 'POST', {
        live: true, title: named, type, consent: type === 'voice_memo' || consent, project_id: project || null,
        second_person: second || null, people: type === 'one_to_one' ? [second] : type === 'meeting' ? people : [],
        met_on: new Date().toLocaleDateString('en-CA'),
      })
      recording.current = record(sound.current.stream, (piece, seq) => ai(`${workspace.id}/recordings/${made.recording_id}/chunks/${seq}`, 'PUT', piece), setWaiting)
      sound.current.onCallEnded(() => setCallEnded(true))
      if (project) localStorage.setItem('record.project', project)
      setLive({ noteId: made.note_id, recordingId: made.recording_id, title: named, project, where, tab: withTab })
      setSeconds(0)
      setCallEnded(false)
      setPhase('recording')
    } catch (failure) {
      sound.current.close()
      setPhase('idle')
      setError((failure as Error).message)
    }
  }

  async function finish() {
    if (!live || !recording.current) return
    setPhase('saving')
    try {
      const chunks = await recording.current.stop()
      sound.current?.close()
      await ai(`${workspace.id}/recordings/${live.recordingId}/done`, 'POST', { chunks })
      setSaved(live)
    } catch (failure) {
      setError((failure as Error).message)
    }
    setLive(undefined)
    setPhase('idle')
    setPanel(false)
    void queryClient.invalidateQueries({ queryKey: ['circleai'] })
  }

  useEffect(() => {
    if (phase !== 'recording') return
    const tick = setInterval(() => setSeconds((value) => value + 1), 1000)
    const meters = setInterval(() => setLevels({ you: sound.current?.you() ?? 0, call: sound.current?.call?.() ?? 0 }), 200)
    return () => { clearInterval(tick); clearInterval(meters) }
  }, [phase])

  // D54: "Stop and save" can be taken back for 10 seconds, then processing starts
  const done = useRef(finish)
  done.current = finish
  useEffect(() => {
    if (phase !== 'stopped') return
    const timer = setTimeout(() => void done.current(), RESUME_SECONDS * 1000)
    return () => clearTimeout(timer)
  }, [phase])

  useEffect(() => {
    if (!running) return
    const ask = (event: Event) => event.preventDefault()
    window.addEventListener('beforeunload', ask)
    let lock: WakeLockSentinel | undefined
    if (phone) navigator.wakeLock?.request('screen').then((got) => { lock = got }, () => setWillLock(true))
    return () => {
      window.removeEventListener('beforeunload', ask)
      void lock?.release()
      setWillLock(false)
    }
  }, [running, phone])

  useEffect(() => {
    if (!running) return
    const before = document.title
    document.title = t('Recording {n1}', { n1: clock(seconds) })
    return () => { document.title = before }
  }, [running, seconds])

  const note = callEnded ? 'Call audio stopped. Your microphone is still recording.' : waiting ? 'Saving on this device' : willLock ? 'This phone will lock. Recording stops when it does.' : undefined
  const silent = { you: levels.you < 0.01, call: live?.tab ? levels.call < 0.01 : undefined }
  const pause = () => {
    if (phase === 'recording') { recording.current?.pause(); setPhase('paused') } else { recording.current?.resume(); setPhase('recording') }
  }
  const stop = () => { recording.current?.pause(); setPhase('stopped') }

  const status = (
    <>
      {live && running ? (
        <div className={cn(phone && 'fixed inset-0 z-50 flex flex-col justify-center bg-surface')}>
          <RecordingBar state={phase === 'stopped' ? 'stopped' : phase === 'paused' ? 'paused' : 'recording'} time={clock(seconds)}
            title={phone ? `${TYPE_LABEL[type || 'meeting']}, ${live.where || 'no project'}` : `${live.title}, ${live.tab ? 'microphone and tab audio' : 'microphone'}`}
            meters={silent} note={note} onPause={pause} onStop={stop} stopClass={phone ? 'w-full' : undefined} />
        </div>
      ) : null}
      {warning && running ? <Banner tone="warning">{t(warning)}</Banner> : null}
      <SpeechBanner />
<OfflineBanner />
      {phase === 'saving' ? <Banner tone="note">{t('Saving the recording...')}</Banner> : null}
      {saved ? <Banner tone="note" action={<Button variant="link" render={<Link to={`/notes/${saved.noteId}`} />} nativeButton={false}>{t('Open note')}</Button>}>{t('Saved')}{saved.where ? t(' to {where}', { where: saved.where }) : ''}.</Banner> : null}
      {others?.notices.map((item) => <Banner key={item.note_id} tone="note">{t('{by_name} is recording {title}', { by_name: item.by_name, title: item.title })}</Banner>)}
      {others?.unfinished.filter((item) => item.recording_id !== live?.recordingId).map((item) => (
        <Banner key={item.recording_id} tone="warning" action={<Button variant="outline" onClick={async () => {
          await ai(`${workspace.id}/recordings/${item.recording_id}/done`, 'POST', { chunks: item.pieces })
          void queryClient.invalidateQueries({ queryKey: ['circleai'] })
        }}>{t('Process them')}</Button>}>
          {t('The recording from')} {time(item.created_at)} {t('stopped early.')} {Math.max(1, Math.round(item.pieces / 6))} {Math.round(item.pieces / 6) > 1 ? t('minutes are') : t('minute is')} {t('saved. Process them?')}
        </Banner>
      ))}
    </>
  )

  const other = others?.notices[0]
  const ready = Boolean(type) && (type === 'voice_memo' || consent) && (type !== 'one_to_one' || Boolean(second)) && phase === 'idle'
  const byId = new Map(members.map((member) => [member.id, member.name]))

  return (
    <RecordContext value={{ open, status }}>
      {children}
      {panel && !running && phase !== 'saving' ? (
        <div role="dialog" aria-label={t('Record')} className="fixed top-14 bottom-2 left-60 z-40 flex w-90 flex-col gap-4 overflow-y-auto rounded-lg border border-border bg-surface p-4 shadow-float max-lg:left-14 max-md:inset-0 max-md:w-full max-md:rounded-none"
          onKeyDown={(event) => event.key === 'Escape' && setPanel(false)}>
          <div className="flex items-center justify-between"><h2 className="text-xl font-semibold">{t('Record')}</h2><Button variant="ghost" onClick={() => setPanel(false)}>{t('Close')}</Button></div>
          {privacy.text ? <PrivacyLine {...privacy} /> : null}
          {other && !anyway ? (
            <>
              <p>{t('{by_name} is recording {title}', { by_name: other.by_name, title: other.title })}</p>
              <Button variant="ghost" onClick={() => setAnyway(true)}>{t('Record anyway')}</Button>
            </>
          ) : (
            <>
              {phone ? null : <label className="flex flex-col gap-1 font-medium">{t('Title')}<Input value={named} onChange={(event) => setTitle(event.target.value)} /></label>}
              <Choice label={t('Project')} value={project} items={[{ value: '', label: t('No project, private to you') }, ...projects.map((item) => ({ value: item.id, label: item.name }))]} onPick={setProject} />
              <div className="flex flex-col gap-1">
                <span className="font-medium">{t('Note type')}</span>
                <div role="group" aria-label={t('Note type')} className="flex gap-1">
                  {Object.entries(TYPE_LABEL).map(([value, label]) => <Button key={value} variant={type === value ? 'default' : 'outline'} aria-pressed={type === value} onClick={() => setType(value as NoteType)}>{t(label)}</Button>)}
                </div>
              </div>
              {type ? (
                <p className="text-muted-foreground">
                  {type === 'voice_memo' || (!project && type === 'meeting') ? t('Visible to you until you share it.')
                    : type === 'one_to_one' ? `Visible to you and ${byId.get(second) ?? 'the second person'} only.`
                      : t('Everyone who can open {where} will see the note. Guests will not.', { where })}
                </p>
              ) : null}
              {type === 'one_to_one' ? <Choice label={t('With')} value={second} items={[{ value: '', label: t('Pick a person') }, ...members.map((member) => ({ value: member.id, label: member.name }))]} onPick={setSecond} /> : null}
              {type === 'meeting' && !phone ? (
                <div className="flex flex-col gap-2">
                  <span className="font-medium">{t('Who is in this meeting?')}</span>
                  <div className="flex flex-wrap gap-1">
                    {people.map((id) => <Button key={id} variant="outline" aria-label={t('Remove {n1}', { n1: byId.get(id) })} onClick={() => setPeople(people.filter((item) => item !== id))}>{byId.get(id)}</Button>)}
                  </div>
                  <Choice label={t('Add')} value="" items={[{ value: '', label: t('Add a member') }, ...members.filter((member) => !people.includes(member.id)).map((member) => ({ value: member.id, label: member.name }))]} onPick={(id) => id && setPeople([...people, id])} />
                </div>
              ) : null}
              {phone || type === 'voice_memo' ? null : canRecordTab() ? (
                <label className="flex min-h-control items-center justify-between gap-2">{t('Also record a call in another tab')}<Switch checked={tab} onCheckedChange={setTab} /></label>
              ) : <p className="text-muted-foreground">{NO_TAB}</p>}
              {phone ? null : <p className="text-muted-foreground">{t('Call in a desktop app? Record with your microphone, or upload the app\'s recording.')}</p>}
              {phase === 'starting' && tab ? (
                <p role="status" className="flex items-center gap-2">{t('You')} <LevelMeter silent={levels.you < 0.01} /> {t('Call')} <LevelMeter silent={levels.call < 0.01} /></p>
              ) : null}
              {type && type !== 'voice_memo' ? (
                <>
                  <label className="flex min-h-control items-center gap-2"><Checkbox checked={consent} onCheckedChange={(on) => setConsent(on === true)} />{t('Everyone in this meeting knows it is recorded')}</label>
                  {phone ? null : (
                    <div className="flex flex-col gap-1 rounded-md bg-sunken p-2">
                      <span className="text-sm font-medium">{t('Line for the call chat')}</span>
                      <span>{paste}</span>
                      <Button variant="ghost" className="self-start" onClick={() => void navigator.clipboard.writeText(paste)}>{t('Copy')}</Button>
                    </div>
                  )}
                </>
              ) : null}
              {error ? <p role="alert" className="text-destructive">{error}</p> : null}
              <Button disabled={!ready} onClick={() => void start()}>{error === BLOCKED ? t('Try again') : phone ? t('Record') : t('Start recording')}</Button>
              {ready && error !== SILENT ? null : phase === 'starting' ? <p role="status" className="text-sm text-muted-foreground">{t('Starting...')}</p>
                : <p className="text-sm text-muted-foreground">{!type ? t('Pick a note type to record.') : error === SILENT ? t('Share the tab again to start.') : t('Tick the box above to start.')}</p>}
              <Button variant="link" className="self-start" render={<Link to={`/notes/upload${project ? `?project=${project}` : ''}`} onClick={() => setPanel(false)} />} nativeButton={false}>{t('Upload a recording')}</Button>
            </>
          )}
        </div>
      ) : null}
    </RecordContext>
  )
}

export function RecordStatus() {
  return <RecordContext.Consumer>{({ status }) => status}</RecordContext.Consumer>
}
