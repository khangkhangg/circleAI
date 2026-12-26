import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { cn } from 'cn'

/** A bottom sheet of tall rows for phones. Base UI gives it Escape, focus trap and backdrop dismiss. */
export function ActionSheet({ open, onOpenChange, title, actions }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  actions: { label: string; onClick: () => void; danger?: boolean }[]
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-60 bg-black/50 transition-opacity duration-(--dur-base) data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
        <DialogPrimitive.Popup
          data-slot="action-sheet"
          className="fixed inset-x-0 bottom-0 z-60 flex flex-col rounded-t-xl border-t border-border bg-popover pb-[env(safe-area-inset-bottom,0px)] outline-none transition-transform duration-240 ease-drawer data-ending-style:translate-y-full data-ending-style:duration-150 data-starting-style:translate-y-full motion-reduce:transition-none"
        >
          <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              onClick={() => {
                onOpenChange(false)
                action.onClick()
              }}
              className={cn(
                'h-12 w-full px-4 text-left text-sm outline-none hover:bg-hover focus-visible:shadow-focus',
                action.danger && 'text-destructive',
              )}
            >
              {action.label}
            </button>
          ))}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
