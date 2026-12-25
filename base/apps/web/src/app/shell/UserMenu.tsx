import { useDisabledFeatures } from '@/lib/features'
import { t } from '@/features/circleai/i18n'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Brush, Logout as LogOut, User } from 'reicon-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useCurrentUser, useLogout } from '@/features/auth/api'
import { userColor } from '@/features/workspaces/api'
import { UserAvatar } from '@/components/common/UserAvatar'
import { Tip } from '@/components/common/Tip'
import { CustomStatusDialog } from '@/features/realtime/components/CustomStatusDialog'
import { CustomStatusText } from '@/features/realtime/components/CustomStatusText'
import { StatusMenuItems } from '@/features/realtime/components/StatusMenuItems'
import { useOwnStatus } from '@/features/realtime/useOwnStatus'

/** Signed-in profile and account actions shared by both sidebars. */
export function UserMenu({ collapsed = false, topbar = false }: { collapsed?: boolean; /** The phone top bar's look: avatar and chevron, the menu opens below. */ topbar?: boolean }) {
  const disabled = useDisabledFeatures()
  const user = useCurrentUser()
  const logout = useLogout()
  const navigate = useNavigate()
  const me = user.data
  // the user's own status is what they chose, not what the others see
  const status = useOwnStatus()
  const hasCustomStatus = status.emoji !== null || status.text !== null
  const [editingStatus, setEditingStatus] = useState(false)

  const userName = me?.display_name ?? t('Account')

  return (
    <>
      <DropdownMenu>
        <Tip label={collapsed ? userName : undefined} side="right">
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                className={cn('mx-2 justify-start gap-2 px-2', collapsed && 'justify-center px-0', topbar && 'mx-0 w-auto')}
                aria-label={t('Account menu for {n1}', { n1: userName })}
              />
            }
          >
            <UserAvatar
              user={me ? { name: me.display_name || me.email, color: userColor(me.id), avatarUrl: me.avatar_url } : null}
              name={userName}
              size={topbar ? 24 : 20}
              status={me ? status.presence : undefined}
              className="shrink-0"
            />
            {!collapsed && !topbar ? (
              <span className="flex min-w-0 flex-1 text-left">
                <span className="min-w-0 truncate text-sm font-medium text-foreground">{userName}</span>
              </span>
            ) : null}
            
          </DropdownMenuTrigger>
        </Tip>
        {/* the pink tint of the sidebar it opens from */}
        <DropdownMenuContent aria-label={t('Account')} side={topbar ? 'bottom' : 'top'} align={topbar ? 'end' : 'start'} sideOffset={4} className="w-52 max-w-[calc(100vw-32px)] rounded-[10px] dark:bg-sidebar-popover dark:ring-sidebar-tint/22 dark:**:data-[slot$=-item]:focus:bg-sidebar-tint/10 dark:**:data-[slot$=-item]:data-highlighted:bg-sidebar-tint/10">
          <div className="min-w-0 px-2 py-1.5">
            <div className="truncate text-[0.8125rem] font-semibold text-foreground">{userName}</div>
            {hasCustomStatus ? (
              <div className="truncate text-[0.6875rem] text-muted-foreground">
                <CustomStatusText emoji={status.emoji} text={status.text} />
              </div>
            ) : (
              <div className="truncate text-[0.6875rem] text-muted-foreground/70">{me?.email}</div>
            )}
          </div>
          <DropdownMenuSeparator />
          {me ? (
            <>
              <StatusMenuItems onEditCustom={() => setEditingStatus(true)} />
              <DropdownMenuSeparator />
            </>
          ) : null}
          <DropdownMenuItem onClick={() => navigate('/profile')}>
            <User />
            {t('Account settings')}
          </DropdownMenuItem>
          {disabled.includes('themes') ? null : <DropdownMenuItem onClick={() => navigate('/profile/appearance')}>
            <Brush />
            Appearance
          </DropdownMenuItem>}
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
            {logout.isPending ? t('Logging out…') : t('Log out')}
          </DropdownMenuItem>
          {logout.isError ? <p className="px-2 py-1.5 text-xs text-destructive" role="alert">{t('Could not log out. Please try again.')}</p> : null}
        </DropdownMenuContent>
      </DropdownMenu>
      {editingStatus ? <CustomStatusDialog onClose={() => setEditingStatus(false)} /> : null}
    </>
  )
}
