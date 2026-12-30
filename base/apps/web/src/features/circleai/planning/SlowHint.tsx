import { useEffect, useState } from 'react'
import { t } from '@/features/circleai/i18n'

/** A calm line under a skeleton that has been waiting for 4 s. */
export function SlowHint({ after = 4000 }: { after?: number }) {
  const [late, setLate] = useState(false)
  useEffect(() => {
    const id = setTimeout(() => setLate(true), after)
    return () => clearTimeout(id)
  }, [after])
  if (!late) return null
  return (
    <p role="status" className="px-4 py-2 text-sm text-muted-foreground">
      {t('Still working...')}
    </p>
  )
}
