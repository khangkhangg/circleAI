import { useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { cn } from 'cn'
import { ActionSheet } from '@/components/ui/ActionSheet'
import { DocIcon, InboxIcon, MoreIcon, ProgressIcon, TasksIcon } from './icons'
import type { Role } from './model'
import { focusRing } from './Sidebar'
import { t } from '@/features/circleai/i18n'

const item = cn('flex min-h-header flex-1 flex-col items-center justify-center gap-0.5 text-xs tabular-nums', focusRing)

type Name = 'inbox' | 'projects' | 'my-tasks' | 'docs' | 'chat' | 'views'
/** A row in the More sheet: 44 px or taller, one tap. */
export type Action = { label: string; onClick: () => void; danger?: boolean }

type More = { to: string; label: string; icon: ReactNode }

// UE12: five places, the rest sit in a sheet under More
export function PhoneBar({ role, current, inbox, myTasks, onRecord, links = [], extra = [] }: { role: Role; current?: Name; inbox?: number; myTasks?: number; onRecord?: () => void; links?: More[]; extra?: Action[] }) {
  const [more, setMore] = useState(false)
  const navigate = useNavigate()
  const moreButton = useRef<HTMLButtonElement>(null)
  // closing the sheet, by Escape, the backdrop or a row, puts the focus back on the More button
  const close = (open: boolean) => {
    setMore(open)
    if (!open) moreButton.current?.focus()
  }
  const actions = [
    ...(onRecord ? [{ label: t('Record'), onClick: onRecord }] : []),
    ...links.map((link) => ({ label: link.label, onClick: () => navigate(link.to) })),
    ...extra,
  ]
  const tone = (name: string) => cn(item, current === name ? 'font-medium text-foreground' : 'text-muted-foreground')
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
          <button
            ref={moreButton}
            type="button"
            aria-haspopup="dialog"
            aria-expanded={more}
            onClick={() => setMore(true)}
            className={cn(item, 'text-muted-foreground')}
          >
            <MoreIcon />
            <span>{t('More')}</span>
          </button>
          <ActionSheet open={more} onOpenChange={close} title={t('More')} actions={actions} />
      </>
    )}
    </nav>
  )
}
