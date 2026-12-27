import { useState, type ReactNode } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { Link, useLocation } from 'react-router'
import { cn } from 'cn'
import { ChevronDownIcon, ChevronRightIcon, DocIcon, DoneIcon, InboxIcon, PanelIcon, PinIcon, PlusIcon, ProgressIcon, SearchIcon, TasksIcon, WarnIcon } from './icons'
import type { Doc, Project, Role } from './model'
import { PIN_LIMIT } from './pins'
import { t } from '@/features/circleai/i18n'
import { pageTitle } from '@/features/docs/pageTree'
import { useCommand } from '@/shortcuts/useCommand'
import { useShortcutTitle } from '@/shortcuts/shortcutText'

export interface SidebarProps {
  role: Role
  workspace: string
  user: string
  projects: Project[]
  /** the project list is still loading: two 32 px rows hold its place */
  loading?: boolean
  activeProject?: string
  inbox?: number
  myTasks?: number
  onSearch?: () => void
  onRecord?: () => void
  onCollapse?: () => void
  onExpand?: () => void
  onNewProject?: () => void
  /** the app passes its own menus in place of the plain buttons */
  workspaceMenu?: ReactNode
  logo?: string | null
  privacy?: string
  accountMenu?: ReactNode
  /** the same menu drawn as one avatar for the narrow rail */
  railAccountMenu?: ReactNode
  /** Orbit's own features that the workspace has on */
  links?: { to: string; label: string; icon: ReactNode }[]
  bell?: ReactNode
  /** ids of the pinned projects, at most PIN_LIMIT */
  pinned?: string[]
  onTogglePin?: (id: string) => void
}

export const focusRing = 'outline-none focus-visible:shadow-focus'
// shortcut: fixed text, read it from the live settings when the data page is built (U12)
export const PRIVACY = 'Local models, no data leaves this server'

const row = cn('flex min-h-control shrink-0 items-center gap-2 pl-3.5 pr-2 text-sm text-muted-foreground hover:bg-hover', focusRing)
// the open row: flat fill, 2 px accent bar, square corners
const selected = 'rounded-none bg-selected font-semibold text-foreground shadow-bar'
export const countText =(count: number) => (count > 999 ? '999+' : String(count))

/** The OKR pages that sit under Objectives, so the sidebar keeps it lit on them. */
const OKR_PAGES = ['/alignment', '/my-okrs', '/check-in']

