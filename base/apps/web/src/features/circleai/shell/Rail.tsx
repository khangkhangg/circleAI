import type { ComponentType, SVGProps } from 'react'
import { Link } from 'react-router'
import { cn } from 'cn'
import { InboxIcon, PanelIcon, SearchIcon, ServerIcon, TasksIcon } from './icons'
import { Avatar, focusRing, PRIVACY, type SidebarProps } from './Sidebar'
import { t } from '@/features/circleai/i18n'

const item = cn('relative flex size-control shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-hover', focusRing)

export function Rail({ role, user, inbox, onSearch, onRecord, onExpand, current, privacy = PRIVACY }: SidebarProps & { onExpand: () => void; current: 'inbox' | 'my-tasks' | 'projects' }) {
  const here = (name: string) => cn(item, current === name && 'bg-selected text-foreground shadow-bar')
  const link = (name: string, label: string, Icon: ComponentType<SVGProps<SVGSVGElement>>, count?: number) => (
    <Link to={`/${name}`} aria-label={t(label)} aria-current={current === name ? 'page' : undefined} className={here(name)}>
      <Icon />
      {count ? <span className="absolute top-0.5 right-0 h-4 min-w-4 rounded-full border border-input bg-surface px-1 text-center text-xs font-medium text-foreground tabular-nums">{count}</span> : null}
    </Link>
  )
  return (
    <nav aria-label={t('Main')} className="flex h-full w-rail shrink-0 flex-col items-center gap-1 border-r border-border bg-sunken py-1.5">
      <button type="button" aria-label={t('Search')} onClick={onSearch} className={item}>
        <SearchIcon />
      </button>
      {role === 'guest' ? null : (
        <button type="button" aria-label={t('Record')} onClick={onRecord} className={cn(item, 'border border-control-edge bg-surface')}>
          <span className="size-2.5 rounded-full bg-destructive" />
        </button>
      )}
      {role === 'guest' ? null : <>{link('inbox', inbox ? t('Inbox, {inbox} to decide', { inbox }) : t('Inbox'), InboxIcon, inbox)}
      {link('my-tasks', t('My tasks'), TasksIcon)}</>}
<button type="button" aria-label={t('Projects')} onClick={onExpand} className={here('projects')}>
        <PanelIcon />
      </button>
      <div className="flex-1" />
      <span role="img" aria-label={t(privacy)} title={t(privacy)} className={item}>
        <ServerIcon />
      </span>
      <Link to="/profile" aria-label={t('{user}, account', { user })} className={item}>
        <Avatar name={user} className="size-8" />
      </Link>
    </nav>
  )
}
