import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { plainFailure } from '@/features/circleai/components/failure'
import { Banner } from '../components/states'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/password-input'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { Switch } from '@/components/ui/switch'
import { t } from '@/features/circleai/i18n'
import { CheckIcon, WarnIcon } from '../shell/icons'
import { useSave, useSettings, type Workspace } from './api'

type Source = 'default' | 'workspace' | 'person'
interface Item { value: string | boolean | null; source: Source }
interface LocalModel { id: string; name: string; mb: number; note: string }
interface VoiceView {
  admin: boolean
  values: Record<string, Item>
  warnings: string[]
  local_models: LocalModel[]
  models: Record<string, string[]>
  locked: string[]
}
interface TestResult { ok: boolean; seconds?: number; sample_seconds?: number; words?: number; words_per_minute?: number; where?: string; error?: string }

const PROVIDERS: [string, string][] = [
  ['gemini', 'Gemini, recommended'],
  ['groq', 'Groq'],
  ['openai', 'OpenAI'],
  ['compatible', 'Another OpenAI-compatible address'],
]
const BILLING = 'https://ai.google.dev/gemini-api/docs/billing'
const mb = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)} GB` : `${n} MB`)

/** Which of the two kinds of row this is: admins set it for the workspace, or each person chooses. */
function Tag({ mine }: { mine: boolean }) {
  return (
    <span className={`rounded-md border px-1.5 text-xs font-medium ${mine ? 'border-primary bg-selected' : 'border-input bg-background'}`}>
      {mine ? t('Your choice') : t('Workspace default (admins)')}
    </span>
  )
}

function Row({ title, mine, hint, children }: { title: string; mine: boolean; hint: string; children: ReactNode }) {
  return (
    <div className="grid gap-3 border-t border-border py-4 first:border-t-0 md:grid-cols-2 md:gap-6">
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2 text-base font-medium">{title}<Tag mine={mine} /></div>
        <p className="text-sm text-muted-foreground">{hint}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  )
}

function Bullet({ children }: { children: ReactNode }) {
  return <li className="flex gap-2 text-sm text-muted-foreground"><CheckIcon className="mt-0.5 size-3 shrink-0" />{children}</li>
}

function Card({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`flex flex-col gap-4 rounded-lg border border-border bg-card p-5 ${className}`}>
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  )
}

function Voice({ view }: { view: VoiceView }) {
  const save = useSave<VoiceView>('voice')
  const test = useSave<TestResult>('voice/test', 'POST')
  const download = useSave<unknown>('voice/download', 'POST')
  const workspace = useSettings<Workspace>('workspace')
  const days = useSave('workspace')
  const [replacing, setReplacing] = useState(false)
  const [key, setKey] = useState('')
  // Choices of the provider card stay a draft until Save changes: nothing is stored by looking at a card.
  const [draft, setDraft] = useState<Record<string, string>>({})
  const [keyError, setKeyError] = useState('')
  const [addressError, setAddressError] = useState('')
  const [slow, setSlow] = useState(false)
  const saved = (name: string) => view.values[`voice.${name}`]?.value
  const get = (name: string) => (name in draft ? draft[name] : saved(name))
  const choose = (patch: Record<string, string>) => {
    setAfterSave(false)
    setKeyError('')
    setAddressError('')
    setSlow(false)
    test.reset()
    setDraft((now) => {
      // Not set yet starts clean: no old address, model or key stays in the draft
      const next = patch.tier === 'none' ? { ...patch } : { ...now, ...patch }
      for (const [name, value] of Object.entries(patch)) if (value === String(saved(name) ?? '')) delete next[name]
      return next
    })
  }
  const text = (name: string) => String(get(name) ?? '')
  const put = (name: string, value: string | boolean | null, scope?: string) => save.mutate({ [`voice.${name}`]: value, ...(scope ? { scope } : {}) })
  const tier = text('tier')
  const provider = text('provider')
  const models = view.models[provider] ?? []
  const locked = !view.admin
  const keySet = get('api_key') === 'set'
  const [afterSave, setAfterSave] = useState(false)
  // after Save the check result is shown beside Saved, not as a second message
  const result = afterSave ? undefined : test.data
  const checked = afterSave ? test.data : undefined
  const spoken = text('language') === 'auto' ? '' : text('language') === 'vi' ? t('Vietnamese') + ': ' : t('English') + ': '
  const model = text('model')

  const dirty = Object.keys(draft).length > 0 || key !== ''
  const needsKey = tier === 'cloud' && provider !== 'compatible' && !key && !(keySet && provider === saved('provider'))
  const body = () => ({ ...Object.fromEntries(Object.entries(draft).map(([name, value]) => [`voice.${name}`, value])), ...(key ? { 'voice.api_key': key } : {}) })
  const clear = () => {
    setDraft({})
    setKey('')
    setReplacing(false)
    setKeyError('')
    setAddressError('')
    setSlow(false)
    test.reset()
  }
  const discard = () => {
    clear()
    save.reset()
  }
  // an address typed here must be a web address with a host; the draft stays when it is not
  const badAddress = () => {
    if (!('address' in draft) || !(tier === 'device' || (tier === 'cloud' && provider === 'compound'))) return false
    try {
      if (/^https?:$/.test(new URL(text('address')).protocol)) return false
    } catch {
      // not an address at all
    }
    setAddressError(t('Type an address such as http://127.0.0.1:11434/v1'))
    return true
  }
  const submit = () => {
    if (needsKey) return setKeyError(t('Type the API key'))
    if (badAddress()) return
    const hadAddress = 'address' in draft
    save.mutate(body(), { onSuccess: () => { clear(); if (hadAddress) { setAfterSave(true); test.mutate({}) } } })
  }
  const runTest = () => {
    setAfterSave(false)
    if (needsKey) return setKeyError(t('Type the API key'))
    if (badAddress()) return
    setSlow(false)
    test.mutate(body())
  }
  const { isPending: testing, reset: resetTest } = test
  // The service gives up after 15 s; this is the page's own stop so "Testing..." never stays.
  useEffect(() => {
    if (!testing) return
    const timer = setTimeout(() => {
      resetTest()
      setSlow(true)
    }, 20_000)
    return () => clearTimeout(timer)
  }, [testing, resetTest])

  return (
    <div className="flex w-full max-w-225 flex-col gap-6 pb-4">
      <p className="text-sm text-muted-foreground">{t('Where recordings and spoken questions become text. This is the one place.')}</p>
      <h2 className="text-xl font-semibold">{t('Where should voice be turned into text?')}</h2>
      <RadioGroup aria-label={t('Where should voice be turned into text?')} value={tier} onValueChange={(next) => choose({ tier: String(next) })} className="grid gap-3 md:grid-cols-3">
        <label className={`flex min-h-control max-sm:min-h-11 flex-col gap-3 rounded-lg border p-4 ${tier === 'device' ? 'border-primary bg-selected' : 'border-input bg-card'}`}>
          <span className="flex items-center gap-2 text-base font-semibold"><RadioGroupItem value="device" disabled={locked} />{t('On this device')}</span>
          <span className="w-fit rounded-md border border-primary bg-selected px-1.5 text-xs font-semibold">{t('Recommended if offline')}</span>
          <ul className="flex flex-col gap-2"><Bullet>{t('Audio never leaves this server')}</Bullet><Bullet>{t('Free. Works with no internet')}</Bullet><Bullet>{t('Slower than real time on a Pi')}</Bullet></ul>
        </label>
        <label className={`flex min-h-control max-sm:min-h-11 flex-col gap-3 rounded-lg border p-4 ${tier === 'cloud' ? 'border-primary bg-selected' : 'border-input bg-card'}`}>
          <span className="flex items-center gap-2 text-base font-semibold"><RadioGroupItem value="cloud" disabled={locked} />{t('Your own cloud account')}</span>
          <span className="w-fit rounded-md border border-primary bg-selected px-1.5 text-xs font-semibold">{t('Recommended if no setup')}</span>
          <ul className="flex flex-col gap-2"><Bullet>{t('Audio goes to the provider you pick')}</Bullet><Bullet>{t('You pay the provider, no server to run')}</Bullet><Bullet>{t('Gemini first. Groq is the cheap option')}</Bullet></ul>
        </label>
        <div className="flex flex-col gap-3 rounded-lg border border-input bg-card p-4 opacity-70">
          <span className="flex items-center gap-2 text-base font-semibold"><RadioGroupItem value="hosted" disabled aria-label={t('Hosted by CircleAI')} />{t('Hosted by CircleAI')}</span>
          <span className="w-fit rounded-md border border-input bg-background px-1.5 text-xs font-semibold">{t('Coming later')}</span>
          <ul className="flex flex-col gap-2"><Bullet>{t('We run it for you and bill per hour')}</Bullet><Bullet>{t('Not open yet')}</Bullet></ul>
          <label className="flex min-h-control items-center gap-3 text-sm">
            <Switch checked={get('notify_hosted') === true} onCheckedChange={(next) => put('notify_hosted', next)} aria-label={t('Tell me when Hosted by CircleAI is ready')} />
            {t('Tell me when Hosted by CircleAI is ready')}
          </label>
        </div>
      <label
          className={`flex min-h-control max-sm:min-h-11 items-center gap-3 rounded-lg border px-4 py-2 text-sm md:col-span-3 ${tier === 'none' ? 'border-primary bg-selected' : 'border-input bg-card'}`}
        >
          <RadioGroupItem value="none" disabled={locked} />
          <span className="font-medium">{t('Not set yet')}</span>
          <span className="text-muted-foreground">{t('Recordings are kept but not turned into text.')}</span>
        </label>
        </RadioGroup>

      {tier === 'cloud' ? (
        <Card title={t('Your own cloud account')}>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm font-medium">{t('Provider')}
              <Select value={provider} onValueChange={(next) => choose({ provider: String(next), model: view.models[String(next)]?.[0] ?? '' })} items={PROVIDERS.map(([value, label]) => ({ value, label: t(label) }))} disabled={locked}>
                <SelectTrigger aria-label={t('Provider')}><SelectValue /></SelectTrigger>
                <SelectContent>{PROVIDERS.map(([value, label]) => <SelectItem key={value} value={value}>{t(label)}</SelectItem>)}</SelectContent>
              </Select>
              <span className="text-sm font-normal text-muted-foreground">{t('Groq is the cheap option. Test it on 10 Vietnamese clips first. OpenAI or another OpenAI-compatible address also work.')}</span>
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">{t('Model')}
              {models.length > 0 ? (
                <Select value={model} onValueChange={(next) => choose({ model: String(next) })} items={models.map((value) => ({ value, label: value }))} disabled={locked}>
                  <SelectTrigger aria-label={t('Model')}><SelectValue /></SelectTrigger>
                  <SelectContent>{models.map((value) => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent>
                </Select>
              ) : (
                <Input value={model} disabled={locked} onChange={(event) => choose({ model: event.target.value })} />
              )}
            </label>
          </div>
          {provider === 'compatible' ? (
            <label className="flex flex-col gap-1 text-sm font-medium">{t('Address')}
              <Input value={text('address')} disabled={locked} placeholder="http://127.0.0.1:11434/v1" onChange={(event) => choose({ address: event.target.value })} />
{addressError ? <span role="alert" className="flex items-center gap-2 text-sm font-normal text-destructive"><WarnIcon className="size-3.5" />{addressError}</span> : null}
            </label>
          ) : null}
          {view.warnings.map((line) => (
            <Banner key={line} tone="warning" action={line.startsWith('Google') ? <Button variant="outline" render={<a href={BILLING} target="_blank" rel="noreferrer" />} nativeButton={false}>{t('How to turn billing on')}</Button> : undefined}>{line}</Banner>
          ))}
          <div className="flex flex-col gap-1 text-sm font-medium">{t('API key')}
            <div className="flex flex-wrap items-center gap-2">
              {replacing || !keySet ? (
                <>
                  <PasswordInput aria-label={t('API key')} className="min-w-50 flex-1" autoComplete="new-password" value={key} disabled={locked} onChange={(event) => setKey(event.target.value)} />
                </>
              ) : (
                <>
                  <span role="textbox" aria-readonly="true" aria-label={t('API key, set')} className="flex min-h-control min-w-50 flex-1 items-center rounded-md border border-input bg-background px-3 font-mono text-sm">{'•'.repeat(16)}</span>
                  <Button variant="outline" disabled={locked} onClick={() => setReplacing(true)}>{t('Replace')}</Button>
                </>
              )}
              <Button variant="outline" disabled={(!keySet && !key) || testing} onClick={() => runTest()}>{t('Test key')}</Button>
            </div>
            {keyError ? (
        <span role="alert" className="flex items-center gap-2 text-sm text-destructive">
          <WarnIcon className="size-3.5" />
          {keyError}
        </span>
      ) : null}
      {result ? (result.ok
              ? <span role="status" className="flex items-center gap-2 text-sm font-normal text-ok"><CheckIcon className="size-3.5" /><span className="text-foreground">{t('Key works. {where} answered in {seconds} s.', { where: result.where ?? '', seconds: result.seconds ?? 0 })}</span></span>
              : <span role="alert" className="flex items-center gap-2 text-sm font-normal text-destructive"><WarnIcon className="size-3.5" />{result.error}</span>) : null}
          </div>
        </Card>
      ) : null}

      {tier === 'device' ? (
        <Card title={t('On this device')}>
          <RadioGroup aria-label={t('Model')} value={text('local_model')} onValueChange={(next) => choose({ local_model: String(next) })} className="grid gap-2">
            {view.local_models.map((item) => (
              <label key={item.id} className="flex min-h-control max-sm:min-h-11 items-center gap-3 rounded-md border border-input px-3 py-2 text-sm">
                <RadioGroupItem value={item.id} disabled={locked} />
                <span className="font-medium">{t(item.name)}, {mb(item.mb)}</span>
                <span className="text-muted-foreground">{t(item.note)}</span>
              </label>
            ))}
          </RadioGroup>
          <label className="flex flex-col gap-1 text-sm font-medium">{t('Address of your speech server')}
            <Input value={text('address')} disabled={locked} placeholder="http://127.0.0.1:11434/v1" onChange={(event) => choose({ address: event.target.value })} />
{addressError ? <span role="alert" className="flex items-center gap-2 text-sm font-normal text-destructive"><WarnIcon className="size-3.5" />{addressError}</span> : null}
          </label>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Button variant="outline" disabled={locked || download.isPending} onClick={() => download.mutate({})}>{t('Download')}</Button>
            <span role={download.isError ? 'alert' : undefined} className="text-muted-foreground">{download.error?.message ?? t('Works offline once downloaded.')}</span>
          </div>
        </Card>
      ) : null}

      <Card title={t('Language spoken')}>
        <SegmentedControl label={t('Language spoken')} className="w-full" value={text('language')} onValueChange={(next) => put('language', next, 'workspace')}
          options={[{ value: 'auto', label: t('Auto') }, { value: 'en', label: t('English') }, { value: 'vi', label: t('Vietnamese') }]} />
        <p className="text-sm text-muted-foreground">{t('Sent to the speech model. Auto can guess wrong on short clips.')}</p>
      </Card>

      <Card title={t('Privacy and defaults')}>
        <p className="text-sm text-muted-foreground">{t('Everyone can change the items marked Your choice. Admins set the items marked Workspace default (admins).')}</p>
        <div>
          <Row title={t('Who sees a new recording')} mine={false} hint={t('Starts as Only me. Opened from a project page it starts as that project. Widening always asks first.')}>
            <SegmentedControl label={t('Starting visibility')} className="w-full" value={text('default_visibility')} onValueChange={(next) => !locked && put('default_visibility', next)}
              options={[{ value: 'me', label: t('Only me') }, { value: 'project', label: t('Project members') }]} />
          </Row>
          <Row title={t('Suggest a project')} mine hint={t('The AI only offers a project. It never changes who can see the note.')}>
            <SegmentedControl label={t('AI project suggestion')} className="w-full" value={text('suggest_project')} onValueChange={(next) => put('suggest_project', next)}
              options={[{ value: 'off', label: t('Off') }, { value: 'suggest', label: t('Suggest only') }]} />
          </Row>
        {tier !== 'none' ? (
          <Row title={t('Voice questions in Ask')} mine hint={t('A spoken question is turned into text. Keep the recording, or delete it at once.')}>
            <SegmentedControl label={t('Voice questions in Ask')} className="w-full" value={text('keep_ask_audio')} onValueChange={(next) => put('keep_ask_audio', next)} options={[{ value: 'delete', label: t('Delete once text') }, { value: 'keep', label: t('Keep recording') }]} />
          </Row>
        ) : null}
          <Row title={t('Auto-tag rule')} mine hint={t('Tags are only suggested. Nothing is tagged on its own.')}>
            <SegmentedControl label={t('Auto-tag rule')} className="w-full" value={text('auto_tag')} onValueChange={(next) => put('auto_tag', next)}
              options={[{ value: 'suggest', label: t('Suggest only') }, { value: 'ask', label: t('Ask each time') }, { value: 'off', label: t('Off') }]} />
          </Row>
          <Row title={t('Keep uploaded audio')} mine={false} hint={t('After that the audio is deleted and the transcript stays.')}>
            <Select value={String(workspace.data?.audio_days ?? 'never')} disabled={locked || !workspace.data}
              onValueChange={(next) => days.mutate({ audio_days: next === 'never' ? null : Number(next) })}
              items={[['never', t('Never delete')], ['7', t('7 days')], ['30', t('30 days')], ['90', t('90 days')]].map(([value, label]) => ({ value, label }))}>
              <SelectTrigger aria-label={t('Days to keep audio')}><SelectValue /></SelectTrigger>
              <SelectContent>
                {[['never', t('Never delete')], ['7', t('7 days')], ['30', t('30 days')], ['90', t('90 days')]].map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
              </SelectContent>
            </Select>
          </Row>
        </div>
      </Card>

      <div className="sticky bottom-0 flex flex-wrap items-center gap-3 rounded-lg border border-border bg-background px-4 py-3 shadow-float">
        <Button variant="outline" disabled={testing || locked} onClick={runTest}>
          {testing ? t('Testing...') : t('Test with a sample')}
        </Button>
        {result?.ok ? (
          <span role="status" className="flex items-center gap-2 text-sm">
            <CheckIcon className="size-3.5 text-ok" />
            {t('Sample, {seconds} seconds, {spoken}{words} words, {rate} words a minute, took {took} s on {where}.', {
              seconds: result.sample_seconds ?? 0,
              spoken,
              words: result.words ?? 0,
              rate: result.words_per_minute ?? 0,
              took: result.seconds ?? 0,
              where: result.where ?? '',
            })}
          </span>
        ) : result ? (
          <span role="alert" className="flex items-center gap-2 text-sm text-destructive">
            <WarnIcon className="size-3.5" />
            {result.error}
          </span>
        ) : test.isError ? (
          <span role="alert" className="text-sm text-destructive">
            {test.error.message}
          </span>
        ) : slow ? (
          <span role="alert" className="text-sm text-destructive">
            {t('The test took too long. Check the key or address and try again.')}
          </span>
        ) : null}
        <span role="status" className="ml-auto flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          {save.isError ? (
            <span className="text-destructive">{save.error.message}</span>
          ) : save.isPending ? (
            t('Saving...')
          ) : dirty ? (
            <span className="flex items-center gap-2 text-foreground">
              <span aria-hidden="true" className="size-2 rounded-full bg-warn" />
              {t('Unsaved changes')}
            </span>
          ) : save.isSuccess ? (
            <>
              <CheckIcon className="size-3.5 text-ok" />
              {checked && !checked.ok ? t('Saved, but this address did not answer: {why}', { why: checked.error ?? '' }) : t('Saved')}
            </>
          ) : null}
        </span>
        {locked ? null : (
          <>
            <Button variant="outline" disabled={!dirty || save.isPending} onClick={discard}>
              {t('Discard')}
            </Button>
            <Button disabled={!dirty || save.isPending} onClick={submit}>
              {t('Save changes')}
            </Button>
          </>
        )}
      </div>
      <p className="text-sm text-muted-foreground">
        {t('The older speech form is still on')} <Link className="underline max-sm:inline-flex max-sm:min-h-11 max-sm:items-center" to="/settings/ai">{t('AI models')}</Link>.
      </p>
    </div>
  )
}

export function VoiceSettingsPage() {
  const query = useSettings<VoiceView>('voice')
  if (query.isError) return <p role="alert">{plainFailure(query.error)}</p>
  if (!query.data) return null
  return <Voice view={query.data} />
}
