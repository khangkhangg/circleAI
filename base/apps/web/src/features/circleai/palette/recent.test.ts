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
