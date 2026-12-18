import { expect, test } from 'bun:test'
import { popupOpen } from './popups'

test('only an open popup keeps Escape from closing the panel', () => {
  document.body.innerHTML = '<div role="listbox" data-closed></div>'
  expect(popupOpen()).toBe(false)
  document.body.innerHTML = '<div role="listbox" data-closed></div><div role="menu" data-open></div>'
  expect(popupOpen()).toBe(true)
  document.body.innerHTML = ''
})
