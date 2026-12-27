import { cn } from '@/lib/utils'
import { focusRing } from '../shell/Sidebar'

/** Straight underline tabs (C29). `toggle` is a group of pressed buttons, `tab` is a tablist. */
export function UnderlineTabs({ label, tabs, value, onChange, kind = 'tab', className }: {
  label: string
  tabs: readonly (readonly [string, string])[]
  value: string
  onChange: (id: string) => void
  kind?: 'tab' | 'toggle'
  className?: string
}) {
  const isTab = kind === 'tab'
  return (
    <div role={isTab ? 'tablist' : 'group'} aria-label={label} className={cn('flex max-w-full gap-4 overflow-x-auto no-scrollbar', className)}>
      {tabs.map(([id, name]) => (
        <button
          key={id}
          ref={(el) => { if (id === value) el?.scrollIntoView?.({ inline: 'nearest', block: 'nearest' }) }}
          type="button"
          role={isTab ? 'tab' : undefined}
          aria-selected={isTab ? id === value : undefined}
          aria-pressed={isTab ? undefined : id === value}
          onClick={() => onChange(id)}
          className={cn(
            'min-h-control touch:min-w-control shrink-0 whitespace-nowrap border-b-2 px-1 text-base font-medium',
            focusRing,
            id === value ? 'border-foreground' : 'border-transparent text-muted-foreground hover:text-foreground',
          )}
        >{name}</button>
      ))}
    </div>
  )
}
