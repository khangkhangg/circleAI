import { OfflineBanner } from './OfflineBanner'
import { usePrivacy } from '../settings/api'
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { Breadcrumb } from '../components/labels'
import { PageTitle } from '../components/PageTitle'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useTeamMembers } from '@/features/workspaces/api'
import { useQuery } from '@tanstack/react-query'
import { useProjects } from '@/features/tasks/api/projects'
import { UploadArea } from '../components/more'
import { EmptyState, PrivacyLine } from '../components/states'
import { ai } from '../work/api'
import { TYPE_LABEL, type NoteType } from './api'
import { sendFile } from './upload'
import { ConfirmDialog, LevelRadios, ProjectPicker } from './VisibilityChoice'
import { widens, widenWords, type Level } from './visibility'
import { SpeechBanner } from './SpeechBanner'
import { useVoice } from './voice'
import { t } from '@/features/circleai/i18n'

function Pick({ label, value, items, onPick }: { label: string; value: string; items: { value: string; label: string }[]; onPick: (value: string) => void }) {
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

const WHO: Record<NoteType, string> = {
  meeting: '',
  one_to_one: 'Only you and the second person will see the note.',
  voice_memo: 'Only you will see the note.',
}

/** Flow 5: pick the file, its type and who was there, tick consent, then upload. */
export function UploadPage() {
  const privacy = usePrivacy()
  const { workspace } = useWorkspace()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const projects = useProjects(workspace.id)
  const voice = useVoice()
  const members = useTeamMembers(workspace.id)
  const [file, setFile] = useState<File>()
  const [title, setTitle] = useState('')
  const [type, setType] = useState<NoteType>('meeting')
  const [project, setProject] = useState(params.get('project') ?? '')
  const [second, setSecond] = useState('')
  const [consent, setConsent] = useState(false)
  const [chosen, setChosen] = useState<Level>()
  const [widen, setWiden] = useState<Level>()
  const [language, setLanguage] = useState<string>()
  const [dismissed, setDismissed] = useState('')
  const [asked, setAsked] = useState('')
  const [percent, setPercent] = useState<number>()
  const [error, setError] = useState<string>()
  const [made, setMade] = useState<{ note_id: string; recording_id: string; chunk_size: number }>()

  const [wrong, setWrong] = useState<string>()
  const admin = workspace.role === 'owner' || workspace.role === 'admin'
  const share: Level = chosen ?? (voice.get('default_visibility') === 'project' && project ? 'project' : 'me')
  const heard = String(language ?? voice.get('language') ?? 'auto')
  const change = (next: Level) => (widens(share, next) ? setWiden(next) : setChosen(next))
  // The title is matched against project names once typing stops. A match is only offered.
  useEffect(() => {
    const timer = setTimeout(() => setAsked(title.trim()), 500)
    return () => clearTimeout(timer)
  }, [title])
  const hint = useQuery({
    queryKey: ['circleai', 'suggest-project', workspace.id, asked],
    enabled: voice.get('suggest_project') === 'suggest' && voice.get('auto_tag') !== 'off' && Boolean(file) && !project && asked.length > 3,
    staleTime: Infinity,
    retry: false,
    queryFn: () => ai<{ project_id: string | null }>(`${workspace.id}/notes/suggest-project`, 'POST', { title: asked, projects: (projects.data ?? []).map((item) => ({ id: item.id, name: item.name })) }),
  })
  const offered = !project && hint.data?.project_id && hint.data.project_id !== dismissed ? projects.data?.find((item) => item.id === hint.data?.project_id) : undefined

  if (workspace.role === 'guest') return <EmptyState locked title={t('Guests cannot upload recordings.')} />

  function pick(picked: File) {
    const fits = /^(audio|video)\//.test(picked.type) || /\.(m4a|mp3|wav|aac|ogg|flac|amr|mp4|mov|webm|mkv)$/i.test(picked.name)
    setWrong(fits ? undefined : t('{name} is not a recording. Choose audio or video, such as m4a, mp3, wav, mp4, mov or webm.', { name: picked.name }))
    if (!fits) return
    setFile(picked)
    setTitle((old) => old || picked.name.replace(/\.[^.]+$/, ''))
  }

  async function send() {
    if (!file) return
    setError(undefined)
    setPercent(0)
    try {
      // a second try keeps the same note and sends only what is missing
      const note = made ?? (await ai<NonNullable<typeof made>>(`${workspace.id}/notes`, 'POST', { title, type, consent: consent || !askConsent, met_on: new Date().toLocaleDateString('en-CA'), project_id: filed || null, second_person: second || null, language: heard, shared: share === 'workspace' ? 'workspace' : undefined, file_name: file.name, size: file.size }))
      setMade(note)
      await sendFile(ai, workspace.id, note.recording_id, file, note.chunk_size, setPercent)
      navigate(`/notes/${note.note_id}`)
    } catch (failure) {
      setError((failure as Error).message)
    }
  }

  // a voice memo is one voice, so there is nobody to ask
  const askConsent = type !== 'voice_memo'
  // a meeting set to 'Only me' stays out of the project
  const filed = type === 'meeting' && share === 'me' ? '' : project
  const missing = !file ? t('Choose a file to upload') : !title.trim() ? t('Add a title') : askConsent && !consent ? t('Tick the box to upload') : t('Pick a person')
  const ready = file && title.trim() && (consent || !askConsent) && (type !== 'one_to_one' || second)
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      {params.get('project') ? null : (
        <header className="flex h-header shrink-0 items-center border-b border-border px-6">
          <Breadcrumb items={[{ label: t('Notes'), to: '/notes' }, { label: t('Upload a recording') }]} />
        </header>
      )}
      <div className="flex flex-1 flex-col items-center p-6">
      <div className="flex w-full max-w-lg flex-col gap-4">
        <PageTitle>{t('Upload a recording')}</PageTitle>
        <SpeechBanner />
<OfflineBanner />
        {widen ? (() => { const words = widenWords(widen, projects.data?.find((item) => item.id === project)?.name ?? '', workspace.name); return <ConfirmDialog title={words.title} action={words.action} onConfirm={() => { setChosen(widen); setWiden(undefined) }} onClose={() => { setWiden(undefined) }}>{words.body}</ConfirmDialog> })() : null}
        {privacy.text ? <PrivacyLine {...privacy} /> : null}
        {file ? (
          percent !== undefined ? <UploadArea file={file.name} percent={percent} error={error} onRetry={() => void send()} onCancel={() => navigate(-1)} /> : (
            <p className="flex items-center justify-between rounded-md border border-border p-3"><span>{file.name}</span><Button variant="ghost" onClick={() => setFile(undefined)}>{t('Change file')}</Button></p>
          )
        ) : <UploadArea onFile={pick} />}
        {wrong ? <p role="alert" className="text-destructive">{wrong}</p> : null}
        <label className="flex flex-col gap-1 font-medium">{t('Title')}<Input value={title} onChange={(event) => setTitle(event.target.value)} /></label>
        <Pick label={t('Note type')} value={type} items={Object.entries(TYPE_LABEL).map(([value, label]) => ({ value, label }))} onPick={(value) => setType(value as NoteType)} />
        <Pick label={t('Language spoken')} value={heard} items={[{ value: 'auto', label: t('Auto') }, { value: 'en', label: t('English') }, { value: 'vi', label: t('Vietnamese') }]} onPick={setLanguage} />
        <ProjectPicker value={project} onChange={(next) => { setProject(next); change(next ? 'project' : 'me') }} />
        {offered ? (
          <p className="flex flex-wrap items-center gap-2 rounded-md border border-border p-2 text-sm" role="status">
            <span className="min-w-0 flex-1">{t('This sounds like {name}.', { name: offered.name })}</span>
            <Button variant="outline" onClick={() => { setProject(offered.id); change('project') }}>{t('Accept')}</Button>
            <Button variant="ghost" onClick={() => setDismissed(offered.id)}>{t('Dismiss')}</Button>
          </p>
        ) : null}
        {type === 'one_to_one' ? <Pick label={t('Second person')} value={second} items={[{ value: '', label: t('Pick a person') }, ...(members.data ?? []).map((member) => ({ value: member.id, label: member.name }))]} onPick={setSecond} /> : null}
        {type === 'meeting' ? (
          <LevelRadios value={share} onChange={change} project={project} admin={admin} />
        ) : (
          <p className="text-muted-foreground">{t(WHO[type])}</p>
        )}
        {askConsent ? (
          <label className="flex min-h-control items-start gap-2 max-sm:min-h-11 max-sm:items-center">
              <Checkbox checked={consent} onCheckedChange={(on) => setConsent(on === true)} />
              <span className="flex flex-col">
                <span>{t('Everyone in this meeting agreed to be recorded')}</span>
                <span className="text-sm text-muted-foreground">{t("We ask because a recording holds other people's voices.")}</span>
              </span>
            </label>
        ) : null}
        <Button
          className={error && percent !== undefined ? 'invisible' : undefined}
          disabled={!ready || percent !== undefined}
          onClick={() => void send()}
        >
          {t('Upload and process')}
        </Button>
        {!ready && percent === undefined ? <p className="text-sm text-muted-foreground">{missing}</p> : null}
        {error && percent === undefined ? <p role="alert" className="text-destructive">{error}</p> : null}
      </div>
      </div>
    </div>
  )
}
