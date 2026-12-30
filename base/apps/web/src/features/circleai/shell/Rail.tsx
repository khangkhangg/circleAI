import { useState, type ComponentType, type KeyboardEvent, type SVGProps } from 'react'
import { Link } from 'react-router'
import { cn } from 'cn'
import { DoneIcon, InboxIcon, PanelIcon, ProgressIcon, SearchIcon, TasksIcon, WarnIcon } from './icons'
import { Avatar, countText, focusRing, type SidebarProps } from './Sidebar'
import type { Project } from './model'
import { t } from '@/features/circleai/i18n'
import { useCommand } from '@/shortcuts/useCommand'

const item = cn('relative flex size-control shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-hover', focusRing)
const selected = 'rounded-none bg-selected text-foreground shadow-bar'

/** Relative luminance of an hsl() or #rrggbb tile colour. */
const luminance = (c: string) => {
  const hsl = c.match(/hsl\(\s*([\d.]+)[\s,]+([\d.]+)%[\s,]+([\d.]+)%/)
  const hex = c.match(/^#([0-9a-f]{6})$/i)
  let rgb = [0, 0, 0]
  if (hsl) {
    const [h, sat, l] = [Number(hsl[1]), Number(hsl[2]) / 100, Number(hsl[3]) / 100]
    const f = (n: number) => l - sat * Math.min(l, 1 - l) * Math.max(-1, Math.min((n + h / 30) % 12 - 3, 9 - ((n + h / 30) % 12), 1))
    rgb = [f(0), f(8), f(4)]
  } else if (hex) rgb = [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16) / 255)
  const [r, g, b] = rgb.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** White or near-black text, whichever has more contrast on the tile colour. */
export const tileInk = (color: string) => {
  const l = luminance(color) + 0.05
  return 1.05 / l >= l / 0.053 ? 'text-white' : 'text-neutral-950'
}

/** Eight spread hues: pinned tiles that share a colour take one by position, so neighbours differ. */
export const TILE_HUES = [215, 160, 28, 280, 340, 190, 95, 50]
export const pinColors = (tiles: { id: string; color?: string | null }[]) =>
  tiles.map((tile, at) => (tile.color && tiles.filter((other) => other.color === tile.color).length === 1 ? tile.color : `hsl(${TILE_HUES[at % TILE_HUES.length]} 55% 40%)`))

/** No colour on the project: a hue taken from its id. */
export const tileColor = (id: string) =>
  `hsl(${[...id].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 360, 7)} 55% 40%)`

/**
 * A 24 px tile in the project's colour with its initial; the name is the tip and the accessible name.
 * One tab stop for the whole group (`tabbable`), the arrow keys move between tiles, I unpins.
 */
function PinTile({ project, color, active, tabbable, onFocus, onTogglePin }: { project: Project; color: string; active: boolean; tabbable: boolean; onFocus: () => void; onTogglePin?: (id: string) => void }) {
  const [focused, setFocused] = useState(false)
  useCommand(
    'sidebar.pin',
    focused && onTogglePin
      ? () => {
          // focus goes to the next tile (the one before, for the last) before this one leaves the rail
          const tiles = [...document.querySelectorAll<HTMLElement>('[data-pin-tile]')]
          const at = tiles.findIndex((tile) => tile.dataset.pinTile === project.id)
          ;(tiles[at + 1] ?? tiles[at - 1] ?? document.querySelector<HTMLElement>('[data-rail-projects]'))?.focus()
          onTogglePin(project.id)
        }
      : null,
  )
  return (
    <Link
      to={`/projects/${project.id}/home`}
      title={project.name}
      aria-label={project.unread ? t('{name} (unread)', { name: project.name }) : project.name}
      aria-current={active ? 'page' : undefined}
      data-pin-tile={project.id}
      tabIndex={tabbable ? 0 : -1}
      onFocus={() => {
        setFocused(true)
        onFocus()
      }}
      onBlur={() => setFocused(false)}
      className={cn(item, active && selected)}
    >
      <span className={cn('inline-flex size-6 items-center justify-center rounded-md text-xs font-semibold', tileInk(color))} style={{ background: color }}>
        {project.name.charAt(0).toUpperCase()}
      </span>
      {project.unread ? <span data-unread-dot aria-hidden="true" className="absolute right-1 top-1 size-2 rounded-full border border-sunken bg-destructive" /> : null}
    </Link>
  )
}

export function Rail({ role, user, links, inbox, myTasks, projects, activeProject, pinned = [], onTogglePin, onSearch, onRecord, onExpand, current, railAccountMenu }: SidebarProps & { onExpand: () => void; current: 'inbox' | 'my-tasks' | 'projects' | 'docs' | 'chat' | 'views' }) {
  const [roving, setRoving] = useState<string | null>(null)
  const tiles = projects.filter((project) => pinned.includes(project.id))
  const colors = pinColors(tiles.map((tile) => ({ id: tile.id, color: tile.color })))
  const tabbable = tiles.some((tile) => tile.id === roving) ? roving : tiles[0]?.id
  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys = ['ArrowUp', 'ArrowDown', 'Home', 'End']
    if (!keys.includes(event.key)) return
    const all = [...event.currentTarget.querySelectorAll<HTMLElement>('[data-pin-tile]')]
    const at = all.indexOf(document.activeElement as HTMLElement)
    const to = event.key === 'Home' ? 0 : event.key === 'End' ? all.length - 1 : at + (event.key === 'ArrowUp' ? -1 : 1)
    event.preventDefault()
    all[Math.max(0, Math.min(all.length - 1, to))]?.focus()
  }
  const here = (name: string) => cn(item, current === name && 'bg-selected text-foreground shadow-bar')
  const link = (name: string, label: string, Icon: ComponentType<SVGProps<SVGSVGElement>>, count?: number) => (
    <Link to={`/${name}`} data-rail-projects={name === 'projects' ? '' : undefined} title={t(label)} aria-label={t(label)} aria-current={current === name ? 'page' : undefined} className={here(name)}>
      <Icon />
      {count ? <span data-count-dot aria-hidden="true" className={cn('absolute right-0.5 top-0.5 min-w-4 rounded-full px-1 text-center text-xs font-medium leading-4 tabular-nums', name === 'inbox' ? 'bg-destructive text-white' : 'bg-hover text-muted-foreground')}>{countText(count)}</span> : null}
    </Link>
  )
  return (
    <nav aria-label={t('Main')} className="flex h-full w-rail shrink-0 flex-col items-center gap-1 border-r border-border bg-sunken py-1.5">
      <button type="button" aria-label={t('Expand sidebar')} onClick={onExpand} className={item}>
        <PanelIcon />
      </button>
      <button type="button" aria-label={t('Search')} onClick={onSearch} className={item}>
        <SearchIcon />
      </button>
      {role === 'guest' ? null : (
        <button type="button" aria-label={t('Record')} onClick={onRecord} className={cn(item, 'border border-control-edge bg-surface')}>
          <span className="size-2.5 rounded-full bg-destructive" />
        </button>
      )}
      {role === 'guest' ? null : <>{link('inbox', inbox ? t('Inbox, {inbox} to decide', { inbox }) : t('Inbox'), InboxIcon, inbox)}
      {link('my-tasks', myTasks ? t('My tasks, {n} open', { n: myTasks }) : t('My tasks'), TasksIcon, myTasks)}</>}
      {link('projects', t('Projects'), ProgressIcon)}
      {role === 'guest' ? null : (
        <>
          {link('objectives', 'Objectives', DoneIcon)}
          {link('insights', 'Insights', WarnIcon)}
          {links?.map((item) => (
            <Link key={item.to} to={item.to} title={item.label} aria-label={item.label} className={here(item.to.slice(1))}>
              {item.icon}
            </Link>
          ))}
          {tiles.length ? (
            <>
              <div role="separator" className="my-1 h-px w-6 shrink-0 bg-border" />
              <div role="group" aria-label={t('Pinned projects')} onKeyDown={move} className="flex flex-col items-center gap-1">
                {tiles.map((project, at) => (
                  <PinTile key={project.id} project={project} color={colors[at]} active={project.id === activeProject} tabbable={project.id === tabbable} onFocus={() => setRoving(project.id)} onTogglePin={onTogglePin} />
                ))}
              </div>
            </>
          ) : null}
          
        </>
      )}
      <div className="flex-1" />
      
      {railAccountMenu ?? <Link to="/profile" aria-label={t('{user}, account', { user })} className={item}>
        <Avatar name={user} className="size-8" />
      </Link>}
    </nav>
  )
}
