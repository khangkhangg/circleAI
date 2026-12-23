import type { TaskField, TaskFieldValue } from '@orbit/api/generated/types.gen'

type Named = { id: string; name: string }

export const isSevLabel = (name: string) => /^sev[1-4]$/i.test(name)

/** The Severity field is the one source: its option name for this task, or null. */
export function severityFromField(fields: TaskField[] | undefined, values: TaskFieldValue[] | undefined): string | null {
  const field = (fields ?? []).find((item) => item.name.toLowerCase() === 'severity')
  const picked = (values ?? []).find((value) => value.field_id === field?.id)?.value
  return field?.options.find((option) => option.id === picked)?.name ?? null
}

/** The label ids with every Sev label dropped and the named one (if any) added. */
export function labelsWithSeverity(labels: Named[], ids: string[], name: string | null): string[] {
  const sev = new Set(labels.filter((label) => isSevLabel(label.name)).map((label) => label.id))
  const named = name ? labels.find((label) => label.name.toLowerCase() === name.toLowerCase()) : undefined
  return [...ids.filter((id) => !sev.has(id)), ...(named ? [named.id] : [])]
}

/** The Sev label the change added, or null. */
export function addedSeverity(labels: Named[], before: string[], after: string[]): string | null {
  return labels.find((label) => isSevLabel(label.name) && after.includes(label.id) && !before.includes(label.id))?.name ?? null
}

/** The labels the Labels row lists when the project has the Severity field: it is the one place for severity. */
export const withoutSevLabels = <T extends Named>(labels: T[]) => labels.filter((label) => !isSevLabel(label.name))

/** The label ids that make the Sev label match the field (the field wins), or null when they already match. */
export function labelsFollowingField(labels: Named[], ids: string[], name: string | null): string[] | null {
  if (!name) return null
  const next = labelsWithSeverity(labels, ids, name)
  return next.length === ids.length && next.every((id) => ids.includes(id)) ? null : next
}

/** What the card chip shows: the field first, the Sev label only when the field is empty. */
export function chipSeverity(fields: TaskField[] | undefined, values: TaskFieldValue[] | undefined, labels: Named[], ids: string[]): string | undefined {
  return severityFromField(fields, values) ?? labels.find((label) => ids.includes(label.id) && isSevLabel(label.name))?.name
}

/** An empty Severity field and a Sev label on the task: the option that matches the label, so the field says what the label says. */
export function severityToSync(fields: TaskField[] | undefined, values: TaskFieldValue[] | undefined, labelNames: string[]): { fieldId: string; optionId: string } | null {
  const field = (fields ?? []).find((item) => item.name.toLowerCase() === 'severity')
  const sev = labelNames.find(isSevLabel)
  if (!field || !sev || severityFromField(fields, values)) return null
  const option = field.options.find((item) => item.name.toLowerCase() === sev.toLowerCase())
  return option ? { fieldId: field.id, optionId: option.id } : null
}
