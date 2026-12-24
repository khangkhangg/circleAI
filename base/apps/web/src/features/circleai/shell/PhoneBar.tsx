import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from 'cn'
import { DocIcon, InboxIcon, MicIcon, MoreIcon, ProgressIcon, TasksIcon } from './icons'
import type { Role } from './model'
import { focusRing } from './Sidebar'
import { t } from '@/features/circleai/i18n'

const item = cn('flex min-h-header flex-1 flex-col items-center justify-center gap-0.5 text-xs tabular-nums', focusRing)

type Name = 'inbox' | 'projects' | 'my-tasks' | 'docs'
type More = { to: string; label: string; icon: ReactNode }

// UE12: five places, the rest sit in a sheet under More
export function PhoneBar({ role, current, inbox, myTasks, onRecord, links = [] }: { role: Role; current?: Name; inbox?: number; myTasks?: number; onRecord?: () => void; links?: More[] }) {
  const [more, setMore] = useState(false)
  const tone = (name: string) => cn(item, current === name ? 'font-medium text-foreground' : 'text-muted-foreground')
  const sheetLink = 'flex min-h-control items-center gap-3 rounded-md px-3 text-sm hover:bg-hover ' + focusRing
  const guest = role === 'guest'
  return (
    <nav aria-label={t('Main')} className="relative z-10 flex shrink-0 items-start border-t border-border bg-background pb-safe">
      <Link to="/inbox" aria-current={current === 'inbox' ? 'page' : undefined} className={tone('inbox')}>
        <InboxIcon />
        <span>{t('Inbox')}{inbox ? ` ${inbox}` : ''}</span>
      </Link>
      {guest ? null : (
        <Link to="/projects" aria-current={current === 'projects' ? 'page' : undefined} className={tone('projects')}>
          <ProgressIcon />
          <span>{t('Projects')}</span>
        </Link>
      )}
      <Link to="/my-tasks" aria-current={current === 'my-tasks' ? 'page' : undefined} className={tone('my-tasks')}>
        <TasksIcon />
        <span>{t('My tasks')}{myTasks ? ` ${myTasks}` : ''}</span>
      </Link>
      {guest ? null : (
        <>
          <Link to="/docs" aria-current={current === 'docs' ? 'page' : undefined} className={tone('docs')}>
            <DocIcon />
            <span>{t('Docs')}</span>
          </Link>
          <button type="button" aria-haspopup="dialog" aria-expanded={more} onClick={() => setMore(true)} className={cn(item, 'text-muted-foreground')}>
            <MoreIcon />
            <span>{t('More')}</span>
          </button>
        </>
      )}
      {more ? (
        <div role="dialog" aria-modal="true" aria-label={t('More')} className="fixed inset-0 z-40 flex flex-col justify-end bg-foreground/10" onKeyDown={(event) => event.key === 'Escape' && setMore(false)} onClick={() => setMore(false)}>
          <div className="flex flex-col gap-0.5 rounded-t-lg border-t border-border bg-surface p-2 pb-safe shadow-float" onClick={(event) => event.stopPropagation()}>
            {onRecord ? (
              <button type="button" className={sheetLink} onClick={() => { setMore(false); onRecord() }}>
                <MicIcon className="size-5" />
                {t('Record')}
              </button>
            ) : null}
            {links.map((link) => (
              <Link key={link.to} to={link.to} className={sheetLink} onClick={() => setMore(false)}>
                {link.icon}
                {link.label}
              </Link>
            ))}
            <button type="button" autoFocus className={cn(sheetLink, 'text-muted-foreground')} onClick={() => setMore(false)}>
              {t('Close')}
            </button>
          </div>
        </div>
      ) : null}
    </nav>
  )
}
