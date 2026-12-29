import { useEffect } from 'react'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { ChoiceRow } from '@/components/ui/ChoiceRow'
import { PanelShell } from '@/components/ui/PanelShell'
import { PropertyRow } from '@/components/ui/PropertyRow'
import { ai } from '@/features/circleai/work/api'
import type { Team } from '@/features/circleai/planning/api'
import { useWidthBelow } from '@/features/circleai/shell/ShellFrame'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import type { User } from '@/features/workspaces/models'
import { t } from '@/features/circleai/i18n'

/** The roles a member can be moved between here; an owner changes by transferring ownership, a guest can become a member. */
const ROLE_OPTIONS = (role: User['role']): [string, string][] =>
  role === 'Guest'
    ? [['guest', t('Guest')], ['member', t('Member')]]
    : [['admin', t('Admin')], ['member', t('Member')]]

/**
 * One member beside the list: name, role, teams, a link to the workload and Remove.
 * Escape closes it, unless a menu or list inside it is open.
 */
export function MemberPanel({ user, isSelf, onRole, onRemove, onClose }: {
  user: User
  isSelf: boolean
  onRole: (role: 'admin' | 'member') => void
  onRemove: () => void
  onClose: () => void
}) {
  const { workspace } = useWorkspace()
  const phone = useWidthBelow(768)
  // the same query as the Teams card, so the two share one fetch
  const teams = useQuery({
    queryKey: ['circleai', 'planning', workspace.id, 'teams'],
    queryFn: () => ai<{ teams: Team[] }>(`${workspace.id}/teams`),
    retry: false,
  })
  const joined = (teams.data?.teams ?? []).filter((team) => team.member_ids.includes(user.id)).map((team) => team.name)
  const editable = user.can.changeRole && user.role !== 'Owner' && !isSelf

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      if (document.querySelector('[role="listbox"], [role="menu"], [role="alertdialog"]')) return
      onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div className="fixed inset-y-0 right-0 z-30 flex w-panel flex-col border-l border-border bg-surface shadow-float max-panel:inset-0 max-panel:w-full">
      <PanelShell label={t('Member')} crumb={t('Members')} phone={phone} className="w-full" onClose={onClose}>
        <h2 className="truncate text-xl font-semibold">{user.name}</h2>
        <p className="truncate text-sm text-muted-foreground">{user.email}</p>
        <ChoiceRow
          label={t('Role')}
          value={user.role.toLowerCase()}
          options={editable ? ROLE_OPTIONS(user.role) : [[user.role.toLowerCase(), t(user.role)]]}
          readOnly={!editable}
          onChange={(next) => next !== user.role.toLowerCase() && next !== 'guest' && onRole(next === 'admin' ? 'admin' : 'member')}
        />
        <PropertyRow label={t('Teams')} readOnly renderEditor={() => null}>
          {joined.length ? joined.join(', ') : t('None')}
        </PropertyRow>
        <Link to={`/workload?member=${user.id}`} className="flex min-h-control items-center gap-2 text-sm text-primary underline-offset-4 hover:underline">
          {t('Open workload')}
        </Link>
        {user.can.remove && !isSelf ? (
          <Button variant="ghost" className="-ml-3 self-start text-destructive" onClick={onRemove}>
            {t('Remove member')}
          </Button>
        ) : null}
      </PanelShell>
    </div>
  )
}
