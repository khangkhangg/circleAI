import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { invitationRequest } from '@/features/settings/lib/invitation'
import { useCreateInvitation } from '@/features/workspaces/api'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { t } from '@/features/circleai/i18n'

const MOST = 20

export const addresses = (text: string) => [...new Set(text.split(/[\s,;]+/).filter(Boolean))]

interface Result { email: string; link?: string; error?: string }

/** Setup-invite-1440: up to 20 members at once. An address the server cannot email gets a link to copy. */
export function InviteDialog({ onClose }: { onClose: () => void }) {
  const { workspace } = useWorkspace()
  const invite = useCreateInvitation(workspace.id)
  const [text, setText] = useState('')
  const [results, setResults] = useState<Result[]>()
  const [sending, setSending] = useState(false)
  const list = addresses(text)

  const one = async (email: string, delivery: 'smtp' | 'manual') => {
    const request = invitationRequest(email, 'Member', [], delivery)
    if ('problem' in request) throw new Error(request.problem)
    return invite.mutateAsync(request.body)
  }
  const send = async () => {
    setSending(true)
    const done: Result[] = []
    for (const email of list) {
      try {
        await one(email, 'smtp')
        done.push({ email })
      } catch {
        try {
          done.push({ email, link: (await one(email, 'manual')).url ?? undefined })
        } catch (error) {
          done.push({ email, error: (error as Error).message || t('Not invited') })
        }
      }
    }
    setResults(done)
    setSending(false)
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent>
        <DialogHeader><DialogTitle>{t('Invite people')}</DialogTitle></DialogHeader>
        {results ? (
          <div className="flex max-h-96 flex-col gap-3 overflow-y-auto">
            {results.map((result) => (
              <div key={result.email} className="flex flex-col gap-1 text-sm">
                <span>{result.email}: {result.error ?? (result.link ? t('Not emailed. Copy this link and send it.') : t('Emailed'))}</span>
                {result.link ? <Input aria-label={t('Invite link for {email}', { email: result.email })} readOnly value={result.link} onFocus={(event) => event.target.select()} /> : null}
              </div>
            ))}
            <Button onClick={onClose}>{t('Done')}</Button>
          </div>
        ) : (
          <form className="flex flex-col gap-3" onSubmit={(event) => { event.preventDefault(); void send() }}>
            <label className="flex flex-col gap-1 text-sm">{t('Email addresses, one per line')}<Textarea value={text} onChange={(event) => setText(event.target.value)} rows={6} autoFocus /></label>
            <p className="text-sm text-muted-foreground">{t('Up to {MOST} at a time. Role: Member.', { MOST })}</p>
            {list.length > MOST ? <p role="alert" className="text-sm text-destructive">{t('That is')} {list.length} {t('addresses. Remove')} {list.length - MOST}.</p> : null}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={onClose}>{t('Cancel')}</Button>
              <Button type="submit" disabled={sending || !list.length || list.length > MOST}>{sending ? t('Sending...') : t('Send invites')}</Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
