import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { confirmAction } from '@/components/common/confirmAction'
import { SearchPicker } from '@/components/common/SearchPicker'
import { SettingsCard } from '@/components/common/SettingsCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { ai } from '@/features/circleai/work/api'
import { useSave, type Team } from '@/features/circleai/planning/api'
import { t, tn } from '@/features/circleai/i18n'

interface Teams { teams: Team[]; members: { id: string; name: string | null }[] }

/** Settings, Members: owners and admins make teams and say who is in each. A team objective belongs to one team. */
export function TeamsCard() {
  const { workspace } = useWorkspace()
  const found = useQuery({ queryKey: ['circleai', 'planning', workspace.id, 'teams'], queryFn: () => ai<Teams>(`${workspace.id}/teams`), retry: false })
  const save = useSave(workspace.id)
  const [name, setName] = useState('')
  const people = found.data?.members ?? []
  const teams = found.data?.teams ?? []
  const options = people.map((member) => ({ value: member.id, label: member.name ?? '' }))
  return (
    <SettingsCard title={t('Teams')} description={t('A team is a group of members. Team objectives belong to one team.')}>
      <div className="flex flex-col p-3">
        {found.data && teams.length === 0 ? <p className="py-2 text-sm text-muted-foreground">{t('No teams yet.')}</p> : null}
        {teams.map((team) => (
          <div key={team.id} className="flex min-h-row flex-wrap items-center gap-2 border-b border-border py-1">
            <Input aria-label={t('Team name')} className="max-w-64" defaultValue={team.name} onBlur={(event) => { const next = event.target.value.trim(); if (next && next !== team.name) save.mutate({ path: `teams/${team.id}`, method: 'PATCH', body: { name: next } }) }} />
            <SearchPicker multiple label={t('Members')} placeholder={t('Search members')} emptyText={t('No match')} options={options} selected={team.member_ids}
              onSelect={(id) => save.mutate({ path: `teams/${team.id}`, method: 'PATCH', body: { member_ids: team.member_ids.includes(id) ? team.member_ids.filter((x) => x !== id) : [...team.member_ids, id] } })}
              trigger={<Button type="button" variant="outline" size="sm">{tn(team.member_ids.length, '{count} member', '{count} members')}</Button>} />
            <Button type="button" variant="ghost" size="sm" className="ml-auto" onClick={async () => {
              if (await confirmAction({ title: t('Delete {n1}?', { n1: team.name }), description: t('The members stay in the workspace.'), confirmLabel: t('Delete team'), danger: true })) save.mutate({ path: `teams/${team.id}`, method: 'DELETE', body: {} })
            }}>{t('Delete team')}</Button>
          </div>
        ))}
        <form className="flex flex-wrap items-center gap-2 pt-3" onSubmit={(event) => { event.preventDefault(); if (name.trim()) { save.mutate({ path: 'teams', body: { name: name.trim() } }); setName('') } }}>
          <Input aria-label={t('New team name')} className="max-w-64" placeholder={t('New team name')} value={name} onChange={(event) => setName(event.target.value)} />
          <Button type="submit" variant="outline" disabled={!name.trim()}>{t('Add team')}</Button>
        </form>
      </div>
    </SettingsCard>
  )
}
