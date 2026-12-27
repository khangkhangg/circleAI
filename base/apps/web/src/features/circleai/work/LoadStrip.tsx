import { t } from '@/features/circleai/i18n'
import { cn } from '@/lib/utils'
import { Avatar } from '../components/labels'
import type { LoadEntry } from '../workload/api'
import { standing, type Unit } from '../workload/model'

/** The word for a load: leads see numbers, other members see where a teammate stands. */
export const standingWord = (state: ReturnType<typeof standing>) => (state === 'over' ? t('Over') : state === 'near' ? t('Near capacity') : t('Free'))

/** The load as a person may read it: numbers for leads and for yourself, a word for others. */
export const loadText = ({ user, load, capacity, band }: LoadEntry, numbers: boolean, me?: string) => {
  const state = load === undefined || capacity === undefined ? (band ?? 'free') : standing(load, capacity)
  return { state, text: (numbers || user.id === me) && load !== undefined ? `${load}/${capacity}` : standingWord(state) }
}

/** Work-board-1440: who has room this week, one pill per person; a click filters the board to them. */
export function LoadStrip({ members, unit, numbers, me, active = new Set(), onPick, loading, scope, onScope }: {
  scope?: 'project' | 'all'; onScope?: (scope: 'project' | 'all') => void;
  loading?: boolean; members: LoadEntry[]; unit: Unit; numbers: boolean; me?: string; active?: ReadonlySet<string>; onPick: (id: string) => void }) {
  // while the first load runs the row keeps its height, so the cards below do not jump
  if (!members.length) return loading ? <div className="min-h-control pb-3" /> : null
  const firsts = members.map(({ user }) => user.name.split(' ')[0])
  return (
    <div className="flex items-center gap-2 pb-3">
      <span className="shrink-0 whitespace-nowrap text-xs font-medium text-muted-foreground max-sm:sr-only">{scope === 'all' ? t('All projects, load this week') : t('This project, load this week')}</span>
      {onScope ? <div role="group" aria-label={t('Load scope')} className="flex shrink-0 rounded-full border border-border p-0.5 text-xs">
        {(['project', 'all'] as const).map((one) => <button key={one} type="button" aria-pressed={scope === one} onClick={() => onScope(one)} className={cn('min-h-control max-sm:min-h-11 rounded-full px-2 focus-visible:outline-2 focus-visible:outline-accent', scope === one ? 'bg-hover font-medium' : 'text-muted-foreground')}>{one === 'all' ? t('All projects') : t('This project')}</button>)}
      </div> : null}
      <div aria-busy={loading || undefined} className={cn('flex min-w-0 gap-2 overflow-x-auto', loading && 'opacity-60')}>
        {members.map(({ user, load, capacity, band, uncounted }) => {
          const { state, text } = loadText({ user, load, capacity, band }, numbers, me)
          return (
            <button key={user.id} type="button" aria-pressed={active.has(user.id)} aria-label={`${user.name}, ${text} ${unit === 'hours' ? t('hours') : t('points')}`} onClick={() => onPick(user.id)} className={cn('inline-flex min-h-control max-sm:min-h-11 shrink-0 items-center gap-2 rounded-full border border-border py-0 pl-1.5 pr-2.5 text-sm hover:bg-hover focus-visible:outline-2 focus-visible:outline-accent', active.has(user.id) && 'border-foreground')}>
              <Avatar name={user.name} tint />
              <span className="font-medium">{firsts.filter((first) => first === user.name.split(' ')[0]).length > 1 ? shortName(user.name) : user.name.split(' ')[0]}</span>
              <span className={cn('tabular-nums', state === 'over' ? 'font-semibold text-danger' : 'text-muted-foreground')}>{text}</span>
              <Uncounted n={uncounted} />
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** Open tasks with no date that are not started add no load yet; a quiet note says so after the number. */
export function Uncounted({ n }: { n?: number }) {
  return n ? <span className="max-w-24 shrink truncate text-xs text-muted-foreground" title={t('Not counted in the load yet: no date and not started.')}>{t('+{n} not counted', { n })}</span> : null
}

/** The Who row hint: open count, then the load word, which names its scope for hover and screen readers. */
export function whoHint(open: string, text: string, scope: 'project' | 'all', uncounted?: number) {
  const word = scope === 'all' ? t('all projects') : t('this project')
  return text ? <>{open}<span title={word}>{text}<span className="sr-only"> {word}</span></span>{uncounted ? <> <Uncounted n={uncounted} /></> : null}</> : open
}

/** First name and the first letter of the last, so two people called Role do not look alike. */
export const shortName = (name: string) => {
  const [first, ...rest] = name.split(' ')
  return rest.length ? `${first} ${rest[rest.length - 1][0]}.` : first
}
