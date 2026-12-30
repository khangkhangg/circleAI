import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const src = (file: string) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8')

test('phone and touch targets are 44 px and the Work toolbar collapses to one Filters button', () => {
  expect(src('features/circleai/planning/ProjectsPage.tsx')).toContain('touch:min-h-control touch:min-w-control')
  expect(src('features/circleai/components/ItemMenu.tsx')).toContain('touch:size-11')
  expect(src('features/circleai/components/okr.tsx')).not.toContain('gap-1 px-2 py-1 touch:py-0')
  expect(src('features/circleai/work/WorkPage.tsx')).toContain('setFiltersOpen')
  expect(src('features/circleai/work/WorkPage.tsx')).toContain('touch:hidden">M</span>')
  expect(src('components/common/ProfileTrigger.tsx')).toContain('touch:-m-2.5 touch:size-11')
  expect(src('features/docs/components/DocTree.tsx')).toContain('flex h-8 touch:h-11')
  expect(src('features/settings/pages/SettingsLayout.tsx')).toContain('touch:min-h-control')
  expect(src('app/shell/ActivityBell.tsx')).toContain('touch:size-11')
  expect(src('features/circleai/planning/ProjectsPage.tsx')).toContain('@max-2xl:hidden! bg-sunken')
  expect(src('features/docs/components/DocEditor.tsx')).toContain('data-keep-font-size')
  expect(src('features/docs/templates/TemplatePicker.tsx')).toContain('max-sm:min-w-0')
  expect(src('components/common/SearchPicker.tsx')).toContain('max-sm:w-full max-sm:max-w-full')
})

test('UD05 and UD18: Home links and buttons take the touch height, the Home action is full width on a phone', () => {
  const home = src('features/circleai/home/HomePage.tsx')
  expect(home).toContain('touch:min-h-control touch:items-center')
  expect(home).toContain('touch:size-11')
  expect(home).toContain('max-sm:w-full')
})

test('UF32: the Release Build input is the shared 44 px input and its label wraps on a phone', () => {
  expect(src('components/ui/input.tsx')).toContain('h-control')
  const page = src('features/circleai/release/ReleasePage.tsx')
  expect(page).toContain('<Input className="w-30"')
  expect(page).toContain('flex flex-wrap items-center gap-2')
})

test('NF48: the check-in is a full-screen sheet on a phone', () => {
  expect(src('features/circleai/planning/CheckInPage.tsx')).toContain('max-sm:fixed max-sm:inset-0')
})

test('327-346: a check-in card stacks to a column on a phone and its fields take the full width', () => {
  const page = src('features/circleai/planning/CheckInPage.tsx')
  expect(page).toContain('max-sm:flex-col max-sm:items-stretch')
  expect(page).toContain('max-sm:w-full')
})

test('PS-04 to PS-07 and UM14: Home, Roadmap, Objectives and Settings links and buttons take the 44 px touch height', () => {
  const T = 'touch:min-h-11'
  expect(src('features/circleai/work/LoadStrip.tsx')).toContain('max-sm:sr-only')
  expect(src('features/circleai/home/MilestoneEdit.tsx')).toContain(`hover:bg-hover ${T}`)
  const quality = src('features/circleai/home/QualityBlock.tsx')
  expect(quality.match(new RegExp(`hover:underline touch:inline-flex ${T}`, 'g'))).toHaveLength(2)
  expect(src('features/circleai/home/HomePage.tsx').match(new RegExp(`hover:underline touch:inline-flex ${T}`, 'g'))?.length).toBeGreaterThanOrEqual(2)
  expect(src('features/circleai/roadmap/MilestoneList.tsx')).toContain(`hover:underline touch:inline-flex ${T}`)
  expect(src('features/circleai/roadmap/MilestonePanel.tsx')).toContain(`hover:underline touch:inline-flex ${T}`)
  expect(src('features/circleai/planning/ObjectivesPage.tsx')).toContain(`hover:underline touch:inline-flex ${T}`)
  const orbit = src('features/settings/pages/OrbitImportPage.tsx')
  expect(orbit).toContain(`underline-offset-2 touch:inline-flex ${T}`)
  expect(orbit.match(new RegExp(`text-left (text-xs font-semibold )?${T}`, 'g'))).toHaveLength(3)
})

test('RJ17: a phone sheet shows a handle bar that a desktop dialog hides', () => {
  expect(src('components/ui/dialog.tsx')).toContain('data-slot="sheet-handle"')
})

test('RJ18: release scope is a full-height phone sheet with a full-width Save', () => {
  const scope = src('features/circleai/release/ReleaseScope.tsx')
  expect(scope).toContain('className="phone-sheet"')
  expect(scope).toContain('max-sm:w-full')
})

test('PD13: the phone panel header shows Back then the crumb or label', () => {
  expect(src('features/circleai/components/overlays.tsx')).toContain('crumb ?? <span')
})

test('the chat message menu rows are 44 px on touch, the empty Work row uses the data row height, the toolbar wraps', () => {
  expect(src('features/chat/components/messages/MessageMenu.tsx')).toContain('touch:h-control')
  const work = src('features/circleai/work/WorkPage.tsx')
  expect(work).toContain('h-row items-center gap-3 border-b border-border px-3 text-sm text-muted-foreground')
  expect(work).toContain("cn('flex items-center gap-2 py-2', 'flex-wrap')")
})
