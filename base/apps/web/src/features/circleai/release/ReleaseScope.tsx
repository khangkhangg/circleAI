import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { t, tn } from '@/features/circleai/i18n'
import { useMilestones } from '@/features/tasks/api/milestones'
import { plainFailure } from '../components/failure'
import { SectionTitle } from '../components/SectionTitle'
import { fullDay } from './dayTime'
import { useReleases, useReleasesAction, type Release, type ReleaseRecord, type ReleaseStatus } from './api'

const STATUS: Record<ReleaseStatus, string> = { planned: 'Planned', shipped: 'Shipped', cancelled: 'Cancelled' }

/** Add or rename a release: a name or version and an optional launch date. */
function ReleaseDialog({ release, onClose, onSave, error, busy }: { release: ReleaseRecord | null; onClose: () => void; onSave: (body: { name: string; launch_date: string }) => void; error: Error | null; busy: boolean }) {
  const [name, setName] = useState(release?.name ?? '')
  const [date, setDate] = useState(release?.launch_date ?? '')
  const submit = () => { if (name.trim() && !busy) onSave({ name, launch_date: date }) }
  const enter = (event: { key: string }) => { if (event.key === 'Enter') submit() }
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent>
        <DialogHeader><DialogTitle>{release ? t('Edit release') : t('Add release')}</DialogTitle></DialogHeader>
        <label className="flex flex-col gap-1 text-sm">{t('Name or version')}
          <Input autoFocus value={name} maxLength={60} placeholder={t('For example v1.4 or Clinic launch')} onChange={(event) => setName(event.target.value)} onKeyDown={enter} />
        </label>
        <label className="flex flex-col gap-1 text-sm">{t('Launch date')}
          <Input type="date" value={date} onChange={(event) => setDate(event.target.value)} onKeyDown={enter} />
        </label>
        {error ? <p role="alert" className="text-sm text-destructive">{plainFailure(error)}</p> : null}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>{t('Cancel')}</Button>
          <Button disabled={!name.trim() || busy} onClick={submit}>{release ? t('Save') : t('Add release')}</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** The release picker (a menu, which is a list at 1440 and a full width list at 390) and the Scope section of the selected release. */
export function ReleaseScope({ workspaceId, projectId, gate, manager, onSelect }: { workspaceId: string; projectId: string; gate: Release; manager: boolean; onSelect: (id: string) => void }) {
  const list = useReleases(workspaceId, projectId)
  const act = useReleasesAction(workspaceId, projectId)
  const milestones = useMilestones(workspaceId, projectId).data ?? []
  const records = list.data?.releases ?? []
  const current = records.find((r) => r.id === gate.release?.id) ?? null
  const [editing, setEditing] = useState<ReleaseRecord | 'new' | null>(null)
  const [picked, setPicked] = useState<string[] | null>(null)
  const [label, setLabel] = useState<string | null>(null)
  const [confirm, setConfirm] = useState(false)
  const [scopeOpen, setScopeOpen] = useState(false)
  const [removing, setRemoving] = useState(false)
  const signed = gate.signers.filter((s) => s.state !== 'pending')
  const ids = picked ?? current?.milestone_ids ?? []
  const counts = list.data?.task_counts ?? {}
  const inScope = ids.reduce((sum, id) => sum + (counts[id] ?? 0), 0)
  const labelValue = label ?? current?.label ?? ''
  const changed = picked !== null || label !== null
  const savedIn = (current?.milestone_ids ?? []).reduce((sum, id) => sum + (counts[id] ?? 0), 0)
  const closeScope = () => { setPicked(null); setLabel(null); setScopeOpen(false) }
  const warning = gate.outside?.length ? <p className="text-xs text-warn">{t('Open Sev1 outside this release: {names}. This is a warning, it does not change the verdict.', { names: gate.outside.join(', ') })}</p> : null
  const owner = (id: string) => records.find((r) => r.id !== current?.id && r.milestone_ids.includes(id))
  const save = (sure: boolean) => act.mutate({ method: 'PUT', rest: `/${current?.id}/scope`, body: { milestone_ids: ids, label: labelValue, confirm: sure } },
    { onSuccess: () => { setPicked(null); setLabel(null); setConfirm(false); setScopeOpen(false) } })

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" aria-label={t('Release')} />}>
            {current ? current.name : t('No release yet')}
            {current ? <span className="text-xs text-muted-foreground">{t(STATUS[current.status])}</span> : null}
          </DropdownMenuTrigger>
          <DropdownMenuContent className="min-w-60 phone-menu">
            {records.map((r) => (
              <DropdownMenuItem key={r.id} onClick={() => { setPicked(null); setLabel(null); onSelect(r.id) }}>
                <span className="flex-1">{r.name}</span>
                <span className="text-xs text-muted-foreground">{r.launch_date ? fullDay(r.launch_date) : t(STATUS[r.status])}</span>
              </DropdownMenuItem>
            ))}
            {manager ? <DropdownMenuItem onClick={() => setEditing('new')}>{t('New release')}</DropdownMenuItem> : null}
          </DropdownMenuContent>
        </DropdownMenu>
        {manager && !records.length ? <Button onClick={() => setEditing('new')}>{t('New release')}</Button> : null}
        {current ? <span className="text-xs text-muted-foreground">{current.launch_date ? t('Launch {date}', { date: fullDay(current.launch_date) }) : t('No launch date')}</span> : null}
        {manager && current ? (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" aria-label={t('Release actions')} className="ml-auto" />}>{t('Edit')}</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setEditing(current)}>{t('Rename or change date')}</DropdownMenuItem>
              {(['planned', 'shipped', 'cancelled'] as const).filter((s) => s !== current.status).map((s) => (
                <DropdownMenuItem key={s} onClick={() => act.mutate({ method: 'PATCH', rest: `/${current?.id}`, body: { status: s } })}>{t('Mark as {status}', { status: t(STATUS[s]).toLowerCase() })}</DropdownMenuItem>
              ))}
              <DropdownMenuItem onClick={() => setRemoving(true)}>{t('Delete release')}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>
      {current ? (
        <section className="flex flex-col gap-2" aria-label={t('Scope')}>
          <SectionTitle>{t('Scope')}</SectionTitle>
          <p className="text-sm text-muted-foreground">{t('A task counts when its milestone is picked. One milestone belongs to one release.')}</p>
          {list.data?.task_total != null ? (
            <p className="text-sm text-muted-foreground">{t('{scope}, {outside} outside', { scope: tn(savedIn, '{count} task in scope', '{count} tasks in scope'), outside: list.data.task_total - savedIn })}</p>
          ) : null}
          <ul className="flex flex-col">
            {milestones.filter((m) => current.milestone_ids.includes(m.id)).map((m) => (
              <li key={m.id} className="flex min-h-9 items-center gap-2 text-sm">
                <span className="flex-1">{m.name}</span>
                {m.target_at ? <span className="text-xs text-muted-foreground">{fullDay(m.target_at)}</span> : null}
                <span className="text-xs tabular-nums text-muted-foreground">{tn(counts[m.id] ?? 0, '{count} task', '{count} tasks')}</span>
              </li>
            ))}
          </ul>
          {warning}
          {manager ? <Button variant="outline" className="self-start" onClick={() => setScopeOpen(true)}>{t('Edit scope')}</Button> : null}
          {(() => {
            const last = list.data?.history.find((h) => h.release_id === current?.id)
            if (!last) return null
            return <p className="text-xs text-muted-foreground">{last.cleared.length ? t('Scope changed by {who}, which cleared the sign-offs of {names}.', { who: last.who, names: last.cleared.join(', ') }) : t('Scope changed by {who}.', { who: last.who })}</p>
          })()}
          {act.error ? <p role="alert" className="text-sm text-destructive">{plainFailure(act.error)}</p> : null}
          <Dialog open={scopeOpen} onOpenChange={(open) => { if (!open) closeScope() }}>
            <DialogContent className="phone-sheet">
              <DialogHeader><DialogTitle>{t('Release scope')}</DialogTitle></DialogHeader>
              <p className="text-sm text-muted-foreground">{t('Pick one or more milestones. A task counts when its milestone is picked.')}</p>
              <ul className="flex flex-col">
                {milestones.map((m) => {
                  const taken = owner(m.id)
                  return (
                    <li key={m.id} className="flex min-h-9 items-center gap-2 text-sm">
                      <label className="flex flex-1 items-center gap-2">
                        <Checkbox disabled={Boolean(taken)} checked={ids.includes(m.id)} onCheckedChange={(on) => setPicked(on ? [...ids, m.id] : ids.filter((id) => id !== m.id))} />
                        <span className="flex-1">{m.name}</span>
                {m.target_at ? <span className="text-xs text-muted-foreground">{fullDay(m.target_at)}</span> : null}
                      </label>
                      <span className="text-xs tabular-nums text-muted-foreground">{tn(counts[m.id] ?? 0, '{count} task', '{count} tasks')}</span>
                      {taken ? <span className="text-xs text-muted-foreground">{t('In {release}', { release: taken.name })}</span> : null}
                    </li>
                  )
                })}
              </ul>
              <label className="flex flex-col gap-1 text-sm">{t('Also include tasks with a label (optional)')}
                <Input className="max-w-60" value={labelValue} maxLength={60} onChange={(event) => setLabel(event.target.value)} />
              </label>
              {list.data?.task_total != null ? (
                <p className="text-sm font-medium">{t('{scope}, {outside} outside', { scope: tn(inScope, '{count} task in scope', '{count} tasks in scope'), outside: list.data.task_total - inScope })}</p>
              ) : null}
              {warning}
              {signed.length && changed ? <p className="text-sm text-warn">{t('{names} signed. Saving a new scope clears these sign-offs and they have to sign again.', { names: signed.map((s) => s.name).join(', ') })}</p> : null}
              <DialogFooter>
                <Button variant="ghost" onClick={closeScope}>{t('Cancel')}</Button>
                <Button className="max-sm:w-full" disabled={!changed || act.isPending} onClick={() => (signed.length ? setConfirm(true) : save(false))}>{t('Save scope')}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </section>
      ) : null}
      {editing ? (
        <ReleaseDialog release={editing === 'new' ? null : editing} busy={act.isPending} error={act.error} onClose={() => setEditing(null)}
          onSave={(body) => act.mutate(editing === 'new' ? { method: 'POST', body } : { method: 'PATCH', rest: `/${editing.id}`, body },
            { onSuccess: (made) => { setEditing(null); if (made.id) onSelect(made.id) } })} />
      ) : null}
      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('Change the scope?')}</AlertDialogTitle>
            <AlertDialogDescription>{t('{names} signed. Saving a new scope clears these sign-offs and they have to sign again.', { names: signed.map((s) => s.name).join(', ') })}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('Cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={() => save(true)}>{t('Save and clear sign-offs')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={removing} onOpenChange={setRemoving}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('Delete {name}?', { name: current?.name ?? '' })}</AlertDialogTitle>
            <AlertDialogDescription>{t('The milestones stay, they just belong to no release.')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('Cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={() => act.mutate({ method: 'DELETE', rest: `/${current?.id}` }, { onSuccess: () => onSelect('') })}>{t('Delete release')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
