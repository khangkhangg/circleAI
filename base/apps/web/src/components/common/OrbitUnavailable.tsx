import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

export function OrbitLoader({ spin = true }: { spin?: boolean }) {
  return <span data-slot="orbit-loader" aria-hidden="true" className={`size-8 ${spin ? 'animate-spin' : ''} rounded-full border-4 border-border border-t-primary motion-reduce:animate-none`} />
}

interface OrbitUnavailableProps {
  detail: string
  onRetry: () => void
  /** Over the app, which stays mounted below with its state. Without it the screen is the page. */
  overlay?: boolean
}

/** The full screen for "Orbit cannot reach the server": the loader, why, and Retry. */
export function OrbitUnavailable({ detail, onRetry, overlay = false }: OrbitUnavailableProps) {
  const [retrying, setRetrying] = useState(false)

  // Retry has no answer of its own (the screen goes away when the connection is back): the button rests a moment.
  useEffect(() => {
    if (!retrying) return
    const timer = setTimeout(() => setRetrying(false), 4000)
    return () => clearTimeout(timer)
  }, [retrying])

  return (
    <main
      data-slot="orbit-unavailable"
      data-overlay={overlay ? '' : undefined}
      className="grid min-h-full place-items-center bg-background p-6 duration-200 animate-in fade-in data-overlay:fixed data-overlay:inset-0 data-overlay:z-100"
    >
      <div role="alert" className="flex max-w-sm flex-col items-center gap-4 text-center">
        <OrbitLoader spin={overlay || retrying} />
        <div className="flex flex-col gap-1.5">
          <h1 className="text-lg font-semibold">CircleAI is unavailable</h1>
          <p className="text-sm leading-[1.6] text-muted-foreground">{detail}</p>
        </div>
        <Button
          autoFocus
          disabled={retrying}
          onClick={() => {
            setRetrying(true)
            onRetry()
          }}
        >
          {retrying ? 'Reconnecting…' : 'Retry'}
        </Button>
      </div>
    </main>
  )
}
