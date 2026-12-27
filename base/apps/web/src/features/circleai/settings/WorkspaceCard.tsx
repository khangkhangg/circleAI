import { plainFailure } from '@/features/circleai/components/failure'
import { useRef, useState } from 'react'
import { SettingsCard } from '@/components/common/SettingsCard'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useSave, useSettings, type Workspace } from './api'
import { t } from '@/features/circleai/i18n'

function Form({ saved }: { saved: Workspace }) {
  const picker = useRef<HTMLInputElement>(null)
  const [logo, setLogo] = useState(saved.logo)
  const [licence, setLicence] = useState(saved.licence)
  const [limit, setLimit] = useState(String(saved.max_upload_mb ?? 1024))
  const save = useSave('workspace')
  function pick(file?: File) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setLogo(String(reader.result))
    reader.readAsDataURL(file)
  }
  return (
    <form className="flex flex-col gap-3" onSubmit={(event) => { event.preventDefault(); save.mutate({ logo, licence, max_upload_mb: Number(limit) }) }}>
      <Field><FieldLabel htmlFor="workspace-logo">{t('Logo (PNG, JPEG or WebP, up to 256 KB)')}</FieldLabel>
        <div className="flex items-center gap-2">
          {logo ? <img src={logo} alt={t('Logo')} className="size-control rounded-md object-contain" /> : null}
          <Input ref={picker} id="workspace-logo" type="file" className="sr-only" accept="image/png,image/jpeg,image/webp" onChange={(event) => pick(event.target.files?.[0])} /><Button type="button" variant="outline" onClick={() => picker.current?.click()}>{logo ? t('Change logo') : t('Choose logo')}</Button>
          {logo ? <Button type="button" variant="ghost" onClick={() => setLogo(null)}>{t('Remove')}</Button> : null}
        </div>
      </Field>
      <Field><FieldLabel htmlFor="workspace-licence">{t('Licence text')}</FieldLabel><Textarea id="workspace-licence" maxLength={5000} value={licence} onChange={(event) => setLicence(event.target.value)} /></Field>
      <Field><FieldLabel htmlFor="workspace-limit">{t('Largest recording upload, in MB')}</FieldLabel><Input id="workspace-limit" type="number" required min={1} max={4096} value={limit} onChange={(event) => setLimit(event.target.value)} /></Field>
      <Button type="submit" className="self-start" disabled={save.isPending}>{t('Save')}</Button>
      {save.isSuccess ? <p role="status" className="text-sm">{t('Saved.')}</p> : null}
      {save.error ? <p role="alert" className="text-sm text-destructive">{plainFailure(save.error)}</p> : null}
    </form>
  )
}

export function WorkspaceCard() {
  const { workspace } = useWorkspace()
  const admin = workspace.role === 'owner' || workspace.role === 'admin'
  const data = useSettings<Workspace>('workspace').data
  return admin && data ? <SettingsCard title={t('Logo, licence and uploads')}><Form key={JSON.stringify([data.logo, data.licence, data.max_upload_mb])} saved={data} /></SettingsCard> : null
}
