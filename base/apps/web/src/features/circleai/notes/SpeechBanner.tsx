import { Link } from 'react-router'
import { t } from '@/features/circleai/i18n'
import { Banner } from '../components/states'
import { useSpeechDown } from './voice'

/** Shown on the voice pages when the saved speech model does not answer. */
export function SpeechBanner() {
  const why = useSpeechDown()
  if (why === undefined) return null
  return (
    <Banner tone="warning" action={<Link className="text-primary hover:underline" to="/settings/voice">{t('Open voice settings')}</Link>}>
      {t('The speech model did not answer, so new recordings will wait. {why}', { why })}
    </Banner>
  )
}
