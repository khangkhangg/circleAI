import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { cn } from 'cn'
import { UserAvatar } from '@/components/common/UserAvatar'
import { SearchPicker, type SearchPickerOption } from '@/components/common/SearchPicker'
import { Tip } from '@/components/common/Tip'
import { Button } from '@/components/ui/button'
import { t } from '@/features/circleai/i18n'
import { count } from './words'
import { focusRing } from '../shell/Sidebar'
import { tileColor } from '../shell/Rail'
import { CloseIcon, UsersIcon } from '../shell/icons'

export interface Lead { id: string; name: string; avatar_url?: string | null; projects: number; objectives: number }

const PHONE = '(max-width: 639px)'
const subscribe = (listener: () => void) => {
  if (typeof window.matchMedia !== 'function') return () => {}
  const media = window.matchMedia(PHONE)
  media.addEventListener('change', listener)
  return () => media.removeEventListener('change', listener)
}
const isPhone = () => typeof window.matchMedia === 'function' && window.matchMedia(PHONE).matches

const counts = (lead: Lead) => t('{p} projects, {o} objectives', { p: lead.projects, o: lead.objectives })
const person = (lead: Lead) => ({ name: lead.name, color: tileColor(lead.id), avatarUrl: lead.avatar_url ?? null })

/** The leads filter: overlapping avatars that toggle, a +N list for the rest, and one button with a sheet on a phone. */
export function LeadStack({ leads, selected, viewerId, onToggle, onClear, max, hint }: {
  leads: Lead[]; selected: string[]; viewerId: string; onToggle(id: string): void; onClear(): void; max?: number
  hint?: (lead: Lead) => string
}) {
  const text = hint ?? counts
  const phone = useSyncExternalStore(subscribe, isPhone, () => false)
  const root = useRef<HTMLDivElement>(null)
  const [wide, setWide] = useState(false)
  // the width of the row that holds the stack, not the window
  useEffect(() => {
    const parent = root.current?.parentElement
    if (!parent || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => setWide((entry?.contentRect.width ?? 0) >= 1280))
    observer.observe(parent)
    return () => observer.disconnect()
  }, [phone, leads.length > 0])
  if (leads.length === 0) return null

  const ordered = [...leads.filter((lead) => lead.id === viewerId), ...leads.filter((lead) => lead.id !== viewerId)]
  const limit = max ?? (wide ? 5 : 3)
  const shown = ordered.slice(0, limit)
  const rest = ordered.length - shown.length
  const any = selected.length > 0
  const options: SearchPickerOption[] = ordered.map((lead) => ({ value: lead.id, label: lead.name, icon: <UserAvatar user={person(lead)} size={24} />, hint: text(lead) }))
  const picker = (trigger: React.ReactElement, footer?: React.ComponentProps<typeof SearchPicker>['footer']) => (
    <SearchPicker multiple label={t('Leads')} placeholder={t('Search leads')} emptyText={t('No leads match.')} options={options} selected={selected} onSelect={onToggle} trigger={trigger} footer={footer} />
  )

  if (phone) {
    const first = ordered.find((lead) => lead.id === selected[0])
    return (
      <div ref={root} className="flex items-center">
        {picker(
          <Button variant="outline" size="sm" className="gap-2">
            {first ? <UserAvatar user={person(first)} size={20} /> : <UsersIcon className="size-4" />}
            {t('Leads')}
            {any ? <span className="inline-flex size-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">{selected.length}</span> : null}
          </Button>,
          (close) => (
            <div className="flex justify-between gap-2 border-t border-border p-2">
              <Button variant="ghost" onClick={onClear}>{t('Clear')}</Button>
              <Button onClick={close}>{t('Done')}</Button>
            </div>
          ),
        )}
      </div>
    )
  }

  return (
    <div ref={root} role="group" aria-label={t('Leads')} className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground">{t('Leads')}</span>
      <div className="flex items-center">
        {shown.map((lead, index) => {
          const on = selected.includes(lead.id)
          return (
            <Tip key={lead.id} label={<span className="grid"><span className="font-medium">{lead.name}</span><span>{text(lead)}</span></span>}>
              <button type="button" aria-pressed={on} aria-label={hint ? `${lead.name}: ${hint(lead)}` : `${lead.name}: ${count(lead.projects, 'project')}, ${count(lead.objectives, 'objective')}`} onClick={() => onToggle(lead.id)}
                className={cn('relative rounded-full ring-2 ring-background transition-transform after:absolute touch:after:-inset-2', focusRing, index > 0 && '-ml-1.5', on ? 'z-10 -translate-y-0.5 ring-2 ring-primary' : any && 'saturate-50')}>
                <UserAvatar user={person(lead)} size={30} />
              </button>
            </Tip>
          )
        })}
        {rest > 0 ? picker(<Button variant="outline" aria-label={t('{n} more leads', { n: rest })} className="-ml-1.5 size-8 min-w-0 rounded-full p-0 text-xs touch:size-11">+{rest}</Button>) : null}
      </div>
      {any ? (
        <>
          <span aria-hidden="true" className="inline-flex size-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">{selected.length}</span>
          <Button variant="ghost" size="icon-xs" aria-label={t('Clear leads')} onClick={onClear}><CloseIcon className="size-3" /></Button>
        </>
      ) : null}
    </div>
  )
}
