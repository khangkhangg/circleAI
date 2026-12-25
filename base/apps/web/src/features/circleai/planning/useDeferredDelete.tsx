import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { UndoBody } from '../home/undoToast'

/**
 * Soft delete with a 6 s Undo: the row hides at once, the DELETE goes out when the toast closes
 * (or when the page is left), and Undo only unhides the row, so nothing reaches the server.
 */
export function useDeferredDelete(ms = 6000) {
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set())
  const pending = useRef(new Map<string, () => void>())
  const mark = (id: string, on: boolean) =>
    setHidden((old) => {
      const next = new Set(old)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })

  const remove = ({ id, message, send }: { id: string; message: string; send: () => Promise<unknown> }) => {
    mark(id, true)
    let toastId: string | number | undefined
    const flush = () => {
      if (!pending.current.delete(id)) return
      if (toastId !== undefined) toast.dismiss(toastId)
      // useSave already toasts a refused delete: only the row comes back here
      send().catch(() => mark(id, false))
    }
    pending.current.set(id, flush)
    const undo = () => {
      pending.current.delete(id)
      mark(id, false)
      if (toastId !== undefined) toast.dismiss(toastId)
    }
    toastId = toast.custom(() => <UndoBody message={message} onUndo={undo} onDone={flush} ms={ms} />, { duration: Infinity })
  }

  useEffect(() => {
    const open = pending.current
    const leave = () => [...open.values()].forEach((flush) => flush())
    window.addEventListener('pagehide', leave)
    return () => {
      window.removeEventListener('pagehide', leave)
      leave()
    }
  }, [])

  return { hidden, remove }
}
