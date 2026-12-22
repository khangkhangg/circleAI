import { toast } from 'sonner'
import { useState, type FormEvent } from 'react'
import { Copy, Global } from 'reicon-react'
import { ApiProblem } from '@orbit/api/problem'
import type { WebhookDelivery, WebhookEventType, WebhookSubscription } from '@orbit/api/generated/types.gen'
import { confirmAction } from '@/components/common/confirmAction'
import { SettingsCard } from '@/components/common/SettingsCard'
import { ProjectPicker } from '@/components/common/ScopeAccess'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { LoadingText } from '@/components/ui/spinner'
import { Switch } from '@/components/ui/switch'
import { relativeTime } from '@/lib/format'
import { useProjects } from '@/features/tasks/api/projects'
import { useCan } from '@/features/workspaces/permissions'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { RequiredMark, RowIcon, SettingsRow } from '@/features/settings/components/SettingsParts'
import { useCreateWebhook, useDeleteWebhook, useRetryWebhookDelivery, useRotateWebhookSecret, useUpdateWebhook, useWebhookDeliveries, useWebhooks } from '@/features/settings/api/webhooks'
import { writeClipboard } from '@/lib/clipboard'
import { lazy, t } from '@/features/circleai/i18n'

const EVENT_TYPES: { value: WebhookEventType; label: string }[] = lazy(() => ([
  { value: 'task.created', label: t('Task created') },
  { value: 'task.updated', label: t('Task updated') },
  { value: 'task.deleted', label: t('Task moved to the trash') },
]))

const FIELD_MESSAGES: Record<string, string> = lazy(() => ({
  name: t('Enter a name of 1 to 100 characters.'),
  url: t('Enter a public https URL.'),
  event_types: t('Select at least one event.'),
  project_ids: t('Select at least one project.'),
}))

function failure(error: unknown, fallback: string) {
  if (!(error instanceof ApiProblem)) return fallback
  if (error.code === 'validation_failed') return FIELD_MESSAGES[error.detail] ?? fallback
  if (error.code === 'app_key_missing') return error.detail
  return fallback
}

const STATE_BADGES: Record<string, { label: string; variant: 'secondary' | 'outline' | 'destructive' | 'default' }> = lazy(() => ({
  pending: { label: t('Pending'), variant: 'secondary' },
  succeeded: { label: t('Delivered'), variant: 'outline' },
  failed: { label: t('Failed'), variant: 'destructive' },
  cancelled: { label: t('Cancelled'), variant: 'secondary' },
}))

