import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { usePlanning } from '../planning/api'
import { FEATURE_TEMPLATES, TASK_TEMPLATES, type Template } from './builtin'
import { t } from '@/features/circleai/i18n'

export type Kind = 'feature' | 'task' | 'doc' | 'note'
export type Scope = 'me' | 'project' | 'workspace'
export interface Saved {
  id: string; kind: Kind; name: string; scope: Scope; project_id: string | null; headings: string[]; tasks: string[]
  private: boolean; can_edit: boolean; maker_name: string; changed_by: string; changed_at: string
}

export function useSavedTemplates() {
  const { workspace } = useWorkspace()
  return usePlanning<{ templates: Saved[] }>(workspace.id, 'templates', workspace.role !== 'guest').data?.templates ?? []
}

export const fillsOf = ({ headings, tasks }: Pick<Saved, 'headings' | 'tasks'>) =>
  `${headings.length} ${headings.length === 1 ? 'heading' : 'headings'}, ${tasks.length} ${tasks.length === 1 ? 'sub-task' : 'sub-tasks'}`

/** The built-in templates of a "New" row, then the saved ones offered in this project. */
export function useTemplateChoices(kind: 'feature' | 'task', projectId: string): Template[] {
  const builtin = kind === 'feature' ? FEATURE_TEMPLATES : TASK_TEMPLATES
  const saved = useSavedTemplates()
    .filter((item) => item.kind === kind && (item.scope !== 'project' || item.project_id === projectId))
    .map((item) => ({ name: builtin.some((other) => other.name === item.name) ? t('{name} (saved)', { name: item.name }) : item.name, fills: fillsOf(item), headings: item.headings.length ? item.headings : undefined, tasks: item.tasks }))
  return [...builtin, ...saved]
}

const KNOWN = new Set([...FEATURE_TEMPLATES, ...TASK_TEMPLATES].flatMap((template) => template.headings ?? []))

/** Only lines that are clearly headings, so no written text can travel in a template. */
export const headingsOf = (description: string) =>
  description.split('\n').map((line) => line.trim()).filter((line) => line.startsWith('#') || KNOWN.has(line)).map((line) => line.replace(/^#+\s*/, '')).filter(Boolean)

/** A member's full or first name in a line, for the check before a template is shared. */
export const nameIn = (line: string, members: string[]) =>
  members.find((member) => [member, member.split(' ')[0]!].some((name) => new RegExp(`(^|\\W)${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|\\W)`, 'i').test(line)))
