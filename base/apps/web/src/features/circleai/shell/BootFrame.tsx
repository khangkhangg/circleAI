import { Skeleton } from '@/components/ui/skeleton'
import type { BootHint } from './bootHint'
import { ShellFrame } from './ShellFrame'

/** The real sidebar and header with last-known names; only the page body is a skeleton. */
export function BootFrame({ hint }: { hint: BootHint }) {
  return (
    <div role="status" aria-label="Loading">
      <ShellFrame
        sidebar={{ role: 'member', workspace: hint.workspace, user: hint.user, projects: [], loading: true }}
        header={<div className="h-header shrink-0 border-b border-border" />}
      >
        <Skeleton className="m-6 h-6 w-48" />
      </ShellFrame>
    </div>
  )
}