export function Sidebar({ role, workspace, user, projects, loading, activeProject, inbox, myTasks, onSearch, onRecord, onCollapse, onNewProject, workspaceMenu, logo, accountMenu, links, bell, pinned = [], onTogglePin }: SidebarProps) {
  const guest = role === 'guest'
  const [toggled, setToggled] = useState<Record<string, boolean>>({})
  const isOpen = (id: string, fallback: boolean) => toggled[id] ?? fallback
  const { pathname } = useLocation()
  const at = (to: string) => {
    // the project tree marks a project's own pages
    const here = pathname === to || (to !== '/projects' && pathname.startsWith(`${to}/`)) || (to === '/objectives' && OKR_PAGES.includes(pathname))
    return { to, 'aria-current': here ? ('page' as const) : undefined, className: cn(row, here && selected) }
  }
  const toggle = (id: string, fallback: boolean) => setToggled({ ...toggled, [id]: !isOpen(id, fallback) })

  const docRows = (docs: Doc[], level: number): ReactNode =>
    docs.map((doc) => {
      const open = isOpen(doc.id, true)
      return (
        <div key={doc.id}>
          <div className={cn('flex min-h-control items-center', level === 1 ? 'pl-6' : 'pl-10')}>
            {doc.docs?.length ? <Chevron open={open} name={doc.title} onClick={() => toggle(doc.id, true)} /> : <span className="w-6 shrink-0 touch:w-control" />}
            <Link to={`/docs/${doc.id}`} className={cn('flex min-h-control min-w-0 flex-1 items-center gap-2 rounded-md py-0.5 pr-2 text-sm text-muted-foreground', focusRing)}>
              <DocIcon />
              <span className="line-clamp-2 min-w-0 break-words">{pageTitle(doc)}</span>
            </Link>
          </div>
          {doc.docs && open ? docRows(doc.docs, level + 1) : null}
        </div>
      )
    })

  const full = pinned.length >= PIN_LIMIT
  const projectRow = (project: Project) => {
    const active = project.id === activeProject
    const open = isOpen(project.id, active)
    return (
      <ProjectRow key={project.id} project={project} active={active} guest={guest} pinned={pinned.includes(project.id)} full={full} onTogglePin={onTogglePin}
        chevron={guest ? <span className="w-2" /> : <Chevron open={open} name={project.name} onClick={() => toggle(project.id, active)} />}
        docs={!guest && open ? docRows(project.docs, 1) : null}
      />
    )
  }
  const pinnedProjects = projects.filter((project) => pinned.includes(project.id))
  const header = 'px-3.5 pt-4 pb-1 text-xs font-medium text-muted-foreground'

  return (
    <nav aria-label={t('Main')} className="flex h-full w-sidebar shrink-0 flex-col border-r border-border bg-sunken pb-2">
      <div className="flex h-header shrink-0 items-center gap-1 px-2">
        {logo ? <img src={logo} alt="" className="size-6 rounded-sm object-contain" /> : null}
        {guest ? (
          <span className="px-2 text-sm font-semibold">{workspace}</span>
        ) : (
          (workspaceMenu ?? (
            <button type="button" aria-label={t('Workspace: {workspace}', { workspace })} className={cn('inline-flex h-control min-w-0 items-center gap-2 rounded-md px-2 text-sm font-semibold hover:bg-hover', focusRing)}>
              <span className="truncate">{workspace}</span>
              <ChevronDownIcon className="text-muted-foreground" />
            </button>
          ))
        )}
        {guest ? null : bell}
        <button type="button" aria-label={t('Collapse sidebar')} onClick={onCollapse} className={cn('ml-auto inline-flex size-control shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-hover', focusRing)}>
          <PanelIcon />
        </button>
      </div>
      <button type="button" aria-label={t('Search')} onClick={onSearch} className={cn('mx-2 flex h-control shrink-0 items-center gap-2 rounded-md border border-control-edge bg-surface px-2 text-left text-sm text-muted-foreground', focusRing)}>
        <SearchIcon />
        {t('Search')}
        <span className="ml-auto text-xs font-medium touch:hidden">{t('Ctrl K')}</span>
      </button>
      {guest ? null : <RecordButton onClick={onRecord} className="mx-2 mt-2" />}
      <div className="h-4 shrink-0" />
      {guest ? null : (
        <>
          <Link {...at('/inbox')}>
            <InboxIcon />
            {t('Inbox')}
            {inbox ? <span className="ml-auto rounded-full bg-danger-tint px-1.5 text-xs font-medium tabular-nums text-danger">{countText(inbox)}</span> : null}
          </Link>
          <Link {...at('/my-tasks')} aria-label={myTasks !== undefined ? t('My tasks, {n} open', { n: myTasks }) : undefined}>
            <TasksIcon />
            {t('My tasks')}
            {/* a total, not an alert: a plain grey number, shown at 0 too */}
            {myTasks !== undefined ? <span className="ml-auto text-xs font-medium tabular-nums text-muted-foreground">{countText(myTasks)}</span> : null}
          </Link>
          <Link {...at('/projects')}>
            <ProgressIcon />
            {t('Projects')}
          </Link>
          <Link {...at('/objectives')}>
            <DoneIcon />
            {t('Objectives')}
          </Link>
          <Link {...at('/insights')}>
            <WarnIcon />
            {t('Insights')}
          </Link>
          {links?.map((link) => (
            <Link key={link.to} {...at(link.to)}>
              {link.icon}
              {t(link.label)}
            </Link>
          ))}
        </>
      )}
      <div className="min-h-0 overflow-y-auto">
        {pinnedProjects.length ? (
          <>
            <div className={header}>{t('Pinned')}</div>
            {pinnedProjects.map(projectRow)}
          </>
        ) : null}
        <div className={header}>{guest ? t('Project') : t('Projects')}</div>
        {loading && !projects.length
          ? [0, 1].map((row) => (
              <div key={row} data-loading-row aria-hidden="true" className="flex min-h-control items-center pl-3.5 pr-2">
                <Skeleton className="h-4 w-32" />
              </div>
            ))
          : null}
        {projects.filter((project) => !pinned.includes(project.id)).map(projectRow)}
        {/* the row keeps its height for everybody, so nothing under it moves if the role changes while the page loads */}
        <div className="flex min-h-control flex-col">
          {guest ? null : (
            <button type="button" onClick={onNewProject} className={row}>
              <PlusIcon />
              {t('New project')}
            </button>
          )}
        </div>
      </div>
      <div className="min-h-4 flex-1" />
      {/* Invite people, Settings, the privacy note and Switch workspace sit in the account menu */}
      <div className="flex h-10 shrink-0 items-center border-t border-border">
        {accountMenu ?? (
          <div className="mx-2 flex h-control items-center gap-2 px-2 text-sm font-medium">
            <Avatar name={user} className={cn('size-6', guest && 'shadow-guest')} />
            <span>{user}</span>
            {guest ? <span className="font-normal text-muted-foreground">{t('Guest')}</span> : null}
          </div>
        )}
      </div>
    </nav>
  )
}

