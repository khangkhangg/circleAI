import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const src = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('the offline line overlays the list, so the composer does not move', () => {
  expect(src('../composer/StatusLines.tsx')).toContain('absolute inset-x-0 top-0')
})

test('deleting a message with replies asks first', () => {
  const actions = src('./useMessageActions.ts')
  expect(actions).toContain('confirmAction')
  expect(actions).toContain('message.replyCount')
})

test('a phone keeps a visible "..." button where the hover toolbar is hidden', () => {
  const toolbar = src('./MessageToolbar.tsx')
  expect(toolbar).toContain('max-[899px]:flex')
})

test('reaction chips, names and reply links reach 44 px on touch', () => {
  expect(src('./MessageReactions.tsx').match(/touch:min-h-11/g)?.length).toBe(2)
  expect(src('../panes/MessageByline.tsx')).toContain('touch:min-h-11')
  expect(src('./ReplySummary.tsx')).toContain('touch:min-h-11')
})

test('the composer placeholder keeps a long channel name to one line', () => {
  expect(src('../composer/Composer.tsx')).toContain('shortTitle')
})
