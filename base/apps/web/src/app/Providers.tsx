import { MutationCache, QueryCache, QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState, type ReactNode } from 'react'
import { CSPProvider } from '@base-ui/react/csp-provider'
import { BrowserRouter, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { createApiClient, PAYMENT_REQUIRED_EVENT, UNAUTHORIZED_EVENT } from '@/api/client'
import { me } from '@orbit/api/generated/sdk.gen'
import { ThemeProvider } from '@/lib/theme'
import { TooltipProvider } from '@/components/ui/tooltip'
import { BUSY_TOAST_ID, retryDelay, retrySideQuery } from '@/lib/connection'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { clearExpiredSession, unlessStillSignedIn } from './authSession'

function UnauthorizedSessionHandler() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  useEffect(() => {
    const check = createApiClient()
    const unauthorized = () => void unlessStillSignedIn(
      () => me({ client: check, throwOnError: true }),
      () => clearExpiredSession(queryClient, (path) => navigate(path, { replace: true }), `${window.location.pathname}${window.location.search}${window.location.hash}`),
    )
    window.addEventListener(UNAUTHORIZED_EVENT, unauthorized)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, unauthorized)
  }, [navigate, queryClient])

  return null
}

/**
 * Orbit Cloud: a write refused because the workspace is read-only or at a trial limit gets one clear toast (callers
 * skip their generic failure toast, see `isPaymentRequired`) with a way to the billing page. `ReadOnlyBanner` fetches
 * the billing state again.
 */
function PaymentRequiredHandler() {
  const navigate = useNavigate()

  useEffect(() => {
    const refused = (event: Event) => {
      const detail = event instanceof CustomEvent && typeof event.detail === 'string' ? event.detail : 'Choose a plan to keep working.'
      toast.error(detail, {
        id: PAYMENT_REQUIRED_EVENT,
        action: { label: 'Billing', onClick: () => navigate('/settings/billing') },
      })
    }
    window.addEventListener(PAYMENT_REQUIRED_EVENT, refused)
    return () => window.removeEventListener(PAYMENT_REQUIRED_EVENT, refused)
  }, [navigate])

  return null
}

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        // an answered request ends the busy toast a refused save or read left behind
        queryCache: new QueryCache({ onSuccess: () => void toast.dismiss(BUSY_TOAST_ID) }),
        mutationCache: new MutationCache({ onSuccess: () => void toast.dismiss(BUSY_TOAST_ID) }),
        defaultOptions: {
          // a loaded server answers a read with "database is locked" or 502 for a moment
          queries: { retry: retrySideQuery, retryDelay, staleTime: 30_000 },
          mutations: { retry: false },
        },
      }),
  )

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <BrowserRouter>
            <UnauthorizedSessionHandler />
            <PaymentRequiredHandler />
            {/* the content policy refuses runtime <style> elements. index.css has the 1 rule they held */}
              <CSPProvider disableStyleElements><TooltipProvider>{children}</TooltipProvider></CSPProvider>
          </BrowserRouter>
        </QueryClientProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}
