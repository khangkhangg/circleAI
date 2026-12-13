import { useNavigate } from 'react-router'
import { Logout as LogOut, User } from 'reicon-react'
import { cn } from 'cn'
import { Avatar } from '@/features/circleai/shell/Sidebar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useCurrentUser, useLogout } from '@/features/auth/api'
import { Tip } from '@/components/common/Tip'

/** Signed-in profile and account actions shared by both sidebars. */
export function UserMenu({ collapsed = false, topbar = false }: { collapsed?: boolean; /** The phone top bar's look: avatar and chevron, the menu opens below. */ topbar?: boolean }) {
  const user = useCurrentUser()
  const logout = useLogout()
  const navigate = useNavigate()
  const me = user.data

  const userName = me?.display_name ?? 'Account'

  return (
    <>
      <DropdownMenu>
        <Tip label={collapsed ? userName : undefined} side="right">
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost" className={cn('mx-2 justify-start px-2 text-foreground', collapsed && 'justify-center', topbar && 'w-auto')}
                aria-label={`Account menu for ${userName}`}
              />
            }
          >
            <Avatar name={userName} className="size-6" />
            {!collapsed && !topbar ? (
              <span className="flex min-w-0 flex-1 text-left">
                <span className="min-w-0 truncate text-sm font-medium text-foreground">{userName}</span>
              </span>
            ) : null}
          </DropdownMenuTrigger>
        </Tip>
        {/* the pink tint of the sidebar it opens from */}
        <DropdownMenuContent side={topbar ? 'bottom' : 'top'} align={topbar ? 'end' : 'start'} sideOffset={4} className="w-52 max-w-[calc(100vw-32px)] rounded-[10px] dark:bg-sidebar-popover dark:ring-sidebar-tint/22 dark:**:data-[slot$=-item]:focus:bg-sidebar-tint/10 dark:**:data-[slot$=-item]:data-highlighted:bg-sidebar-tint/10">
          <div className="min-w-0 px-2 py-1.5">
            <div className="truncate text-[0.8125rem] font-semibold text-foreground">{userName}</div>
            <div className="truncate text-[0.6875rem] text-muted-foreground/70">{me?.email}</div>
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => navigate('/profile')}>
            <User />
            Account settings
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {/* data-danger, not variant="destructive": the preset menu popup forces destructive items to the accent color */}
          <DropdownMenuItem
            className="data-[danger=true]:text-destructive data-[danger=true]:focus:bg-destructive/10 data-[danger=true]:focus:text-destructive data-[danger=true]:focus:**:text-destructive"
            data-danger="true"
            disabled={logout.isPending}
            closeOnClick={false}
            onClick={() => logout.mutate(undefined, { onSuccess: () => navigate('/login', { replace: true }) })}
          >
            <LogOut />
            {logout.isPending ? 'Logging out…' : 'Log out'}
          </DropdownMenuItem>
          {logout.isError ? <p className="px-2 py-1.5 text-xs text-destructive" role="alert">Could not log out. Please try again.</p> : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}
