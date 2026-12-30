import { toast } from 'sonner'
import { Monitor, Mobile as Smartphone } from 'reicon-react'
import type { NotificationPrefs } from '@orbit/api/generated/types.gen'
import { SettingsCard } from '@/components/common/SettingsCard'
import { InfoTip } from '@/components/common/InfoTip'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { AWAY_MINUTES, useAwayMinutes } from '@/features/realtime/idle'
import { needsHomeScreen, pushSupported } from '@/features/realtime/push'
import {
  useDisablePush,
  useEnablePush,
  useNotificationPreferences,
  usePushDevices,
  useRemovePushDevice,
  useSaveNotificationPreferences,
  useSendTestPush,
  useThisDeviceEndpoint,
} from '@/features/settings/api/notifications'
import { FieldGrid, RowIcon, SettingsRow } from '@/features/settings/components/SettingsParts'
import { shortDate } from '@/lib/format'
import { MIN_VOLUME, playSound, SOUND_SETS, type SoundSet, useSoundSettings } from '@/lib/sounds'
import { LoadingText } from '@/components/ui/spinner'
import { useIsGuest } from '@/features/workspaces/permissions'
import { t, tn, lazy } from '@/features/circleai/i18n'
import { CalendarCard } from '@/features/circleai/settings/CalendarCard'

/** `chat`: also shown to a guest, who has only chat. */
const PREFERENCES: { field: keyof NotificationPrefs; label: string; chat?: true }[] = lazy(() => ([
  { field: 'direct_messages', label: t('Direct messages'), chat: true },
  { field: 'chat_mentions', label: t('Mentions in chat'), chat: true },
  { field: 'thread_replies', label: t('Replies in threads I follow'), chat: true },
  { field: 'channel_messages', label: t('All messages in channels set to "All messages"'), chat: true },
  { field: 'task_assigned', label: t('Tasks assigned to me') },
  { field: 'mentions', label: t('Mentions in comments and pages') },
  { field: 'github', label: t('GitHub pull requests') },
]))

/** Whether this browser gets notifications, with the button that changes it. */
function ThisDevice() {
  const devices = usePushDevices()
  const endpoint = useThisDeviceEndpoint()
  const enable = useEnablePush()
  const disable = useDisablePush()
  const test = useSendTestPush()

  if (needsHomeScreen(navigator.userAgent, (navigator as { standalone?: boolean }).standalone, navigator.maxTouchPoints)) {
    return <p className="text-sm text-muted-foreground">{t('Add CircleAI to your Home Screen to get notifications: in Safari, tap Share, then "Add to Home Screen", and open CircleAI from there.')}</p>
  }
  if (!pushSupported()) return <p className="text-sm text-muted-foreground">{t('This browser does not support notifications.')}</p>
  if (Notification.permission === 'denied') {
    return (
      <p className="text-sm text-muted-foreground">
        {t('Notifications are blocked for CircleAI in this browser. Allow them in the site settings (the icon beside the address bar), then reload this page.')}
      </p>
    )
  }
  if (endpoint.isPending || devices.isPending) return <p className="text-sm text-muted-foreground" role="status">{t('Checking this device…')}</p>

  // On only when the server knows this browser too: a device removed elsewhere is off here.
  const on = endpoint.data != null && (devices.data ?? []).some((device) => device.endpoint === endpoint.data)
  const busy = enable.isPending || disable.isPending

  const turnOn = () =>
    enable.mutate(undefined, {
      onSuccess: (result) => {
        if (result === 'dismissed') toast(t('Notifications stay off until you allow them.'))
      },
      onError: () => toast.error(t('Could not turn on notifications. Try again.')),
    })
  const turnOff = () => disable.mutate(undefined, { onError: () => toast.error(t('Could not turn off notifications. Try again.')) })
  const sendTest = () =>
    test.mutate(undefined, {
      onSuccess: (sent) => toast(tn(sent, 'Sent to {n1} device', 'Sent to {n1} devices', { n1: sent })),
      onError: () => toast.error(t('Could not send the test notification. Try again.')),
    })

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">{on ? t('Notifications are on for this device.') : t('Notifications are off on this device.')}</p>
      <div className="flex flex-wrap items-center gap-2">
        {on ? (
          <>
            <Button type="button" variant="outline" disabled={test.isPending} onClick={sendTest}>{t('Send a test notification')}</Button>
            <Button type="button" variant="outline" disabled={busy} onClick={turnOff}>{t('Turn off')}</Button>
          </>
        ) : (
          <Button type="button" disabled={busy} onClick={turnOn}>{t('Turn on notifications')}</Button>
        )}
      </div>
    </div>
  )
}

