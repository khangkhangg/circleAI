import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { useShortcutBindings } from '@/shortcuts/useShortcutBindings'
import { SequenceHint } from '@/shortcuts/SequenceHint'
import { ShortcutHelpDialog } from '@/shortcuts/ShortcutHelpDialog'
import { NavigationCommands, useGlobalCommands } from './globalCommands'
import { NewTaskProvider, useOpenNewTask } from '@/features/tasks/newTask'
import { useCommand } from '@/shortcuts/useCommand'
import { useContext, useEffect, useState } from 'react'
import { useWorkspaceEvents } from '@/features/realtime/useWorkspaceEvents'
import { ChatProvider } from '@/features/chat/api/ChatProvider'
import { emitMailEvent, resyncMail } from '@/features/mail/api/events'
import { useHasUnreadNotifications } from '@/features/inbox/api'
import { startPushWorker } from '@/features/realtime/push'
import { preloadPageEditorWhenIdle } from '@/features/docs/editor/loadPageEditor'
import { useUnreadFavicon } from '@/lib/favicon'
import { chatEnabled, isHidden } from './productNavigation'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { useWorkspace, WorkspaceContext } from '@/features/workspaces/workspaceContext'
import { useIsGuest } from '@/features/workspaces/permissions'
import { WorkspaceSwitcher } from './WorkspaceSwitcher'
import { CommandPalette } from './CommandPalette'
import { ConnectionBanner } from './ConnectionBanner'
import { ReadOnlyBanner } from './ReadOnlyBanner'
import { UserMenu } from './UserMenu'
import { ProfilePopoverProvider } from './ProfilePopover'
import { NoWorkspaceShell } from './NoWorkspaceShell'
import { orderProjects } from '@orbit/api/projectOrder'
import { useCurrentUser } from '@/features/auth/api'
import { useProjectOrder, useProjects } from '@/features/tasks/api/projects'
import { NewProjectModal } from '@/features/tasks/components/NewProjectModal'
import { Button } from '@/components/ui/button'
import { ShellFrame } from '@/features/circleai/shell/ShellFrame'
import { Header } from '@/features/circleai/shell/Header'
import { PlusIcon } from '@/features/circleai/shell/icons'
import { projectLinks } from '@/features/circleai/shell/model'

/** The signed-in app. With no workspace, `WorkspaceProvider` lets in only Admin (operators) and account settings. */
export function AppShell() {
  return useContext(WorkspaceContext) ? <WorkspaceShell /> : <NoWorkspaceShell />
}

/** Shortcuts exist only here, with the user's own keys; the sign-in pages have none. */
function WorkspaceShell() {
  const { overrides } = useShortcutBindings()
  return (
    <ShortcutProvider overrides={overrides}>
      {/* mail shares the live socket: app/ wires its handlers, so chat does not import mail */}
      <ChatProvider enabled={chatEnabled} onMailEvent={emitMailEvent} onResync={resyncMail}>
        <Shell />
      </ChatProvider>
    </ShortcutProvider>
  )
}

function Shell() {
  const { workspace } = useWorkspace()
  const guest = useIsGuest()
  const live = useWorkspaceEvents(workspace.id)
  const inboxUnread = useHasUnreadNotifications(workspace.id, !guest).data === true
  useUnreadFavicon(inboxUnread ? 1 : 0)
  // Signed in: the worker that shows notifications may run. This asks for no permission.
  useEffect(() => startPushWorker(), [])
  // The rich text editor (tasks, comments, docs, the new task dialog) is ready before its first use. A guest never opens them.
  useEffect(() => (guest ? undefined : preloadPageEditorWhenIdle()), [guest])
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  useCommand('palette.open', () => setPaletteOpen((open) => !open))
  useGlobalCommands({ openPalette: () => setPaletteOpen(true), openHelp: () => setHelpOpen(true) })

  return (
    <ProfilePopoverProvider>
      <NewTaskProvider>
        <Frame live={live} onSearch={() => setPaletteOpen(true)} />
        {/* a guest has nothing the palette searches (tasks, docs) */}
        {paletteOpen && !guest ? <CommandPalette onClose={() => setPaletteOpen(false)} /> : null}
        {helpOpen ? <ShortcutHelpDialog onClose={() => setHelpOpen(false)} /> : null}
        <NavigationCommands />
        <SequenceHint />
      </NewTaskProvider>
    </ProfilePopoverProvider>
  )
}

function Frame({ live, onSearch }: { live: ReturnType<typeof useWorkspaceEvents>; onSearch: () => void }) {
  const { workspace } = useWorkspace()
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const openNewTask = useOpenNewTask()
  const user = useCurrentUser().data
  const projects = orderProjects(useProjects(workspace.id).data ?? [], useProjectOrder(workspace.id).data ?? [])
  const [creating, setCreating] = useState(false)

  if (isHidden(pathname) || isHidden(`${pathname}${search}`)) return <Navigate to="/my-tasks" replace />

  const activeProject = pathname.match(/^\/(?:tasks\/)?projects\/([^/]+)/)?.[1] ?? new URLSearchParams(search).get('project') ?? undefined
  const project = projects.find((item) => item.id === activeProject)
  const page = pathname.startsWith('/projects/') ? pathname.split('/')[3] : 'work'
  const links = project ? projectLinks(workspace.role, project.id) : []
  const current = links.find((link) => link.to.endsWith(`/${page}`))?.label

  return (
    <>
      <ShellFrame
        sidebar={{
          role: workspace.role,
          workspace: workspace.name,
          user: user?.display_name ?? '',
          // shortcut: no doc tree or waiting counts, Orbit pages have no project (add with the service data in U06 and U14)
          projects: projects.map(({ id, name }) => ({ id, name, docs: [] })),
          activeProject: project?.id,
          onSearch,
          onNewProject: () => setCreating(true),
          workspaceMenu: <WorkspaceSwitcher />,
          accountMenu: <UserMenu />,
        }}
        panelOpen={/^\/tasks\/[^/]+$/.test(pathname)}
        header={
          project ? (
            <div className="max-md:hidden"><Header
              label={project.name}
              links={links}
              current={current}
              action={current === 'Work' ? <Button onClick={() => openNewTask()}><PlusIcon />New task</Button> : null}
            /></div>
          ) : null
        }
      >
        <ConnectionBanner live={live} />
        <ReadOnlyBanner />
        <ErrorBoundary resetKey={pathname}>
          <Outlet />
        </ErrorBoundary>
      </ShellFrame>
      {creating ? <NewProjectModal onClose={() => setCreating(false)} onCreated={(created) => { setCreating(false); navigate(`/projects/${created.id}/home`) }} /> : null}
    </>
  )
}
