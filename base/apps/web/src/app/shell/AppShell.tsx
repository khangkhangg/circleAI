import { Breadcrumb } from '@/features/circleai/components/labels'
import { t } from '@/features/circleai/i18n'
import { usePrivacy, useSettings } from '@/features/circleai/settings/api'
import { RouteProgress } from './RouteProgress'
import { ProcessingBar } from '@/features/circleai/notes/ProcessingBar'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { useShortcutBindings } from '@/shortcuts/useShortcutBindings'
import { SequenceHint } from '@/shortcuts/SequenceHint'
import { ShortcutHelpDialog } from '@/shortcuts/ShortcutHelpDialog'
import { NavigationCommands, useGlobalCommands } from './globalCommands'
import { NewTaskProvider, useOpenNewTask } from '@/features/tasks/newTask'
import { useCommand } from '@/shortcuts/useCommand'
import { Suspense, useContext, useEffect, useState } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { useWorkspaceEvents } from '@/features/realtime/useWorkspaceEvents'
import { ChatProvider } from '@/features/chat/api/ChatProvider'
import { emitMailEvent, resyncMail } from '@/features/mail/api/events'
import { useHasUnreadNotifications } from '@/features/inbox/api'
import { startPushWorker } from '@/features/realtime/push'
import { preloadPageEditorWhenIdle } from '@/features/docs/editor/loadPageEditor'
import { useUnreadFavicon } from '@/lib/favicon'
import { chatEnabled } from './productNavigation'
import { isDisabledPath, useDisabledFeatures } from '@/lib/features'
import { useMailEnabled } from '@/features/mail/enabled'
import { orbitLinks } from '@/features/circleai/shell/orbitLinks'
import { ActivityBell } from './ActivityBell'
import { WhatsNew } from './WhatsNew'
import { SettingsAreaLinks } from './SidebarNav'
import { settingsAreaOf } from '@/features/settings/settingsNav'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { useWorkspace, WorkspaceContext } from '@/features/workspaces/workspaceContext'
import { useIsGuest } from '@/features/workspaces/permissions'
import { WorkspaceSwitcher } from './WorkspaceSwitcher'
import { Palette } from '@/features/circleai/palette/Palette'
import { useSidebarData } from '@/features/circleai/shell/sidebarData'
import { ConnectionBanner } from './ConnectionBanner'
import { ReadOnlyBanner } from './ReadOnlyBanner'
import { UserMenu } from './UserMenu'
import { ProfilePopoverProvider } from './ProfilePopover'
import { NoWorkspaceShell } from './NoWorkspaceShell'
import { orderProjects } from '@orbit/api/projectOrder'
import { useCurrentUser, useLogout } from '@/features/auth/api'
import { useProjectOrder, useProjects, useTrashedProject } from '@/features/tasks/api/projects'
import { Button } from '@/components/ui/button'
import { writeBootHint } from '@/features/circleai/shell/bootHint'
import { ShellFrame } from '@/features/circleai/shell/ShellFrame'
import { usePinnedProjects } from '@/features/circleai/shell/pins'
import { useRecord } from '@/features/circleai/record/context'
import { RecordProvider, RecordStatus } from '@/features/circleai/record/Record'
import { Header, ProjectBar } from '@/features/circleai/shell/Header'
import { PlusIcon } from '@/features/circleai/shell/icons'
import { useQualityOn } from '@/features/circleai/release/api'
import { activeProjectOf, projectLinks } from '@/features/circleai/shell/model'
import { useOff } from '@/features/circleai/switches'
import { useLanguage } from '@/features/circleai/i18n'
import { useLanguageSync } from '@/features/circleai/useLanguageSync'
import { useFeatures } from '@/features/circleai/work/api'

/** The signed-in app. With no workspace, `WorkspaceProvider` lets in only Admin (operators) and account settings. */
export function AppShell() {
  return useContext(WorkspaceContext) ? <WorkspaceShell /> : <NoWorkspaceShell />
}

