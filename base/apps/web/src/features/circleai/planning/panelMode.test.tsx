import { expect, test } from 'bun:test'
import { renderHook } from '@testing-library/react'
import { panelMode, usePanelMode } from './panelMode'

test('below 1100 px the panel is an overlay, from 1100 px it sits beside the list', () => {
  expect(panelMode(1099)).toBe('overlay')
  expect(panelMode(1100)).toBe('side')
  expect(panelMode(768)).toBe('overlay')
})

test('the hook reads the window width', () => {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1024 })
  expect(renderHook(() => usePanelMode()).result.current).toBe('overlay')
})
