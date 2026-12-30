import { plainFailure } from '@/features/circleai/components/failure'
import { useState } from 'react'
import { Link } from 'react-router'
import { confirmAction } from '@/components/common/confirmAction'
import { SettingsCard } from '@/components/common/SettingsCard'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/password-input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Banner } from '../components/states'
import { useSave, useSettings, type Provider } from './api'
import { t, lazy } from '@/features/circleai/i18n'

const NAMES: Record<string, string> = lazy(() => ({
  none: 'None (sample text)', local: t('Local or self-hosted address'), openai: 'OpenAI', deepseek: 'DeepSeek', gemini: 'Gemini', groq: 'Groq', openrouter: 'OpenRouter',
}))
const CHOICES = {
  language: Object.keys(NAMES),
  speech: ['none', 'local', 'openai', 'gemini', 'groq'],
}
const HERE = /^https?:\/\/(localhost|127\.|10\.|192\.168\.|\[::1\])/

export function ProviderCard({ part, saved }: { part: 'language' | 'speech'; saved: Provider }) {
  const [provider, setProvider] = useState(saved.provider)
  const [address, setAddress] = useState(saved.base_url)
  const [model, setModel] = useState(saved.model)
  const [key, setKey] = useState('')
  const [embedding, setEmbedding] = useState(saved.embedding ?? '')
  const save = useSave('ai')
  const test = useSave('ai/test', 'POST')
  const local = provider === 'local'
  const cloud = provider !== 'none' && !local
  const sent = part === 'speech' ? 'audio' : 'text'
  const changed = provider !== saved.provider || embedding !== (saved.embedding ?? '') || model !== saved.model || key !== '' || (local && address !== saved.base_url)
  async function submit() {
    const leaves = cloud || (local && !HERE.test(address))
    if (leaves && !await confirmAction({ title: `Send meeting ${sent} outside this server?`, description: t('The provider receives the meeting {sent}.', { sent }), confirmLabel: t('Save') })) return
    test.reset()
    save.mutate({ part, provider, base_url: local ? address : '', model, key, embedding })
  }
  return (
    <SettingsCard title={part === 'speech' ? t('Speech to text') : t('Language model')}>
      {part === 'speech' ? <p className="mb-3 text-sm text-muted-foreground">{t('Speech to text now has its own page:')} <Link className="underline" to="/settings/voice">{t('Voice to text')}</Link>.</p> : null}
        <form className="flex max-w-md flex-col gap-3" onSubmit={(event) => { event.preventDefault(); void submit() }}>
        <Field><FieldLabel htmlFor={`${part}-provider`}>{t('Provider')}</FieldLabel>
          <Select items={CHOICES[part].map((value) => ({ value, label: NAMES[value] }))} value={provider} onValueChange={(next) => { setProvider(String(next)); setKey(''); if (next !== saved.provider) { setModel(''); setEmbedding('') } }}>
            <SelectTrigger id={`${part}-provider`}><SelectValue /></SelectTrigger>
            <SelectContent>{CHOICES[part].map((value) => <SelectItem key={value} value={value}>{t(NAMES[value])}</SelectItem>)}</SelectContent>
          </Select>
        </Field>
        {provider === 'none' ? <p className="text-sm text-muted-foreground">{part === 'speech' ? t('Meetings get a fixed sample transcript so you can try the app without a model.') : t('Answers and summaries use fixed sample text so you can try the app without a model.')}</p> : null}
        {cloud || (local && saved.remote) ? <Banner tone="warning">{cloud ? t(NAMES[provider]) : saved.name} {t('receives the meeting')} {sent}{t('. It leaves this server.')}</Banner> : null}
        {local ? <Field><FieldLabel htmlFor={`${part}-address`}>{t('Address')}</FieldLabel><Input id={`${part}-address`} required placeholder={t('http://127.0.0.1:11434/v1')} value={address} onChange={(event) => setAddress(event.target.value)} /></Field> : null}
        {provider !== 'none' ? <>
          <Field><FieldLabel htmlFor={`${part}-model`}>{t('Model')}</FieldLabel><Input id={`${part}-model`} required={local} placeholder={local ? t('Model name') : t('Leave empty for the usual model')} value={model} onChange={(event) => setModel(event.target.value)} /></Field>
          {part === 'language' ? <Field><FieldLabel htmlFor="language-embedding">{t('Embedding model')}</FieldLabel><Input id="language-embedding" placeholder={local ? t('For search by meaning, else search uses words') : t('Leave empty for the usual one')} value={embedding} onChange={(event) => setEmbedding(event.target.value)} /></Field> : null}
          <Field><FieldLabel htmlFor={`${part}-key`}>{t('API key')}</FieldLabel><PasswordInput id={`${part}-key`} autoComplete="new-password" placeholder={saved.has_key && provider === saved.provider ? t('Saved. Leave empty to keep it.') : local ? t('Only if the server needs one') : ''} value={key} onChange={(event) => setKey(event.target.value)} /></Field>
        </> : null}
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit" disabled={save.isPending || !changed}>{t('Save')}</Button>
          {saved.provider !== 'none' ? <Button type="button" variant="outline" disabled={changed || test.isPending} onClick={() => test.mutate({ part })}>{test.isPending ? t('Testing...') : t('Test connection')}</Button> : null}
          {test.isSuccess && !changed ? <span role="status" className="text-sm">{t('Connection works.')}</span> : null}
        </div>
        {save.error || test.error ? <p role="alert" className="text-sm text-destructive">{(save.error ?? test.error)?.message}</p> : null}
      </form>
    </SettingsCard>
  )
}

export function AiSettingsPage() {
  const query = useSettings<{ language: Provider; speech: Provider }>('ai')
  if (query.error) return <p role="alert">{plainFailure(query.error)}</p>
  if (!query.data) return null
  return (
    <>
      {(['speech', 'language'] as const).map((part) => <ProviderCard key={`${part} ${JSON.stringify(query.data[part])}`} part={part} saved={query.data[part]} />)}
    </>
  )
}
