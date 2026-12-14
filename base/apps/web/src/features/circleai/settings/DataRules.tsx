import { useState } from 'react'
import { confirmAction } from '@/components/common/confirmAction'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useSave, useSettings, type Workspace } from './api'

const WHO = { admins: 'Owner and admins', owner: 'Owner only', nobody: 'Nobody' }

function Form({ saved, owner }: { saved: Workspace; owner: boolean }) {
  const [days, setDays] = useState(saved.audio_days ?? null)
  const [clips, setClips] = useState(!!saved.delete_clips)
  const [who, setWho] = useState(saved.export_by ?? 'admins')
  const save = useSave('workspace')
  async function submit() {
    if (days && !await confirmAction({ title: `Delete audio after ${days} days?`, description: clips ? 'Older audio and its proof clips are deleted for good.' : 'Older audio is deleted for good. The 10-second proof clips are kept.', confirmLabel: 'Save', danger: true })) return
    save.mutate({ audio_days: days, delete_clips: clips, ...(owner ? { export_by: who } : {}) })
  }
  return (
    <form className="flex flex-col gap-3" onSubmit={(event) => { event.preventDefault(); void submit() }}>
      <h2 id="audio-deletion" className="text-lg font-semibold">Audio deletion</h2>
      <RadioGroup aria-labelledby="audio-deletion" className="flex flex-wrap items-center gap-4" value={String(days ?? 0)} onValueChange={(next) => setDays(Number(next) || null)}>
        <span>Delete audio after</span>
        {[7, 30, 90, 0].map((value) => <label key={value} className="flex min-h-control items-center gap-2"><RadioGroupItem value={String(value)} />{value ? `${value} days` : 'Never'}</label>)}
      </RadioGroup>
      <p className="text-muted-foreground">Transcripts, quotes and the 10-second proof clips are kept.</p>
      <label className="flex min-h-control items-center gap-2"><Checkbox checked={clips} onCheckedChange={(next) => setClips(next === true)} />Delete clips too</label>
      {days && !clips && !saved.ffmpeg ? <p role="status" className="text-warn">ffmpeg is not installed on this server, so proof clips cannot be cut. Audio with proofs is kept.{saved.audio_kept ? ` Recordings past their time and kept: ${saved.audio_kept}.` : ''}</p> : null}
      <div className="flex min-h-control items-center gap-2"><span id="export-by">Who can export all data</span>
        <Select items={Object.entries(WHO).map(([value, label]) => ({ value, label }))} disabled={!owner} value={who} onValueChange={(next) => setWho(next as typeof who)}>
          <SelectTrigger aria-labelledby="export-by"><SelectValue /></SelectTrigger>
          <SelectContent>{Object.entries(WHO).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <Button type="submit" className="self-start" disabled={save.isPending}>Save</Button>
      {save.isSuccess ? <p role="status" className="text-sm">Saved.</p> : null}
      {save.error ? <p role="alert" className="text-sm text-destructive">{save.error.message}</p> : null}
    </form>
  )
}

/** Audio deletion and export rights, on the privacy page for the owner and admins. */
export function DataRules() {
  const { workspace } = useWorkspace()
  const data = useSettings<Workspace>('workspace').data
  return data ? <section><Form key={JSON.stringify([data.audio_days, data.delete_clips, data.export_by])} saved={data} owner={workspace.role === 'owner'} /></section> : null
}
