import { useState, useSyncExternalStore, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { PanelRail } from './panelRail'
import { PhoneBar, type Action } from './PhoneBar'
import { DoneIcon, SettingsIcon, WarnIcon } from './icons'
import { Rail } from './Rail'
import { Sidebar, type SidebarProps } from './Sidebar'
import { t } from '@/features/circleai/i18n'

export function useWidthBelow(width: number) {
  const query = `(max-width: ${width - 1}px)`
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(query)
      media.addEventListener('change', onChange)
      return () => media.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
  )
}

// D31, D42: the sidebar is a rail below 1024, or below 1440 while a side panel is open
export function ShellFrame({ sidebar, panelOpen = false, header, panel, phoneMore, children }: { sidebar: SidebarProps; panelOpen?: boolean; phoneMore?: Action[]; header?: ReactNode; panel?: ReactNode; children?: ReactNode }) {
  const phone = useWidthBelow(768)
  const narrow = useWidthBelow(1024)
  const compact = useWidthBelow(1440)
  const [collapsed, setCollapsed] = useState(false)
  const [overlay, setOverlay] = useState(false)
  const { pathname } = useLocation()
  const [seen, setSeen] = useState(pathname)
  if (seen !== pathname) {
    setSeen(pathname)
    setOverlay(false)
  }
  const [paged, setPaged] = useState(false)
  const beside = panelOpen || paged
  const rail = collapsed || narrow || (compact && beside)
  const current = /\/inbox\b/.test(pathname) ? 'inbox' : /\/my-tasks\b/.test(pathname) ? 'my-tasks' : /^\/projects/.test(pathname) ? 'projects' : /^\/docs/.test(pathname) ? 'docs' : undefined
  const moreLinks = [
    ...(sidebar.links ?? []).filter((link) => link.to !== '/docs'),
    { to: '/objectives', label: t('Objectives'), icon: <DoneIcon className="size-5" /> },
    { to: '/insights', label: t('Insights'), icon: <WarnIcon className="size-5" /> },
    { to: '/settings', label: t('Settings'), icon: <SettingsIcon className="size-5" /> },
  ]
  const expand = () => (narrow || beside ? setOverlay(true) : setCollapsed(false))

  return (
    <div onKeyDown={(event) => event.key === 'Escape' && setOverlay(false)} className="flex h-full w-full flex-col overflow-hidden bg-background pt-safe-top pr-safe-right pl-safe-left text-base text-foreground">
      <a
        href="#main"
        onClick={(event) => {
          event.preventDefault()
          const main = document.querySelector('main')
          main?.setAttribute('tabindex', '-1')
          main?.focus()
        }}
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-surface focus:px-3 focus:py-1 focus:shadow-float"
      >
        {t('Skip to content')}
      </a>
      <div className="flex min-h-0 flex-1">
        {phone ? null : rail ? <Rail {...sidebar} current={current ?? 'projects'} onExpand={expand} /> : <Sidebar {...sidebar} onCollapse={() => setCollapsed(true)} />}
        {overlay && rail && !phone ? (
          <div className="fixed inset-0 z-40 flex">
            <div className="h-full shadow-float">
              <Sidebar {...sidebar} onCollapse={() => setOverlay(false)} />
            </div>
            <button type="button" aria-label={t('Close sidebar')} className="flex-1" onClick={() => setOverlay(false)} />
          </div>
        ) : null}
        <div className="relative flex min-w-0 flex-1 flex-col">
          {header}
          {/* the header spans the list and the side panel */}
          <div className="flex min-h-0 flex-1">
            <main id="main" className="flex min-w-0 flex-1 flex-col"><PanelRail.Provider value={setPaged}>{children}</PanelRail.Provider></main>
            {panel ? <aside className="z-30 flex w-panel shrink-0 flex-col border-l border-border bg-surface max-panel:fixed max-panel:inset-0 max-panel:w-full">{panel}</aside> : null}
          </div>
        </div>
      </div>
      {phone ? <PhoneBar role={sidebar.role} current={current} inbox={sidebar.inbox} myTasks={sidebar.myTasks} onRecord={sidebar.onRecord} links={moreLinks} extra={phoneMore} /> : null}
    </div>
  )
}
