import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { ColorDot } from '@/components/common/ColorDot'
import { Input } from '@/components/ui/input'
import { useProjectTaskFields, useSetTaskFieldValue, useTaskFieldValues } from '@/features/tasks/api/fields'
import { selectedOptions } from '@/features/tasks/fieldsLib'
import { severityToSync } from '@/features/tasks/severity'
import { projectSettingsPath } from '@/features/tasks/projectSettingsNav'
import { displayKitName } from '../components/kitNames'
import { t } from '../i18n'
import { Field } from './ItemPage'
import { PropRow } from './PropValue'

/** A text field (Found in build): saves when the box loses focus; an empty box clears it. */
function TextField({ label, value, disabled, onSave }: { label: string; value: string; disabled: boolean; onSave: (next: string | null) => void }) {
  const [draft, setDraft] = useState(value)
  return (
    <PropRow label={label}>
      <Input
        aria-label={label}
        value={draft}
        disabled={disabled}
        className="h-8 border-transparent bg-transparent px-2 text-sm hover:bg-hover focus-visible:outline-2 focus-visible:outline-accent max-sm:h-11 pointer-coarse:h-11"
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => draft.trim() !== value && onSave(draft.trim() || null)}
        onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
      />
    </PropRow>
  )
}

/**
 * The project's select and text fields (Severity, Found in build, Environment) on a task. A Bug in a project with no
 * Severity field gets one quiet line that leads to the setup in the project's settings.
 */
export function KitFields({ workspaceId, projectId, taskId, labelNames, disabled, onSeverity }: {
  workspaceId: string
  projectId: string
  taskId: string
  labelNames: string[]
  disabled: boolean
  /** The Severity option picked (null when cleared): the page keeps the Sev label in step. */
  onSeverity?: (name: string | null) => void
}) {
  const fieldsQuery = useProjectTaskFields(workspaceId, projectId)
  const valuesQuery = useTaskFieldValues(workspaceId, taskId)
  const values = valuesQuery.data ?? []
  const setValue = useSetTaskFieldValue(workspaceId, taskId)
  // a task made with a Sev label but no Severity value: write the label's severity into the field once, silently
  const synced = useRef('')
  const toSync = fieldsQuery.isSuccess && valuesQuery.isSuccess && !disabled ? severityToSync(fieldsQuery.data, values, labelNames) : null
  useEffect(() => {
    if (!toSync || synced.current === taskId) return
    synced.current = taskId
    setValue.mutate({ fieldId: toSync.fieldId, value: toSync.optionId })
  }, [toSync, taskId, setValue])
  const fields = (fieldsQuery.data ?? []).filter((field) => field.kind === 'select' || field.kind === 'text')
  const needsSetup =
    fieldsQuery.isSuccess &&
    !fields.some((field) => field.name.toLowerCase() === 'severity') &&
    labelNames.some((name) => name.toLowerCase() === 'bug')
  return (
    <>
      {fields.length > 0 || needsSetup ? <h3 className="col-span-full mt-2 text-sm font-semibold">{t('Quality')}</h3> : null}
      {fields.map((field) => {
        const value = values.find((item) => item.field_id === field.id)?.value ?? null
        const label = displayKitName(field.name)
        if (field.kind === 'text') {
          return <TextField key={`${field.id}:${typeof value === 'string' ? value : ''}`} label={label} value={typeof value === 'string' ? value : ''} disabled={disabled} onSave={(next) => setValue.mutate({ fieldId: field.id, value: next })} />
        }
        return (
          <Field
            key={field.id}
            label={label}
                        disabled={disabled}
            value={selectedOptions(field, value)[0]?.id ?? ''}
            options={[['', t('None')], ...field.options.map((option): [string, string, ReactNode] => [option.id, displayKitName(option.name), <ColorDot key={option.id} color={option.color} />])]}
            onPick={(id) => {
              if (id === (selectedOptions(field, value)[0]?.id ?? '')) return // the same pick sends nothing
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
