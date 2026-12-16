import { SearchPicker } from '@/components/common/SearchPicker'
import { Tip } from '@/components/common/Tip'
import { Button } from '@/components/ui/button'
import { t } from '@/features/circleai/i18n'
import { Avatar } from '../components/labels'
import { focusRing } from '../shell/Sidebar'

const SHOWN = 8

/** Avatars that filter the page to the projects these people are on. Picked ones stay on the row. */
export function PeopleFilter({ people, picked, onChange }: {
  people: { id: string; name: string | null }[]; picked: string[]; onChange: (ids: string[]) => void
}) {
  const toggle = (id: string) => onChange(picked.includes(id) ? picked.filter((item) => item !== id) : [...picked, id])
  const shown = people.filter((person, index) => index < SHOWN || picked.includes(person.id))
  const rest = people.length - shown.length
  return (
    <div role="group" aria-label={t('People')} className="flex items-center gap-1">
      {shown.map((person) => (
        <Tip key={person.id} label={person.name ?? ''}>
          <button type="button" aria-pressed={picked.includes(person.id)} aria-label={person.name ?? ''} onClick={() => toggle(person.id)}
            className={`rounded-full touch:p-2.5 ${focusRing} ${picked.includes(person.id) ? 'ring-2 ring-foreground' : ''}`}>
            <Avatar name={person.name ?? ''} />
          </button>
        </Tip>
      ))}
      {rest > 0 ? (
        <SearchPicker
          trigger={<Button variant="outline" aria-label={t('{n1} more people', { n1: rest })} className="size-6 min-w-0 rounded-full p-0 text-xs touch:size-11">+{rest}</Button>}
          label={t('People')} placeholder={t('Find a person')} emptyText={t('No one matches.')} multiple
          options={people.map((person) => ({ value: person.id, label: person.name ?? '' }))} selected={picked} onSelect={toggle}
        />
      ) : null}
    </div>
  )
}
