import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { t } from '@/features/circleai/i18n'
import { useSetCapacities, useSetUnit, type MemberLoad, type Settings } from './api'
import { unitLabel, type Unit } from './model'

/** Everyone's weekly capacity in one list, with the Points or Hours choice. */
export function CapacityDialog({ members, unit, settings, onClose }: { members: MemberLoad[]; unit: Unit; settings?: Settings; onClose: () => void }) {
  const { workspace } = useWorkspace()
  const [mode, setMode] = useState(unit)
  const stored = new Set(settings?.set ?? [])
  const [amounts, setAmounts] = useState<Record<string, string>>(() => Object.fromEntries(members.map((m) => [m.user.id, stored.has(m.user.id) ? String(m.capacity) : ''])))
  const setUnit = useSetUnit(workspace.id)
  const save = useSetCapacities(workspace.id)
  const submit = async () => {
    if (mode !== unit) await setUnit.mutateAsync({ unit: mode })
    // blank means the default; people left untouched keep what they had
    const changed = members.filter((m) => amounts[m.user.id] !== (stored.has(m.user.id) ? String(m.capacity) : ''))
    if (changed.length) await save.mutateAsync({ capacities: changed.map((m) => ({ user_id: m.user.id, amount: amounts[m.user.id].trim() === '' ? null : Number(amounts[m.user.id]) })) })
    onClose()
  }
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent>
        <DialogHeader><DialogTitle>{t('Set capacity')}</DialogTitle></DialogHeader>
        <div role="group" aria-label={t('Unit')} className="flex gap-1">
          {(['points', 'hours'] as const).map((u) => <Button key={u} size="sm" variant={u === mode ? 'secondary' : 'ghost'} aria-pressed={u === mode} onClick={() => setMode(u)}>{u === 'points' ? t('Points') : t('Hours')}</Button>)}
        </div>
        <p className="text-sm text-muted-foreground">{t('Capacity is per person, for one week. Changing the unit does not convert estimates.')}</p>
        <ul className="flex max-h-80 flex-col gap-2 overflow-y-auto">
          {members.map((m) => (
            <li key={m.user.id} className="flex items-center gap-3">
              <label htmlFor={`cap-${m.user.id}`} className="min-w-0 flex-1 truncate">{m.user.name}</label>
              <Input id={`cap-${m.user.id}`} type="number" min={0} max={1000} placeholder={String(settings?.default_week ?? '')} className="w-24" value={amounts[m.user.id]} onChange={(event) => setAmounts({ ...amounts, [m.user.id]: event.target.value })} />
              <span className="w-8 text-sm text-muted-foreground">{unitLabel(mode)}</span>
            </li>
          ))}
        </ul>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>{t('Cancel')}</Button>
          <Button disabled={save.isPending || setUnit.isPending} onClick={() => void submit()}>{t('Save')}</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
