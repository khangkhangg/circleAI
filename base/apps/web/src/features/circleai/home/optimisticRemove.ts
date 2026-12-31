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
  // rows whose recreating Undo has not answered yet: they have no new id, so they take no action
  const [restoring, setRestoring] = useState<ReadonlySet<string>>(new Set())
  const busy = (id: string, on: boolean) =>
    setRestoring((old) => {
      const next = new Set(old)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })
  const mark = (id: string, on: boolean) => setHidden((old) => {
    const next = new Set(old)
    if (on) next.add(id)
    else next.delete(id)
    return next
  })
  const remove = ({ id, item, message, send, restore, reinstate, reid, quiet = false }: {
    id: string
    item?: T
    message: string
    send: () => Promise<unknown>
    /** Call renewed(answer) as soon as a recreating Undo has the new row, so the row never keeps the old id. */
    restore: (renewed: (made: unknown) => void) => Promise<unknown>
    /** Puts the row back into the query cache at once, when Undo is clicked. */
    reinstate?: (newId?: string) => void
    /** Undo that recreates the row gives it a new id: how to put that id on the item. */
    reid?: (item: T, id: string) => T
    quiet?: boolean
  }) => {
    mark(id, true)
    let failed = false
    let newId: string | undefined
    let shown: string | number | undefined
    const sent = send().catch((error) => {
      failed = true
      mark(id, false)
      if (shown !== undefined) toast.dismiss(shown)
      if (!quiet) toast.error(plainFailure(error as Error))
    })
    shown = undoToast(message, () => void (async () => {
      if (item !== undefined) ghost(id, item)
      if (reid) busy(id, true)
      reinstate?.()
      await sent
      if (failed) { busy(id, false); ghost(id); return }
      try {
        const renewed = (made: unknown) => {
        const next = (made as { id?: unknown } | undefined)?.id
        if (newId || typeof next !== 'string' || next === id || item === undefined || !reid) return
        ghost(next, reid(item, next))
        ghost(id)
        reinstate?.(next)
        newId = next
        busy(id, false)
      }
      renewed(await restore(renewed))
        await queryClient.invalidateQueries({ queryKey: ['circleai'] })
      } catch (error) { toast.error(t('Could not undo. {n1}', { n1: plainFailure(error as Error) })) }
      busy(id, false)
      ghost(id)
      if (newId) ghost(newId)
      mark(id, false)
    })(), undefined, undefined, undefined, `remove-${id}`)
  }
  return { hidden, ghosts, restoring, remove }
}
