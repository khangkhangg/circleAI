import { SearchPicker } from '@/components/common/SearchPicker'
import { ChoiceRow } from '@/components/ui/ChoiceRow'
import { t } from '@/features/circleai/i18n'
import { Avatar } from '../components/labels'

/** The project lead: a searchable list with avatars; read only for people who cannot edit. */
export function LeadRow({ value, members, readOnly, onChange }: { value: string; members: { id: string; name?: string | null }[]; readOnly: boolean; onChange: (id: string) => void }) {
  if (readOnly) return <ChoiceRow label={t('Lead')} value={value} readOnly options={[['', t('No lead')], ...members.map((m): [string, string] => [m.id, m.name ?? ''])]} onChange={onChange} />
  const name = members.find((m) => m.id === value)?.name
  return (
    <div className="flex min-h-control items-center gap-2">
      <span className="w-(--panel-label) shrink-0 text-sm text-muted-foreground">{t('Lead')}</span>
      <SearchPicker
        label={t('Lead')}
        placeholder={t('Search')}
        emptyText={t('No matches')}
        options={[{ value: 'none', label: t('No lead') }, ...members.map((m) => ({ value: m.id, label: m.name ?? '', icon: <Avatar name={m.name ?? ''} tint /> }))]}
        selected={[value || 'none']}
        onSelect={(id) => onChange(id === 'none' ? '' : id)}
        trigger={<button type="button" aria-label={t('Lead')} className="flex min-h-control min-w-0 flex-1 items-center gap-2 rounded-md px-2 text-left text-sm outline-none hover:bg-hover focus-visible:outline-2 focus-visible:outline-accent">{name ? <Avatar name={name} tint /> : null}<span className="truncate">{name ?? t('No lead')}</span></button>}
      />
    </div>
  )
}
