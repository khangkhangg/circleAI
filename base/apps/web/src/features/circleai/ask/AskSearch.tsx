import { Link } from 'react-router'
import { t } from '@/features/circleai/i18n'
import { SectionTitle } from '../components/SectionTitle'
import { EmptyState, LoadFailure } from '../components/states'

export interface Hit { text: string; kind: string; title: string; link: string }

/** With no model the Ask box searches what the team recorded: decisions, context, tasks and notes. */
export function SearchHits({ query, hits, loading, error, onRetry }: { query: string; hits: Hit[] | undefined; loading: boolean; error?: Error | null; onRetry?: () => void }) {
  if (!query) return null
  if (error) return <LoadFailure error={error} onRetry={onRetry ?? (() => {})} lead={t('The search could not run.')} />
  if (loading) return <p role="status" className="text-sm text-muted-foreground">{t('Searching...')}</p>
  if (!hits?.length) return <EmptyState title={t('Nothing recorded matches "{query}".', { query })} sentence={t('Try other words, or add a model in Settings for answers.')} />
  const kinds = [...new Set(hits.map((hit) => hit.kind))]
  return (
    <div className="flex flex-col gap-3">
      {kinds.map((kind) => {
        const group = hits.filter((hit) => hit.kind === kind)
        return (
          <section key={kind} aria-label={kind} className="flex flex-col">
            <SectionTitle>{`${kind} (${group.length})`}</SectionTitle>
            <ul aria-label={t('Search results')} className="flex flex-col">
              {group.map((hit) => (
                <li key={`${hit.link}-${hit.text}`} className="flex flex-col gap-1 border-b border-border py-2">
                  <Link to={hit.link} className="font-medium text-primary hover:underline wrap-break-word">{hit.title}</Link>
                  <p className="text-sm text-muted-foreground">{hit.text}</p>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
