import { Fragment } from 'react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { t } from '@/features/circleai/i18n'
import { cn } from 'cn'
import { focusRing } from '../shell/Sidebar'

export interface Link { id: string; key: string; title: string }

const SLASH = <span aria-hidden className="shrink-0">/</span>
const KEY = 'shrink-0 whitespace-nowrap rounded-sm tabular-nums hover:bg-hover'

/** Project / parents / KEY on one line. The project name gives way first, and parents before the last collapse to a menu. */
export function PanelCrumb({ project, chain, identifier, onOpen }: { project?: string; chain: Link[]; identifier: string; onOpen: (id: string) => void }) {
  const last = chain.at(-1)
  const hidden = chain.slice(0, -1)
  const full = chain.map((link) => `${link.key} ${link.title}`).join(' / ')
  return (
    <>
      <span title={project} className="min-w-12 truncate">{project}</span>
      {SLASH}
      {hidden.length ? (
        <Fragment>
          <DropdownMenu>
            <DropdownMenuTrigger render={<button type="button" title={full} aria-label={t('Parents')} className={cn(KEY, focusRing)} />}>…</DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {chain.map((link) => <DropdownMenuItem key={link.id} onClick={() => onOpen(link.id)}>{link.key} {link.title}</DropdownMenuItem>)}
            </DropdownMenuContent>
          </DropdownMenu>
          {SLASH}
        </Fragment>
      ) : null}
      {last ? <><button type="button" title={`${last.key} ${last.title}`} className={cn(KEY, 'min-w-0 shrink truncate', focusRing)} onClick={() => onOpen(last.id)}>{last.key}</button>{SLASH}</> : null}
      <span className="shrink-0 whitespace-nowrap tabular-nums">{identifier}</span>
    </>
  )
}
