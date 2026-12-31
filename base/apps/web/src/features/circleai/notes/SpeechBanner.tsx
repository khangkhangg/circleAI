import { useState } from 'react'
import { Link } from 'react-router'
import { t } from '@/features/circleai/i18n'
import { Banner } from '../components/states'
import { useSpeechDown } from './voice'

let dismissed = false // shortcut: lasts until the page reloads, add storage if it must outlive that

/** Shown on the voice pages when the saved speech model does not answer. Floats over the page, so it never moves the content. */
export function SpeechBanner() {
  const why = useSpeechDown()
  const [, rerender] = useState(0)
  if (why === undefined || dismissed) return null
  return (
    <div className="pointer-events-none fixed right-6 top-16 z-30 max-w-md">
      <div className="pointer-events-auto shadow-float">
        <Banner
          tone="warning"
          action={
            <>
              <Link className="text-primary hover:underline" to="/settings/voice">{t('Open voice settings')}</Link>
              <button type="button" className="ml-3 hover:underline" onClick={() => { dismissed = true; rerender((n) => n + 1) }}>{t('Dismiss')}</button>
            </>
          }
        >
          {t('The speech model did not answer, so new recordings will wait. {why}', { why })}
        </Banner>
      </div>
    </div>
  )
}
