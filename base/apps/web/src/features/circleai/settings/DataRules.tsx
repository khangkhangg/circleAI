import { plainFailure } from '@/features/circleai/components/failure'
import { useState } from 'react'
import { confirmAction } from '@/components/common/confirmAction'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useSave, useSettings, type Workspace } from './api'
import { t, lazy } from '@/features/circleai/i18n'

const WHO = lazy(() => ({ admins: t('Owner and admins'), owner: 'Owner only', nobody: 'Nobody' }))

function Form({ saved, owner }: { saved: Workspace; owner: boolean }) {
  const [days, setDays] = useState(saved.audio_days ?? null)
  const [clips, setClips] = useState(!!saved.delete_clips)
  const [who, setWho] = useState(saved.export_by ?? 'admins')
  const save = useSave('workspace')
  async function submit() {
    if (days && !await confirmAction({ title: t('Delete audio after {n1} days?', { n1: days }), description: clips ? t('Older audio and its proof clips are deleted for good.') : t('Older audio is deleted for good. The 10-second proof clips are kept.'), confirmLabel: t('Save'), danger: true })) return
    save.mutate({ audio_days: days, delete_clips: clips, ...(owner ? { export_by: who } : {}) })
  }
  return (
    <form className="flex flex-col gap-3" onSubmit={(event) => { event.preventDefault(); void submit() }}>
      <h2 id="audio-deletion" className="text-lg font-semibold">{t('Audio deletion')}</h2>
      <div className="flex flex-col items-start gap-1">
        <span id="delete-after">{t('Delete audio after')}</span>
        <Select items={[7, 30, 90, 0].map((value) => ({ value: String(value), label: value ? t('{value} days', { value }) : t('Never') }))} value={String(days ?? 0)} onValueChange={(next) => setDays(Number(next) || null)}>
          <SelectTrigger aria-labelledby="delete-after" className="w-full max-w-100"><SelectValue /></SelectTrigger>
          <SelectContent>{[7, 30, 90, 0].map((value) => <SelectItem key={value} value={String(value)}>{value ? t('{value} days', { value }) : t('Never')}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <p className="text-muted-foreground">{t('Transcripts, quotes and the 10-second proof clips are kept.')}</p>
      <label className="flex min-h-control items-center gap-2"><Checkbox checked={clips} onCheckedChange={(next) => setClips(next === true)} />{t('Delete clips too')}</label>
      {days && !clips && !saved.ffmpeg ? <p role="status" className="text-warn">{t('ffmpeg is not installed on this server, so proof clips cannot be cut. Audio with proofs is kept.')}{saved.audio_kept ? t(' Recordings past their time and kept: {audio_kept}.', { audio_kept: saved.audio_kept }) : ''}</p> : null}
      <div className="flex flex-col items-start gap-1"><span id="export-by">{t('Who can export all data')}</span>
        <Select items={Object.entries(WHO).map(([value, label]) => ({ value, label }))} disabled={!owner} value={who} onValueChange={(next) => setWho(next as typeof who)}>
          <SelectTrigger aria-labelledby="export-by" className="w-full max-w-100"><SelectValue /></SelectTrigger>
          <SelectContent>{Object.entries(WHO).map(([value, label]) => <SelectItem key={value} value={value}>{t(label)}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <Button type="submit" className="self-start" disabled={save.isPending}>{t('Save')}</Button>
      {save.isSuccess ? <p role="status" className="text-sm">{t('Saved.')}</p> : null}
      {save.error ? <p role="alert" className="text-sm text-destructive">{plainFailure(save.error)}</p> : null}
    </form>
  )
}

/** Audio deletion and export rights, on the privacy page for the owner and admins. */
export function DataRules() {
  const { workspace } = useWorkspace()
  const data = useSettings<Workspace>('workspace').data
  return data ? <section><Form key={JSON.stringify([data.audio_days, data.delete_clips, data.export_by])} saved={data} owner={workspace.role === 'owner'} /></section> : null
}
