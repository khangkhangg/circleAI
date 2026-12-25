import { useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { t } from '@/features/circleai/i18n'

/** The toast body: its timer stops while the pointer is over it or focus is inside, and starts again with the time left. */
export function UndoBody({ message, onUndo, onDone, ms = 10_000 }: { message: string; onUndo: () => void; onDone: () => void; ms?: number }) {
  const left = useRef(ms)
  const since = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const start = () => { since.current = Date.now(); timer.current = setTimeout(onDone, left.current) }
  const stop = () => { if (timer.current === undefined) return; clearTimeout(timer.current); timer.current = undefined; left.current -= Date.now() - since.current }
  useEffect(() => { start(); return stop }, [])
  return (
    <div role="status" className="flex items-center gap-3 rounded-lg border border-border bg-background p-3 text-sm shadow-lg" onPointerEnter={stop} onPointerLeave={start} onFocus={stop} onBlur={start}>
      <span>{message}</span>
      <Button variant="outline" size="sm" className="ml-auto" onClick={() => { stop(); onUndo(); onDone() }}>{t('Undo')}</Button>
    </div>
  )
}

/** C41: every quick change to scope gets an Undo for 10 seconds, with no confirm first. */
export function undoToast(message: string, onUndo: () => void, ms?: number) {
  return toast.custom((id) => <UndoBody message={message} onUndo={onUndo} onDone={() => toast.dismiss(id)} ms={ms} />, { duration: Infinity })
}
