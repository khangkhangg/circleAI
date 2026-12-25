import { useRef } from 'react'
import { cn } from 'cn'

export type SegmentedOption = { value: string; label: string; dot?: string }

/** Single select. The thumb slides under --dur-base and --ease-out; reduced motion turns the slide off. */
export function SegmentedControl({
  options,
  value,
  onValueChange,
  label,
  className,
}: {
  options: SegmentedOption[]
  value: string
  onValueChange: (value: string) => void
  label: string
  className?: string
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const found = options.findIndex((o) => o.value === value)
  const active = Math.max(found, 0)

  const move = (to: number) => {
    const next = options[(to + options.length) % options.length]
    if (!next) return
    onValueChange(next.value)
    refs.current[(to + options.length) % options.length]?.focus()
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') move(active + 1)
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') move(active - 1)
    else if (e.key === 'Home') move(0)
    else if (e.key === 'End') move(options.length - 1)
    else return
    e.preventDefault()
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cn('relative inline-grid rounded-lg bg-sunken p-0.5', className)}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {found >= 0 ? (
        <span
          aria-hidden
          data-slot="segmented-thumb"
          className="absolute inset-y-0.5 left-0.5 rounded-md bg-surface shadow-sm transition-transform duration-(--dur-base) ease-(--ease-out) motion-reduce:transition-none"
          style={{
            width: `calc((100% - 0.25rem) / ${options.length})`,
            transform: `translateX(${active * 100}%)`,
          }}
        />
      ) : null}
      {options.map((o, i) => (
        <button
          key={o.value}
          ref={(el) => {
            refs.current[i] = el
          }}
          type="button"
          role="radio"
          aria-checked={i === active && found >= 0}
          tabIndex={i === active ? 0 : -1}
          onClick={() => onValueChange(o.value)}
          className={cn(
            'relative z-10 flex h-control items-center justify-center gap-1.5 rounded-md px-3 text-sm outline-none focus-visible:shadow-focus',
            i === active && found >= 0 ? 'font-medium text-foreground' : 'text-muted-foreground',
          )}
        >
          {o.dot ? <span aria-hidden className={cn('size-2 rounded-full', o.dot)} /> : null}
          {o.label}
        </button>
      ))}
    </div>
  )
}
