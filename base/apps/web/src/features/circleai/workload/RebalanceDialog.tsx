import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { t, tn } from '@/features/circleai/i18n'
import { Banner, Skeleton } from '../components/states'
import { plainFailure } from '../components/failure'
import { rebalanceApply, rebalanceUndo, useRebalance, type Applied, type MemberLoad, type Suggestion } from './api'
import { share, type Range } from './model'
import { ArrowRightIcon } from '../shell/icons'

// Service reason keys, each with its English template (the template is the i18n key).
const REASONS: Record<string, string> = {
  over_capacity_move_small: '{from} is over capacity ({from_load} of {from_cap} {unit}), {to} has room ({to_load} of {to_cap}).',
}
const reasonText = (s: Suggestion) => {
  const template = s.reason_key ? REASONS[s.reason_key] : undefined
  return template && s.reason_args ? t(template, s.reason_args) : s.reason
}

const STUCK = {
  blocked: 'Nothing can move: the open tasks of people over capacity are blocked.',
  no_room: 'Nothing can move: nobody else has room for these tasks.',
} as const

/** Suggested moves for people over capacity: pick, accept, and undo from the toast. */
export function RebalanceDialog({ query, members, only, onEdit, onClose }: {
  query: { period: Range; from: string; team: string }; members: MemberLoad[]
  /** Show only the moves away from this person. */
  only?: string; onEdit: (userId: string) => void; onClose: () => void
}) {
  const workspaceId = useWorkspace().workspace.id
  const queryClient = useQueryClient()
  const found = useRebalance(workspaceId, query)
  const [off, setOff] = useState<ReadonlySet<string>>(new Set())
  const [skipped, setSkipped] = useState<ReadonlySet<string>>(new Set())
  const [busy, setBusy] = useState(false)
  const suggestions = (found.data?.suggestions ?? []).filter((s) => (!only || s.from_user === only) && !skipped.has(`${s.from_user}>${s.to_user}`))
  const picked = suggestions.filter((s) => !off.has(`${s.from_user}>${s.to_user}`))
  const person = (id: string) => members.find((m) => m.user.id === id)
  const percent = (id: string, points: number) => share(points, person(id)?.capacity ?? 0)
  const emptyText = () => {
    if (!only) return found.data?.blocked_reason ? t(STUCK[found.data.blocked_reason]) : t('Nobody is over capacity')
    const who = members.find((m) => m.user.id === only)
    if (!who || who.load <= who.capacity) return t('{name} is not over capacity.', { name: who?.user.name ?? only })
    const why = found.data?.blocked?.find((b) => b.user_id === only)?.reason ?? found.data?.blocked_reason
    return t(STUCK[why ?? 'no_room'])
  }
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['circleai', 'workload', workspaceId] })
  const toggle = (set: ReadonlySet<string>, id: string) => { const next = new Set(set); if (!next.delete(id)) next.add(id); return next }

  const undo = async (done: Applied[]) => {
    try {
      let restored = 0, skipped = 0, failed = 0
      // one call per move, all at once: they touch different tasks, so none waits for another
      const results = await Promise.all(done.flatMap((one) => (one.apply_id ? [rebalanceUndo(workspaceId, one.apply_id)] : [])))
      for (const result of results) {
        restored += result.restored?.length ?? 0
        skipped += result.skipped?.length ?? 0
        failed += result.failed?.length ?? 0
      }
      if (skipped + failed > 0) toast.warning(t('Moves undone: {n1} restored, {n2} skipped, {n3} failed', { n1: restored, n2: skipped, n3: failed }))
      else toast.success(t('Moves undone'))
    } catch (error) {
      toast.error(plainFailure(error as Error), { duration: Infinity, closeButton: true })
    }
    void refresh()
  }

  const accept = async () => {
    setBusy(true)
    const done: Applied[] = []
    try {
      // all moves at once; a failed one does not hide the others, so Undo still covers the ones that went through
      const results = await Promise.allSettled(picked.map((s) => rebalanceApply(workspaceId, { from_user: s.from_user, to_user: s.to_user, task_ids: s.task_ids })))
      for (const r of results) if (r.status === 'fulfilled') done.push(r.value)
      const bad = results.find((r) => r.status === 'rejected')
      if (bad && bad.status === 'rejected') throw bad.reason
    } catch (error) {
      toast.error(plainFailure(error as Error), { duration: Infinity, closeButton: true })
    }
    await refresh()
    const moved = done.reduce((n, one) => n + one.moved.length, 0)
    const failed = done.reduce((n, one) => n + one.failed.length, 0)
    if (moved) toast.success(tn(moved, 'Moved {count} task', 'Moved {count} tasks'), { duration: 10_000, action: { label: t('Undo'), onClick: () => void undo(done) } })
    if (failed) toast.error(tn(failed, '{count} task could not move', '{count} tasks could not move'))
    setBusy(false)
    onClose()
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent>
        <DialogHeader><DialogTitle>{t('Rebalance')}</DialogTitle></DialogHeader>
        <p className="text-sm text-muted-foreground">{t('Suggestions move the fewest tasks, within one project, to someone with room.')}</p>
        {found.isError ? <Banner tone="error" action={<Button variant="outline" onClick={() => void found.refetch()}>{t('Try again')}</Button>}>{plainFailure(found.error)}</Banner>
          : !found.data ? (
          <>
            <Skeleton rows={3} />
            <p className="text-sm text-muted-foreground">{t("Looking at everyone's load. This can take a minute.")}</p>
            <Button variant="outline" className="self-start" onClick={() => { void queryClient.cancelQueries({ queryKey: ['circleai', 'workload', workspaceId, 'rebalance'] }); onClose() }}>{t('Cancel')}</Button>
          </>
        )
          : !suggestions.length ? <p className="text-muted-foreground">{emptyText()}</p>
          : (
            <ul aria-label={t('Suggested moves')} className="flex max-h-96 flex-col gap-2 overflow-y-auto">
              {suggestions.map((s) => {
                const id = `${s.from_user}>${s.to_user}`
                return (
                  <li key={id} className="flex flex-col gap-2 rounded-lg border border-border p-3">
                    <label className="flex min-h-control items-start gap-2 text-sm">
                      <Checkbox checked={!off.has(id)} onCheckedChange={() => setOff((old) => toggle(old, id))} />
                      <span className="flex min-w-0 flex-col">
                        <span className="font-medium">{tn(s.task_ids.length, 'Move {count} task to {to}', 'Move {count} tasks to {to}', { to: person(s.to_user)?.user.name ?? s.to_user })}</span>
                        <span className="text-muted-foreground">{reasonText(s)}</span>
                      </span>
                    </label>
                    {[
                      { id: s.from_user, before: s.from_before, after: s.from_after },
                      { id: s.to_user, before: s.to_before, after: s.to_after },
                    ].map((row) => (
                      <p key={row.id} className="flex items-center gap-2 text-sm tabular-nums">
                        <span className="w-28 truncate">{person(row.id)?.user.name ?? row.id}</span>
                        <span>{percent(row.id, row.before)}%</span>
                        <ArrowRightIcon className="text-muted-foreground" />
                        <span className="font-medium">{percent(row.id, row.after)}%</span>
                      </p>
                    ))}
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={() => onEdit(s.from_user)}>{t('Edit')}</Button>
                      <Button variant="ghost" onClick={() => setSkipped((old) => toggle(old, id))}>{t('Skip')}</Button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>{t('Close')}</Button>
          {suggestions.length ? <Button disabled={busy || !picked.length} onClick={() => void accept()}>{t('Accept')}</Button> : null}
        </div>
      </DialogContent>
    </Dialog>
  )
}
