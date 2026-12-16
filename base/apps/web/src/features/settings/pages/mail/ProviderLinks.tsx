import { ArrowRight } from 'reicon-react'
import { t, lazy } from '@/features/circleai/i18n'

interface Link {
  label: string
  href: string
}

type Purpose = 'receive' | 'send'

const POSTSHIBA = lazy(() => ({ label: t('PostShiba'), href: 'https://www.postshiba.com' }))
const POSTSHIBA_SIGNATURES = lazy(() => ({ label: t('Webhook signatures'), href: 'https://www.postshiba.com/docs/webhooks/verify-webhooks-requests' }))
const MAILGUN = lazy(() => ({ label: t('Mailgun'), href: 'https://app.mailgun.com' }))
const MAILGUN_SIGNING = lazy(() => ({ label: t('Signing key guide'), href: 'https://documentation.mailgun.com/docs/mailgun/user-manual/webhooks/securing-webhooks' }))
const RESEND_KEYS = lazy(() => ({ label: t('API keys'), href: 'https://resend.com/api-keys' }))
const RESEND_WEBHOOKS = lazy(() => ({ label: t('Webhooks'), href: 'https://resend.com/webhooks' }))
const SES_CONSOLE = lazy(() => ({ label: t('SES console'), href: 'https://console.aws.amazon.com/ses/home' }))
const IAM_USERS = lazy(() => ({ label: t('IAM users'), href: 'https://console.aws.amazon.com/iam/home#/users' }))
const POSTMARK_SERVERS = lazy(() => ({ label: t('Postmark servers'), href: 'https://account.postmarkapp.com/servers' }))

/**
 * Where to get each provider's keys and set it up, for receiving and for sending, by the input they help fill.
 * The key `''` holds the links of the provider as a whole (no input of its own). `smtp` and `direct` have none.
 */
const LINKS: Record<string, Record<Purpose, Record<string, Link[]>>> = lazy(() => ({
  postshiba: {
    receive: {
      api_key: [POSTSHIBA, { label: t('Receiving guide'), href: 'https://www.postshiba.com/docs/dashboard/receiving/get-email-content' }],
      webhook_secret: [POSTSHIBA_SIGNATURES],
    },
    send: {
      host: [POSTSHIBA],
      webhook_secret: [POSTSHIBA_SIGNATURES],
    },
  },
  cloudflare: {
    receive: {
      '': [
        { label: t('Email Routing'), href: 'https://dash.cloudflare.com/?to=/:account/:zone/email/routing' },
        { label: t('Email Workers guide'), href: 'https://developers.cloudflare.com/email-routing/email-workers/' },
      ],
    },
    send: {
      '': [{ label: t('Email Service guide'), href: 'https://developers.cloudflare.com/email-service/' }],
      api_token: [{ label: t('API tokens'), href: 'https://dash.cloudflare.com/profile/api-tokens' }],
    },
  },
  postmark: {
    receive: {
      '': [POSTMARK_SERVERS, { label: t('Inbound guide'), href: 'https://postmarkapp.com/developer/user-guide/inbound/configure-an-inbound-server' }],
    },
    send: {
      '': [{ label: t('SMTP guide'), href: 'https://postmarkapp.com/developer/user-guide/send-email-with-smtp' }],
      server_token: [POSTMARK_SERVERS],
    },
  },
  mailgun: {
    receive: {
      '': [{ label: t('Receiving routes guide'), href: 'https://documentation.mailgun.com/docs/mailgun/user-manual/receive-forward-store/receive-http' }],
      signing_key: [MAILGUN, MAILGUN_SIGNING],
    },
    send: {
      api_key: [MAILGUN],
      webhook_signing_key: [MAILGUN_SIGNING],
    },
  },
  resend: {
    receive: {
      api_key: [RESEND_KEYS],
      webhook_secret: [RESEND_WEBHOOKS, { label: t('Receiving guide'), href: 'https://resend.com/docs/webhooks/emails/received' }],
    },
    send: {
      api_key: [RESEND_KEYS],
      webhook_secret: [RESEND_WEBHOOKS],
    },
  },
  ses: {
    receive: {
      '': [SES_CONSOLE, { label: t('Receiving guide'), href: 'https://docs.aws.amazon.com/ses/latest/dg/receiving-email.html' }],
      access_key_id: [IAM_USERS],
    },
    send: {
      '': [SES_CONSOLE],
      access_key_id: [IAM_USERS],
      topic_arn: [{ label: t('Event publishing guide'), href: 'https://docs.aws.amazon.com/ses/latest/dg/monitor-using-event-publishing.html' }],
    },
  },
}))

/**
 * Links that open the provider's dashboard pages and guides in a new tab: those that help fill `field` (put them
 * under its input), or without `field` those of the provider as a whole. Nothing when there are none.
 */
export function ProviderLinks({ kind, purpose, field = '' }: { kind: string; purpose: Purpose; field?: string }) {
  const links = LINKS[kind]?.[purpose][field] ?? []
  if (links.length === 0) return null
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
      {links.map((link) => (
        <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 font-medium text-primary underline-offset-2 hover:underline">
          {link.label}
          <ArrowRight aria-hidden className="size-3 -rotate-45" />
        </a>
      ))}
    </div>
  )
}
