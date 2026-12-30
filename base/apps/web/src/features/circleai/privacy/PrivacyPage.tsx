import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useTeamMembers } from '@/features/workspaces/api'
import { useMailEnabled } from '@/features/mail/enabled'
import { Banner, PrivacyLine } from '../components/states'
import { download } from '../components/download'
import { auditCsv } from './auditCsv'
import { ai } from '../work/api'
import { usePrivacy } from '../settings/api'
import { DataRules } from '../settings/DataRules'
import { AiBadge, Avatar } from '../components/labels'
import { CheckIcon, TodoIcon, WarnIcon } from '../shell/icons'
import { locale, t } from '@/features/circleai/i18n'

interface Row { at: string; actor_id: string; ai: boolean; what: string }

const when = (at: string) => new Date(at.includes('T') ? at : `${at.replace(' ', 'T')}Z`).toLocaleString(locale(), { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

/** Setup-privacy-default-1440: every place data goes, the audit log and the export. */
export function PrivacyPage() {
  const { workspace } = useWorkspace()
  const admin = workspace.role === 'owner' || workspace.role === 'admin'
  const baseMail = useMailEnabled()
  const navigate = useNavigate()
  const privacy = usePrivacy()
  const members = useTeamMembers(admin ? workspace.id : null).data ?? []
  const [params, setParams] = useSearchParams()
  const all = params.get('log') === 'all'
  const [person, setPerson] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState<string>()
  const query = new URLSearchParams(Object.entries(all ? { person, from, to } : {}).filter(([, value]) => value)).toString()
  const summary = useQuery({ queryKey: ['circleai', 'privacy', workspace.id], queryFn: () => ai<{ private_notes: number; speech?: string | null; language?: string | null; mail?: boolean; outside?: string[]; licence?: string; export_by?: string; memory_projects?: number; questions?: { month: string; kind: string; n: number }[] }>(`${workspace.id}/privacy`), retry: false }).data
  const log = useQuery({ queryKey: ['circleai', 'audit', workspace.id, query], queryFn: () => ai<{ rows: Row[] }>(`${workspace.id}/audit${query ? `?${query}` : ''}`), enabled: admin, retry: false })
  const who = (row: Row) => (row.ai ? 'AI' : members.find((member) => member.id === row.actor_id)?.name ?? 'A former member')
  const rows = log.data?.rows ?? []

  // the table says only what is true on this server today
  const data: [string, string, string][] = [
    [t('Recordings'), t('This server'), t('No')],
    [t('Proof clips (10 seconds each)'), t('This server'), t('No')],
    [t('Transcripts and notes'), t('This server'), t('No')],
    [t('Speech model'), summary?.speech ?? t('None set. Audio is kept and not turned into text.'), summary?.outside?.includes('speech') ? 'Yes' : t('No')],
    [t('Language model'), summary?.language ?? t('None set. No proposals are made.'), summary?.outside?.includes('language') ? 'Yes' : t('No')],
    [t('Project memory, a search index of notes, docs, tasks and decisions'), t('This server'), summary?.outside?.includes('language') ? 'Yes' : t('No')],
    [t('Questions and answers'), t('This server'), summary?.outside?.includes('language') ? 'Yes' : t('No')],
    [t('Backups'), t('This server'), t('No')],
    [t('Email (invites and notices)'), summary?.mail ? 'Resend' : baseMail ? 'The mail server set in Admin' : t('Mail is off'), summary?.mail || baseMail ? 'Yes. No task names, no quotes' : t('No')],
    [t('Unsent audio on a member\'s device'), t('That device, until it uploads'), t('Not on this server yet')],
    [t('Export files'), t('The file you download. It holds guest replies and monthly question counts'), t('Yes, when you export')],
  ]

  async function exportAll() {
    setExporting(true)
    setError(undefined)
    try {
      const response = await fetch(`/ai/workspaces/${workspace.id}/export`, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: '{}' })
      if (!response.ok) throw new Error(t('The export could not be built. Try again.'))
      download('export.zip', await response.blob())
    } catch (failure) {
      setError((failure as Error).message)
    }
    setExporting(false)
  }

  const table = (shown: Row[]) => (
    <table aria-label={t('Audit log')} className="w-full text-left">
      <thead className="bg-sunken"><tr className="border-b border-border text-xs text-muted-foreground"><th className="px-3 py-2 font-medium">{t('When')}</th><th className="font-medium">{t('Who')}</th><th className="font-medium">{t('What')}</th></tr></thead>
      <tbody>{shown.map((row, index) => <tr key={index} className="border-b border-border"><td className="px-3 py-2 tabular-nums">{when(row.at)}</td><td className="pr-3">{row.ai ? <AiBadge /> : <span className="flex items-center gap-2"><Avatar name={who(row)} />{who(row)}</span>}</td><td>{row.what}</td></tr>)}</tbody>
    </table>
  )
  const failed = log.isError ? <Banner tone="error" action={<Button variant="outline" onClick={() => void log.refetch()}>{t('Try again')}</Button>}>{t('The audit log did not load.')}</Banner> : null

  if (all) {
    return (
      <div className="flex w-full max-w-240 flex-col gap-3">
        <Button variant="link" className="self-start" onClick={() => setParams({})}>{t('Privacy and data')}</Button>
        <h2 className="text-xl font-semibold">{t('Audit log')}</h2>
        {admin ? (
          <>
            <div className="flex flex-wrap items-end gap-3">
              <label className="flex flex-col gap-1">{t('From')}<Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label>
              <label className="flex flex-col gap-1">{t('To')}<Input type="date" value={to} onChange={(event) => setTo(event.target.value)} /></label>
              <Select items={[{ value: '', label: t('Everyone') }, ...members.map((member) => ({ value: member.id, label: member.name }))]} value={person} onValueChange={(next) => setPerson(String(next ?? ''))}>
                <SelectTrigger aria-label={t('Person')}><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="">{t('Everyone')}</SelectItem>{members.map((member) => <SelectItem key={member.id} value={member.id}>{member.name}</SelectItem>)}</SelectContent>
              </Select>
              <Button variant="outline" onClick={() => download('audit-log.csv', new Blob([auditCsv(rows.map((row) => ({ at: row.at, who: who(row), what: row.what })))], { type: 'text/csv' }))}>{t('Download CSV')}</Button>
            </div>
            {failed}
            {table(rows)}
            <p className="text-sm text-muted-foreground">{rows.length} {rows.length === 1 ? t('row') : t('rows')}</p>
          </>
        ) : <p>{t('Only the owner and admins can read the audit log.')}</p>}
      </div>
    )
  }

  return (
    <div className="flex w-full max-w-240 flex-col gap-8">
      <header className="flex flex-col gap-2"><h2 className="text-xl font-semibold">{t('Privacy and data')}</h2>{privacy.text ? <PrivacyLine {...privacy} /> : null}</header>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">{t('Where your data goes')}</h2>
        <div className="@container"><table aria-label={t('Where your data goes')} className="w-full text-left">
          <thead className="bg-sunken"><tr className="border-b border-border text-xs text-muted-foreground"><th className="px-3 py-2 font-medium">{t('Data')}</th><th className="font-medium">{t('Kept or sent to')}</th><th className="hidden font-medium @3xl:table-cell">{t('Leaves this server')}</th></tr></thead>
          <tbody>{data.map(([name, place, leaves]) => <tr key={name} className="border-b border-border"><td className="px-3 py-2 font-medium">{name}</td><td className="pr-3">{place}<span className="block text-muted-foreground @3xl:hidden">{t('Leaves this server: {leaves}', { leaves })}</span></td><td className="hidden @3xl:table-cell"><span className="flex items-center gap-2">{leaves === 'No' ? <CheckIcon className="text-ok" /> : leaves.startsWith('Yes') ? <WarnIcon className="text-warn" /> : <TodoIcon />}{leaves}</span></td></tr>)}</tbody>
        </table></div>
        <p className="text-sm text-muted-foreground">{t('Where speech becomes text is set on')} <Link className="underline" to="/settings/voice">{t('Voice to text')}</Link>.</p>
      </section>
      {summary?.licence ? <section className="flex flex-col gap-2"><h2 className="text-lg font-semibold">{t('Licence')}</h2><p className="whitespace-pre-wrap">{summary.licence}</p></section> : null}
      {admin ? (
        <>
          <section className="flex flex-col gap-2">
            <h2 id="ai-models" className="text-lg font-semibold">{t('AI models')}</h2>
            {/* the choice is made on the AI models page, where the addresses are typed */}
            <RadioGroup aria-labelledby="ai-models" value={privacy.warning ? 'remote' : 'local'} onValueChange={() => navigate('/settings/ai')}>
              {[['local', 'Local models on this server'], ['remote', 'Remote model addresses']].map(([value, label]) => <label key={value} className="flex min-h-control items-center gap-2"><RadioGroupItem value={value!} />{t(label)}</label>)}
            </RadioGroup>
          </section>
          <DataRules />
          <section className="flex flex-col gap-2">
            <div className="flex items-baseline gap-3"><h2 className="text-lg font-semibold">{t('Audit log')}</h2><Button variant="link" className="ml-auto" onClick={() => setParams({ log: 'all' })}>{t('See all')}</Button></div>
            {failed}
            {table(rows.slice(0, 6))}
          </section>
          {summary?.questions ? (
            <section className="flex flex-col gap-2">
              <h2 className="text-lg font-semibold">{t('Memory and questions')}</h2>
              <p>{t('Memory:')} {summary.memory_projects === 1 ? t('1 project') : t('{memory_projects} projects', { memory_projects: summary.memory_projects })} {t('up to date.')}</p>
              {summary.questions.length === 0 ? <p className="text-muted-foreground">{t('No questions asked yet.')}</p> : [...new Set(summary.questions.map((row) => row.month))].map((month) => (
                <p key={month}>{new Date(`${month}-01T12:00:00Z`).toLocaleDateString(locale(), { month: 'long', year: 'numeric' })}: {summary.questions?.filter((row) => row.month === month).map((row) => `${row.n} ${row.kind}`).join(', ')}</p>
              ))}
            </section>
          ) : null}
          <section className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold">{t('Export')}</h2>
            <Button variant="outline" className="self-start" disabled={exporting || summary?.export_by === 'nobody' || (summary?.export_by === 'owner' && workspace.role !== 'owner')} onClick={() => void exportAll()}>{exporting ? t('Exporting...') : t('Export all data')}</Button>
            {exporting ? <p role="status">{t('Building your export.')}</p> : null}
            {error ? <p role="alert" className="text-destructive">{error}</p> : null}
            {summary?.private_notes ? <p className="text-muted-foreground">{summary.private_notes} {t('private 1:1')} {summary.private_notes === 1 ? t('note is') : t('notes are')} {t('not included.')}</p> : null}
            <p className="text-muted-foreground">{t('The person who runs this server can read its disk and its backups.')}</p>
          </section>
        </>
      ) : null}
    </div>
  )
}
