import { Input } from '@/components/ui/input'
import type { TaskMilestone } from '@orbit/api/generated/types.gen'
import { t } from '@/features/circleai/i18n'
import { CheckIcon } from '../shell/icons'

/** A milestone name inside its Home row: click to rename in place, Enter or leaving the box saves, Esc cancels. The page keeps the save and the 2 s check mark because this row remounts while it is edited. */
export function InlineName({ milestone, canEdit, editing, saved, onEdit, onSave }: {
  milestone: TaskMilestone; canEdit: boolean; editing: boolean; saved: boolean; onEdit: (on: boolean) => void; onSave: (name: string) => void
}) {
  const save = (value: string) => {
    onEdit(false)
    const name = value.trim()
    if (name && name !== milestone.name) onSave(name)
  }
  if (editing) {
    return (
      <Input
        autoFocus
        aria-label={t('Rename {name}', { name: milestone.name })}
        defaultValue={milestone.name}
        maxLength={500}
        onFocus={(event) => event.currentTarget.select()}
        onBlur={(event) => save(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') save(event.currentTarget.value)
          if (event.key === 'Escape') { event.stopPropagation(); onEdit(false) }
        }}
      />
    )
  }
  return (
    <>
      <span
        title={canEdit ? t('Rename {name}', { name: milestone.name }) : undefined}
        onClick={canEdit ? (event) => { event.stopPropagation(); onEdit(true) } : undefined}
        className={canEdit ? 'cursor-text rounded-sm hover:bg-hover' : undefined}
      >
        {milestone.name}
      </span>
      {saved ? <span role="status" className="ml-2 inline-flex items-center gap-1 text-xs font-normal text-muted-foreground"><CheckIcon className="size-3" />{t('Saved')}</span> : null}
    </>
  )
}