export function WebhooksPage() {
  const { workspace } = useWorkspace()
  const canManage = useCan('integrations.manage')
  const webhooks = useWebhooks(workspace.id, canManage)
  const projectsQuery = useProjects(workspace.id, canManage)
  const projects = projectsQuery.data ?? []
  const projectNames = new Map(projects.map((project) => [project.id, project.name]))
  const updateWebhook = useUpdateWebhook(workspace.id)
  const deleteWebhook = useDeleteWebhook(workspace.id)
  const rotateSecret = useRotateWebhookSecret(workspace.id)
  const [editing, setEditing] = useState<WebhookSubscription | 'new'>()
  const [secret, setSecret] = useState<{ name: string; value: string }>()
  const [copied, setCopied] = useState(false)
  const [openDeliveries, setOpenDeliveries] = useState<string>()

  if (!canManage) return <SettingsCard title={t('Webhooks')}><p className="m-0 text-muted-foreground">{t('Only workspace owners and administrators can manage webhooks.')}</p></SettingsCard>

  function showSecret(name: string, value: string) {
    setSecret({ name, value })
    setCopied(false)
  }

  async function rotate(webhook: WebhookSubscription) {
    if (!await confirmAction({ title: t('Rotate the secret of {n1}?', { n1: webhook.name }), description: t('Deliveries are signed with the new secret at once, retries included. Update your endpoint before the next event.'), confirmLabel: t('Rotate') })) return
    try {
      showSecret(webhook.name, await rotateSecret.mutateAsync(webhook.id))
    } catch (error) {
      toast.error(failure(error, t('The secret could not be rotated.')))
    }
  }

  return <>
    <SettingsCard title={t('Webhooks')} description={t('CircleAI posts signed JSON to your URL when a task in a selected project is created, changed or moved to the trash. Deliveries are retried for about a day.')} actions={<Button type="button" onClick={() => setEditing('new')}>{t('Add webhook')}</Button>}>
      {secret ? <div className="grid gap-2.5 rounded-lg border border-primary bg-primary/10 p-3 text-xs" role="status">
        <strong>{t('Copy the signing secret of')} {secret.name} {t('now. You cannot see it again.')}</strong>
        <div className="flex items-center gap-2">
          <code className="min-w-0 flex-1 [overflow-wrap:anywhere] select-all">{secret.value}</code>
          <Button variant="outline" type="button" onClick={() => { void writeClipboard(secret.value).then(() => { setCopied(true); toast('Secret copied') }, () => toast.error(t('Could not copy the secret.'))) }}><Copy className="size-4" /> {copied ? t('Copied') : t('Copy')}</Button>
        </div>
      </div> : <p className="m-0 text-muted-foreground">{t('Check each request with its')} <code>webhook-signature</code> {t('header, as the docs on webhooks describe.')}</p>}
    </SettingsCard>
    <SettingsCard title={t('Subscriptions')} flush>
      <div className="flex flex-col divide-y">
        {webhooks.isPending ? <SettingsRow><LoadingText>{t('Loading webhooks…')}</LoadingText></SettingsRow> : null}
        {webhooks.isError ? <SettingsRow role="alert">{t('Webhooks could not be loaded.')}</SettingsRow> : null}
        {webhooks.data?.length === 0 ? <SettingsRow>{t('No webhooks yet.')}</SettingsRow> : null}
        {webhooks.data?.map((webhook) => <div key={webhook.id} className="flex flex-col">
          <SettingsRow className="flex-nowrap">
            <RowIcon><Global /></RowIcon>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="flex items-center gap-2 text-[13px] font-medium text-foreground">{webhook.name}{webhook.enabled ? null : <Badge variant="secondary">{t('Off')}</Badge>}</span>
              <span className="truncate text-xs text-muted-foreground/70">{webhook.url}</span>
              <span className="text-xs text-muted-foreground/70">{webhook.event_types.join(', ')} · {webhook.project_ids.map((id) => projectNames.get(id) ?? t('Unavailable project')).join(', ') || t('No projects')}</span>
            </div>
            <Switch aria-label={t('Send events to {n1}', { n1: webhook.name })} checked={webhook.enabled} disabled={updateWebhook.isPending} onCheckedChange={(enabled) => updateWebhook.mutate({ webhookId: webhook.id, body: { enabled } }, { onError: (error) => toast.error(failure(error, 'The webhook could not be changed.')) })} />
            <span className="flex gap-1">
              <Button variant="ghost" type="button" aria-expanded={openDeliveries === webhook.id} onClick={() => setOpenDeliveries(openDeliveries === webhook.id ? undefined : webhook.id)}>{t('Deliveries')}</Button>
              <Button variant="ghost" type="button" onClick={() => setEditing(webhook)}>{t('Edit')}</Button>
              <Button variant="ghost" type="button" disabled={rotateSecret.isPending} onClick={() => void rotate(webhook)}>{t('Rotate secret')}</Button>
              <Button variant="ghost" type="button" disabled={deleteWebhook.isPending} onClick={async () => { if (await confirmAction({ title: t('Delete {n1}?', { n1: webhook.name }), description: t('Pending deliveries are not sent, and the delivery log is removed.'), confirmLabel: t('Delete'), danger: true })) deleteWebhook.mutate(webhook.id, { onError: () => toast.error(t('The webhook could not be deleted.')) }) }}>{t('Delete')}</Button>
            </span>
          </SettingsRow>
          {openDeliveries === webhook.id ? <Deliveries workspaceId={workspace.id} webhookId={webhook.id} /> : null}
        </div>)}
      </div>
    </SettingsCard>
    {editing ? <WebhookDialog
      workspaceId={workspace.id}
      webhook={editing === 'new' ? undefined : editing}
      projects={projects}
      projectsLoading={projectsQuery.isPending}
      onClose={() => setEditing(undefined)}
      onCreated={(name, value) => showSecret(name, value)}
    /> : null}
  </>
}

function Deliveries({ workspaceId, webhookId }: { workspaceId: string; webhookId: string }) {
  const deliveries = useWebhookDeliveries(workspaceId, webhookId)
  const retry = useRetryWebhookDelivery(workspaceId, webhookId)
  return <div className="border-t bg-muted/30 px-4 py-3 text-xs">
    {deliveries.isPending ? <LoadingText>{t('Loading deliveries…')}</LoadingText> : null}
    {deliveries.isError ? <p className="m-0" role="alert">{t('Deliveries could not be loaded.')}</p> : null}
    {deliveries.data?.length === 0 ? <p className="m-0 text-muted-foreground">{t('No deliveries in the last 30 days.')}</p> : null}
    {deliveries.data?.length ? <table className="w-full border-collapse">
      <thead className="text-left text-muted-foreground">
        <tr><th className="py-1 pr-3 font-medium">{t('Event')}</th><th className="py-1 pr-3 font-medium">{t('State')}</th><th className="py-1 pr-3 font-medium">{t('Attempts')}</th><th className="py-1 pr-3 font-medium">{t('Last answer')}</th><th className="py-1 pr-3 font-medium">{t('Created')}</th><th /></tr>
      </thead>
      <tbody>
        {deliveries.data.map((delivery) => <DeliveryRow key={delivery.id} delivery={delivery} retrying={retry.isPending} onRetry={() => retry.mutate(delivery.id, { onError: () => toast.error(t('The delivery could not be sent again.')) })} />)}
      </tbody>
    </table> : null}
  </div>
}

