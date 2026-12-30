import { t, tn } from '@/features/circleai/i18n'
import { useDisabledFeatures } from '@/lib/features'
import { useChannelProjects } from '@/features/circleai/planning/api'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useState, type ComponentType, type PointerEvent } from 'react'
import { toast } from 'sonner'
import { Add, Brush, ChevronDown, ChevronRight, DirectInbox, Edit, Hashtag, Layer, MoreH, Trash } from 'reicon-react'
import { confirmAction } from '@/components/common/confirmAction'
import { PaneHeader, PaneTitle } from '@/components/common/Pane'
import { cn } from 'cn'
import { Tip } from '@/components/common/Tip'
import { InAppSidebar, SidebarListHeader } from '@/app/shell/InAppSidebar'
import { useInAppSidebar } from '@/app/shell/sidebarSlot'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useChatContext } from '@/features/chat/api/chatContext'
import { useDeleteCategory, usePlaceCategory, usePlaceChannel } from '@/features/chat/api/mutations'
import { useCategories, useChatBadges, useConversations, useConversationStates } from '@/features/chat/api/queries'
import type { Category } from '@/features/chat/api/types'
import { THREADS_PATH, UNREADS_PATH } from '@/features/chat/chatRoutes'
import { BrowseChannelsDialog } from '@/features/chat/components/dialogs/BrowseChannelsDialog'
import { CategoryDialog } from '@/features/chat/components/dialogs/CategoryDialog'
import { EditChannelDialog } from '@/features/chat/components/dialogs/EditChannelDialog'
import { NewChannelDialog } from '@/features/chat/components/dialogs/NewChannelDialog'
import { NewMessageDialog } from '@/features/chat/components/dialogs/NewMessageDialog'
import { customSidebarVariables, setAppLook, setCustomTheme, useCustomTheme, useCustomThemeChoice } from '@/lib/customTheme'
import { buildSidebarSections, conversationBadge, dropBefore, unjoinedChannelCount, type SidebarSection } from '@/features/chat/lib/sidebar'
import { useChatLocation } from '@/features/chat/useChatNavigation'
import { useMembers } from '@/features/workspaces/api'
import { ChatRow, ChatRowEnd, ChatRowLink, ChatRowName, CountBadge } from './ChatRow'
import { CustomThemeDialog } from '@/features/profile/components/CustomThemeDialog'
import { ChatUserBar } from './ChatUserBar'
import { ConversationRow } from './ConversationRow'
import { ResizeHandle } from './ResizeHandle'
import { visibleRows } from './sidebarRows'
import { useStoredWidth, type WidthRange } from './storedWidth'
import { useIsChatAdmin } from './useConversationActions'
import { useSidebarDrag, type SidebarDrag, type SidebarDrop } from './useSidebarDrag'
import { useIsGuest } from '@/features/workspaces/permissions'

const SIDEBAR_WIDTH: WidthRange = { min: 220, max: 420, initial: 260 }

type SidebarDialog =
  | { kind: 'message' }
  | { kind: 'channel'; categoryId: string | null }
  | { kind: 'browse' }
  | { kind: 'theme' }
  | { kind: 'category'; category?: Category }
  | { kind: 'edit'; conversationId: string }

/** The sections the user collapsed, remembered for each workspace. */
function useCollapsedSections(workspaceId: string): [ReadonlySet<string>, (key: string) => void] {
  const storageKey = `orbit:chat:collapsed:${workspaceId}`
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(() => {
    try {
      const parsed: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? '[]')
      return new Set(Array.isArray(parsed) ? parsed.filter((key): key is string => typeof key === 'string') : [])
    } catch {
      return new Set()
    }
  })
  const toggle = (key: string) => {
    const next = new Set(collapsed)
    if (!next.delete(key)) next.add(key)
    setCollapsed(next)
    window.localStorage.setItem(storageKey, JSON.stringify([...next]))
  }
  return [collapsed, toggle]
}

