import { toast } from 'sonner'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Global } from 'reicon-react'
import { isSlug, slugOf } from '@orbit/api/customPages'
import type { CustomPage } from '@orbit/api/generated/types.gen'
import { confirmAction } from '@/components/common/confirmAction'
import { InfoTip } from '@/components/common/InfoTip'
import { SettingsCard } from '@/components/common/SettingsCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { LoadingText } from '@/components/ui/spinner'
import { Switch } from '@/components/ui/switch'
import { useCan } from '@/features/workspaces/permissions'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { RequiredMark, RowIcon, SettingsRow } from '@/features/settings/components/SettingsParts'
import { customPageError, useCustomPages, useDeleteCustomPage, useSaveCustomPage } from '@/features/pages/api'
import { t } from '@/features/circleai/i18n'

export function CustomPagesPage() {
  const { workspace } = useWorkspace()
  const canManage = useCan('workspace.update')
  const pages = useCustomPages(workspace.id, canManage)
  const deletePage = useDeleteCustomPage(workspace.id)
  const [editing, setEditing] = useState<CustomPage | 'new'>()
  const policy = pages.data?.policy

  if (!canManage) return <SettingsCard title={t('Custom pages')}><p className="m-0 text-muted-foreground">{t('Only workspace owners and administrators can manage custom pages.')}</p></SettingsCard>

  return <>
    <SettingsCard
      title={t('Custom pages')}
      description={t('Show your own dashboards and internal tools in the sidebar. Each page opens in a sandboxed frame. The site must allow CircleAI in its frame-ancestors.')}
      actions={<Button type="button" disabled={!policy || policy.mode === 'off' || (policy.mode === 'listed' && policy.origins.length === 0)} onClick={() => setEditing('new')}>{t('Add page')}</Button>}
    >
      {pages.isPending ? <LoadingText>{t('Loading…')}</LoadingText> : policy?.mode === 'off' ? (
        <p className="m-0 text-muted-foreground">{t('Custom pages are off on this CircleAI. Its administrator turns them on in Admin → General.')}</p>
      ) : policy?.mode === 'listed' && policy.origins.length === 0 ? (
        <p className="m-0 text-muted-foreground">{t('No site is allowed yet. The administrator of this CircleAI adds sites in Admin → General → Custom pages, for example')} <code>https://grafana.example.com</code>.</p>
      ) : policy?.mode === 'listed' ? (
        <p className="m-0 text-muted-foreground">{t('Allowed origins:')} {policy.origins.map((origin, index) => <span key={origin}>{index ? ', ' : null}<code>{origin}</code></span>)}</p>
      ) : (
        <p className="m-0 text-muted-foreground">{t('Any https site can be a page.')}</p>
      )}
    </SettingsCard>
    <SettingsCard title={t('Pages')} flush>
      <div className="flex flex-col divide-y">
        {pages.isError ? <SettingsRow role="alert">{t('Custom pages could not be loaded.')}</SettingsRow> : null}
        {pages.data?.items.length === 0 ? <SettingsRow>{t('No custom pages yet.')}</SettingsRow> : null}
        {pages.data?.items.map((page) => <SettingsRow key={page.id} className="flex-nowrap">
          <RowIcon>{page.icon ? <span aria-hidden="true" className="text-base">{page.icon}</span> : <Global />}</RowIcon>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="flex items-center gap-2 text-[13px] font-medium text-foreground">
              <Link to={`/pages/${page.slug}`} className="hover:underline">{page.name}</Link>
              {page.admins_only ? <Badge variant="secondary">{t('Admins only')}</Badge> : null}
              {pages.data?.blocked.includes(page.id) ? <Badge variant="destructive">{t('Origin not allowed')}</Badge> : null}
            </span>
            <span className="truncate text-xs text-muted-foreground/70">/pages/{page.slug} · {page.url}</span>
          </div>
          <span className="flex gap-1">
            <Button variant="ghost" type="button" onClick={() => setEditing(page)}>{t('Edit')}</Button>
            <Button variant="ghost" type="button" disabled={deletePage.isPending} onClick={async () => {
              if (await confirmAction({ title: t('Remove {n1}?', { n1: page.name }), description: t('The page leaves the sidebar for everyone. Links to it stop working.'), confirmLabel: t('Remove'), danger: true })) {
                deletePage.mutate(page, { onError: () => toast.error(t('The page could not be removed.')) })
              }
            }}>{t('Remove')}</Button>
          </span>
        </SettingsRow>)}
      </div>
    </SettingsCard>
    {editing ? <CustomPageDialog workspaceId={workspace.id} page={editing === 'new' ? undefined : editing} onClose={() => setEditing(undefined)} /> : null}
  </>
}