/** Shortcuts exist only here, with the user's own keys; the sign-in pages have none. */
function WorkspaceShell() {
  const { overrides } = useShortcutBindings()
  const disabled = useDisabledFeatures()
  return (
    <ShortcutProvider overrides={overrides}>
      {/* mail shares the live socket: app/ wires its handlers, so chat does not import mail */}
      <ChatProvider enabled={chatEnabled && !disabled.includes('chat')} onMailEvent={emitMailEvent} onResync={resyncMail}>
        <Shell />
      </ChatProvider>
    </ShortcutProvider>
  )
}

function Shell() {
  const { workspace } = useWorkspace()
  useLanguageSync(workspace.id)
  const language = useLanguage()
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
    <ProfilePopoverProvider key={language}>
      <NewTaskProvider>
        <RecordProvider><Frame live={live} onSearch={() => setPaletteOpen(true)} /></RecordProvider>
        {/* a guest has nothing the palette searches (tasks, docs) */}
        {paletteOpen && !guest ? <ShellPalette onClose={() => setPaletteOpen(false)} /> : null}
        {helpOpen ? <ShortcutHelpDialog onClose={() => setHelpOpen(false)} /> : null}
        <NavigationCommands />
        <SequenceHint />
      </NewTaskProvider>
    </ProfilePopoverProvider>
  )
}

// inside NewTaskProvider, so New task can open its dialog
function ShellPalette({ onClose }: { onClose: () => void }) {
  const openNewTask = useOpenNewTask()
  return <Palette onClose={onClose} onNewTask={() => openNewTask()} />
}

