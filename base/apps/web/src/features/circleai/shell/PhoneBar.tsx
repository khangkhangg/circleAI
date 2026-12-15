import { Link } from 'react-router'
import { cn } from 'cn'
import { InboxIcon, MicIcon, TasksIcon } from './icons'
import type { Role } from './model'
import { focusRing } from './Sidebar'
import { t } from '@/features/circleai/i18n'

const item = cn('flex min-h-header flex-1 flex-col items-center justify-center gap-0.5 text-xs tabular-nums', focusRing)

export function PhoneBar({ role, current, inbox, myTasks, onRecord }: { role: Role; current?: 'inbox' | 'my-tasks'; inbox?: number; myTasks?: number; onRecord?: () => void }) {
  const tone = (name: string) => cn(item, current === name ? 'font-medium' : 'text-muted-foreground')
  return (
    <nav aria-label={t('Main')} className="relative z-10 flex shrink-0 items-start border-t border-border bg-background pb-safe">
      <Link to="/inbox" aria-current={current === 'inbox' ? 'page' : undefined} className={tone('inbox')}>
        <InboxIcon />
        <span>{t('Inbox')}{inbox ? ` ${inbox}` : ''}</span>
      </Link>
      {role === 'guest' ? null : (
        <button type="button" onClick={onRecord} className={cn(item, 'text-muted-foreground')}>
          <span className="-mt-4 flex size-14 items-center justify-center rounded-full bg-destructive text-primary-foreground">
            <MicIcon className="size-6" />
          </span>
          <span>{t('Record')}</span>
        </button>
      )}
      <Link to="/my-tasks" aria-current={current === 'my-tasks' ? 'page' : undefined} className={tone('my-tasks')}>
        <TasksIcon />
        <span>{t('My tasks')}{myTasks ? ` ${myTasks}` : ''}</span>
      </Link>
    </nav>
  )
}
