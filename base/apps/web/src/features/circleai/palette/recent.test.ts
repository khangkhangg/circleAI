import { afterEach, expect, test } from 'bun:test'
import { readRecent, rememberRecent } from './recent'

afterEach(() => localStorage.clear())

test('recent places are newest first, one per place, five at most, and kept per workspace', () => {
  for (const n of [1, 2, 3, 4, 5, 6]) rememberRecent('w1', { id: `r${n}`, title: `Place ${n}`, to: `/p/${n}` })
  rememberRecent('w1', { id: 'again', title: 'Place 3 again', to: '/p/3' })
  expect(readRecent('w1').map((item) => item.to)).toEqual(['/p/3', '/p/6', '/p/5', '/p/4', '/p/2'])
  expect(readRecent('w2')).toEqual([])
})

test('a broken stored list reads as empty', () => {
  localStorage.setItem('circleai.palette.recent.w1', '{oops')
  expect(readRecent('w1')).toEqual([])
})

test('the same place never shows twice, whether it came back under another path or id', () => {
  rememberRecent('w1', { id: 'a', title: 'Plan', meta: 'Doc', to: '/docs/a' })
  rememberRecent('w1', { id: 'a', title: 'Plan', meta: 'Doc', to: '/docs/a?x=1' })
  rememberRecent('w1', { id: 'b', title: 'Plan', meta: 'Doc', to: '/docs/b' })
  expect(readRecent('w1').map((item) => item.to)).toEqual(['/docs/b'])
  localStorage.setItem('circleai.palette.recent.w1', JSON.stringify([
    { id: 'x', title: 'One', to: '/p/1' },
    { id: 'x', title: 'One', to: '/p/1?task=1' },
    { id: 'y', title: 'Two', to: '/p/2' },
  ]))
  expect(readRecent('w1').map((item) => item.to)).toEqual(['/p/1', '/p/2'])
})
