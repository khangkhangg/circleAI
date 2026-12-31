import { useEffect, useRef, type ComponentProps, type KeyboardEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from 'cn'
import { Switch } from '@/components/ui/switch'
import { focusRing } from '../shell/Sidebar'
import { BlockedIcon, CheckIcon, ChevronDownIcon, ChevronRightIcon, CloseIcon, DoneIcon, LockIcon, ProgressIcon, ClockIcon, SpinnerIcon, TodoIcon, UndoIcon, WarnIcon } from '../shell/icons'
import { t, lazy } from '@/features/circleai/i18n'

/** Two people can share initials, so a tinted avatar also gets a colour taken from the full name. */
const tintOf = (name: string) => `hsl(${[...name].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 360, 7)} 60% 50% / 0.25)`

export function Avatar({ name, size = 24, guest, tint }: { name: string; size?: 24 | 32; guest?: boolean; tint?: boolean }) {
  const initials = name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()
  return <span role="img" aria-label={name} className={cn('inline-flex shrink-0 items-center justify-center rounded-full bg-hover text-xs font-medium text-foreground', size === 32 ? 'size-8' : 'size-6', guest && 'shadow-guest')} style={tint ? { backgroundColor: tintOf(name) } : undefined}>{initials}</span>
}

const plain = 'bg-hover text-muted-foreground'
// C12: an icon and a word, the colour is extra
const BADGES = lazy(() => ({
  todo: [t('To do'), TodoIcon, plain], 'in-progress': [t('In progress'), ProgressIcon, plain], done: [t('Done'), DoneIcon, 'text-ok'], completed: [t('Completed'), DoneIcon, 'text-ok'],
  blocked: [t('Blocked'), BlockedIcon, 'text-destructive'], overdue: [t('Overdue'), WarnIcon, 'text-destructive'],
  'at-risk': [t('At risk'), WarnIcon, 'bg-warn-tint text-warn'], 'on-track': [t('On track'), DoneIcon, 'text-ok'],
  started: [t('Started'), ProgressIcon, plain], 'not-started': [t('Not started'), TodoIcon, plain],
  proposed: [t('Proposed'), ClockIcon, 'text-warn'], draft: [t('Draft, waiting for names'), TodoIcon, plain],
  accepted: [t('Accepted'), CheckIcon, plain], declined: [t('Declined'), CloseIcon, plain], undone: [t('Undone'), UndoIcon, plain],
  new: [t('New'), null, 'bg-selected text-primary'], private: [t('Private'), LockIcon, plain], processing: [t('Processing'), SpinnerIcon, plain],
} as const))

export type BadgeKind = keyof typeof BADGES

export function StatusBadge({ kind, children, strong }: { kind: BadgeKind; children?: ReactNode; strong?: boolean }) {
  const [word, Icon, tone] = BADGES[kind]
  return <span className={cn('inline-flex shrink-0 items-center gap-1 rounded-md text-xs font-medium whitespace-nowrap', tone.includes('bg-') || strong ? 'px-2' : 'px-0', strong && kind === 'overdue' && 'bg-danger-tint', tone)}>{Icon ? <Icon className="size-3" /> : null}{children ?? word}</span>
}

export function AiBadge({ children = 'AI' }: { children?: ReactNode }) {
  return <span className="inline-flex shrink-0 items-center rounded-md border border-control-edge px-1.5 text-xs font-medium text-muted-foreground">{children}</span>
}

export function ProgressBar({ done, total, className = 'w-30', count = true, fill, plain }: { done: number; total: number; className?: string; count?: boolean; fill?: boolean; plain?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-3', fill && 'w-full')}>
      <span role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={total} className={cn('block h-2 shrink overflow-hidden rounded-full border border-control-edge bg-hover', className)}>
        <svg className="block size-full" preserveAspectRatio="none" viewBox="0 0 100 1"><rect height="1" width={total ? (done / total) * 100 : 0} className={total > 0 && done >= total && !plain ? 'fill-ok' : 'fill-foreground'} /></svg>
      </span>
      {count ? <span className={cn(!plain && 'min-w-16', 'shrink-0 text-right tabular-nums whitespace-nowrap')}>{t('{done} of {total}', { done, total })}</span> : null}
    </span>
  )
}

export function StepMarker({ step, steps, title }: { step: number; steps: number; title: string }) {
  return (
    <div className="flex w-full flex-col gap-2">
      <ProgressBar done={step} total={steps} count={false} className="w-full" />
      <span className="text-muted-foreground">{t('Step {step} of {steps}', { step, steps })}</span>
      <h3 className="text-xl font-semibold">{title}</h3>
    </div>
  )
}

export interface Choice { id: string; label: string; className?: string }

const chip = cn('inline-flex h-control max-sm:min-h-11 touch:min-h-controlitems-center gap-1.5 rounded-md border px-3 text-sm font-medium', focusRing)

export function FilterChips({ chips, value, onChange, mine, onMine }: { chips: Choice[]; value: string; onChange?: (id: string) => void; mine?: boolean; onMine?: (mine: boolean) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((item) => (
        <button key={item.id} type="button" aria-pressed={item.id === value} onClick={() => onChange?.(item.id)} className={cn(chip, item.id === value ? 'border-foreground bg-surface' : 'border-control-edge text-muted-foreground hover:bg-hover', item.className)}>
          {item.id === value ? <CheckIcon /> : null}{t(item.label)}
        </button>
      ))}
      {mine === undefined ? null : <label className="ml-2 flex min-h-control items-center gap-2 text-sm"><Switch checked={mine} onCheckedChange={onMine} />{t('Mine')}</label>}
    </div>
  )
}

