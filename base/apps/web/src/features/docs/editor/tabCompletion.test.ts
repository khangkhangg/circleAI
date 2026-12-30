import { expect, test } from 'bun:test'
import { completeOnTab, tableCellAt } from './tabCompletion'

function editable(open: boolean) {
  const element = document.createElement('div')
  if (open) {
    element.setAttribute('aria-expanded', 'true')
    element.setAttribute('aria-controls', 'bn-suggestion-menu')
  }
  const keys: string[] = []
  element.addEventListener('keydown', (event) => keys.push(event.key), true)
  element.addEventListener('keydown', completeOnTab(element), true)
  return { element, keys }
}

const tab = (init: KeyboardEventInit = {}) => new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true, ...init })

test('Tab picks the highlighted entry of an open menu (as Enter) and does not indent or move focus', () => {
  const { element, keys } = editable(true)
  const event = tab()
  element.dispatchEvent(event)
  expect(event.defaultPrevented).toBe(true)
  expect(keys).toEqual(['Tab', 'Enter'])
})

test('Tab without an open menu, and Shift+Tab, keep their normal meaning', () => {
  const closed = editable(false)
  const plain = tab()
  closed.element.dispatchEvent(plain)
  expect(plain.defaultPrevented).toBe(false)
  expect(closed.keys).toEqual(['Tab'])

  const open = editable(true)
  const shifted = tab({ shiftKey: true })
  open.element.dispatchEvent(shifted)
  expect(shifted.defaultPrevented).toBe(false)
  expect(open.keys).toEqual(['Tab'])
})

test('the cell is read from the selection when the event target is the editor root', () => {
  const root = document.createElement('div')
  root.innerHTML = '<table><tr><td>a</td><td>b</td></tr></table>'
  const text = root.querySelector('td:last-child')!.firstChild
  expect(tableCellAt(root, { anchorNode: text } as Selection)?.textContent).toBe('b')
  expect(tableCellAt(root, null)).toBeNull()
})

test('tableCellAt finds the first, a middle and the last cell, and null outside a table', () => {
  const root = document.createElement('div')
  root.innerHTML = '<p>intro</p><table><tr><td>a</td><td>b</td><td>c</td></tr><tr><td>d</td><th>e</th><td>f</td></tr></table>'
  const at = (selector: string) => tableCellAt(root, { anchorNode: (root.querySelector(selector) as Element).firstChild } as Selection)
  expect(at('tr:first-child td:first-child')?.textContent).toBe('a')
  expect(at('tr:first-child td:nth-child(2)')?.textContent).toBe('b')
  expect(at('tr:last-child td:last-child')?.textContent).toBe('f')
  expect(at('tr:last-child th')?.textContent).toBe('e')
  expect(at('p')).toBeNull()
  expect(tableCellAt(root, { anchorNode: root } as unknown as Selection)).toBeNull()
})

test('tableCellAt reads an element target when nothing is selected', () => {
  const root = document.createElement('div')
  root.innerHTML = '<table><tr><td><span>x</span></td></tr></table><p>y</p>'
  expect(tableCellAt(root.querySelector('span'), null)?.tagName).toBe('TD')
  expect(tableCellAt(root.querySelector('p'), null)).toBeNull()
})
