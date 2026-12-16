import { afterEach, expect, test } from 'bun:test'
import { applyMotion, readMotion, setMotion } from './motion'

afterEach(() => {
  localStorage.clear()
  applyMotion('system')
})

test('Reduce motion defaults to the system, and On and Off set a class on the page', () => {
  expect(readMotion()).toBe('system')
  setMotion('on')
  expect(document.documentElement.classList.contains('reduce-motion')).toBe(true)
  expect(readMotion()).toBe('on')
  setMotion('off')
  expect(document.documentElement.classList.contains('reduce-motion')).toBe(false)
  expect(document.documentElement.classList.contains('motion-ok')).toBe(true)
  setMotion('system')
  expect(localStorage.getItem('circleai.motion')).toBeNull()
  expect(document.documentElement.className).toBe('')
})
