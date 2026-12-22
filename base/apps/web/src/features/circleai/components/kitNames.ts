import { t } from '@/features/circleai/i18n'

const KIT_NAMES = ['In QA', 'Verified', 'Reopened', 'Bug', 'Sev1', 'Sev2', 'Sev3', 'Sev4', 'Severity', 'Found in build', 'Environment', 'Production', 'Staging', 'Development', 'Test']

/** Shows a Quality kit name in the screen language; any other name is returned as stored. */
export function displayKitName(name: string): string {
  const known = KIT_NAMES.find((item) => item.toLowerCase() === name.trim().toLowerCase())
  return known ? t(known) : name
}
