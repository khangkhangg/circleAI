import { useEffect, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { t, tn } from '@/features/circleai/i18n'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { plainFailure } from '../components/failure'
import { PageTitle } from '../components/PageTitle'
import { isMissing, LoadFailure, PageLoading } from '../components/states'
import { SectionTitle } from '../components/SectionTitle'
import { Avatar } from '../components/labels'
import { CheckIcon, CloseIcon, TodoIcon } from '../shell/icons'
import { Blockers } from './Blockers'
import { ReleaseScope } from './ReleaseScope'
import { ReleaseNotes } from './ReleaseNotes'
import { Input } from '@/components/ui/input'
import { useQualityKit } from '@/features/tasks/useQualityKit'
import { dayTime, fullDay, stampDays } from './dayTime'
import { useRelease, useReleaseAction, type Check, type Signer } from './api'
import { VerdictChip } from './VerdictChip'

const ROW = 'flex flex-wrap items-center gap-3 border-b border-border py-3'

const OPEN: Record<string, [string, string]> = {
  serious: ['Open bugs', 'work'], rate: ['Open matrix', 'notes'], blocked: ['Open matrix', 'notes'],
  requirements: ['Open coverage', 'notes'],
  risks: ['Open risks', 'notes'], regression: ['Open run', 'notes'], rollback: ['Open note', 'notes'], support: ['Open note', 'notes'],
}

/** The owner types the build number here when the Test matrix has no Build column. */
function BuildField({ saved, onSave }: { saved: string; onSave: (build: string) => void }) {
  const [value, setValue] = useState(saved)
  return (
    <label className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
      {t('Build')}
      <Input className="w-30" value={value} maxLength={60} placeholder={t('For example 2.4.1')} onChange={(event) => setValue(event.target.value)} onBlur={() => value.trim() !== saved && onSave(value)} />
    </label>
  )
}

function CheckRow({ check, projectId, docs, onTick }: { check: Check; projectId: string; docs: Record<string, string | null | undefined>; onTick?: (done: boolean) => void }) {
  const open = OPEN[check.key]
  const Icon = check.state === 'pass' ? CheckIcon : check.state === 'fail' ? CloseIcon : TodoIcon
  const tone = check.state === 'na' ? 'text-muted-foreground' : check.state === 'pass' ? 'text-ok' : check.state === 'fail' ? 'text-destructive' : 'text-warn'
  return (
    <li className={ROW}>
      <span className={`flex size-7 shrink-0 items-center justify-center rounded-full ${check.state === 'pass' ? 'bg-ok-tint' : check.state === 'fail' ? 'bg-destructive/10' : check.state === 'na' ? 'bg-muted' : 'bg-warn-tint'}`}><Icon className={`size-4 ${tone}`} aria-hidden /></span>
      <span className="min-w-0 flex-1 text-sm sm:w-60 sm:flex-none sm:shrink-0">{t(check.title)}</span>
      <span className="flex min-w-0 basis-full flex-col sm:flex-1 sm:basis-0">
        <span className="text-sm font-medium">{check.value}</span>
        {check.detail ? <span className="text-xs text-muted-foreground">{check.key === 'serious' ? check.detail : stampDays(check.detail)}</span> : null}
      </span>
      {open && (docs[check.key] || open[1] !== 'notes') ? <Link to={docs[check.key] ? `/docs/${docs[check.key]}` : `/projects/${projectId}/${open[1]}`} className="text-sm text-primary hover:underline">{t(open[0])}</Link> : null}
      {onTick ? <Button variant="ghost" onClick={() => onTick(check.state !== 'pass')}>{check.state === 'pass' ? t('Undo') : t('Mark done')}</Button> : null}
    </li>
  )
}

function SignerRow({ person, onSign }: { person: Signer; onSign: (vote: 'go' | 'no_go' | 'undo') => void }) {
  const state = person.state === 'go' ? t('Signed') : person.state === 'no_go' ? t('Signed no-go') : t('Pending')
  return (
    <li className={ROW}>
      <Avatar name={person.name} />
      <span className="flex min-w-0 basis-full flex-col sm:flex-1 sm:basis-0">
        <span className="text-sm"><span className="font-medium">{person.name}</span>, {person.role}</span>
        {person.at ? <span className="text-xs text-muted-foreground">{dayTime(person.at)}</span> : null}
      </span>
      <span className={`rounded-full px-2 py-0.5 text-xs ${person.state === 'pending' ? 'bg-warn-tint text-warn' : 'bg-ok-tint text-ok'}`}>{state}</span>
      {person.me ? (
        person.state === 'pending' ? (
          <>
            <Button onClick={() => onSign('go')}>{t('Sign off')}</Button>
          </>
        ) : <Button variant="ghost" onClick={() => onSign('undo')}>{t('Undo')}</Button>
      ) : null}
    </li>
  )
}

/** QA-PLAN 5: the release gate. Counts come from the service; the page only shows them and posts sign-offs. */
export function ReleasePage() {
  const { projectId = '' } = useParams()
  const { workspace } = useWorkspace()
  const [query] = useSearchParams()
  const [releaseId, setReleaseId] = useState<string | undefined>(query.get('release') ?? undefined)
  const notesTab = query.get('tab') === 'notes'
  const found = useRelease(workspace.id, projectId, true, releaseId)
  const act = useReleaseAction(workspace.id, projectId)
  const kit = useQualityKit(projectId)
  const manager = workspace.role === 'owner' || workspace.role === 'admin'
  const lacksLabel = Boolean(found.data?.tracking) && kit.loaded && kit.missing.labels.length > 0
  // a project that had the kit before the Requirement label existed gets the label quietly
  useEffect(() => { if (lacksLabel && manager) void kit.run(true).catch(() => {}) }, [lacksLabel, manager]) // eslint-disable-line react-hooks/exhaustive-deps
  const [picking, setPicking] = useState<string[] | null>(null)
  const [confirmGo, setConfirmGo] = useState(false)
  if (workspace.role === 'guest') return <Navigate to={`/projects/${projectId}/home`} replace />
  // the service answers 404 while tracking is off, so 404 here means off, not a missing project
  const off = isMissing(found.error) || (found.data ? !found.data.tracking : false)
  if (found.isError && !off) return <div className="p-6"><LoadFailure lead={t('The release gate could not load.')} error={found.error ?? new Error()} onRetry={() => void found.refetch()} /></div>
  const gate = found.data
  if (!gate && !off) return <PageLoading title={t('Release')} />
  if (off || !gate?.tracking)
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-2 px-6 py-6">
        <PageTitle>{t('Release')}</PageTitle>
        <p className="text-sm text-muted-foreground">{t('Release tracking is off for this project.')}</p>
        {manager ? (
          <Link to={`/tasks/projects/${projectId}/settings`} className="text-sm text-primary hover:underline">
            {t('Open project settings')}
          </Link>
        ) : null}
        {manager ? (
          <Button className="self-start" disabled={kit.busy} onClick={() => void kit.run().then(() => found.refetch())}>
            {t('Turn on release tracking')}
          </Button>
        ) : null}
      </div>
    )
  if (!gate.verdict) return <Navigate to={`/projects/${projectId}/home`} replace />
  const { verdict } = gate
  const run = (action: 'sign' | 'signers' | 'check' | 'record' | 'build' | 'nudge', body: object) => act.mutate({ action, body })
  const matrix = gate.tests?.matrix_id
  const docs = { rate: matrix, blocked: matrix, requirements: matrix, risks: gate.risks?.risk_id }
  const notGreen = gate.checks.filter((check) => check.state === 'fail' || check.state === 'wait').map((check) => check.title)
    const goLabel = gate.go_label ?? t('Record go')
  const build = gate.tests?.build || gate.saved_build
  const title = build ? t('Release gate, build {build}', { build }) : t('Release gate')
  const buildInput = gate.can_set_signers ? (gate.tests?.build && gate.tests.build !== gate.saved_build ? <p className="flex items-center gap-2 text-sm text-muted-foreground">{t('Build')}<span className="text-foreground">{gate.tests.build}</span><span className="text-xs">{t('Build from the Test matrix')}</span></p> : <BuildField key={gate.saved_build} saved={gate.saved_build} onSave={(build) => run('build', { build: build.trim() })} />) : null
  const tabs = (
    <nav aria-label={t('Release sections')} className="flex gap-4 border-b border-border text-sm">
      {[['', t('Gate')], ['notes', t('Notes')]].map(([id, label]) => (
        <Link key={id} to={`?${new URLSearchParams({ ...(releaseId ? { release: releaseId } : {}), ...(id ? { tab: id } : {}) })}`} aria-current={(id === 'notes') === notesTab ? 'page' : undefined}
          className={`-mb-px border-b-2 px-1 py-2 ${(id === 'notes') === notesTab ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>{label}</Link>
      ))}
    </nav>
  )
  if (notesTab) {
    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 py-6">
        <div className="mx-auto flex w-full max-w-240 flex-col gap-6">
          <PageTitle>{title}</PageTitle>
          {tabs}
          {gate.release ? <ReleaseNotes projectId={projectId} releaseId={gate.release.id} releaseName={gate.release.name} projectName={gate.project} /> : <p className="text-sm text-muted-foreground">{t('Pick a release to write its notes.')}</p>}
        </div>
      </div>
    )
  }
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 py-6">
      <div className="mx-auto flex w-full max-w-240 flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <PageTitle>{title}</PageTitle>
            <Link to={`/projects/${projectId}/releases`} className="text-sm text-primary hover:underline">{t('All releases')}</Link>
          {buildInput}
        </div>
        <p className="text-sm text-muted-foreground">{[gate.project && (gate.launch ? t('{project}, Launch {date}.', { project: gate.project, date: fullDay(gate.launch) }) : `${gate.project}.`), t('Checks read live counts from tasks, bugs and tests.'), t('Snapshot of {when}.', { when: dayTime(gate.checked_at) })].filter(Boolean).join(' ')}</p>
          {lacksLabel && !manager ? <p className="text-xs text-muted-foreground">{t('Some quality labels are missing. An owner or admin can add them in Settings, Fields.')}</p> : null}
        {tabs}
        <ReleaseScope workspaceId={workspace.id} projectId={projectId} gate={gate} manager={manager} onSelect={(id) => setReleaseId(id || undefined)} />
        <div className="flex flex-wrap items-center gap-3 rounded-md bg-sunken px-4 py-3 text-sm">
          <VerdictChip state={verdict.state} />
          <span className="font-medium">{t('{pass} of {total} checks pass', { pass: verdict.pass, total: verdict.total })}{verdict.fail ? t(', {fail} fail', { fail: verdict.fail }) : ''}{verdict.wait ? t(', {wait} wait', { wait: verdict.wait }) : ''}</span>
          <span className="text-muted-foreground">{verdict.state === 'not_ready' ? (gate.tests?.build ? t('Do not deploy build {build}.', { build: gate.tests.build }) : t('Do not deploy yet.')) : ''} {t('Checked {when}.', { when: dayTime(gate.checked_at) })}</span>
        </div>
        <ul>{gate.checks.filter((check) => check.state !== 'na').map((check) => <CheckRow key={check.key} check={check} projectId={projectId} docs={docs} onTick={check.manual ? (done) => run('check', { key: check.key, done }) : undefined} />)}</ul>
        <Blockers items={gate.blockers} onNudge={(item) => run('nudge', { kind: item.kind, title: item.title })} />
        <section className="flex flex-col gap-2" aria-label={t('Go or no-go')}>
          <div className="flex items-baseline gap-3">
            <SectionTitle>{t('Go or no-go')}</SectionTitle>
            <span className="text-sm text-muted-foreground">{t('{n} of {total} signed', { n: gate.signers.filter((p) => p.state === 'go').length, total: gate.signers.length })}</span>
            {gate.can_set_signers ? <button type="button" className="ml-auto text-sm text-primary hover:underline" onClick={() => setPicking(picking ? null : gate.signers.map((p) => p.user_id))}>{t('Required signers')}</button> : null}
          </div>
          <p className="text-sm text-muted-foreground">{t('Required for go: {names}. Set by the owner for this project.', { names: gate.signers.map((p) => p.name).join(', ') })}</p>
          {picking ? (
            <div className="flex flex-col gap-2 rounded-md border border-border p-3">
              {gate.members.map((member) => (
                <label key={member.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={picking.includes(member.id)} onChange={(event) => setPicking(event.target.checked ? [...picking, member.id] : picking.filter((id) => id !== member.id))} />
                  {member.name}
                </label>
              ))}
              <Button className="self-start" disabled={!picking.length} onClick={() => { run('signers', { user_ids: picking }); setPicking(null) }}>{t('Save signers')}</Button>
            </div>
          ) : null}
          <ul>{gate.signers.map((person) => <SignerRow key={person.user_id} person={person} onSign={(vote) => run('sign', { vote })} />)}</ul>
          {gate.red ? <p className="text-xs text-muted-foreground">{tn(gate.red, 'Go is off: {count} check is red', 'Go is off: {count} checks are red')}</p> : null}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <span className="min-w-0 flex-1 text-sm text-muted-foreground">{t('Record go needs all {n} sign-offs. Record no-go needs 1.', { n: gate.signers.length })}</span>
            <Button variant={gate.no_go_ok ? 'default' : 'outline'} disabled={!gate.can_record || !gate.no_go_ok} onClick={() => run('record', { verdict: 'no_go', release: gate.release?.id })}>{t('Record no-go')}</Button>
            <Button disabled={!gate.can_record || !gate.go_ok || (notGreen.length > 0 && !manager)} onClick={() => (notGreen.length ? setConfirmGo(true) : run('record', { verdict: 'go', release: gate.release?.id }))}>{gate.go_ok ? t('Record go') : goLabel}</Button>
          </div>
          <AlertDialog open={confirmGo} onOpenChange={setConfirmGo}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{tn(notGreen.length, '{count} check is not green. Record go anyway?', '{count} checks are not green. Record go anyway?')}</AlertDialogTitle>
                <AlertDialogDescription>{t('Not green: {names}', { names: notGreen.join(', ') })}</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{t('Cancel')}</AlertDialogCancel>
                <AlertDialogAction onClick={() => run('record', { verdict: 'go', force: true, release: gate.release?.id })}>{t('Record go anyway')}</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          {act.error ? <p role="alert" className="text-sm text-destructive">{plainFailure(act.error)}</p> : null}
        </section>
        {gate.summary ? (
          <section className="flex flex-col gap-2" aria-label={t('Weekly summary')}>
            <SectionTitle>{t('Weekly summary')}</SectionTitle>
            <ul className="text-sm text-muted-foreground">{gate.summary.lines.map((line) => <li key={line}>{line}</li>)}</ul>
          </section>
        ) : null}
        <section className="flex flex-col gap-2" aria-label={t('Past decisions')}>
          <div className="flex items-baseline gap-3">
            <SectionTitle>{t('Past decisions')}</SectionTitle>
            <span className="text-sm text-muted-foreground">{gate.past.length}</span>
            <Link to={`/projects/${projectId}/decisions`} className="ml-auto text-sm text-primary hover:underline">{t('See all in Decisions')}</Link>
          </div>
          <ul>
            {gate.past.map((item) => (
              <li key={item.decision_id} className={ROW}>
                <span className="flex min-w-0 basis-full flex-col sm:flex-1 sm:basis-0">
                  <span className="text-sm font-medium">{item.title}</span>
                  {item.why ? <span className="text-xs text-muted-foreground">{item.why}</span> : null}
                {item.evidence?.verdict ? <span className="text-xs text-muted-foreground">{item.why?.includes(`${item.evidence.verdict.pass} of ${item.evidence.verdict.total} checks pass`) ? (item.evidence.build ? t('Evidence: build {build}.', { build: item.evidence.build }) : null) : <>{t('Evidence: {pass} of {total} checks passed', { pass: item.evidence.verdict.pass, total: item.evidence.verdict.total })}{item.evidence.build ? t(' on build {build}', { build: item.evidence.build }) : ''}.</>}</span> : null}
                {item.evidence?.signers?.some((p) => p.state !== 'pending') ? <span className="text-xs text-muted-foreground">{t('Sign-offs: {names}', { names: item.evidence.signers.filter((p) => p.state !== 'pending').map((p) => p.name).join(', ') })}</span> : null}
                </span>
                <span className="text-xs text-muted-foreground">{dayTime(item.at)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
