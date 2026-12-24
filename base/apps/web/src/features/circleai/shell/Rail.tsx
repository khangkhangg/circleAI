import type { ComponentType, SVGProps } from 'react'
import { Link } from 'react-router'
import { cn } from 'cn'
import { DoneIcon, InboxIcon, PanelIcon, SearchIcon, ServerIcon, SettingsIcon, TasksIcon, WarnIcon } from './icons'
import { Avatar, focusRing, PRIVACY, type SidebarProps } from './Sidebar'
import { t } from '@/features/circleai/i18n'

const item = cn('relative flex size-control shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-hover', focusRing)

export function Rail({ role, user, links, inbox, onSearch, onRecord, onExpand, current, privacy = PRIVACY }: SidebarProps & { onExpand: () => void; current: 'inbox' | 'my-tasks' | 'projects' | 'docs' }) {
  const here = (name: string) => cn(item, current === name && 'bg-selected text-foreground shadow-bar')
  const link = (name: string, label: string, Icon: ComponentType<SVGProps<SVGSVGElement>>, count?: number) => (
    <Link to={`/${name}`} title={t(label)} aria-label={t(label)} aria-current={current === name ? 'page' : undefined} className={here(name)}>
      <Icon />
      {count ? <span data-count-dot aria-hidden="true" className="absolute right-1.5 top-1.5 size-2.5 rounded-full border border-surface bg-destructive" /> : null}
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
      {role === 'guest' ? null : (
        <>
          {link('objectives', 'Objectives', DoneIcon)}
          {link('insights', 'Insights', WarnIcon)}
          {links?.map((item) => (
            <Link key={item.to} to={item.to} title={item.label} aria-label={item.label} className={here(item.to.slice(1))}>
              {item.icon}
            </Link>
          ))}
          {link('settings', 'Settings', SettingsIcon)}
        </>
      )}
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
