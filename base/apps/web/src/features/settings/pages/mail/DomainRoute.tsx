import { toast } from 'sonner'
import type { MailDomain, MailProviderView, MailSendRouteList } from '@orbit/api/generated/types.gen'
import { InfoTip } from '@/components/common/InfoTip'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useSetDomainRoute, useSetDomainSendRoute } from '@/features/mail/api/mutations'
import { SettingsRow } from '@/features/settings/components/SettingsParts'
import { DIRECT, mailProblem, routeLabel, routeOptions } from './mailSettingsLib'
import { t } from '@/features/circleai/i18n'

/** The select of where mail arrives: this server, or a provider. */
export function RouteSelect({
  id,
  label,
  value,
  providers,
  disabled,
  onChange,
}: {
  id?: string
  label: string
  value: string
  providers: MailProviderView[]
  disabled?: boolean
  onChange: (value: string) => void
}) {
  const options = routeOptions(providers)
  return (
    <Select items={options} value={value} disabled={disabled} onValueChange={(next) => onChange(next as string)}>
      <SelectTrigger id={id} aria-label={label} className="w-64 max-w-[45vw]"><SelectValue /></SelectTrigger>
      <SelectContent>
        {options.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
      </SelectContent>
    </Select>
  )
}

/** A domain's row: where its mail arrives. A change makes the MX record below expect the provider's hosts. */
export function DomainRouteRow({ domain, providers }: { domain: MailDomain; providers: MailProviderView[] }) {
  const setRoute = useSetDomainRoute()
  return (
    <SettingsRow className="flex-nowrap px-0 py-0">
      <span className="flex min-w-0 flex-1 items-center gap-1.5 text-xs text-muted-foreground">
        {t('Receive through')}
        <InfoTip text={t('Where mail for {n1} arrives. The MX record below changes with it.', { n1: domain.name })} />
      </span>
      <RouteSelect
        label={t('Where mail for {n1} arrives', { n1: domain.name })}
        value={domain.provider?.id ?? DIRECT}
        providers={providers}
        disabled={setRoute.isPending}
        onChange={(value) => setRoute.mutate({ domainId: domain.id, providerId: value === DIRECT ? null : value }, {
          onSuccess: () => toast('Route saved. Update the MX record below if it changed.'),
          onError: (error) => toast.error(mailProblem(error, t('The route could not be saved.'))),
        })}
      />
    </SettingsRow>
  )
}

/** The select value of the server's default route. */
const DEFAULT_ROUTE = 'default'

/** A domain's row, next to the catch-all: how its mail is sent. A change makes the SPF record expect the route's servers. */
export function DomainSendRouteRow({ domain, routes }: { domain: MailDomain; routes: MailSendRouteList }) {
  const setRoute = useSetDomainSendRoute()
  const fallback = routes.routes.find((route) => route.id === routes.default_route_id)
  // the server's default is a choice only when the server has one
  const options = [
    ...(fallback ? [{ value: DEFAULT_ROUTE, label: t('Server default ({n1})', { n1: fallback.name }) }] : []),
    ...routes.routes.map((route) => ({ value: route.id, label: `${route.name} (${routeLabel(route.kind)})` })),
  ]
  // the domain's own route; without one it follows the server's default, whatever that becomes
  const value = domain.own_send_route_id ?? (fallback ? DEFAULT_ROUTE : null)
  return (
    <SettingsRow className="flex-nowrap">
      <span className="flex min-w-0 flex-1 items-center gap-1.5 text-[0.8125rem] font-medium text-foreground">
        {t('Send through')}
        <InfoTip text={t('How mail from {n1} is sent. The SPF record under Reach the inbox changes with it.', { n1: domain.name })} />
      </span>
      <Select
        items={options}
        value={value}
        disabled={setRoute.isPending}
        onValueChange={(next) => setRoute.mutate({ domainId: domain.id, routeId: next === DEFAULT_ROUTE ? null : (next as string) }, {
          onSuccess: () => toast('Send route saved. Update the SPF record under Reach the inbox if it changed.'),
          onError: (error) => toast.error(mailProblem(error, t('The send route could not be saved.'))),
        })}
      >
        <SelectTrigger aria-label={t('How mail from {n1} is sent', { n1: domain.name })} className="w-80 max-w-[55vw]"><SelectValue placeholder={t('Pick a send route')} /></SelectTrigger>
        <SelectContent>
          {options.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
        </SelectContent>
      </Select>
    </SettingsRow>
  )
}
