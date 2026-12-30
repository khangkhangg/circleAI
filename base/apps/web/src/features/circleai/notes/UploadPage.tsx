import { usePrivacy } from '../settings/api'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { Breadcrumb } from '../components/labels'
import { PageTitle } from '../components/PageTitle'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { SearchPicker } from '@/components/common/SearchPicker'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useTeamMembers } from '@/features/workspaces/api'
import { useProjects } from '@/features/tasks/api/projects'
import { UploadArea } from '../components/more'
import { EmptyState, PrivacyLine } from '../components/states'
import { ai } from '../work/api'
import { TYPE_LABEL, type NoteType } from './api'
import { sendFile } from './upload'
import { ChevronDownIcon } from '../shell/icons'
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
  const members = useTeamMembers(workspace.id)
  const [file, setFile] = useState<File>()
  const [title, setTitle] = useState('')
  const [type, setType] = useState<NoteType>('meeting')
  const [project, setProject] = useState(params.get('project') ?? '')
  const [second, setSecond] = useState('')
  const [consent, setConsent] = useState(false)
  const [share, setShare] = useState<'me' | 'project'>(params.get('project') ? 'project' : 'me')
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
      const note = made ?? (await ai<NonNullable<typeof made>>(`${workspace.id}/notes`, 'POST', { title, type, consent: consent || !askConsent, met_on: new Date().toLocaleDateString('en-CA'), project_id: filed || null, second_person: second || null, file_name: file.name, size: file.size }))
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
  const projectName = projects.data?.find((item) => item.id === project)?.name
  const recent = [...(projects.data ?? [])].sort((a, b) => b.updated_at.localeCompare(a.updated_at))
  const options = [
    { value: '', label: t('No project (only you)') },
    ...recent.map((item, index) => ({
      value: item.id,
      label: item.name,
      keywords: [item.key],
      group: index < 5 ? t('Recent') : t('All projects'),
    })),
  ]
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
        {privacy.text ? <PrivacyLine {...privacy} /> : null}
        {file ? (
          percent !== undefined ? <UploadArea file={file.name} percent={percent} error={error} onRetry={() => void send()} onCancel={() => navigate(-1)} /> : (
            <p className="flex items-center justify-between rounded-md border border-border p-3"><span>{file.name}</span><Button variant="ghost" onClick={() => setFile(undefined)}>{t('Change file')}</Button></p>
          )
        ) : <UploadArea onFile={pick} />}
        {wrong ? <p role="alert" className="text-destructive">{wrong}</p> : null}
        <label className="flex flex-col gap-1 font-medium">{t('Title')}<Input value={title} onChange={(event) => setTitle(event.target.value)} /></label>
        <Pick label={t('Note type')} value={type} items={Object.entries(TYPE_LABEL).map(([value, label]) => ({ value, label }))} onPick={(value) => setType(value as NoteType)} />
        <div className="flex flex-col gap-1">
          <span className="font-medium">{t('Project')}</span>
          <SearchPicker
            label={t('Project')}
            placeholder={t('Search projects')}
            emptyText={t('No project matches.')}
            options={options}
            selected={[project]}
            onSelect={(next) => {
              setProject(next)
              setShare(next ? 'project' : 'me')
            }}
            trigger={
              <Button variant="outline" className="w-full justify-between">
                <span className="truncate">{projectName ?? t('No project (only you)')}</span>
                <ChevronDownIcon />
              </Button>
            }
          />
        </div>
        {type === 'one_to_one' ? <Pick label={t('Second person')} value={second} items={[{ value: '', label: t('Pick a person') }, ...(members.data ?? []).map((member) => ({ value: member.id, label: member.name }))]} onPick={setSecond} /> : null}
        {type === 'meeting' ? (
          <RadioGroup aria-label={t('Who can see this')} value={share} onValueChange={(next) => setShare(next === 'project' ? 'project' : 'me')} className="flex flex-col gap-2">
            <label className="flex min-h-control items-start gap-2 rounded-md border border-control-edge p-3 max-sm:min-h-11">
              <RadioGroupItem value="me" />
              <span className="flex flex-col">
                <span className="font-medium">{t('Only me')}</span>
                <span className="text-muted-foreground">{t('Only you can see this note, its transcript and its audio.')}</span>
              </span>
            </label>
            <label className="flex min-h-control items-start gap-2 rounded-md border border-control-edge p-3 max-sm:min-h-11">
              <RadioGroupItem value="project" disabled={!project} />
              <span className="flex flex-col">
                <span className="font-medium">{t("This project's members")}</span>
                <span className="text-muted-foreground">
                  {project ? t('Everyone who can open {name}. Guests never see transcripts or audio.', { name: projectName ?? '' }) : t('Pick a project first.')}
                </span>
              </span>
            </label>
          </RadioGroup>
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
