import { afterEach, beforeEach, expect, test } from 'bun:test'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { emojibaseResponse } from '@/test/emojibase'
import { EmojiPicker } from './EmojiPicker'

const realFetch = globalThis.fetch

beforeEach(() => {
  globalThis.fetch = (async (input: RequestInfo | URL) => emojibaseResponse(input) ?? new Response(null, { status: 404 })) as typeof fetch
})

afterEach(() => {
  globalThis.fetch = realFetch
})

test('a click on an emoji gives its character', async () => {
  const picked: string[] = []
  const view = render(<EmojiPicker onPick={(emoji) => picked.push(emoji)} />)
  await userEvent.click(await view.findByRole('gridcell', { name: 'Grinning face' }, { timeout: 4000 }))
  expect(picked).toEqual(['😀'])
})

test('searching thumbs lists thumbs up before thumbs down', async () => {
  const view = render(<EmojiPicker onPick={() => {}} />)
  await userEvent.type(await view.findByRole('combobox', { name: 'Search emoji' }).catch(() => view.getByLabelText('Search emoji')), 'thumbs')
  await view.findByRole('gridcell', { name: /thumbs down/i }, { timeout: 4000 })
  const names = view.getAllByRole('gridcell').map((cell) => cell.getAttribute('aria-label'))
  expect(names.findIndex((n) => /thumbs up/i.test(n ?? ''))).toBeLessThan(names.findIndex((n) => /thumbs down/i.test(n ?? '')))
})
