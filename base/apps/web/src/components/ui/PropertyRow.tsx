import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { cn } from 'cn'
import { CheckIcon } from '@/features/circleai/shell/icons'

/** Label plus value. Click or Enter opens the editor slot; Enter and blur save, Escape cancels. */
export function PropertyRow({
  label,
  children,
  renderEditor,
  onSave,
  onCancel,
  readOnly,
  className,
}: {
  label: string
  children: ReactNode
  renderEditor: () => ReactNode
  /** Return false (or a promise of false) when nothing changed; a rejected promise means the save failed. */
  onSave?: () => unknown
  onCancel?: () => void
  readOnly?: boolean
  className?: string
}) {
  const [editing, setEditing] = useState(false)
  const [savedAt, setSavedAt] = useState(0)
  const labelId = useId()
  const valueRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!savedAt) return
    const id = setTimeout(() => setSavedAt(0), 1500)
    return () => clearTimeout(id)
  }, [savedAt])

  const refocus = useRef(false)
  // the value button is not mounted while editing, so focus goes back once it is
  useEffect(() => {
    if (!editing && refocus.current) {
      refocus.current = false
      valueRef.current?.focus()
    }
  }, [editing])

  const finish = (save: boolean, keyboard = false) => {
    if (!editing) return
    refocus.current = keyboard
    setEditing(false)
    if (save) {
      const done = (saved: unknown) => saved !== false && setSavedAt(Date.now())
      const result = onSave?.()
      if (result instanceof Promise) result.then(done, () => {}) // the caller shows its own error
      else done(result)
    } else onCancel?.()
  }

  return (
    <div className={cn('flex min-h-row items-center gap-2', className)}>
      <span id={labelId} className="flex min-h-control w-(--panel-label) shrink-0 items-center text-sm text-muted-foreground">{label}</span>
      <div className="relative min-w-0 flex-1">
        {readOnly ? (
          // plain text, not a disabled button: no tab stop, hover fill or dimming; the group name is the label
          <div role="group" aria-labelledby={labelId} className="flex min-h-control items-center px-2 text-sm text-muted-foreground">{children}</div>
        ) : editing ? (
          <div
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.stopPropagation()
                finish(false, true)
              } else if (e.key === 'Enter') {
                finish(true, true)
              }
            }}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) finish(true)
            }}
          >
            {renderEditor()}
          </div>
        ) : (
          <button
            ref={valueRef}
            type="button"
            aria-label={label}
            onClick={() => setEditing(true)}
            className="flex min-h-control w-full items-center rounded-md px-2 text-left text-sm outline-none transition-colors duration-base ease-out motion-reduce:transition-none hover:bg-hover focus-visible:outline-2 focus-visible:outline-accent"
          >
            {children}
          </button>
        )}
        {savedAt ? (
          <span role="status" className="animate-tick absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-md bg-ok-tint px-1.5 text-xs text-ok">
            <CheckIcon />
            Saved
          </span>
        ) : null}
      </div>
    </div>
  )
}
