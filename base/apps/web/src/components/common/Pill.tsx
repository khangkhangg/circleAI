import type { ComponentProps, ComponentType } from 'react'
import { cn } from '@/lib/utils'
import { t } from '@/features/circleai/i18n'
import { CloseIcon } from '@/features/circleai/shell/icons'
import { focusRing } from '@/features/circleai/shell/Sidebar'
import { ColorDot } from './ColorDot'

const TONES = {
  plain: '',
  neutral: 'bg-muted text-muted-foreground',
  outline: 'border border-control-edge text-muted-foreground',
  primary: 'bg-primary text-primary-foreground',
  warn: 'bg-warn-tint text-warn',
  danger: 'bg-danger-tint text-danger',
  ok: 'bg-ok-tint text-ok',
}

/** The one chip: status, priority, label, tag, assignee, key result, release and count all use it. `color` tints it with a label colour and adds a dot. */
export function Pill({ tone = 'neutral', color, icon: Icon, onRemove, removeLabel, className, style, children, ...rest }: Omit<ComponentProps<'span'>, 'color'> & {
  tone?: keyof typeof TONES
  color?: string
  icon?: ComponentType<{ className?: string }>
  onRemove?: () => void
  removeLabel?: string
}) {
  const tint = color ? { backgroundColor: `color-mix(in oklab, ${color} 16%, transparent)`, ...style } : style
  return (
    <span {...rest} data-slot="pill" className={cn('pill shrink-0', color ? 'text-foreground' : TONES[tone], className)} style={tint}>
      {color ? <ColorDot color={color} /> : null}
      {Icon ? <Icon className="size-3" /> : null}
      {children}
      {onRemove ? (
        <button type="button" aria-label={removeLabel ?? t('Remove')} className={cn('-mr-1 inline-flex size-4 items-center justify-center rounded-full hover:bg-hover', focusRing)} onClick={(event) => { event.stopPropagation(); onRemove() }}>
          <CloseIcon className="size-3" />
        </button>
      ) : null}
    </span>
  )
}
