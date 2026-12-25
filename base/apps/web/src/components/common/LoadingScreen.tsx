import { BootFrame } from '@/features/circleai/shell/BootFrame'
import { readBootHint } from '@/features/circleai/shell/bootHint'
import { ShellSkeleton } from './ShellSkeleton'

/**
 * The first load: AuthGate, WorkspaceProvider and BillingReady each show this screen in turn, and index.html shows
 * the same skeleton before the app starts, so a slow connection sees one still picture that the app then fills in.
 */
export function LoadingScreen() {
  const hint = readBootHint()
  return hint ? <BootFrame hint={hint} /> : <ShellSkeleton label="Loading" />
}
