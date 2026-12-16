import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import { plainFailure } from '../components/failure'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { shortDay } from '../inbox/words'
import { useOff } from '../switches'
import { ai } from '../work/api'
import { useInbox } from '../inbox/api'
import { t } from '@/features/circleai/i18n'

type Item = { id: string; title: string }
interface Share { id: string; guest_name: string; email: string | null; expires_at: string }

/** Flow-11: name the guest, pick what they see, then email the link or copy it. */
export function ShareDialog({ projectId, tasks, features = [], onClose }: { projectId: string; tasks: Item[]; features?: Item[]; onClose: () => void }) {
  const { workspace } = useWorkspace()
  const queryClient = useQueryClient()
  const path = `${workspace.id}/projects/${projectId}`
  const off = useOff(workspace.id)
  const shares = useQuery({ queryKey: ['circleai', 'shares', path], queryFn: () => ai<{ shares: Share[] }>(`${path}/shares`), retry: false })
  const decisions = useQuery({ queryKey: ['circleai', 'decisions', `${path}/decisions`], queryFn: () => ai<{ decisions: Item[] }>(`${path}/decisions`), enabled: !off.includes('decisions'), retry: false }).data?.decisions ?? []
  const proposals = useInbox(workspace.id).data?.waiting?.filter((item) => item.project_id === projectId && item.kind === 'task') ?? []
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set())
  const [link, setLink] = useState<{ id: string; url: string; emailed: boolean }>()
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['circleai', 'shares'] })
  const create = useMutation({
    mutationFn: (body: object) => ai<{ id: string; path: string; emailed: boolean }>(`${path}/shares`, 'POST', body),
    onSuccess: (made) => { setLink({ id: made.id, url: `${window.location.origin}${made.path}`, emailed: made.emailed }); void refresh() },
  })
  const revoke = useMutation({ mutationFn: (id: string) => ai(`${workspace.id}/shares/${id}`, 'DELETE'), onSuccess: (_, id) => { setLink((old) => (old?.id === id ? undefined : old)); void refresh() }, onError: (error) => toast.error(error.message) })
  const pick = (label: string, items: Item[]) => (items.length ? (
    <fieldset className="flex max-h-40 flex-col overflow-y-auto">
      <legend className="text-sm font-medium">{t(label)}</legend>
      {items.map((item) => (
        <label key={item.id} className="flex min-h-control shrink-0 items-center gap-2 text-sm">
          <Checkbox checked={picked.has(item.id)} onCheckedChange={(on) => setPicked((old) => { const next = new Set(old); if (on) next.add(item.id); else next.delete(item.id); return next })} />
          {item.title}
        </label>
      ))}
    </fieldset>
  ) : null)
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent>
        <DialogHeader><DialogTitle>{t('Share with a guest')}</DialogTitle></DialogHeader>
        {link ? (
          <div className="flex flex-col gap-2">
            <p className="text-sm">{link.emailed ? t('The link was emailed. You can also copy it.') : t('Copy the link and send it to your guest. It is shown only now.')}</p>
            <Input aria-label={t('Guest link')} readOnly value={link.url} onFocus={(event) => event.target.select()} />
            <Button onClick={() => void navigator.clipboard.writeText(link.url).then(() => toast(t('Link copied')), () => toast.error(t('Could not copy. Select the link and copy it.')))}>{t('Copy link')}</Button>
          </div>
        ) : (
          <form className="flex flex-col gap-3" onSubmit={(event) => {
            event.preventDefault()
            const form = new FormData(event.currentTarget)
            create.mutate({ name: form.get('name'), email: form.get('email'), days: Number(form.get('days')), tasks: tasks.filter((item) => picked.has(item.id)).map((item) => item.id), decisions: decisions.filter((item) => picked.has(item.id)).map((item) => item.id), features: features.filter((item) => picked.has(item.id)).map((item) => item.id), proposals: proposals.filter((item) => picked.has(item.id)).map((item) => item.id) })
          }}>
            <p className="text-sm text-muted-foreground">{t('A guest sees progress, milestones, scope and only what you pick here. Never transcripts or recordings.')}</p>
            <label className="flex flex-col gap-1 text-sm">{t('Name')}<Input name="name" required autoFocus /></label>
            <label className="flex flex-col gap-1 text-sm">{t('Email, if you want it sent')}<Input name="email" type="email" /></label>
            <label className="flex flex-col gap-1 text-sm">{t('The link works for')}
              <select name="days" defaultValue="30" className="min-h-control rounded-md border border-control-edge bg-surface px-2 text-sm"><option value="7">{t('7 days')}</option><option value="30">{t('30 days')}</option><option value="90">{t('90 days')}</option></select>
            </label>
            {pick('Waiting on the guest', proposals)}
            {pick('Features', features)}
            {pick(t('Tasks'), tasks)}
            {pick(t('Decisions'), decisions)}
            {create.error ? <p role="alert" className="text-sm text-destructive">{plainFailure(create.error)}</p> : null}
            <Button type="submit" disabled={create.isPending}>{t('Create link')}</Button>
          </form>
        )}
        {shares.data?.shares.map((share) => (
          <div key={share.id} className="flex items-center gap-2 border-b border-border text-sm">
            <span className="min-w-0 flex-1 truncate">{share.guest_name}{t(', until')} {shortDay(share.expires_at)}</span>
            <Button variant="ghost" disabled={revoke.isPending} onClick={() => revoke.mutate(share.id)}>{revoke.isPending && revoke.variables === share.id ? t('Turning off...') : t('Turn off link')}</Button>
          </div>
        ))}
        {revoke.isSuccess ? <p role="status" className="text-sm">{t('The link is off.')}</p> : null}
        {shares.error ? <p role="alert" className="text-sm text-destructive">{plainFailure(shares.error)}</p> : null}
      </DialogContent>
    </Dialog>
  )
}
