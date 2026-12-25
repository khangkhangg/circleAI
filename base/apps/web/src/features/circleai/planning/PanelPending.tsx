import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { PanelShell } from '@/components/ui/PanelShell'
import { t } from '@/features/circleai/i18n'
import { PanelSkeleton } from './KeyResultPanel'

/** Skeleton for a picked id that is not in the data yet; after 4 s with the query settled, a calm not-found panel. */
export function PanelPending({ settled, onClose, message }: { settled: boolean; onClose: () => void; message?: string }) {
  const [late, setLate] = useState(false)
  useEffect(() => {
    const id = setTimeout(() => setLate(true), 4000)
    return () => clearTimeout(id)
  }, [])
  if (!late || !settled) return <PanelSkeleton />
  return (
    <PanelShell label={t('Not found')} onClose={onClose}>
      <div role="status" className="flex flex-col items-start gap-3 p-4">
        <p className="text-sm text-muted-foreground">{message ?? t('This key result or objective is not here any more.')}</p>
        <Button variant="outline" onClick={onClose}>{t('Close')}</Button>
      </div>
    </PanelShell>
  )
}
