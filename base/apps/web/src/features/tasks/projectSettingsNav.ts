import type { ComponentType } from 'react'
import type { OptionalTaskProperty, WorkspaceRecord } from '@orbit/api/generated/types.gen'
import { showsTaskProperty } from '@orbit/api/taskProperties'
import { Calendar, Category, Danger, DocumentText, Flag, Hierarchy, Link2, Lock, Setting2 as Settings, Tag, TaskSquare } from 'reicon-react'
import { t, lazy } from '@/features/circleai/i18n'

export type ProjectSettingsSection = 'general' | 'access' | 'statuses' | 'labels' | 'fields' | 'sub-issues' | 'intake' | 'milestones' | 'cycles' | 'docs' | 'github' | 'danger-zone'

export interface ProjectSettingsGroup {
  label: string
  /** `property`: the built-in task property the page sets up; the page goes when the workspace hides it. */
  items: { section: ProjectSettingsSection; label: string; icon: ComponentType<{ className?: string }>; property?: OptionalTaskProperty }[]
}

/** The project settings pages, grouped as the sidebar shows them. */
const PROJECT_SETTINGS_GROUPS: ProjectSettingsGroup[] = lazy(() => ([
  {
    label: t('Project'),
    items: [
      { section: 'general', label: t('General'), icon: Settings },
      { section: 'access', label: t('Access'), icon: Lock },
    ],
  },
  {
    label: t('Workflow'),
    items: [
      { section: 'statuses', label: t('Statuses'), icon: Category },
      { section: 'labels', label: t('Labels'), icon: Tag },
      { section: 'fields', label: t('Fields'), icon: TaskSquare },
      { section: 'sub-issues', label: t('Sub-issues'), icon: Hierarchy },
    ],
  },
  {
    label: t('Planning'),
    items: [
      { section: 'milestones', label: t('Milestones'), icon: Flag, property: 'milestone' },
      { section: 'intake', label: t('Intake forms'), icon: DocumentText },
      { section: 'cycles', label: t('Cycles'), icon: Calendar, property: 'cycle' },
    ],
  },
  {
    label: t('Integrations'),
    items: [
      { section: 'docs', label: t('Docs'), icon: DocumentText },
      { section: 'github', label: t('GitHub'), icon: Link2 },
    ],
  },
  {
    label: t('Advanced'),
    items: [{ section: 'danger-zone', label: t('Danger zone'), icon: Danger }],
  },
]))

type TaskPropertyScope = Pick<WorkspaceRecord, 'hidden_task_properties'> | null | undefined

/** The settings pages the workspace shows: without those of a built-in property it hides (Settings, Task fields). */
export function projectSettingsGroups(workspace: TaskPropertyScope): ProjectSettingsGroup[] {
  return PROJECT_SETTINGS_GROUPS
    .map((group) => ({ ...group, items: group.items.filter((item) => !item.property || showsTaskProperty(workspace, item.property)) }))
    .filter((group) => group.items.length > 0)
}

/** The page of a `:section` route segment; an unknown or hidden one is `null`. */
export function projectSettingsItem(section: string, workspace: TaskPropertyScope) {
  return projectSettingsGroups(workspace).flatMap((group) => group.items).find((item) => item.section === section) ?? null
}

export function projectSettingsPath(projectId: string, section: ProjectSettingsSection): string {
  return `/tasks/projects/${projectId}/settings/${section}`
}

/** The project whose settings the path opens. */
export function projectSettingsProjectOf(pathname: string): string | null {
  return /^\/tasks\/projects\/([^/]+)\/settings(\/|$)/.exec(pathname)?.[1] ?? null
}
