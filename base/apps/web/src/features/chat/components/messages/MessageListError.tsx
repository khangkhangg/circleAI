import { t } from '@/features/circleai/i18n'
import { Button } from '@/components/ui/button'

/** The message list could not load: calm text and one Retry. Offline gets its own words. */
export function MessageListError({
  text,
  offline,
  onRetry,
  children,
}: {
  text: string
  offline: boolean
  onRetry: () => void
  children?: React.ReactNode
}) {
  return (
    <div
      role="alert"
      data-slot="message-list-error"
      className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center"
    >
      <p className="text-sm text-muted-foreground">
        {offline ? t('You are offline. Messages load again when you are back.') : text}
      </p>
      <div className="flex gap-2">
        <Button variant="outline" onClick={onRetry}>
          {t('Retry')}
        </Button>
        {children}
      </div>
    </div>
  )
}