function Devices() {
  const devices = usePushDevices()
  const endpoint = useThisDeviceEndpoint()
  const remove = useRemovePushDevice()
  const list = devices.data ?? []

  return (
    <div className="flex flex-col divide-y">
      {devices.isPending ? <SettingsRow><LoadingText>{t('Loading devices…')}</LoadingText></SettingsRow> : null}
      {devices.isError ? <SettingsRow role="alert">{t('Devices could not be loaded.')} <Button variant="ghost" onClick={() => void devices.refetch()}>{t('Retry')}</Button></SettingsRow> : null}
      {devices.isSuccess && list.length === 0 ? <SettingsRow className="text-sm text-muted-foreground">{t('No device gets notifications yet.')}</SettingsRow> : null}
      {list.map((device) => (
        <SettingsRow key={device.id} className="flex-nowrap">
          <RowIcon>{/Android|iOS|iPadOS/.test(device.label) ? <Smartphone /> : <Monitor />}</RowIcon>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="flex items-center gap-2 text-[0.8125rem] font-medium text-foreground">
              <span className="truncate">{device.label}</span>
              {device.endpoint === endpoint.data ? <Badge>{t('This device')}</Badge> : null}
            </span>
            <span className="text-xs text-muted-foreground/70">{t('Added')} {shortDate(device.created_at)}</span>
          </div>
          <Button
            type="button"
            variant="ghost"
            disabled={remove.isPending}
            onClick={() => remove.mutate(device, { onError: () => toast.error(t('Could not remove {n1}. Try again.', { n1: device.label })) })}
          >
            {t('Remove')}
          </Button>
        </SettingsRow>
      ))}
    </div>
  )
}

function Preferences() {
  const preferences = useNotificationPreferences()
  const save = useSaveNotificationPreferences()
  const current = preferences.data
  const guest = useIsGuest()

  if (preferences.isPending) return <p className="text-sm text-muted-foreground"><LoadingText>{t('Loading…')}</LoadingText></p>
  if (!current) return <p className="text-sm text-muted-foreground" role="alert">{t('Your choices could not be loaded.')} <Button variant="ghost" onClick={() => void preferences.refetch()}>{t('Retry')}</Button></p>

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col divide-y divide-border">
        {PREFERENCES.filter((preference) => !guest || preference.chat).map(({ field, label }) => (
          <div key={field} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
            <span className="text-sm font-medium text-foreground">{label}</span>
            <Switch
              aria-label={label}
              checked={current[field] ?? true}
              onCheckedChange={(checked: boolean) =>
                save.mutate({ ...current, [field]: checked }, { onError: () => toast.error(t('Could not save your choice. Try again.')) })
              }
            />
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{t('Do not disturb turns all of these off. Muted channels never notify.')}</p>
    </div>
  )
}

const AWAY_OPTIONS = lazy(() => (AWAY_MINUTES.map((minutes) => ({ value: String(minutes), label: minutes === 1 ? '1 minute' : t('{n1} minutes', { n1: minutes }) }))))

function OtherDevices() {
  const [minutes, setMinutes] = useAwayMinutes()
  return (
    <FieldGrid>
      <Field>
        <FieldLabel htmlFor="away-minutes" className="items-center gap-1.5">{t('Notify my other devices when this window is out of focus for')} <InfoTip text="Before that, only this device notifies you. A closed or idle CircleAI always notifies your other devices." /></FieldLabel>
        <Select items={AWAY_OPTIONS} value={String(minutes)} onValueChange={(value) => setMinutes(Number(value))}>
          <SelectTrigger id="away-minutes">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {AWAY_OPTIONS.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </Field>
    </FieldGrid>
  )
}

function Sounds() {
  const [settings, setSettings] = useSoundSettings()
  // A preview plays with the sound switch off too: the user is choosing what it would sound like.
  const preview = (kind: 'message' | 'mention') => playSound(kind, { ...settings, enabled: true })

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm font-medium text-foreground">{t('Play a sound')}</span>
        <Switch aria-label={t('Play a sound')} checked={settings.enabled} onCheckedChange={(enabled: boolean) => setSettings({ enabled })} />
      </div>
      <FieldGrid>
        <Field>
          <FieldLabel htmlFor="sound-set">{t('Sound')}</FieldLabel>
          <Select items={SOUND_SETS} value={settings.set} onValueChange={(value) => setSettings({ set: value as SoundSet })}>
            <SelectTrigger id="sound-set">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SOUND_SETS.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel htmlFor="sound-volume">{t('Volume')}</FieldLabel>
          <input
            id="sound-volume"
            type="range"
            className="h-8 touch:h-11 w-full accent-primary"
            min={MIN_VOLUME}
            max={1}
            step={0.05}
            value={settings.volume}
            onChange={(event) => setSettings({ volume: Number(event.target.value) })}
          />
        </Field>
      </FieldGrid>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted-foreground">{t('Preview')}</span>
        <Button type="button" variant="outline" onClick={() => preview('message')}>{t('Message')}</Button>
        <Button type="button" variant="outline" onClick={() => preview('mention')}>{t('Mention')}</Button>
      </div>
    </div>
  )
}

/** Account view: where and about what Orbit notifies the user. */
export function NotificationsPage() {
  return (
    <>
      <SettingsCard title={t('This device')} description={t('Get a notification here when you are not looking at CircleAI.')}>
        <ThisDevice />
      </SettingsCard>
      <SettingsCard title={t('Devices')} flush>
        <Devices />
      </SettingsCard>
      <SettingsCard title={t('Other devices')} description={t('When your phone and other browsers get a notification that this device already shows.')}>
        <OtherDevices />
      </SettingsCard>
      <SettingsCard title={t('Notify me about')} description={t('These apply to all your devices.')}>
        <Preferences />
      </SettingsCard>
      <SettingsCard title={t('Sounds')} description={t('The sound of a new message or mention on this device.')}>
        <Sounds />
      </SettingsCard>
      <CalendarCard />
    </>
  )
}
