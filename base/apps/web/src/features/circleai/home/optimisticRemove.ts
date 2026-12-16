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
export function useOptimisticRemove() {
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set())
  const mark = (id: string, on: boolean) => setHidden((old) => {
    const next = new Set(old)
    if (on) next.add(id)
    else next.delete(id)
    return next
  })
  const remove = ({ id, message, send, restore, quiet = false }: {
    id: string
    message: string
    send: () => Promise<unknown>
    restore: () => Promise<unknown>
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
      await sent
      if (failed) return
      try { await restore() } catch (error) { toast.error(t('Could not undo. {n1}', { n1: plainFailure(error as Error) })) }
      mark(id, false)
    })())
  }
  return { hidden, remove }
}
