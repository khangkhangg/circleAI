import { Link } from 'react-router'
import { t } from '@/features/circleai/i18n'
import { EmptyState } from '../components/states'

export interface Hit { text: string; kind: string; title: string; link: string }

/** With no model the Ask box searches what the team recorded: decisions, context, tasks and notes. */
export function SearchHits({ query, hits, loading }: { query: string; hits: Hit[] | undefined; loading: boolean }) {
  if (!query) return null
  if (loading) return <p role="status" className="text-sm text-muted-foreground">{t('Searching...')}</p>
  if (!hits?.length) return <EmptyState title={t('Nothing recorded matches "{query}".', { query })} sentence={t('Try other words, or add a model in Settings for answers.')} />
  return (
    <ul aria-label={t('Search results')} className="flex flex-col">
      {hits.map((hit) => (
        <li key={`${hit.link}-${hit.text}`} className="flex flex-col gap-1 border-b border-border py-2">
          <span className="flex items-baseline gap-2"><Link to={hit.link} className="font-medium text-primary underline">{hit.title}</Link><span className="text-xs text-muted-foreground">{hit.kind}</span></span>
          <p className="text-sm text-muted-foreground">{hit.text}</p>
        </li>
      ))}
    </ul>
  )
}
