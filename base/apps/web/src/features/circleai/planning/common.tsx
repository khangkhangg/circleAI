import { useContext, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { WorkspaceContext } from '@/features/workspaces/workspaceContext'
import { cn } from '@/lib/utils'
import { useOff } from '../switches'

export function Choose({ label, value, options, onChange, className }: { label: string; value: string; options: [string, string][]; onChange: (value: string) => void; className?: string }) {
  return (
    <Select items={options.map(([id, name]) => ({ value: id, label: name }))} value={value} onValueChange={(next) => onChange(next as string)}>
      <SelectTrigger aria-label={label} className={cn('w-auto', className)}><SelectValue /></SelectTrigger>
      <SelectContent className="w-max" align="end" alignItemWithTrigger={false}>{options.map(([id, name]) => <SelectItem key={id} value={id}>{name}</SelectItem>)}</SelectContent>
    </Select>
  )
}

/** C10a: the workspace pages and the 1 primary button. */
export function PageHeader({ page, insights, action }: { page: 'projects' | 'objectives' | 'insights' | 'decisions'; insights?: number; action?: ReactNode }) {
  const off = useOff(useContext(WorkspaceContext)?.workspace.id ?? '')
  const pages = [['projects', 'Projects'], ['objectives', 'Objectives'], ['insights', insights ? `Insights ${insights}` : 'Insights'], ...(off.includes('decisions') ? [] : [['decisions', 'Decisions'] as const])] as const
  return (
    <header className="flex min-h-header flex-wrap items-center gap-4 border-b border-border px-6">
      <nav aria-label="Workspace pages" className="flex gap-4">
        {pages.map(([id, label]) => (
          <Link key={id} to={`/${id}`} aria-current={id === page ? 'page' : undefined} className={cn('flex min-h-control items-center text-base', id === page ? 'font-semibold' : 'text-muted-foreground')}>{label}</Link>
        ))}
      </nav>
      <span className="ml-auto flex gap-2">{action}</span>
    </header>
  )
}
