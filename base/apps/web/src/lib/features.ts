import { useContext } from 'react'
import { WorkspaceContext } from '@/features/workspaces/workspaceContext'

/** Orbit features a workspace admin can turn off. The server has the same keys in internal/features. */
export const FEATURES = [
  { key: 'chat', label: 'Chat', description: 'Channels, emoji, stickers and reports', paths: ['/chat', '/settings/emoji', '/settings/stickers', '/settings/reports', '/profile/blocked'], commands: /^(chat\.|nav\.chat$)/ },
  { key: 'dms', label: 'Direct messages', description: 'Private messages between people', paths: ['/dm'] },
  { key: 'mail', label: 'Mail', description: 'Mailboxes and sending', paths: ['/mail', '/settings/mail'], commands: /^(mail\.|nav\.mail$)/ },
  { key: 'docs', label: 'Docs list', description: 'The Docs page and its trash. Project documents stay in the sidebar.', paths: ['/docs/trash', '/docs/import'], exact: '/docs', commands: /^nav\.docs$/ },
  { key: 'views', label: 'Saved views', description: 'Views of tasks across projects', paths: ['/views'], commands: /^(nav\.views|view\.save)$/ },
  { key: 'bell', label: 'Activity bell', description: 'The bell and notification settings', paths: ['/profile/notifications'] },
  { key: 'themes', label: 'Themes', description: 'Appearance settings and dark mode', paths: ['/profile/appearance'], commands: /^theme\./ },
  { key: 'github', label: 'GitHub', description: 'Pull requests and GitHub connections', paths: ['/tasks/pulls', '/settings/github', '/profile/github'], commands: /^pull\./ },
  { key: 'webhooks', label: 'Webhooks', description: 'Calls to other services', paths: ['/settings/webhooks'] },
  { key: 'custom_pages', label: 'Custom pages', description: 'Your own pages inside the app', paths: ['/pages', '/settings/custom-pages'] },
  { key: 'agentic', label: 'AI clients', description: 'Claude, Codex and other connected apps', paths: ['/profile/agentic'] },
] as const

export type FeatureKey = (typeof FEATURES)[number]['key']

export function isDisabledPath(pathname: string, disabled: readonly string[] = []) {
  return FEATURES.some((feature) => disabled.includes(feature.key)
    && (('exact' in feature && pathname === feature.exact) || feature.paths.some((path) => pathname === path || pathname.startsWith(`${path}/`))))
}

export function isDisabledCommand(id: string, disabled: readonly string[] = []) {
  return FEATURES.some((feature) => disabled.includes(feature.key) && 'commands' in feature && feature.commands.test(id))
}

/** The features the current workspace has turned off; none outside a workspace. */
export function useDisabledFeatures(): readonly string[] {
  return useContext(WorkspaceContext)?.workspace.disabled_features ?? []
}
