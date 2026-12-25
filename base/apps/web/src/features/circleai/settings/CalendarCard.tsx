import { useContext, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { confirmAction } from '@/components/common/confirmAction'
import { SettingsCard } from '@/components/common/SettingsCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { writeClipboard } from '@/lib/clipboard'
import { WorkspaceContext } from '@/features/workspaces/workspaceContext'
import { t } from '../i18n'
import { ai } from '../work/api'

/** The person's private .ics link. The service keeps only a hash, so the link is shown once. */
export function CalendarCard() {
  const workspace = useContext(WorkspaceContext)?.workspace
  const client = useQueryClient()
  const [url, setUrl] = useState('')
  const key = ['circleai', 'calendar', workspace?.id]
  const path = `${workspace?.id}/calendar/token`
  const status = useQuery({ queryKey: key, enabled: !!workspace, retry: false, queryFn: () => ai<{ on: boolean }>(path) })
  const make = useMutation({
    mutationFn: () => ai<{ url: string }>(path, 'POST', {}),
    onSuccess: (done) => { setUrl(done.url); void client.invalidateQueries({ queryKey: key }) },
  })
  const turnOff = useMutation({
    mutationFn: () => ai(path, 'DELETE', {}),
    onSuccess: () => { setUrl(''); void client.invalidateQueries({ queryKey: key }) },
  })
  if (!workspace) return null
  const on = !!status.data?.on
  async function copy() {
    try { await writeClipboard(url); toast.success(t('Link copied')) } catch { toast.error(t('Could not copy the link.')) }
  }
  async function reset() {
    if (await confirmAction({ title: t('Reset the calendar link?'), description: t('The old link stops working. Add the new one to your calendar.'), confirmLabel: t('Reset link') })) make.mutate()
  }
  return (
    <SettingsCard title={t('Calendar')} description={t('Paste into Google Calendar, Outlook or Apple Calendar. Anyone with the link can see your due dates.')}>
      <div className="flex flex-col gap-3">
        {url ? (
          <div className="flex items-center gap-2">
            <Input readOnly aria-label={t('Calendar link')} value={url} onFocus={(event) => event.target.select()} />
            <Button type="button" variant="outline" onClick={() => void copy()}><i className="fa-regular fa-copy" aria-hidden />{t('Copy')}</Button>
          </div>
        ) : on ? <p className="text-sm text-muted-foreground">{t('The link is on. It is shown only once, so reset it to get a new one.')}</p> : null}
        {(make.error || turnOff.error) ? <p role="alert" className="text-sm text-destructive">{t('Could not change the calendar link. Try again.')}</p> : null}
        <div className="flex flex-wrap gap-2">
          {on ? <>
            <Button type="button" variant="outline" disabled={make.isPending} onClick={() => void reset()}><i className="fa-solid fa-rotate" aria-hidden />{t('Reset link')}</Button>
            <Button type="button" variant="ghost" disabled={turnOff.isPending} onClick={() => turnOff.mutate()}>{t('Turn off')}</Button>
          </> : <Button type="button" disabled={make.isPending || status.isPending} onClick={() => make.mutate()}><i className="fa-solid fa-calendar-plus" aria-hidden />{t('Create link')}</Button>}
        </div>
      </div>
    </SettingsCard>
  )
}
