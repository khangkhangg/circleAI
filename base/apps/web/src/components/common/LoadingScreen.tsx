import { ShellSkeleton } from './ShellSkeleton'

/**
 * The first load: AuthGate, WorkspaceProvider and BillingReady each show this screen in turn, and index.html shows
 * the same skeleton before the app starts, so a slow connection sees one still picture that the app then fills in.
 */
export function LoadingScreen() {
  return <ShellSkeleton label="Loading" />
}
