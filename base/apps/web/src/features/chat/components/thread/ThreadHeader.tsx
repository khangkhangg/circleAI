import { ArrowLeft, Bell, BellOff, Maximize4, Minimize, MoreH, Xmark } from 'reicon-react'
import { toast } from 'sonner'
import { cn } from 'cn'
import { t } from '@/features/circleai/i18n'
import { PaneHeader, PaneTitle } from '@/components/common/Pane'
import { Tip } from '@/components/common/Tip'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useSetThreadFollow } from '../../api/mutations'
import { threadPath } from '../../chatRoutes'
import { useChatNavigation } from '../../useChatNavigation'
import { writeClipboard } from '@/lib/clipboard'

function FollowButton({ rootId, following }: { rootId: string; following: boolean }) {
  const { mutate: setFollow, isPending } = useSetThreadFollow()
  const label = following ? t('Unfollow thread') : t('Follow thread')
  return (
    <Tip label={following ? t('Following. You are notified of new replies.') : t('Follow to be notified of new replies')} side="bottom">
      <Button
        variant="ghost"
        size="icon"
        aria-label={label}
        aria-pressed={following}
        disabled={isPending}
        onClick={() =>
          setFollow(
            { rootId, following: !following },
            { onError: () => toast.error(following ? t('Could not unfollow the thread. Try again.') : t('Could not follow the thread. Try again.')) },
          )
        }
      >
        {following ? <Bell className="size-5 text-primary" /> : <BellOff className="size-5" />}
      </Button>
    </Tip>
  )
}

interface ThreadHeaderProps {
  conversationId: string
  rootId: string
  variant: 'pane' | 'full'
  /** `#channel`, or the names of a DM. */
  conversationTitle: string
  /** The first line of the root message, already cut. */
  rootLine: string
  following: boolean
  /** Shows expand (pane) or collapse (full). */
  canResize: boolean
  /** The message list is scrolled: only then does the header show its bottom border. */
  scrolled: boolean
  /** Runs before expand or collapse navigates, to hand over the scroll position. */
  onResize: () => void
  onClose: () => void
}

/** The 48px header of a thread. Pane: "Thread", expand, follow, close. Full view: breadcrumb, collapse, follow, `…`. */
export function ThreadHeader({
  conversationId,
  rootId,
  variant,
  conversationTitle,
  rootLine,
  following,
  canResize,
  scrolled,
  onResize,
  onClose,
}: ThreadHeaderProps) {
  const { expandThread, collapseThread, openConversation } = useChatNavigation()

  if (variant === 'pane') {
    return (
      <PaneHeader data-slot="thread-header" className={cn('gap-1', !scrolled && 'border-transparent')}>
        <PaneTitle render={<h2 />} className="flex-1">
          {t('Thread')}
          <span className="ml-2 font-normal text-muted-foreground">{conversationTitle}</span>
        </PaneTitle>
        {canResize ? (
          <Tip label="Open in full view" side="bottom">
            <Button
              variant="ghost"
              size="icon"
              aria-label={t('Open thread in full view')}
              onClick={() => {
                onResize()
                expandThread(rootId)
              }}
            >
              <Maximize4 className="size-5" />
            </Button>
          </Tip>
        ) : null}
        <FollowButton rootId={rootId} following={following} />
        <Tip label={t('Close thread')} side="bottom">
          <Button variant="ghost" size="icon" aria-label={t('Close thread')} onClick={onClose}>
            <Xmark className="size-5" />
          </Button>
        </Tip>
      </PaneHeader>
    )
  }

  return (
    <PaneHeader data-slot="thread-header" className={cn('gap-1', !scrolled && 'border-transparent')}>
      <Button variant="ghost" size="icon" className="min-[900px]:hidden" aria-label={t('Back')} onClick={onClose}>
        <ArrowLeft className="size-5" />
      </Button>
      <Breadcrumb className="min-w-0 flex-1">
        <BreadcrumbList className="flex-nowrap text-[0.8125rem]">
          <BreadcrumbItem className="shrink-0">
            {/* The channel crumb opens the channel at the root message. */}
            <BreadcrumbLink
              render={<button type="button" onClick={() => openConversation(conversationId, rootId)} />}
              className="rounded-sm font-semibold text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {conversationTitle}
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator className="shrink-0" />
          <BreadcrumbItem className="min-w-0">
            <BreadcrumbPage className="truncate">
              <span className="font-semibold">{t('Thread')}</span>
              {rootLine ? <span className="text-muted-foreground"> · “{rootLine}”</span> : null}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      {canResize ? (
        <Tip label={t('Show in the side pane')} side="bottom">
          <Button
            variant="ghost"
            size="icon"
            className="max-[899px]:hidden"
            aria-label={t('Show thread in the side pane')}
            onClick={() => {
              onResize()
              collapseThread(rootId)
            }}
          >
            <Minimize className="size-5" />
          </Button>
        </Tip>
      ) : null}
      <FollowButton rootId={rootId} following={following} />
      <Tip label={t('Close thread')} side="bottom">
        <Button variant="ghost" size="icon" className="max-[899px]:hidden" aria-label={t('Close thread')} onClick={onClose}>
          <Xmark className="size-5" />
        </Button>
      </Tip>
      <DropdownMenu>
        <Tip label={t('Thread actions')} side="bottom">
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={t('Thread actions')} />}>
            <MoreH className="size-5" />
          </DropdownMenuTrigger>
        </Tip>
        <DropdownMenuContent align="end" className="w-auto min-w-44">
          <DropdownMenuItem
            onClick={() => {
              writeClipboard(`${window.location.origin}${threadPath(conversationId, rootId)}`).then(
                () => toast.success(t('Link copied')),
                () => toast.error(t('Could not copy. Try again.')),
              )
            }}
          >
            {t('Copy link')}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => openConversation(conversationId, rootId)}>{t('Show in {title}', { title: conversationTitle })}</DropdownMenuItem>
          <DropdownMenuItem onClick={onClose}>{t('Close thread')}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </PaneHeader>
  )
}