function DeliveryRow({ delivery, retrying, onRetry }: { delivery: WebhookDelivery; retrying: boolean; onRetry: () => void }) {
  const badge = STATE_BADGES[delivery.state] ?? { label: delivery.state, variant: 'secondary' as const }
  const answer = delivery.last_status != null ? t('HTTP {n1}', { n1: delivery.last_status }) : delivery.last_error ?? '—'
  return <tr className="border-t border-border/60">
    <td className="py-1.5 pr-3"><code>{delivery.event_type}</code></td>
    <td className="py-1.5 pr-3"><Badge variant={badge.variant}>{badge.label}</Badge></td>
    <td className="py-1.5 pr-3 tabular-nums">{delivery.attempt_count}</td>
    <td className="py-1.5 pr-3">{answer}</td>
    <td className="py-1.5 pr-3 text-muted-foreground">{relativeTime(delivery.created_at)}</td>
    <td className="py-1.5 text-right">{delivery.state === 'failed' || delivery.state === 'cancelled' ? <Button size="sm" variant="outline" type="button" disabled={retrying} onClick={onRetry}>{t('Retry')}</Button> : null}</td>
  </tr>
}

function WebhookDialog({ workspaceId, webhook, projects, projectsLoading, onClose, onCreated }: {
  workspaceId: string
  webhook?: WebhookSubscription
  projects: { id: string; name: string }[]
  projectsLoading: boolean
  onClose: () => void
  onCreated: (name: string, secret: string) => void
}) {
  const createWebhook = useCreateWebhook(workspaceId)
  const updateWebhook = useUpdateWebhook(workspaceId)
  const [name, setName] = useState(webhook?.name ?? '')
  const [url, setUrl] = useState(webhook?.url ?? '')
  const [eventTypes, setEventTypes] = useState<WebhookEventType[]>(webhook?.event_types ?? EVENT_TYPES.map((event) => event.value))
  const [projectIds, setProjectIds] = useState<string[]>(webhook?.project_ids ?? [])
  const [enabled, setEnabled] = useState(webhook?.enabled ?? true)
  const [error, setError] = useState<string>()
  const pending = createWebhook.isPending || updateWebhook.isPending
  const ready = name.trim() !== '' && url.trim() !== '' && eventTypes.length > 0 && projectIds.length > 0

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!ready) return
    const body = { name: name.trim(), url: url.trim(), event_types: eventTypes, project_ids: projectIds, enabled }
    setError(undefined)
    try {
      if (webhook) {
        await updateWebhook.mutateAsync({ webhookId: webhook.id, body })
      } else {
        const created = await createWebhook.mutateAsync(body)
        onCreated(created.name, created.signing_secret)
      }
      onClose()
    } catch (caught) {
      setError(failure(caught, webhook ? t('The webhook could not be saved.') : t('The webhook could not be created.')))
    }
  }

  return <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
    <DialogContent className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>{webhook ? t('Edit {n1}', { n1: webhook.name }) : t('Add webhook')}</DialogTitle>
        <DialogDescription>{webhook ? t('Changes apply to the next event.') : t('The signing secret is shown once, after you add the webhook.')}</DialogDescription>
      </DialogHeader>
      <form id="webhook-form" className="grid gap-4" onSubmit={(event) => void submit(event)}>
        <Field><FieldLabel htmlFor="webhook-name">{t('Name')} <RequiredMark /></FieldLabel><Input id="webhook-name" value={name} maxLength={100} onChange={(event) => setName(event.target.value)} placeholder={t('Billing sync')} /></Field>
        <Field><FieldLabel htmlFor="webhook-url">{t('URL')} <RequiredMark /></FieldLabel><Input id="webhook-url" type="url" value={url} maxLength={2048} onChange={(event) => setUrl(event.target.value)} placeholder="https://example.com/orbit-webhook" /></Field>
        <div role="group" aria-labelledby="webhook-events" className="grid gap-3">
          <span id="webhook-events" className="text-sm font-medium">{t('Events')} <RequiredMark /></span>
          {EVENT_TYPES.map((option) => <Label key={option.value} className="flex items-center gap-2">
            <Checkbox checked={eventTypes.includes(option.value)} onCheckedChange={(checked) => setEventTypes(checked ? [...eventTypes, option.value] : eventTypes.filter((other) => other !== option.value))} />
            {option.label}
          </Label>)}
        </div>
        <div className="grid gap-3">
          <span className="text-sm font-medium">{t('Projects')} <RequiredMark /></span>
          <ProjectPicker id="webhook-projects" projects={projects} selected={projectIds} onChange={setProjectIds} empty={projectsLoading ? t('Loading projects…') : projects.length ? undefined : t('This workspace has no active projects.')} />
        </div>
        <Label className="flex items-center gap-2"><Switch checked={enabled} onCheckedChange={setEnabled} /> {t('Send events')}</Label>
        {error ? <p className="m-0 text-destructive" role="alert">{error}</p> : null}
      </form>
      <DialogFooter>
        <Button variant="outline" type="button" onClick={onClose}>{t('Cancel')}</Button>
        <Button type="submit" form="webhook-form" disabled={pending || !ready}>{webhook ? t('Save') : t('Add webhook')}</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
}
