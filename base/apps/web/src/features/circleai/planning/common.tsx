import type { ReactNode } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { t } from '@/features/circleai/i18n'

export function Choose({ label, value, options, onChange, className, icon, title }: { label: string; value: string; options: [string, string][]; onChange: (value: string) => void; className?: string; icon?: ReactNode; title?: string }) {
  return (
    <Select items={options.map(([id, name]) => ({ value: id, label: name }))} value={value} onValueChange={(next) => onChange(next as string)}>
      <SelectTrigger aria-label={t(label)} title={title} className={cn('w-auto min-w-28 max-w-full', className)}>{icon}<SelectValue className="block min-w-0 truncate" /></SelectTrigger>
      <SelectContent className="w-max max-w-(--available-width)"align="end" alignItemWithTrigger={false}>{options.map(([id, name]) => <SelectItem key={id} value={id}>{name}</SelectItem>)}</SelectContent>
    </Select>
  )
}