function Frame({ live, onSearch }: { live: ReturnType<typeof useWorkspaceEvents>; onSearch: () => void }) {
  const { workspace, workspaces, selectWorkspace } = useWorkspace()
  const logout = useLogout()
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const user = useCurrentUser().data
  const hintName = user?.display_name ?? ''
  useEffect(() => writeBootHint({ workspace: workspace.name, user: hintName }), [workspace.name, hintName])
  const openRecord = useRecord().open
  // the phone has no header or account menu, so the More sheet carries what they hold
  const phoneMore = [
    { label: t('Search'), onClick: onSearch },
    ...(workspace.role === 'guest' ? [] : [{ label: t('Members'), onClick: () => navigate('/settings/members') }]),
    { label: t('Notifications'), onClick: () => navigate('/inbox?tab=mentions') },
    ...workspaces
      .filter((item) => item.id !== workspace.id)
      .map((item) => ({ label: t('Switch to {name}', { name: item.name }), onClick: () => selectWorkspace(item.id) })),
    { label: t('Profile'), onClick: () => navigate('/profile') },
    { label: t('Log out'), danger: true, onClick: () => logout.mutate(undefined, { onSuccess: () => navigate('/login', { replace: true }) }) },
  ]
  const projectList = useProjects(workspace.id)
  const projects = orderProjects(projectList.data ?? [], useProjectOrder(workspace.id).data ?? [])
  const { pinned, toggle: togglePin } = usePinnedProjects(workspace.id, user?.id ?? '', projects)
  const disabled = useDisabledFeatures()
  const off = useOff(workspace.id)
  const mail = useMailEnabled()
  const privacy = usePrivacy()
  const logo = useSettings<{ logo: string | null }>('workspace').data?.logo
  const data = useSidebarData(workspace.id, user?.id ?? '', projects.map((item) => item.id), workspace.role === 'guest')

  const activeProject = activeProjectOf(pathname, search)
  // D170: with the AI off in a project its Ask link is not drawn
  const aiOff = useFeatures(workspace.id, activeProject ?? '').data?.ai_off
  const qualityOn = useQualityOn(workspace.id, activeProject || undefined, workspace.role !== 'guest')
  const listed = projects.find((item) => item.id === activeProject)
  // a project missing from the list (trashed) is fetched by id so the bar still shows
  const byId = useTrashedProject(workspace.id, activeProject ?? '', !!activeProject && !listed && !projectList.isPending)
  if (isDisabledPath(pathname, disabled)) return <Navigate to="/my-tasks" replace />
  const area = settingsAreaOf(pathname)


  const project = listed ?? byId.data
  const page = pathname.startsWith('/notes') ? 'notes' : pathname.startsWith('/projects/') ? pathname.split('/')[3] : 'work'
  const links = project ? projectLinks(workspace.role, project.id, aiOff ? [...off, 'ask'] : off, qualityOn) : []
  const accountMenu = (collapsed: boolean) => (
    <UserMenu
      collapsed={collapsed}
      privacy={privacy.text}
      canInvite={workspace.role === 'owner' || workspace.role === 'admin'}
      canSettings={workspace.role !== 'guest'}
      otherWorkspaces={workspaces.filter((item) => item.id !== workspace.id)}
      onSwitchWorkspace={selectWorkspace}
    />
  )
  const current = links.find((link) => link.to.endsWith(`/${page}`))?.label

  return (
    <>
      <ShellFrame
        phoneMore={phoneMore}
        sidebar={{
          role: workspace.role,
          workspace: workspace.name,
          user: user?.display_name ?? '',
          inbox: data.inbox,
          myTasks: data.myTasks,
          projects: projects.map(({ id, name, color }) => ({ id, name, color, docs: data.docs[id] })),
          pinned,
          onTogglePin: togglePin,
          loading: projectList.isPending,
          activeProject: project?.id,
          onSearch,
          onNewProject: () => navigate('/projects/new'), onRecord: workspace.role === 'guest' ? undefined : openRecord,
          workspaceMenu: <WorkspaceSwitcher />,
          logo,
          privacy: privacy.text,
          accountMenu: accountMenu(false),
          railAccountMenu: accountMenu(true),
          links: orbitLinks(disabled, mail),
          bell: disabled.includes('bell') ? null : (
            <>
              <ActivityBell unread={Boolean(data.unread)} />
              <WhatsNew />
            </>
          ),
        }}
        panelOpen={pathname === '/inbox' || /^\/tasks\/[^/]+$/.test(pathname)}
        header={
          <>
          {/* D7: the recording bar sits above the page header */}
          <RecordStatus />
          <div>
              <ProjectBar expected={activeProject} loading={projectList.isPending} project={project}>
                {(project) => (
                  <>{page === 'memory' || (page === 'ask' && aiOff) ? (
                  <header className="flex h-header shrink-0 items-center border-b border-border px-6">
                    <Breadcrumb items={[{ label: project.name, to: `/projects/${project.id}/home` }, { label: page === 'memory' ? 'Memory' : t('What search covers') }]} />
                  </header>
                ) : <Header
              label={project.name}
              links={links}
              current={current}
              action={current === 'Work' ? <Button onClick={() => { const next = new URLSearchParams(search); next.set('new', 'task'); navigate({ search: next.toString() }) }}><PlusIcon />{t('New task')}</Button> : <span id="page-actions" className="flex gap-2" />}
            />}</>
                )}
              </ProjectBar>
            </div>
          </>
        }
      >
        <RouteProgress />
          <ProcessingBar />
        <ConnectionBanner live={live} />
        <ReadOnlyBanner />
        <ErrorBoundary resetKey={pathname}>
          {area && !/\/settings\/(privacy|templates)$/.test(pathname) ? (
            <div className="flex min-h-0 flex-1">
              <nav aria-label="Settings" className="w-56 shrink-0 overflow-y-auto border-r border-border p-2 max-md:hidden"><SettingsAreaLinks area={area} /></nav>
              <div className="flex min-w-0 flex-1 flex-col"><Suspense fallback={<Skeleton className="m-6 h-6 w-48" />}><Outlet /></Suspense></div>
            </div>
          ) : <Suspense fallback={<Skeleton className="m-6 h-6 w-48" />}><Outlet /></Suspense>}
        </ErrorBoundary>
      </ShellFrame>
    </>
  )
}
