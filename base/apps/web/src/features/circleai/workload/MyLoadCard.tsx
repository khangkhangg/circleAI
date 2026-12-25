import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useCurrentUser } from '@/features/auth/api'
import { t } from '@/features/circleai/i18n'
import { ProgressBar } from '../components/labels'
import { HelpRequestDialog } from './HelpRequestDialog'
import { unitWord, useWeekLoad } from './hooks'

/** Your load: this week against your capacity, with the way to ask for help. */
export function MyLoadCard({ workspaceId }: { workspaceId: string }) {
  const me = useCurrentUser().data?.id
  const load = useWeekLoad(workspaceId)
  const [asking, setAsking] = useState(false)
  const mine = load.data?.members?.find((member) => member.user.id === me)
  if (!mine || !load.data) return null
  const unit = unitWord(load.data.unit)
  return (
    <section aria-label={t('Your load')} className="mx-6 mt-4 flex flex-wrap items-center gap-3 rounded-md border border-border px-3 py-2">
      <span className="font-medium">{t('Your load')}</span>
      <ProgressBar done={mine.load} total={mine.capacity} count={false} className="w-40" />
      <span className="text-sm tabular-nums text-muted-foreground">
        {t('{done} of {total}', { done: mine.load, total: mine.capacity })} {unit} · {t('This week')}
      </span>
      {mine.overdue ? <span className="text-sm text-danger">{t('{n} overdue', { n: mine.overdue })}</span> : null}
      <Button variant="outline" className="ml-auto min-h-11" onClick={() => setAsking(true)}>
        <i className="fa-regular fa-handshake-angle" aria-hidden />
        {t('Ask for help')}
      </Button>
      {asking ? <HelpRequestDialog onClose={() => setAsking(false)} /> : null}
    </section>
  )
}