/** One project row: the name, a pin button, and the I key while focus is inside the row. */
function ProjectRow({ project, active, guest, pinned, full, onTogglePin, chevron, docs }: { project: Project; active: boolean; guest: boolean; pinned: boolean; full: boolean; onTogglePin?: (id: string) => void; chevron: ReactNode; docs: ReactNode }) {
  const [focused, setFocused] = useState(false)
  const blocked = full && !pinned
  const pin = () => {
    onTogglePin?.(project.id)
    if (blocked) return
    // the row moves between the groups, so its link is mounted again: give it the focus back
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-project-link="${project.id}"]`)?.focus())
  }
  useCommand('sidebar.pin', focused && onTogglePin && !guest ? pin : null)
  const tip = useShortcutTitle('sidebar.pin', pinned ? t('Unpin from top') : t('Pin to top'))
  return (
    <div>
      <div
        onFocus={() => setFocused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
        }}
        className={cn('group/row flex min-h-control items-center pl-2', active && selected)}
      >
        {chevron}
        <Link to={`/projects/${project.id}/home`} data-project-link={project.id} aria-current={active ? 'page' : undefined} className={cn('flex min-h-control min-w-0 flex-1 items-center rounded-md py-0.5 pr-2 text-sm', active ? 'font-semibold' : 'text-muted-foreground', focusRing)}>
          <span className="min-w-0">{project.name}</span>
        </Link>
        {guest || !onTogglePin ? null : (
          <button
            type="button"
            onClick={pin}
            aria-label={pinned ? t('Unpin {name}', { name: project.name }) : blocked ? t('Limit reached: {n} pinned', { n: PIN_LIMIT }) : t('Pin {name}', { name: project.name })}
            aria-disabled={blocked || undefined}
            title={blocked ? t('Limit reached: {n} pinned', { n: PIN_LIMIT }) : tip}
            tabIndex={focused ? 0 : -1}
            className={cn('mr-1 inline-flex size-6 shrink-0 items-center justify-center rounded-md hover:bg-hover touch:size-control', focusRing, pinned ? 'text-primary' : 'text-muted-foreground opacity-0 focus-visible:opacity-100 group-hover/row:opacity-100 touch:opacity-100', blocked && 'cursor-not-allowed opacity-50')}
          >
            <PinIcon />
          </button>
        )}
      </div>
      {docs}
    </div>
  )
}

export function RecordButton({ onClick, className }: { onClick?: () => void; className?: string }) {
  return (
    <button type="button" onClick={onClick} className={cn('flex h-control shrink-0 items-center gap-2 rounded-md border border-control-edge bg-surface px-2 text-sm font-medium hover:bg-hover', focusRing, className)}>
      <span className="size-2.5 rounded-full bg-destructive" />
      {t('Record')}
    </button>
  )
}

export function Avatar({ name, className }: { name: string; className: string }) {
  const initials = name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
  return (
    <span role="img" aria-label={name} className={cn('inline-flex shrink-0 items-center justify-center rounded-full bg-hover text-2xs font-medium', className)}>
      {initials}
    </span>
  )
}

function Chevron({ open, name, onClick }: { open: boolean; name: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={`${open ? t('Close') : t('Open')} ${name}`} aria-expanded={open} onClick={onClick} className={cn('inline-flex h-control w-6 shrink-0 items-center justify-center rounded-md text-muted-foreground touch:w-control', focusRing)}>
      {open ? <ChevronDownIcon /> : <ChevronRightIcon />}
    </button>
  )
}
