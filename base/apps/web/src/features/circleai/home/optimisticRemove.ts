import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import { t } from '@/features/circleai/i18n'
import { plainFailure } from '../components/failure'
import { undoToast } from './undoToast'

/**
 * A delete that shows at once: the row hides and the 10 s Undo toast appears now, the request goes out behind it.
 * A failed request brings the row back with a plain failure toast. Undo waits for the request, then recreates.
 * `quiet` is for senders that already toast their own failure.
 */
export function useOptimisticRemove<T = never>() {
  const queryClient = useQueryClient()
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set())
  // items whose Undo is in flight: shown again at once, until the server's list has caught up
  const [ghosts, setGhosts] = useState<ReadonlyMap<string, T>>(new Map())
  const ghost = (id: string, item?: T) => setGhosts((old) => {
    const next = new Map(old)
    if (item === undefined) next.delete(id)
    else next.set(id, item)
    return next
  })
  const mark = (id: string, on: boolean) => setHidden((old) => {
    const next = new Set(old)
    if (on) next.add(id)
    else next.delete(id)
    return next
  })
  const remove = ({ id, item, message, send, restore, reinstate, quiet = false }: {
    id: string
    item?: T
    message: string
    send: () => Promise<unknown>
    restore: () => Promise<unknown>
    /** Puts the row back into the query cache at once, when Undo is clicked. */
    reinstate?: () => void
    quiet?: boolean
  }) => {
    mark(id, true)
    let failed = false
    let shown: string | number | undefined
    const sent = send().catch((error) => {
      failed = true
      mark(id, false)
      if (shown !== undefined) toast.dismiss(shown)
      if (!quiet) toast.error(plainFailure(error as Error))
    })
    shown = undoToast(message, () => void (async () => {
      if (item !== undefined) ghost(id, item)
      reinstate?.()
      await sent
      if (failed) { ghost(id); return }
      try {
        await restore()
        await queryClient.invalidateQueries({ queryKey: ['circleai'] })
      } catch (error) { toast.error(t('Could not undo. {n1}', { n1: plainFailure(error as Error) })) }
      ghost(id)
      mark(id, false)
    })())
  }
  return { hidden, ghosts, remove }
}
