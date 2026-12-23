import { t } from '@/features/circleai/i18n'

const KIT_NAMES = ['In QA', 'Verified', 'Reopened', 'Bug', 'Sev1', 'Sev2', 'Sev3', 'Sev4', 'Severity', 'Found in build', 'Environment', 'Production', 'Staging', 'Development', 'Test']

/** Shows a Quality kit name in the screen language; any other name is returned as stored. */
export function displayKitName(name: string): string {
  const known = KIT_NAMES.find((item) => item.toLowerCase() === name.trim().toLowerCase())
  return known ? t(known) : name
}

/** "build 118" and "118" both show as "118", so the chip "Found in build 118" is not doubled. */
export function buildNumber(value: string): string {
  return value.trim().replace(/^build\s+/i, '')
}
