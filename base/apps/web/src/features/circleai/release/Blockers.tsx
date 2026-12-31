import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { t } from '@/features/circleai/i18n'
import { SectionTitle } from '../components/SectionTitle'
import { Avatar } from '../components/labels'
import type { Blocker } from './api'

/** The failed checks as rows: what is stuck, for how long, and who owns it. An owned row can be nudged: the owner gets an inbox notice. */
export function Blockers({ items, onNudge }: { items: readonly Blocker[]; onNudge?: (item: Blocker) => void }) {
  const [nudged, setNudged] = useState<string[]>([])
  if (!items.length) return null
  return (
    <section className="flex flex-col gap-2" aria-label={t('What blocks, and who owns it')}>
      <div className="flex items-baseline gap-3">
        <SectionTitle>{t('What blocks, and who owns it')}</SectionTitle>
        <span className="text-sm text-muted-foreground">{items.length}</span>
      </div>
      <ul>
        {items.map((item, i) => (
          <li key={`${item.kind}-${i}`} className="flex items-center gap-3 border-b border-border py-3">
            {item.owner ? <Avatar name={item.owner.name} /> : <span className="size-6 shrink-0 rounded-full border border-dashed border-border" aria-hidden />}
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm font-medium">{item.title}</span>
              <span className="text-xs text-muted-foreground">{[item.kind === 'bug' ? item.label : null, item.detail].filter(Boolean).join(' · ')}</span>
            </span>
            <span className="text-xs text-muted-foreground">{item.owner ? t('Owner {name}', { name: item.owner.name }) : t('No owner yet')}</span>
              {onNudge && item.owner ? (
                nudged.includes(item.title) ? (
                  <span className="text-xs text-muted-foreground">{t('Nudged')}</span>
                ) : (
                  <Button variant="ghost" size="sm" onClick={() => { setNudged([...nudged, item.title]); onNudge(item) }}>{t('Nudge')}</Button>
                )
              ) : null}
          </li>
        ))}
      </ul>
    </section>
  )
}
