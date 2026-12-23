import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { ColorDot } from '@/components/common/ColorDot'
import { Input } from '@/components/ui/input'
import { useProjectTaskFields, useSetTaskFieldValue, useTaskFieldValues } from '@/features/tasks/api/fields'
import { selectedOptions } from '@/features/tasks/fieldsLib'
import { projectSettingsPath } from '@/features/tasks/projectSettingsNav'
import { cn } from '@/lib/utils'
import { displayKitName } from '../components/kitNames'
import { t } from '../i18n'
import { Field } from './ItemPage'

/** A text field (Found in build): saves when the box loses focus; an empty box clears it. */
function TextField({ label, value, disabled, inline, onSave }: { label: string; value: string; disabled: boolean; inline: boolean; onSave: (next: string | null) => void }) {
  const [draft, setDraft] = useState(value)
  return (
    <div className={cn('flex min-w-0 gap-1', inline ? 'items-center gap-2' : 'flex-col')}>
      <span className={cn(inline ? 'w-24 shrink-0 truncate text-sm text-muted-foreground' : 'text-sm font-medium')}>{label}</span>
      <Input
        aria-label={label}
        value={draft}
        disabled={disabled}
        className={cn('h-8', inline && 'border-transparent bg-transparent hover:bg-muted')}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => draft.trim() !== value && onSave(draft.trim() || null)}
        onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
      />
    </div>
  )
}

/**
 * The project's select and text fields (Severity, Found in build, Environment) on a task. A Bug in a project with no
 * Severity field gets one quiet line that leads to the setup in the project's settings.
 */
export function KitFields({ workspaceId, projectId, taskId, labelNames, disabled, stacked, onSeverity }: {
  workspaceId: string
  projectId: string
  taskId: string
  labelNames: string[]
  disabled: boolean
  stacked: boolean
  /** The Severity option picked (null when cleared): the page keeps the Sev label in step. */
  onSeverity?: (name: string | null) => void
}) {
  const fieldsQuery = useProjectTaskFields(workspaceId, projectId)
  const values = useTaskFieldValues(workspaceId, taskId).data ?? []
  const setValue = useSetTaskFieldValue(workspaceId, taskId)
  const fields = (fieldsQuery.data ?? []).filter((field) => field.kind === 'select' || field.kind === 'text')
  const needsSetup =
    fieldsQuery.isSuccess &&
    !fields.some((field) => field.name.toLowerCase() === 'severity') &&
    labelNames.some((name) => name.toLowerCase() === 'bug')
  return (
    <>
      {fields.map((field) => {
        const value = values.find((item) => item.field_id === field.id)?.value ?? null
        const label = displayKitName(field.name)
        if (field.kind === 'text') {
          return <TextField key={`${field.id}:${typeof value === 'string' ? value : ''}`} label={label} value={typeof value === 'string' ? value : ''} disabled={disabled} inline={!stacked} onSave={(next) => setValue.mutate({ fieldId: field.id, value: next })} />
        }
        return (
          <Field
            key={field.id}
            label={label}
            inline={!stacked}
            disabled={disabled}
            value={selectedOptions(field, value)[0]?.id ?? ''}
            options={[['', t('None')], ...field.options.map((option): [string, ReactNode] => [option.id, <span key={option.id} className="inline-flex items-center gap-1.5"><ColorDot color={option.color} />{displayKitName(option.name)}</span>])]}
            onPick={(id) => {
              setValue.mutate({ fieldId: field.id, value: id || null })
              if (field.name.toLowerCase() === 'severity') onSeverity?.(field.options.find((option) => option.id === id)?.name ?? null)
            }}
          />
        )
      })}
      {needsSetup ? (
        <Link to={projectSettingsPath(projectId, 'fields')} className="col-span-2 text-xs text-muted-foreground hover:text-foreground hover:underline">
          {t('Set up quality tracking to track severity')}
        </Link>
      ) : null}
    </>
  )
}