function CustomPageDialog({ workspaceId, page, onClose }: { workspaceId: string; page?: CustomPage; onClose: () => void }) {
  const save = useSaveCustomPage(workspaceId)
  const [name, setName] = useState(page?.name ?? '')
  const [icon, setIcon] = useState(page?.icon ?? '')
  const [url, setUrl] = useState(page?.url ?? '')
  // the address follows the name until someone edits it
  const [slug, setSlug] = useState(page?.slug)
  const [adminsOnly, setAdminsOnly] = useState(page?.admins_only ?? false)
  const [error, setError] = useState<string>()
  const address = slug ?? slugOf(name)
  const ready = name.trim() !== '' && url.trim() !== '' && isSlug(address)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!ready) return
    setError(undefined)
    try {
      await save.mutateAsync({ page, body: { name: name.trim(), slug: address, url: url.trim(), icon: icon.trim() || null, admins_only: adminsOnly } })
      onClose()
    } catch (caught) {
      setError(customPageError(caught))
    }
  }

  return <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
    <DialogContent className="sm:max-w-lg">
      <DialogHeader><DialogTitle>{page ? t('Edit {n1}', { n1: page.name }) : t('Add page')}</DialogTitle></DialogHeader>
      <form id="custom-page-form" className="grid gap-4" onSubmit={(event) => void submit(event)}>
        <div className="grid grid-cols-[1fr_5rem] gap-3">
          <Field><FieldLabel htmlFor="custom-page-name">{t('Name')} <RequiredMark /></FieldLabel><Input id="custom-page-name" value={name} maxLength={60} onChange={(event) => setName(event.target.value)} placeholder={t('Deploys')} /></Field>
          <Field><FieldLabel htmlFor="custom-page-icon">{t('Icon')}</FieldLabel><Input id="custom-page-icon" value={icon} maxLength={8} onChange={(event) => setIcon(event.target.value)} placeholder="🚀" /></Field>
        </div>
        <Field>
          <FieldLabel htmlFor="custom-page-url">{t('URL')} <RequiredMark /> <InfoTip text="An https URL that this CircleAI allows. A path or query after the page's address in CircleAI is added to it." /></FieldLabel>
          <Input id="custom-page-url" type="url" value={url} maxLength={2048} onChange={(event) => setUrl(event.target.value)} placeholder="https://grafana.example.com/d/deploys" />
        </Field>
        <Field>
          <FieldLabel htmlFor="custom-page-slug">{t('Address')} <RequiredMark /> <InfoTip text="The page opens at /pages/<address>. Lowercase letters, digits and hyphens." /></FieldLabel>
          <Input id="custom-page-slug" value={address} maxLength={48} aria-invalid={address !== '' && !isSlug(address)} onChange={(event) => setSlug(event.target.value.toLowerCase())} placeholder="deploys" />
        </Field>
        <Label className="flex items-center gap-2"><Switch checked={adminsOnly} onCheckedChange={setAdminsOnly} /> {t('Only owners and admins see it')}</Label>
        {error ? <p className="m-0 text-destructive" role="alert">{error}</p> : null}
      </form>
      <DialogFooter>
        <Button variant="outline" type="button" onClick={onClose}>{t('Cancel')}</Button>
        <Button type="submit" form="custom-page-form" disabled={save.isPending || !ready}>{page ? t('Save') : t('Add page')}</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
}
