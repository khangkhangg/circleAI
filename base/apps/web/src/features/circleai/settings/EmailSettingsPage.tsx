import { plainFailure } from '@/features/circleai/components/failure'
import { useState } from 'react'
import { confirmAction } from '@/components/common/confirmAction'
import { SettingsCard } from '@/components/common/SettingsCard'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/password-input'
import { useSave, useSettings, type Mail } from './api'
import { t } from '@/features/circleai/i18n'

const BASE = {
  set: 'Invites and password recovery now use this account too.',
  not_allowed: 'Invites and password recovery are sent by the base app. Only the server owner can change its mail server.',
  failed: 'The base app did not take this mail server. It may be set by ORBIT_SMTP_ variables.',
}

function EmailForm({ saved, onBase }: { saved: Mail; onBase: (base: Mail['base']) => void }) {
  const [key, setKey] = useState('')
  const [from, setFrom] = useState(saved.from)
  const [url, setUrl] = useState(saved.app_url || window.location.origin)
  const save = useSave<Mail>('email')
  const test = useSave<{ to: string }>('email/test', 'POST')
  async function submit() {
    if (key && !await confirmAction({ title: t('Send email through Resend?'), description: t('Addresses and email text leave this server. No email carries meeting content.'), confirmLabel: t('Save') })) return
    test.reset()
    save.mutate({ key, from, app_url: url }, { onSuccess: (done) => onBase(done.base) })
  }
  return (
    <form className="flex flex-col gap-3" onSubmit={(event) => { event.preventDefault(); void submit() }}>
      <Field><FieldLabel htmlFor="mail-key">{t('Resend API key')}</FieldLabel><PasswordInput id="mail-key" autoComplete="new-password" placeholder={saved.has_key ? t('Saved. Leave empty to keep it.') : ''} value={key} onChange={(event) => setKey(event.target.value)} /></Field>
      <Field><FieldLabel htmlFor="mail-from">{t('Sender')}</FieldLabel><Input id="mail-from" placeholder={t('CircleAI <hello@example.com>')} value={from} onChange={(event) => setFrom(event.target.value)} /></Field>
      <Field><FieldLabel htmlFor="mail-url">{t('App address used in email links')}</FieldLabel><Input id="mail-url" type="url" value={url} onChange={(event) => setUrl(event.target.value)} /></Field>
      {saved.environment && !saved.has_key ? <p className="text-sm text-muted-foreground">{t('No key is saved here, so RESEND_API_KEY and RESEND_FROM from this server are used.')}</p> : null}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={save.isPending}>{t('Save')}</Button>
        <Button type="button" variant="outline" disabled={!saved.ready || test.isPending} onClick={() => test.mutate({})}>{t('Send test email')}</Button>
        {saved.has_key ? <Button type="button" variant="ghost" onClick={() => save.mutate({ remove_key: true, from, app_url: url })}>{t('Remove key')}</Button> : null}
        {test.data ? <span role="status" className="text-sm">{t('A test email went to {to}.', { to: test.data.to })}</span> : null}
      </div>
      {save.error || test.error ? <p role="alert" className="text-sm text-destructive">{(save.error ?? test.error)!.message}</p> : null}
    </form>
  )
}

export function EmailSettingsPage() {
  const query = useSettings<Mail>('email')
  const [base, setBase] = useState<Mail['base']>()
  if (query.error) return <p role="alert">{plainFailure(query.error)}</p>
  if (!query.data) return null
  return (
    <SettingsCard title={t('Email')}>
      <EmailForm key={JSON.stringify(query.data)} saved={query.data} onBase={setBase} />
      {base ? <p role="status" className="mt-3 text-sm">{t(BASE[base])}</p> : null}
    </SettingsCard>
  )
}