/** Left and Right move focus between the buttons of a toolbar. */
export function moveInBar(event: KeyboardEvent<HTMLElement>) {
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
  const items = [...event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled)')]
  const at = items.indexOf(document.activeElement as HTMLElement)
  if (at < 0) return
  event.preventDefault()
  items[(at + (event.key === 'ArrowRight' ? 1 : items.length - 1)) % items.length].focus()
}

export function ViewSwitch({ views, value, onChange, label = 'View', fill = false }: { views: Choice[]; value: string; onChange?: (id: string) => void; label?: string; fill?: boolean }) {
  return (
    <div role="toolbar" aria-label={t(label)} onKeyDown={moveInBar} className={cn('inline-flex', fill && 'max-md:flex max-md:w-full')}>
      {views.map((view) => (
        <button key={view.id} type="button" aria-pressed={view.id === value} onClick={() => onChange?.(view.id)} className={cn('h-control border border-l-0 border-control-edge px-4 text-sm font-medium first:rounded-l-md first:border-l last:rounded-r-md', fill && 'max-md:flex-1', focusRing, view.id === value ? 'bg-hover' : 'bg-surface hover:bg-hover', view.className)}>{t(view.label)}</button>
      ))}
    </div>
  )
}

/** Keeps the active tab of a scrolling strip fully on screen; scroll-px leaves a small margin at the end. */
export function useScrollActive<T extends HTMLElement>(value: string) {
  const ref = useRef<T>(null)
  useEffect(() => {
    ref.current?.querySelector('[aria-selected="true"],[aria-pressed="true"]')?.scrollIntoView?.({ inline: 'nearest', block: 'nearest' })
  }, [value])
  return ref
}

export function Tabs({ tabs, value, onChange }: { tabs: Choice[]; value: string; onChange?: (id: string) => void }) {
  const list = useScrollActive<HTMLDivElement>(value)
  return (
    <div ref={list} role="tablist" className="flex max-w-full min-w-0 scroll-px-4 gap-2 overflow-x-auto no-scrollbar border-b border-border pe-4">
      {tabs.map((tab) => (
        <button key={tab.id} type="button" role="tab" aria-selected={tab.id === value} onClick={() => onChange?.(tab.id)} className={cn('h-control shrink-0 whitespace-nowrap border-b-2 px-2 text-base font-medium touch:min-h-11', focusRing, tab.id === value ? 'border-foreground' : 'border-transparent text-muted-foreground hover:bg-hover', tab.className)}>{t(tab.label)}</button>
      ))}
    </div>
  )
}

/** C27: 3 levels at most, the last one is the current page. */
export function Breadcrumb({ items }: { items: { label: string; to?: string; className?: string }[] }) {
  return (
    <nav aria-label={t('Breadcrumb')} className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-base">
      {items.slice(-3).map((item, index, shown) => (
        // The current page gets its own line on a phone, so two long titles do not each shrink to 11 letters.
        <span key={item.label} className={cn('flex items-center gap-2', index === shown.length - 1 ? 'min-w-0' : 'min-w-20', index === shown.length - 1 && index > 0 && 'max-sm:basis-full')}>
          {index ? <ChevronRightIcon className="size-3 text-muted-foreground" /> : null}
          {item.to ? <Link to={item.to} className={cn('truncate rounded-sm text-muted-foreground hover:bg-hover touch:min-h-11 touch:min-w-11 touch:text-center touch:leading-11', focusRing, item.className)}>{t(item.label)}</Link> : <span aria-current="page" className="line-clamp-2 break-words">{t(item.label)}</span>}
        </span>
      ))}
    </nav>
  )
}

export function MenuButton({ children, className, ...props }: ComponentProps<'button'>) {
  return <button type="button" className={cn('inline-flex h-control items-center justify-between gap-6 rounded-md border border-control-edge bg-surface px-3 text-sm', focusRing, className)} {...props}>{children}<ChevronDownIcon /></button>
}
