import { usePrivacy } from '../settings/api'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useTeamMembers } from '@/features/workspaces/api'
import { useProjects } from '@/features/tasks/api/projects'
import { UploadArea } from '../components/more'
import { EmptyState, PrivacyLine } from '../components/states'
import { ai } from '../work/api'
import { TYPE_LABEL, type NoteType } from './api'
import { sendFile } from './upload'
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
  meeting: 'Everyone who can open the project will see the note. Guests will not.',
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
  const members = useTeamMembers(workspace.id)
  const [file, setFile] = useState<File>()
  const [title, setTitle] = useState('')
  const [type, setType] = useState<NoteType>('meeting')
  const [project, setProject] = useState(params.get('project') ?? '')
  const [second, setSecond] = useState('')
  const [consent, setConsent] = useState(false)
  const [percent, setPercent] = useState<number>()
  const [error, setError] = useState<string>()
  const [made, setMade] = useState<{ note_id: string; recording_id: string; chunk_size: number }>()

  const [wrong, setWrong] = useState<string>()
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
      const note = made ?? (await ai<NonNullable<typeof made>>(`${workspace.id}/notes`, 'POST', { title, type, consent, met_on: new Date().toLocaleDateString('en-CA'), project_id: project || null, second_person: second || null, file_name: file.name, size: file.size }))
      setMade(note)
      await sendFile(ai, workspace.id, note.recording_id, file, note.chunk_size, setPercent)
      navigate(`/notes/${note.note_id}`)
    } catch (failure) {
      setError((failure as Error).message)
    }
  }

  const ready = file && title.trim() && consent && (type !== 'one_to_one' || second)
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto p-6">
      <div className="flex w-full max-w-lg flex-col gap-4">
        <h1 className="text-2xl font-semibold">{t('Upload a recording')}</h1>
        <PrivacyLine {...privacy} />
        {file ? (
          percent !== undefined ? <UploadArea file={file.name} percent={percent} error={error} onRetry={() => void send()} onCancel={() => navigate(-1)} /> : (
            <p className="flex items-center justify-between rounded-md border border-border p-3"><span>{file.name}</span><Button variant="ghost" onClick={() => setFile(undefined)}>{t('Change file')}</Button></p>
          )
        ) : <UploadArea onFile={pick} />}
        {wrong ? <p role="alert" className="text-destructive">{wrong}</p> : null}
        <label className="flex flex-col gap-1 font-medium">{t('Title')}<Input value={title} onChange={(event) => setTitle(event.target.value)} /></label>
        <Pick label={t('Note type')} value={type} items={Object.entries(TYPE_LABEL).map(([value, label]) => ({ value, label }))} onPick={(value) => setType(value as NoteType)} />
        <Pick label={t('Project')} value={project} items={[{ value: '', label: t('No project, private to you') }, ...(projects.data ?? []).map((item) => ({ value: item.id, label: item.name }))]} onPick={setProject} />
        {type === 'one_to_one' ? <Pick label={t('Second person')} value={second} items={[{ value: '', label: t('Pick a person') }, ...(members.data ?? []).map((member) => ({ value: member.id, label: member.name }))]} onPick={setSecond} /> : null}
        <p className="text-muted-foreground">{project || type === 'one_to_one' ? t(WHO[type]) : t('Only you will see the note until you file it in a project.')}</p>
        <label className="flex min-h-control items-center gap-2"><Checkbox checked={consent} onCheckedChange={(on) => setConsent(on === true)} />{t('Everyone in this meeting agreed to be recorded')}</label>
        <Button disabled={!ready || (percent !== undefined && !error)} onClick={() => void send()}>{t('Upload and process')}</Button>
        {error && percent === undefined ? <p role="alert" className="text-destructive">{error}</p> : null}
      </div>
    </div>
  )
}
