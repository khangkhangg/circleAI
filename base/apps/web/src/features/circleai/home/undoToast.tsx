import { useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { t } from '@/features/circleai/i18n'

/** A second button beside Undo, such as "Show Maya's tasks". */
type Extra = { label: string; run: () => void }

/** The toast body: its timer stops while the pointer is over it or focus is inside, and starts again with the time left. */
export function UndoBody({ message, onUndo, onDone, ms = 10_000, extra, note }: { message: string; note?: string; onUndo: () => void; onDone: () => void; ms?: number; extra?: Extra }) {
  const left = useRef(ms)
  const since = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const start = () => { since.current = Date.now(); timer.current = setTimeout(onDone, left.current) }
  const stop = () => { if (timer.current === undefined) return; clearTimeout(timer.current); timer.current = undefined; left.current -= Date.now() - since.current }
  useEffect(() => { start(); return stop }, [])
  return (
    <div role="status" className="flex items-center gap-3 rounded-lg border border-border bg-background p-3 text-sm shadow-lg" onPointerEnter={stop} onPointerLeave={start} onFocus={stop} onBlur={start}>
      <span className="min-w-0 flex-1"><span className="line-clamp-2">{message}</span>{note ? <span className="line-clamp-1 block text-xs text-muted-foreground">{note}</span> : null}</span>
      {extra ? <Button variant="outline" size="sm" className="shrink-0" onClick={() => { extra.run(); onDone() }}>{extra.label}</Button> : null}
      <Button variant="outline" size="sm" className="shrink-0" onClick={() => { stop(); onUndo(); onDone() }}>{t('Undo')}</Button>
    </div>
  )
}

/** C41: every quick change to scope gets an Undo for 10 seconds, with no confirm first. */
export function undoToast(message: string, onUndo: () => void, ms?: number, extra?: Extra, note?: string, id?: string) {
  return toast.custom((id) => <UndoBody message={message} onUndo={onUndo} onDone={() => toast.dismiss(id)} ms={ms} extra={extra} note={note} />, { duration: Infinity, id }) // one toast per id: a second call with the same id replaces the first
}