/** `Unreads` and `Threads`: pinned above the scrolling list, each with its count. */
function PinnedRow({ to, icon: Icon, label, count, active }: { to: string; icon: ComponentType<{ size?: number; className?: string }>; label: string; count: number; active: boolean }) {
  return (
    <ChatRow data-active={active} data-unread={count > 0}>
      <ChatRowLink to={to} className="pr-2" aria-current={active ? 'page' : undefined} aria-label={count > 0 ? t('{label}, {count} unread', { label, count }) : label}>
        <span className="flex size-[18px] shrink-0 items-center justify-center text-muted-foreground">
          <Icon size={16} />
        </span>
        <ChatRowName>{label}</ChatRowName>
      </ChatRowLink>
      {count > 0 ? (
        <ChatRowEnd>
          <CountBadge count={count} />
        </ChatRowEnd>
      ) : null}
    </ChatRow>
  )
}

/**
 * A section label: sentence case, 12px, muted. It collapses the section; its actions show on hover and focus. A
 * category's label is the handle to drag the category (`onDragStart`); `dropInto` marks the section that a dragged
 * channel would go to the end of.
 */
function SectionHeader({
  section,
  collapsed,
  admin,
  dropInto,
  onDragStart,
  onToggle,
  onAdd,
  onRename,
}: {
  section: SidebarSection
  collapsed: boolean
  admin: boolean
  dropInto: boolean
  onDragStart: ((event: PointerEvent) => void) | undefined
  onToggle: () => void
  /** New channel in this category, or a new message for the DM section. */
  onAdd: (() => void) | null
  onRename: (category: Category) => void
}) {
  const deleteCategory = useDeleteCategory()
  const category = admin ? section.category : null
  const Chevron = collapsed ? ChevronRight : ChevronDown

  const remove = async (target: Category) => {
    const confirmed = await confirmAction({
      title: t('Delete the category “{name}”?', { name: target.name }),
      description: t('Its channels are kept and move to “Channels”.'),
      confirmLabel: t('Delete category'),
      danger: true,
    })
    if (confirmed) deleteCategory.mutate(target.id, { onError: () => void toast.error(t('Could not delete the category. Try again.')) })
  }

  return (
    <div
      data-slot="chat-section-header"
      data-drop={dropInto || undefined}
      className="group/row flex h-7 touch:h-11 shrink-0 items-center gap-0.5 rounded-md pr-1.5 data-[drop]:bg-primary/10 data-[drop]:ring-1 data-[drop]:ring-primary/25 data-[drop]:ring-inset"
    >
      <Button
        type="button"
        variant="ghost"
        size="xs"
        className="min-w-0 flex-1 justify-start gap-1 px-2 text-sm font-semibold text-muted-foreground transition-none select-none aria-expanded:bg-transparent aria-expanded:text-muted-foreground hover:aria-expanded:bg-muted"
        aria-expanded={!collapsed}
        onClick={onToggle}
        onPointerDown={onDragStart}
      >
        <Chevron className="size-3" aria-hidden="true" />
        <span className="truncate">{section.title}</span>
      </Button>
      <span className="flex shrink-0 items-center gap-0.5 hover-fine:opacity-0 hover-fine:group-focus-within/row:opacity-100 hover-fine:group-hover/row:opacity-100 hover-fine:has-[[aria-expanded=true]]:opacity-100">
        {category ? (
          <DropdownMenu>
            <Tip label={t('Options')}>
              <DropdownMenuTrigger
                render={<Button type="button" variant="ghost" size="icon-xs" className="text-muted-foreground transition-none" aria-label={t('Options for the category {name}', { name: category.name })} />}
              >
                <MoreH className="size-4" />
              </DropdownMenuTrigger>
            </Tip>
            <DropdownMenuContent className="w-auto min-w-44">
              <DropdownMenuItem onClick={() => onRename(category)}>
                <Edit />
                {t('Rename')}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={() => void remove(category)}>
                <Trash />
                {t('Delete category')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
        {onAdd ? (
          <Tip label={section.kind === 'dms' ? t('New message') : t('New channel')}>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              className="text-muted-foreground transition-none"
              aria-label={section.kind === 'dms' ? 'New message' : t('New channel in {title}', { title: section.title })}
              onClick={onAdd}
            >
              <Add className="size-4" />
            </Button>
          </Tip>
        ) : null}
      </span>
    </div>
  )
}

/**
 * The chat sidebar: one list. `Unreads` and `Threads` are pinned; below them Favorites, the shared categories,
 * "Channels" and Direct messages scroll. On a phone it is the whole `/chat` screen (the parent `group/chat` hides it
 * on the other chat screens).
 */
export function ChatSidebar() {
  const location = useChatLocation()
  const { workspaceId, currentUserId } = useChatContext()
  const conversations = useConversations()
  const categories = useCategories().data
  const states = useConversationStates().data
  const people = useMembers(workspaceId).data ?? []
  const badges = useChatBadges()
  const admin = useIsChatAdmin()
  // a guest is only in the private channels it was added to: it browses and makes none
  const guest = useIsGuest()
  const [width, setWidth] = useStoredWidth('orbit:chat:sidebar_width', SIDEBAR_WIDTH)
  const [collapsed, toggleCollapsed] = useCollapsedSections(workspaceId)
  const [showAllDms, setShowAllDms] = useState(false)
  const theme = useCustomTheme()
  // under Per app, the editor here changes only the chat colours
  const choice = useCustomThemeChoice()
  const perApp = Boolean(choice && 'apps' in choice)
  const inAppSidebar = useInAppSidebar()
  // the last dialog stays set while it closes, so it can play its exit
  const [dialog, setDialog] = useState<SidebarDialog | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const show = (next: SidebarDialog) => {
    setDialog(next)
    setDialogOpen(true)
  }
  const isOpen = (kind: SidebarDialog['kind']) => dialogOpen && dialog?.kind === kind

  const activeId = location.view === 'conversation' || location.view === 'thread' ? location.conversationId : null
  const stateById = new Map((states ?? []).map((state) => [state.conversationId, state]))
  const byId = new Map((conversations.data ?? []).map((conversation) => [conversation.id, conversation]))
  const isUnread = (id: string) => {
    const conversation = byId.get(id)
    if (!conversation) return false
    const badge = conversationBadge(conversation, stateById.get(id))
    return badge.bold || badge.count > 0
  }
  const { links, projects: linked } = useChannelProjects(workspaceId)
  const [project, setProject] = useState('all')
  const shown = project === 'all' ? conversations.data : conversations.data?.filter((c) => c.kind === 'dm' || links[c.id] === project)
  const unjoined = unjoinedChannelCount(conversations.data ?? [])
  const disabled = useDisabledFeatures()
  const built = shown && currentUserId ? buildSidebarSections(shown, categories ?? [], states ?? []) : []

  // Channel order and categories are shared, so only a chat admin drags them.
  const placeChannel = usePlaceChannel()
  const placeCategory = usePlaceCategory()
  const onDrop = (dragged: SidebarDrag, target: SidebarDrop) => {
    if (dragged.kind === 'category') {
      if (target.kind !== 'category') return
      const order = built.flatMap((section) => (section.category ? [section.category] : []))
      placeCategory.mutate(
        { categoryId: dragged.id, beforeId: dropBefore(order, dragged.id, target.id, target.zone) },
        { onError: () => void toast.error(t('Could not move the category. Try again.')) },
      )
      return
    }
    const section =
      target.kind === 'section'
        ? built.find((candidate) => candidate.key === target.key)
        : target.kind === 'row'
          ? built.find((candidate) => candidate.conversations.some((conversation) => conversation.id === target.id))
          : undefined
    // "Channels" shows only during the drag when it is empty, so it is not in `built`: it is the place without a category.
    if (!section && !(target.kind === 'section' && target.key === 'channels')) return
    placeChannel.mutate(
      {
        conversationId: dragged.id,
        categoryId: section?.category?.id ?? null,
        beforeId: section && target.kind === 'row' ? dropBefore(section.conversations, dragged.id, target.id, target.zone) : null,
      },
      { onError: () => void toast.error(t('Could not move the channel. Try again.')) },
    )
  }
  const { drag, drop, start } = useSidebarDrag(onDrop)
  // While a channel is dragged, "Channels" shows also when it is empty: it is where a channel leaves its category.
  const sections =
    drag?.kind === 'channel' && !built.some((section) => section.kind === 'channels')
      ? built.flatMap((section): SidebarSection[] =>
          section.kind === 'dms' ? [{ key: 'channels', kind: 'channels', title: t('Channels'), category: null, conversations: [] }, section] : [section],
        )
      : built

  return (
    <InAppSidebar>
    {/* in the app sidebar it takes that sidebar's width, and its colours (the sidebar carries the custom theme): no resize there */}
    <aside
      data-slot="chat-sidebar"
      aria-label={t('Chat')}
      className={cn('relative flex min-h-0 flex-col', inAppSidebar ? 'flex-1' : 'shrink-0 border-r bg-background max-[899px]:w-full! max-[899px]:border-r-0 max-[899px]:group-data-[view=detail]/chat:hidden')}
      data-themed={theme && !inAppSidebar ? '' : undefined}
      style={inAppSidebar ? undefined : { width, ...customSidebarVariables(theme) }}
    >
      {inAppSidebar ? (
        // the Back row above says "Chat"; the theme moves into ⋯ so only two small buttons remain
        <SidebarListHeader label={t('Conversations')}>
          <DropdownMenu>
            <Tip label={t('Chat options')} side="bottom">
              <DropdownMenuTrigger render={<Button type="button" variant="ghost" size="icon-xs" aria-label={t('Chat options')} />}>
                <MoreH />
              </DropdownMenuTrigger>
            </Tip>
            <DropdownMenuContent align="end" className="w-auto min-w-44">
              {guest ? null : <DropdownMenuItem onClick={() => show({ kind: 'browse' })}>{t('Browse channels')}</DropdownMenuItem>}
              {admin ? <DropdownMenuItem onClick={() => show({ kind: 'category' })}>{t('New category')}</DropdownMenuItem> : null}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => show({ kind: 'theme' })}>
                <Brush />
                {t('Custom theme')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <Tip label={t('New')} side="bottom">
              <DropdownMenuTrigger render={<Button type="button" variant="ghost" size="icon-xs" aria-label={t('New')} />}>
                <Add />
              </DropdownMenuTrigger>
            </Tip>
            <DropdownMenuContent align="end" className="w-auto min-w-44">
              <DropdownMenuItem onClick={() => show({ kind: 'message' })}>{t('New message')}</DropdownMenuItem>
              {guest ? null : <DropdownMenuItem onClick={() => show({ kind: 'channel', categoryId: null })}>{t('New channel')}</DropdownMenuItem>}
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarListHeader>
      ) : (
        <PaneHeader className="gap-1 pr-2">
          <PaneTitle page render={<h1 />} className="flex-1">
            {t('Chat')}
          </PaneTitle>
          <Tip label={t('Custom theme')} side="bottom">
            <Button type="button" variant="ghost" size="icon" className="text-muted-foreground" aria-label={t('Custom theme')} onClick={() => show({ kind: 'theme' })}>
              <Brush size={20} />
            </Button>
          </Tip>
          <DropdownMenu>
            <Tip label={t('New')} side="bottom">
              <DropdownMenuTrigger render={<Button type="button" variant="ghost" size="icon" className="text-muted-foreground" aria-label={t('New')} />}>
                <Add size={20} />
              </DropdownMenuTrigger>
            </Tip>
            <DropdownMenuContent align="end" className="w-auto min-w-44">
              <DropdownMenuItem onClick={() => show({ kind: 'message' })}>{t('New message')}</DropdownMenuItem>
              {guest ? null : (
                <>
                  <DropdownMenuItem onClick={() => show({ kind: 'channel', categoryId: null })}>{t('New channel')}</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => show({ kind: 'browse' })}>{t('Browse channels')}</DropdownMenuItem>
                </>
              )}
              {admin ? (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => show({ kind: 'category' })}>{t('New category')}</DropdownMenuItem>
                </>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </PaneHeader>
      )}

      <div className="flex shrink-0 flex-col gap-px px-2 pt-2">
        <PinnedRow to={UNREADS_PATH} icon={DirectInbox} label={t('Unreads')} count={badges.unreads} active={location.view === 'unreads'} />
        <PinnedRow to={THREADS_PATH} icon={Layer} label={t('Threads')} count={badges.threads} active={location.view === 'threads'} />
        {unjoined > 0 ? (
          // the list below shows joined channels only: this row says there are more, and opens the browser
          <ChatRow>
            <button
              type="button"
              className="flex h-full min-w-0 flex-1 items-center gap-2 rounded-md px-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset"
              onClick={() => show({ kind: 'browse' })}
            >
              <span className="flex size-[18px] shrink-0 items-center justify-center text-muted-foreground">
                <Hashtag size={16} />
              </span>
              <span className="min-w-0 flex-1 truncate text-muted-foreground">
                {tn(unjoined, '{count} more channel to join', '{count} more channels to join')}
              </span>
              <ChevronRight size={14} className="shrink-0 text-muted-foreground/70" />
            </button>
          </ChatRow>
        ) : null}
      </div>

      <nav aria-label={t('Conversations')} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-2 pt-3">
        {linked.length ? (
          <Select items={[{ value: 'all', label: t('All projects') }, ...linked.map((p) => ({ value: p.id, label: p.name }))]} value={project} onValueChange={(value) => setProject(value as string)}>
            <SelectTrigger aria-label={t('Project')} className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('All projects')}</SelectItem>
              {linked.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
            </SelectContent>
          </Select>
        ) : null}
        {conversations.isError ? (
          <div className="flex flex-col items-start gap-2 px-2 text-[0.8125rem] text-muted-foreground" role="alert">
            {t('Could not load your conversations.')}
            <Button type="button" variant="outline" size="sm" onClick={() => void conversations.refetch()}>
              {t('Try again')}
            </Button>
          </div>
        ) : null}
        {/* first paint: the list is not empty, it is still loading */}
        {conversations.isPending ? (
          <ul aria-label={t('Loading')} aria-busy="true" className="animate-skeleton-in flex flex-col gap-1 px-1">
            {[0, 1, 2, 3, 4, 5].map((row) => (
              <li key={row} className="flex h-7 items-center gap-2 px-2"><span className="size-4 rounded-full bg-hover" /><span className="h-3 flex-1 rounded-sm bg-hover" /></li>
            ))}
          </ul>
        ) : null}
        {sections.filter((section) => section.kind !== 'dms' || !disabled.includes('dms')).map((section) => {
          const sectionCollapsed = collapsed.has(section.key)
          const { rows, hidden } = visibleRows(section, { collapsed: sectionCollapsed, showAllDms, activeId, isUnread })
          const onAdd =
            section.kind === 'dms'
              ? () => show({ kind: 'message' })
              : section.kind === 'favorites' || guest
                ? null
                : () => show({ kind: 'channel', categoryId: section.category?.id ?? null })
          // Favorites and direct messages have their own order.
          const sortable = admin && (section.kind === 'category' || section.kind === 'channels')
          const category = sortable ? section.category : null
          return (
            <section
              key={section.key}
              aria-label={section.title}
              data-drop-section={sortable ? section.key : undefined}
              data-drop-category={category?.id}
              data-dragging={(drag?.kind === 'category' && drag.id === category?.id) || undefined}
              data-drop={drop?.kind === 'category' && drop.id === category?.id ? drop.zone : undefined}
              className="relative flex flex-col gap-px data-[dragging]:opacity-40 data-[drop=after]:after:absolute data-[drop=after]:after:inset-x-1.5 data-[drop=after]:after:-bottom-1.5 data-[drop=after]:after:h-0.5 data-[drop=after]:after:rounded-[1px] data-[drop=after]:after:bg-primary data-[drop=after]:after:content-[''] data-[drop=before]:before:absolute data-[drop=before]:before:inset-x-1.5 data-[drop=before]:before:-top-1.5 data-[drop=before]:before:h-0.5 data-[drop=before]:before:rounded-[1px] data-[drop=before]:before:bg-primary data-[drop=before]:before:content-['']"
            >
              <SectionHeader
                section={section}
                collapsed={sectionCollapsed}
                admin={admin}
                dropInto={drop?.kind === 'section' && drop.key === section.key}
                onDragStart={category ? (event) => start(event, { kind: 'category', id: category.id }) : undefined}
                onToggle={() => toggleCollapsed(section.key)}
                onAdd={onAdd}
                onRename={(category) => show({ kind: 'category', category })}
              />
              {rows.map((conversation) => (
                <ConversationRow
                  key={conversation.id}
                  conversation={conversation}
                  people={people}
                  active={conversation.id === activeId}
                  drag={
                    sortable
                      ? {
                          dragging: drag?.kind === 'channel' && drag.id === conversation.id,
                          drop: drop?.kind === 'row' && drop.id === conversation.id ? drop.zone : undefined,
                          onPointerDown: (event) => start(event, { kind: 'channel', id: conversation.id }),
                        }
                      : undefined
                  }
                  onEdit={(conversationId) => show({ kind: 'edit', conversationId })}
                />
              ))}
              {hidden > 0 ? (
                <Button type="button" variant="ghost" size="sm" className="justify-start px-2 font-normal text-muted-foreground transition-none" onClick={() => setShowAllDms(true)}>
                  {t('Show {hidden} more', { hidden })}
                </Button>
              ) : null}
            </section>
          )
        })}
      </nav>

      {/* the app sidebar has the user menu, which sets the status too */}
      {inAppSidebar ? null : (
        <>
          <ChatUserBar />
          <ResizeHandle edge="right" width={width} range={SIDEBAR_WIDTH} label={t('Resize the chat sidebar')} onResize={setWidth} />
        </>
      )}

      <NewMessageDialog open={isOpen('message')} onOpenChange={setDialogOpen} />
      <NewChannelDialog open={isOpen('channel')} onOpenChange={setDialogOpen} defaultCategoryId={dialog?.kind === 'channel' ? dialog.categoryId : null} />
      <BrowseChannelsDialog open={isOpen('browse')} onOpenChange={setDialogOpen} />
      {dialog?.kind === 'theme' ? (
        <CustomThemeDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          title={perApp ? t('Chat colours') : t('Custom theme')}
          description={
            perApp
              ? t('Colours of chat pages. CircleAI uses your Light, System or Dark theme. Only you see them.')
              : t('Colours of the whole app, in place of Light, System or Dark. Only you see them, and text stays readable on every colour.')
          }
          value={theme}
          onSave={(next) => (perApp ? setAppLook('chat', next) : setCustomTheme(next))}
        />
      ) : null}
      {dialog?.kind === 'category' ? (
        <CategoryDialog key={dialog.category?.id ?? 'new'} open={dialogOpen} onOpenChange={setDialogOpen} category={dialog.category} />
      ) : null}
      {dialog?.kind === 'edit' ? (
        <EditChannelDialog key={dialog.conversationId} conversationId={dialog.conversationId} open={dialogOpen} onOpenChange={setDialogOpen} />
      ) : null}
    </aside>
    </InAppSidebar>
  )
}
