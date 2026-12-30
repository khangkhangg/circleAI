import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useUpdateMilestone } from '@/features/tasks/api/milestones'
import type { TaskMilestone } from '@orbit/api/generated/types.gen'
import { locale, t } from '@/features/circleai/i18n'
import { parseDay, yearNote } from '../work/dateWords'

const spell = (day: string, today: Date) => {
  const year = yearNote(day, today)
  return new Date(`${day}T12:00:00`).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'short' }) + (year ? `, ${year}` : '')
}

/** A date typed as words ("fri", "in 2 weeks", "dec 20", 2027-01-15) with the parsed day shown before Enter, and the date picker beside it. */
export function DateWords({ value, onSave, onCancel, pending = false, today = new Date(), action = t('Change date'), optional = false }: { value: string | null; onSave: (day: string) => void; onCancel?: () => void; pending?: boolean; today?: Date; action?: string; /** Enter or the button saves with no date when nothing was typed. */ optional?: boolean }) {
  const [words, setWords] = useState('')
  const [picked, setPicked] = useState(value?.slice(0, 10) ?? '')
  const typed = words.trim() ? parseDay(words, today) : null
  const day = typed ?? (words.trim() ? null : picked || null)
  const save = () => { if (day) onSave(day); else if (optional && !words.trim()) onSave('') }
  const hint = words.trim() ? (typed ? spell(typed, today) : t('Not a date yet')) : picked ? spell(picked, today) : optional ? t('No date: Enter adds it without one') : ''
  return (
    <div className="flex flex-wrap items-start gap-2">
      <div className="flex flex-col gap-1">
        <Input
          aria-label={t('New date')}
          placeholder={t('fri, in 2 weeks, dec 20')}
          value={words}
          onChange={(event) => setWords(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') { event.preventDefault(); save() }
            if (event.key === 'Escape' && onCancel) { event.stopPropagation(); onCancel() }
          }}
          className="w-44"
        />
        <p role="status" className="min-h-5 text-sm text-muted-foreground">{hint}</p>
      </div>
      <Input type="date" aria-label={t('Pick a date')} value={picked} onChange={(event) => { setPicked(event.target.value); setWords('') }} className="w-auto" />
      <Button type="button" variant="outline" disabled={(!day && !(optional && !words.trim())) || pending} onClick={save}>{action}</Button>
    </div>
  )
}

/** The milestone name: click to rename, Enter saves, Esc cancels. */
export function MilestoneName({ workspaceId, projectId, milestone, canEdit, onNext }: { workspaceId: string; projectId: string; milestone: TaskMilestone; canEdit: boolean; onNext?: () => void }) {
  const update = useUpdateMilestone(workspaceId, projectId)
  const [editing, setEditing] = useState(false)
  if (!editing || !canEdit) {
    return canEdit
      ? <button type="button" className="text-left text-xl font-semibold hover:bg-hover touch:min-h-11" aria-label={t('Rename {name}', { name: milestone.name })} onClick={() => setEditing(true)}>{milestone.name}</button>
      : <h2 className="text-xl font-semibold">{milestone.name}</h2>
  }
  const save = (name: string) => {
    setEditing(false)
    if (name.trim() && name.trim() !== milestone.name) update.mutate({ milestoneId: milestone.id, body: { name: name.trim(), expected_version: milestone.version } })
  }
  return (
    <Input
      autoFocus
      aria-label={t('Rename {name}', { name: milestone.name })}
      defaultValue={milestone.name}
      maxLength={500}
      onBlur={(event) => save(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === 'Enter') save(event.currentTarget.value)
        if (event.key === 'Tab' && !event.shiftKey && onNext) { event.preventDefault(); save(event.currentTarget.value); onNext() }
    if (event.key === 'Escape') { event.stopPropagation(); setEditing(false) }
      }}
    />
  )
}

