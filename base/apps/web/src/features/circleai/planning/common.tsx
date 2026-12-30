import { useContext, useEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { WorkspaceContext } from '@/features/workspaces/workspaceContext'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { PlusIcon } from '../shell/icons'
import { useOff } from '../switches'
import { t } from '@/features/circleai/i18n'

export function Choose({ label, value, options, onChange, className, icon, title }: { label: string; value: string; options: [string, string][]; onChange: (value: string) => void; className?: string; icon?: ReactNode; title?: string }) {
  return (
    <Select items={options.map(([id, name]) => ({ value: id, label: name }))} value={value} onValueChange={(next) => onChange(next as string)}>
      <SelectTrigger aria-label={t(label)} title={title} className={cn('w-auto min-w-28 max-w-full', className)}>{icon}<SelectValue className="block min-w-0 truncate" /></SelectTrigger>
      <SelectContent className="w-max max-w-(--available-width)"align="end" alignItemWithTrigger={false}>{options.map(([id, name]) => <SelectItem key={id} value={id}>{name}</SelectItem>)}</SelectContent>
    </Select>
  )
}

/** C10a: the workspace pages and the 1 primary button. */
export function PageHeader({ page, insights, action }: { page: 'projects' | 'objectives' | 'alignment' | 'my-okrs' | 'insights' | 'decisions' | 'workload'; insights?: number; action?: ReactNode }) {
  const workspace = useContext(WorkspaceContext)?.workspace
  const off = useOff(workspace?.id ?? '')
  const nav = useRef<HTMLElement>(null)
  // the current page tab stays in view when the row scrolls (phone)
  useEffect(() => { nav.current?.querySelector('[aria-current]')?.scrollIntoView?.({ inline: 'center', block: 'nearest' }) }, [page])
  const manager = workspace?.role === 'owner' || workspace?.role === 'admin'
  const pages = [['projects', t('Projects')], ['objectives', 'Objectives'], ['alignment', t('Alignment')], ['my-okrs', t('My OKRs')], ['insights', insights ? t('Insights {insights}', { insights }) : 'Insights'], ...(off.includes('decisions') ? [] : [['decisions', t('Decisions')] as const]), ...(manager ? [['workload', t('Workload')] as const] : [])] as const
  return (
    <header className="flex min-h-header flex-wrap items-center gap-4 border-b border-border px-6">
      <nav ref={nav} aria-label={t('Workspace pages')} className="flex min-w-0 items-stretch gap-4 self-stretch overflow-x-auto">
        {pages.map(([id, label]) => (
          <Link key={id} to={`/${id}`} aria-current={id === page ? 'page' : undefined} className={cn('inline-flex min-h-control shrink-0 items-center whitespace-nowrap border-b-2 px-1 text-base font-medium', id === page ? 'border-foreground' : 'border-transparent text-muted-foreground')}>{t(label)}</Link>
        ))}
      </nav>
      <span className="ml-auto flex gap-2">{action ?? (page === 'alignment' || page === 'my-okrs' ? <Button render={<Link to="/objectives?new=1" />} nativeButton={false}><PlusIcon />{t('New objective')}</Button> : null)}</span>
    </header>
  )
}
