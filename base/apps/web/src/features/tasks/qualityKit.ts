/** QA-PLAN step 1: the statuses, labels and fields a project switches on with one button. Names are matched without case. */
export const QUALITY_STATUSES = [
  { name: 'In QA', category: 'started', color: '#8b5cf6' },
  { name: 'Reopened', category: 'started', color: '#dc2626' },
  { name: 'Verified', category: 'completed', color: '#16a34a' },
]

export const QUALITY_LABELS = [
  { name: 'Bug', color: '#dc2626' },
  { name: 'Sev1', color: '#b91c1c' },
  { name: 'Sev2', color: '#ea580c' },
  { name: 'Sev3', color: '#ca8a04' },
  { name: 'Sev4', color: '#6b7280' },
  { name: 'Requirement', color: '#2563eb' },
]

export const QUALITY_FIELDS = [
  { name: 'Type', kind: 'select' as const, options: [['Task', '#6b7280'], ['Story', '#2563eb'], ['Bug', '#dc2626'], ['Test', '#16a34a'], ['Epic', '#7c3aed'], ['Decision', '#ea580c']].map(([name, color]) => ({ name: name!, color: color! })) },
  { name: 'Severity', kind: 'select' as const, options: ['Sev1', 'Sev2', 'Sev3', 'Sev4'].map((name, index) => ({ name, color: QUALITY_LABELS[index + 1]!.color })) },
  { name: 'Found in build', kind: 'text' as const, options: undefined },
  { name: 'Environment', kind: 'select' as const, options: ['Production', 'Staging', 'Development', 'Test'].map((name) => ({ name, color: '#6b7280' })) },
]

export function missingKit(have: { statuses: string[]; labels: string[]; fields: string[] }) {
  const lack = (names: string[]) => { const known = new Set(names.map((name) => name.toLowerCase())); return (item: { name: string }) => !known.has(item.name.toLowerCase()) }
  return { statuses: QUALITY_STATUSES.filter(lack(have.statuses)), labels: QUALITY_LABELS.filter(lack(have.labels)), fields: QUALITY_FIELDS.filter(lack(have.fields)) }
}
