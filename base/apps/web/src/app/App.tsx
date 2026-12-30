import { ConnectionScreen } from './ConnectionScreen'

import { lazy, Suspense, useEffect, type ComponentType } from 'react'

import { LoadingScreen } from '@/components/common/LoadingScreen'
import { ConfirmationModalHost } from '@/components/common/ConfirmationModal'

import { Toaster } from '@/components/ui/sonner'

import { NewVersionNotice } from '@/app/NewVersionNotice'

import { Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router'

import { setAppNavigate } from '@/lib/navigateBridge'

import { AppShell } from '@/app/shell/AppShell'

import { chatEnabled } from '@/app/shell/productNavigation'

import { TasksPage } from '@/features/tasks/pages/TasksPage'

import { NotFoundPage } from '@/features/not-found/NotFoundPage'

import { MailGate } from '@/features/mail/MailGate'

import { useDocumentTitle } from './shell/useDocumentTitle'
import { AuthGate, GuestGate } from '@/features/auth/AuthGate'

import { WorkspaceProvider } from '@/features/workspaces/WorkspaceProvider'

import { GuestWorkspaceGate } from '@/features/workspaces/GuestWorkspaceGate'


const ChatPage = lazyPage(() => import('@/features/chat/pages/ChatPage'), 'ChatPage')
const ProjectSettingsPage = lazyPage(() => import('@/features/tasks/pages/ProjectSettingsPage'), 'ProjectSettingsPage')
const PullListPage = lazyPage(() => import('@/features/pulls/pages/PullListPage'), 'PullListPage')
const PullRedirect = lazyPage(() => import('@/features/pulls/PullOverlay'), 'PullRedirect')
const NotePage = lazyPage(() => import('@/features/circleai/notes/NotePage'), 'NotePage')
const NotesPage = lazyPage(() => import('@/features/circleai/notes/NotesPage'), 'NotesPage')
const UploadPage = lazyPage(() => import('@/features/circleai/notes/UploadPage'), 'UploadPage')
const ItemPage = lazyPage(() => import('@/features/circleai/work/ItemPage'), 'ItemPage')
const PrivacyPage = lazyPage(() => import('@/features/circleai/privacy/PrivacyPage'), 'PrivacyPage')
const AiSettingsPage = lazyPage(() => import('@/features/circleai/settings/AiSettingsPage'), 'AiSettingsPage')
const VoiceSettingsPage = lazyPage(() => import('@/features/circleai/settings/VoiceSettingsPage'), 'VoiceSettingsPage')
const EmailSettingsPage = lazyPage(() => import('@/features/circleai/settings/EmailSettingsPage'), 'EmailSettingsPage')
const HomePage = lazyPage(() => import('@/features/circleai/home/HomePage'), 'HomePage')
const ScopePage = lazyPage(() => import('@/features/circleai/home/ScopePage'), 'ScopePage')
const TaskRoute = lazyPage(() => import('@/features/circleai/work/TaskRoute'), 'TaskRoute')
const AnswerPage = lazyPage(() => import('@/features/circleai/ask/AskPage'), 'AnswerPage')
const AskPage = lazyPage(() => import('@/features/circleai/ask/AskPage'), 'AskPage')
const MemoryPage = lazyPage(() => import('@/features/circleai/memory/MemoryPage'), 'MemoryPage')
const ContextPage = lazyPage(() => import('@/features/circleai/context/ContextPage'), 'ContextPage')
const ReleasePage = lazyPage(() => import('@/features/circleai/release/ReleasePage'), 'ReleasePage')
const ReleasesPage = lazyPage(() => import('@/features/circleai/release/ReleasesPage'), 'ReleasesPage')
const DecisionsPage = lazyPage(() => import('@/features/circleai/decisions/DecisionsPage'), 'DecisionsPage')
const GuestPage = lazyPage(() => import('@/features/circleai/guest/GuestPage'), 'GuestPage')
const GuestIntakePage = lazyPage(() => import('@/features/circleai/guest/GuestIntakePage'), 'GuestIntakePage');
const PublicFormPage = lazyPage(() => import('@/features/circleai/intake/PublicFormPage'), 'PublicFormPage');
const PublicStatusPage = lazyPage(() => import('@/features/circleai/intake/PublicStatusPage'), 'PublicStatusPage');
const IntakeFormPage = lazyPage(() => import('@/features/circleai/intake/IntakeFormPage'), 'IntakeFormPage')
const ActivityPage = lazyPage(() => import('@/features/circleai/activity/ActivityPage'), 'ActivityPage')
const NewProjectPage = lazyPage(() => import('@/features/circleai/templates/NewProjectPage'), 'NewProjectPage')
const WorkPage = lazyPage(() => import('@/features/circleai/work/WorkPage'), 'WorkPage')
const ObjectivesPage = lazyPage(() => import('@/features/circleai/planning/ObjectivesPage'), 'ObjectivesPage')
const AlignmentPage = lazyPage(() => import('@/features/circleai/planning/AlignmentPage'), 'AlignmentPage')
const CheckInPage = lazyPage(() => import('@/features/circleai/planning/CheckInPage'), 'CheckInPage')
const MyOkrsPage = lazyPage(() => import('@/features/circleai/planning/MyOkrsPage'), 'MyOkrsPage')
const RoadmapPage = lazyPage(() => import('@/features/circleai/roadmap/RoadmapPage'), 'RoadmapPage')
const ProjectsPage = lazyPage(() => import('@/features/circleai/planning/ProjectsPage'), 'ProjectsPage')
const InsightsPage = lazyPage(() => import('@/features/circleai/planning/InsightsPage'), 'InsightsPage')
const WorkloadPage = lazyPage(() => import('@/features/circleai/workload/WorkloadPage'), 'WorkloadPage')
const TemplatesPage = lazyPage(() => import('@/features/circleai/templates/TemplatesPage'), 'TemplatesPage')
const TaskTrashPage = lazyPage(() => import('@/features/tasks/pages/TaskTrashPage'), 'TaskTrashPage')
const TrashedProjectPage = lazyPage(() => import('@/features/tasks/pages/TaskTrashPreviewPage'), 'TrashedProjectPage')
const TrashedTaskPage = lazyPage(() => import('@/features/tasks/pages/TaskTrashPreviewPage'), 'TrashedTaskPage')
const AsanaImportPage = lazyPage(() => import('@/features/tasks/pages/AsanaImportPage'), 'AsanaImportPage')
const LinearImportPage = lazyPage(() => import('@/features/tasks/pages/LinearImportPage'), 'LinearImportPage')
const TrelloImportPage = lazyPage(() => import('@/features/tasks/pages/TrelloImportPage'), 'TrelloImportPage')
const DocsPage = lazyPage(() => import('@/features/docs/pages/DocsPage'), 'DocsPage')
const AccountLayout = lazyPage(() => import('@/features/settings/pages/SettingsLayout'), 'AccountLayout')
const AdminLayout = lazyPage(() => import('@/features/settings/pages/SettingsLayout'), 'AdminLayout')
const SettingsLayout = lazyPage(() => import('@/features/settings/pages/SettingsLayout'), 'SettingsLayout')
const AdminAlertsPage = lazyPage(() => import('@/features/admin/pages/AdminAlertsPage'), 'AdminAlertsPage')
const AdminAuditPage = lazyPage(() => import('@/features/admin/pages/AdminAuditPage'), 'AdminAuditPage')
const AdminBackupsPage = lazyPage(() => import('@/features/admin/pages/AdminBackupsPage'), 'AdminBackupsPage')
const AdminEmailPage = lazyPage(() => import('@/features/admin/pages/AdminEmailPage'), 'AdminEmailPage')
const AdminJobsPage = lazyPage(() => import('@/features/admin/pages/AdminJobsPage'), 'AdminJobsPage')
const AdminEmailLimitsPage = lazyPage(() => import('@/features/admin/pages/AdminLimitsPage'), 'AdminEmailLimitsPage')
const AdminLimitsPage = lazyPage(() => import('@/features/admin/pages/AdminLimitsPage'), 'AdminLimitsPage')
const AdminStoragePage = lazyPage(() => import('@/features/admin/pages/AdminStoragePage'), 'AdminStoragePage')
const AdminSettingsPage = lazyPage(() => import('@/features/admin/pages/AdminSettingsPage'), 'AdminSettingsPage')
const AdminSignInProvidersPage = lazyPage(() => import('@/features/admin/pages/AdminSignInProvidersPage'), 'AdminSignInProvidersPage')
const AdminUsersPage = lazyPage(() => import('@/features/admin/pages/AdminUsersPage'), 'AdminUsersPage')
const AdminMailPage = lazyPage(() => import('@/features/admin/pages/AdminMailPage'), 'AdminMailPage')
const AdminMailProvidersPage = lazyPage(() => import('@/features/admin/pages/AdminMailPage'), 'AdminMailProvidersPage')
const GeneralPage = lazyPage(() => import('@/features/settings/pages/GeneralPage'), 'GeneralPage')
const GithubPage = lazyPage(() => import('@/features/settings/pages/GithubPage'), 'GithubPage')
const EmojiPage = lazyPage(() => import('@/features/settings/pages/EmojiPage'), 'EmojiPage')
const DangerZonePage = lazyPage(() => import('@/features/settings/pages/DangerZonePage'), 'DangerZonePage')
const ExportPage = lazyPage(() => import('@/features/settings/pages/ExportPage'), 'ExportPage')
const ImportPage = lazyPage(() => import('@/features/settings/pages/ImportPage'), 'ImportPage')
const OrbitImportPage = lazyPage(() => import('@/features/settings/pages/OrbitImportPage'), 'OrbitImportPage')
const BillingPage = lazyPage(() => import('@/features/settings/pages/BillingPage'), 'BillingPage')
const FeaturesPage = lazyPage(() => import('@/features/settings/pages/FeaturesPage'), 'FeaturesPage')
const MembersPage = lazyPage(() => import('@/features/settings/pages/MembersPage'), 'MembersPage')
const RolesPage = lazyPage(() => import('@/features/settings/pages/RolesPage'), 'RolesPage')
const TaskFieldsPage = lazyPage(() => import('@/features/settings/pages/TaskFieldsPage'), 'TaskFieldsPage')
const SecurityPage = lazyPage(() => import('@/features/settings/pages/SecurityPage'), 'SecurityPage')
const GithubAccountPage = lazyPage(() => import('@/features/settings/pages/GithubAccountPage'), 'GithubAccountPage')
const SessionsPage = lazyPage(() => import('@/features/settings/pages/SessionsPage'), 'SessionsPage')
const AgenticPage = lazyPage(() => import('@/features/settings/pages/AgenticPage'), 'AgenticPage')
const ShortcutsPage = lazyPage(() => import('@/features/settings/pages/ShortcutsPage'), 'ShortcutsPage')
const StickersPage = lazyPage(() => import('@/features/settings/pages/StickersPage'), 'StickersPage')
const BlockedPeoplePage = lazyPage(() => import('@/features/settings/pages/BlockedPeoplePage'), 'BlockedPeoplePage')
const ReportsPage = lazyPage(() => import('@/features/settings/pages/ReportsPage'), 'ReportsPage')
const StoragePage = lazyPage(() => import('@/features/settings/pages/StoragePage'), 'StoragePage')
const NotificationsPage = lazyPage(() => import('@/features/settings/pages/NotificationsPage'), 'NotificationsPage')
const ApiMcpPage = lazyPage(() => import('@/features/settings/pages/ApiMcpPage'), 'ApiMcpPage')
const MailDomainsPage = lazyPage(() => import('@/features/settings/pages/mail/MailDomainsPage'), 'MailDomainsPage')
const MailProvidersPage = lazyPage(() => import('@/features/settings/pages/mail/MailProvidersPage'), 'MailProvidersPage')
const MailMailboxesPage = lazyPage(() => import('@/features/settings/pages/mail/MailMailboxesPage'), 'MailMailboxesPage')
const MailLabelsPage = lazyPage(() => import('@/features/settings/pages/mail/MailLabelsPage'), 'MailLabelsPage')
const FailedMailPage = lazyPage(() => import('@/features/settings/pages/mail/FailedMailPage'), 'FailedMailPage')
const MailSendingPage = lazyPage(() => import('@/features/settings/pages/mail/MailSendingPage'), 'MailSendingPage')
const MailSuppressionsPage = lazyPage(() => import('@/features/settings/pages/mail/MailSuppressionsPage'), 'MailSuppressionsPage')
const MyMailPage = lazyPage(() => import('@/features/settings/pages/mail/MyMailPage'), 'MyMailPage')
const MailPage = lazyPage(() => import('@/features/mail/pages/MailPage'), 'MailPage')
const WebhooksPage = lazyPage(() => import('@/features/settings/pages/WebhooksPage'), 'WebhooksPage')
const CustomPagesPage = lazyPage(() => import('@/features/settings/pages/CustomPagesPage'), 'CustomPagesPage')
const CustomPageView = lazyPage(() => import('@/features/pages/CustomPageView'), 'CustomPageView')
const FileStoragePage = lazyPage(() => import('@/features/settings/pages/FileStoragePage'), 'FileStoragePage')
const ProfilePage = lazyPage(() => import('@/features/profile/pages/ProfilePage'), 'ProfilePage')
const AppearancePage = lazyPage(() => import('@/features/profile/pages/AppearancePage'), 'AppearancePage')
const InboxPage = lazyPage(() => import('@/features/inbox/pages/InboxPage'), 'InboxPage')
const CircleInboxPage = lazyPage(() => import('@/features/circleai/inbox/InboxPage'), 'InboxPage')
const ProposalPage = lazyPage(() => import('@/features/circleai/inbox/ProposalPage'), 'ProposalPage')
const AcceptInvitationPage = lazyPage(() => import('@/features/auth/pages/AcceptInvitationPage'), 'AcceptInvitationPage')
const OAuthConsentPage = lazyPage(() => import('@/features/auth/pages/OAuthConsentPage'), 'OAuthConsentPage')
const AppSignInPage = lazyPage(() => import('@/features/auth/pages/AppSignInPage'), 'AppSignInPage')
const ProviderCallbackPage = lazyPage(() => import('@/features/auth/pages/ProviderCallbackPage'), 'ProviderCallbackPage')
const LoginPage = lazyPage(() => import('@/features/auth/pages/LoginPage'), 'LoginPage')
const RecoveryPage = lazyPage(() => import('@/features/auth/pages/RecoveryPage'), 'RecoveryPage')
const ConfirmEmailPage = lazyPage(() => import('@/features/auth/pages/ConfirmEmailPage'), 'ConfirmEmailPage')
const RegisterPage = lazyPage(() => import('@/features/auth/pages/RegisterPage'), 'RegisterPage')
const SetupPage = lazyPage(() => import('@/features/auth/pages/SetupPage'), 'SetupPage')
const OnboardingPage = lazyPage(() => import('@/features/onboarding/OnboardingPage'), 'OnboardingPage')
const ViewsPage = lazyPage(() => import('@/features/views/ViewsPage'), 'ViewsPage')

/** A route page loaded when its address is first opened, so the first screen does not carry every page. */
// shortcut: any props, the routes pass their own props at the element, replace with a typed map if pages grow shared props
// oxlint-disable-next-line typescript/no-explicit-any
function lazyPage<K extends string, C extends ComponentType<any>>(load: () => Promise<Record<K, C>>, name: K) {
  return lazy<C>(() => load().then((module) => ({ default: module[name] })))
}

const Preview = import.meta.env?.DEV ? lazy(() => import('@/features/circleai/preview/Preview')) : null

/** Hands the router's navigate function to non-component code (markdown links). */
/** A page that has a new address: goes there and keeps the query and the hash. */
function MovedTo({ path }: { path: string }) {
  const { search, hash } = useLocation()
  return <Navigate to={{ pathname: path, search, hash }} replace />
}

function NavigateBridge() {
  useDocumentTitle()
  const navigate = useNavigate()
  useEffect(() => {
    setAppNavigate((to) => void navigate(to))
  }, [navigate])
  return null
}

export default function App() {
  return (
    <>
      <NavigateBridge />
      <ConfirmationModalHost />
      <Toaster />
      <NewVersionNotice />
      <ConnectionScreen />
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
        {/* sample data screens for checking the boards, never built into the app */}
        {Preview ? <Route path="preview/*" element={<Suspense><Preview /></Suspense>} /> : null}
        {/* a guest link needs no sign-in, and works for a signed-in person too */}
        <Route path="guest/:token" element={<GuestPage />} />
        <Route path="guest/:token/intake/:formId" element={<GuestIntakePage />} />
        <Route path="f/:slug" element={<PublicFormPage />} />
        <Route path="intake/status/:token" element={<PublicStatusPage />} />
        <Route element={<GuestGate />}>
          <Route path="setup" element={<SetupPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="recovery" element={<RecoveryPage />} />
          <Route path="register" element={<RegisterPage />} />
        </Route>
        <Route path="oauth/consent" element={<OAuthConsentPage />} />
        {/* outside GuestGate: connect and confirm come back here signed in */}
        <Route path="login/callback" element={<ProviderCallbackPage />} />
        {/* outside GuestGate: the Orbit app's passkey sign-in asks for the passkey whether or not this browser is signed in */}
        <Route path="login/app" element={<AppSignInPage />} />
        <Route path="accept-invitation" element={<AcceptInvitationPage />} />
        <Route path="confirm-email" element={<ConfirmEmailPage />} />
        <Route element={<AuthGate />}>
          <Route path="onboarding" element={<OnboardingPage />} />
          <Route element={<WorkspaceProvider><Outlet /></WorkspaceProvider>}>
            <Route element={<AppShell />}>
              <Route element={<GuestWorkspaceGate />}>
                <Route index element={<Navigate to="/my-tasks" replace />} />
                <Route path="my-tasks" element={<Navigate to="/tasks?view=mine" replace />} />
                <Route path="inbox" element={<CircleInboxPage />} />
                <Route path="inbox/:proposalId" element={<ProposalPage />} />
                <Route path="projects/new" element={<NewProjectPage />} />
                <Route path="objectives" element={<ObjectivesPage />} />
          <Route path="alignment" element={<AlignmentPage />} />
          <Route path="my-okrs" element={<MyOkrsPage />} />
          <Route path="check-in" element={<CheckInPage />} />
                <Route path="projects" element={<ProjectsPage />} />
                <Route path="projects/:projectId" element={<Navigate to="home" replace />} />
            <Route path="projects/:projectId/board" element={<Navigate to="../work?view=board" relative="path" replace />} />
                <Route path="insights" element={<InsightsPage />} />
          <Route path="workload" element={<WorkloadPage />} />
                <Route path="projects/:projectId/work" element={<WorkPage />} />
                <Route path="work/:projectId/:taskId" element={<ItemPage />} />
                <Route path="notes" element={<NotesPage />} />
                <Route path="notes/upload" element={<UploadPage />} />
                <Route path="notes/:noteId" element={<NotePage />} />
                <Route path="recordings" element={<Navigate to="/notes" replace />} />
                <Route path="projects/:projectId/notes" element={<NotesPage />} />
                <Route path="projects/:projectId/activity" element={<ActivityPage />} />
                <Route path="projects/:projectId/home" element={<HomePage />} />
                <Route path="projects/:projectId/scope" element={<ScopePage />} />
                <Route path="projects/:projectId/roadmap" element={<RoadmapPage />} />
                <Route path="decisions" element={<DecisionsPage />} />
                <Route path="projects/:projectId/decisions" element={<DecisionsPage />} />
                <Route path="projects/:projectId/release" element={<ReleasePage />} />
            <Route path="projects/:projectId/releases" element={<ReleasesPage />} />
                <Route path="projects/:projectId/memory" element={<MemoryPage />} />
                <Route path="projects/:projectId/intake/:formId" element={<IntakeFormPage />} />
                <Route path="projects/:projectId/ask" element={<AskPage />} />
                <Route path="projects/:projectId/ask/:questionId" element={<AnswerPage />} />
                <Route path="projects/:projectId/context" element={<ContextPage />} />
                <Route path="projects/:projectId/:page" element={null} />
                <Route path="tasks" element={<TasksPage />} />
                <Route path="tasks/projects/:projectId/settings/:section?" element={<ProjectSettingsPage />} />
                <Route path="tasks/projects/:projectId/pulls" element={<PullListPage />} />
                <Route path="tasks/pulls/:owner/:repo/:number" element={<PullRedirect />} />
                <Route path="tasks/:taskId" element={<TaskRoute />} />
                <Route path="tasks-trash" element={<TaskTrashPage />} />
                <Route path="tasks-trash/task/:taskId" element={<TrashedTaskPage />} />
                <Route path="tasks-trash/project/:projectId" element={<TrashedProjectPage />} />
                <Route path="tasks-import/:importId?" element={<AsanaImportPage />} />
                <Route path="tasks-import/linear/:importId?" element={<LinearImportPage />} />
                <Route path="tasks-import/trello/:importId?" element={<TrelloImportPage />} />
                <Route path="views" element={<ViewsPage />} />
                <Route path="views/:viewId" element={<TasksPage />} />
                <Route path="views/:viewId/:taskId" element={<TasksPage />} />
                <Route path="docs/trash" element={<DocsPage view="trash" />} />
                <Route path="docs/trash/:pageId" element={<DocsPage view="trash" />} />
                <Route path="docs/import/csv" element={<DocsPage view="csv-import" />} />
                <Route path="docs/import/obsidian/:importId?" element={<DocsPage view="obsidian-import" />} />
                <Route path="docs/import/:importId?" element={<DocsPage view="import" />} />
                <Route path="docs/:pageId/form/:viewId" element={<DocsPage view="form" />} />
                <Route path="docs/:pageId?" element={<DocsPage />} />
                <Route path="mail/*" element={<MailGate fallback="/"><MailPage /></MailGate>} />
                {chatEnabled ? (
                  <>
                    <Route path="chat" element={<ChatPage />} />
                    <Route path="chat/unreads" element={<ChatPage />} />
                    <Route path="chat/threads" element={<ChatPage />} />
                    <Route path="chat/:conversationId" element={<ChatPage />} />
                    <Route path="chat/:conversationId/thread/:messageId" element={<ChatPage />} />
                  </>
                ) : (
                  <Route path="chat/*" element={<Navigate to="/tasks" replace />} />
                )}
                <Route path="dm/*" element={<Navigate to={chatEnabled ? '/chat' : '/tasks'} replace />} />
                <Route path="pages/:slug/*" element={<CustomPageView />} />
                <Route path="activity" element={<InboxPage />} />
                <Route path="profile" element={<AccountLayout />}>
                  <Route index element={<ProfilePage />} />
                  <Route path="general" element={<ProfilePage />} />
                  <Route path="appearance" element={<AppearancePage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                  <Route path="security" element={<SecurityPage />} />
                  <Route path="github" element={<GithubAccountPage />} />
                  <Route path="sessions" element={<SessionsPage />} />
                  <Route path="blocked" element={<BlockedPeoplePage />} />
                  <Route path="agentic" element={<AgenticPage />} />
                  <Route path="shortcuts" element={<ShortcutsPage />} />
                  <Route path="storage" element={<StoragePage />} />
                </Route>
                <Route path="admin" element={<AdminLayout />}>
                  <Route index element={<AdminSettingsPage />} />
                  <Route path="general" element={<AdminSettingsPage />} />
                  <Route path="alerts" element={<AdminAlertsPage />} />
                  <Route path="users" element={<AdminUsersPage />} />
                  <Route path="email" element={<AdminEmailPage />} />
                  <Route path="sign-in-providers" element={<AdminSignInProvidersPage />} />
                  <Route path="limits">
                    <Route index element={<Navigate to="workspaces" replace />} />
                    <Route path="workspaces" element={<AdminLimitsPage />} />
                    <Route path="email" element={<AdminEmailLimitsPage />} />
                  </Route>
                  <Route path="audit" element={<AdminAuditPage />} />
                  <Route path="storage" element={<AdminStoragePage />} />
                  <Route path="backups" element={<AdminBackupsPage />} />
                  <Route path="jobs" element={<AdminJobsPage />} />
                  <Route path="mail">
                    <Route index element={<Navigate to="server" replace />} />
                    <Route path="server" element={<AdminMailPage />} />
                    <Route path="providers" element={<AdminMailProvidersPage />} />
                  </Route>
                </Route>
                <Route path="settings" element={<SettingsLayout />}>
                  <Route path="templates" element={<TemplatesPage />} />
                  <Route index element={<GeneralPage />} />
                  <Route path="general" element={<GeneralPage />} />
                  <Route path="privacy" element={<PrivacyPage />} />
                  <Route path="ai" element={<AiSettingsPage />} />
            <Route path="voice" element={<VoiceSettingsPage />} />
<Route path="models" element={<Navigate to="/settings/ai" replace />} />
                  <Route path="email" element={<EmailSettingsPage />} />
                  {/* labels belong to a project now: each project's settings has them */}
                  <Route path="labels" element={<Navigate to="/tasks" replace />} />
                  <Route path="emoji" element={<EmojiPage />} />
                  <Route path="stickers" element={<StickersPage />} />
                  <Route path="reports" element={<ReportsPage />} />
                  <Route path="github" element={<GithubPage />} />
                  <Route path="api" element={<ApiMcpPage />} />
                  {/* merged into API & MCP; old links and bookmarks still work */}
                  <Route path="agentic" element={<Navigate to="/settings/api" replace />} />
                  <Route path="api-tokens" element={<Navigate to="/settings/api" replace />} />
                  <Route path="billing" element={<BillingPage />} />
                  <Route path="import" element={<ImportPage />} />
                  <Route path="import/orbit/:importId?" element={<OrbitImportPage />} />
                  <Route path="export" element={<ExportPage />} />
                  <Route path="danger-zone" element={<DangerZonePage />} />
                  <Route path="features" element={<FeaturesPage />} />
                  <Route path="members" element={<MembersPage />} />
                  <Route path="roles" element={<RolesPage />} />
                  <Route path="task-fields" element={<TaskFieldsPage />} />
                  <Route path="invitations" element={<Navigate to="/settings/members" replace />} />
                  {/* these moved to the account settings; old links and bookmarks still work */}
                  <Route path="sessions" element={<MovedTo path="/profile/sessions" />} />
                  <Route path="shortcuts" element={<MovedTo path="/profile/shortcuts" />} />
                  <Route path="notifications" element={<MovedTo path="/profile/notifications" />} />
                  <Route element={<MailGate fallback="/settings" />}>
                    <Route path="mail" element={<Navigate to="/settings/mail/domains" replace />} />
                    <Route path="mail/domains" element={<MailDomainsPage />} />
                    <Route path="mail/providers" element={<MailProvidersPage />} />
                    <Route path="mail/mailboxes" element={<MailMailboxesPage />} />
                    <Route path="mail/labels" element={<MailLabelsPage />} />
                    <Route path="mail/failed" element={<FailedMailPage />} />
                    <Route path="mail/sending" element={<MailSendingPage />} />
                    <Route path="mail/suppressions" element={<MailSuppressionsPage />} />
                    <Route path="mail/me" element={<MyMailPage />} />
                  </Route>
                  <Route path="webhooks" element={<WebhooksPage />} />
                  <Route path="custom-pages" element={<CustomPagesPage />} />
                  <Route path="file-storage" element={<FileStoragePage />} />
                </Route>
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Route>
          </Route>
        </Route>
      </Routes>
      </Suspense>
    </>
  )
}
