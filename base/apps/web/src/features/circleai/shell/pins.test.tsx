import { beforeEach, expect, spyOn, test } from 'bun:test'
import { act, render, renderHook, screen } from '@testing-library/react'
import { Toaster } from 'sonner'
import { PIN_LIMIT, usePinnedProjects } from './pins'

const named = (ids: string[]) => ids.map((id) => ({ id, name: `Project ${id}` }))
const all = named(['a', 'b', 'c', 'd', 'e', 'f'])
const ids = all.map((item) => item.id)

beforeEach(() => localStorage.clear())

test('pins keep per workspace, and the 6th is refused', () => {
  const view = renderHook(() => usePinnedProjects('w1', 'u1', all))
  for (const id of ids) act(() => view.result.current.toggle(id))
  expect(view.result.current.pinned).toEqual(ids.slice(0, PIN_LIMIT))
  act(() => view.result.current.toggle('a'))
  expect(view.result.current.pinned).toEqual(ids.slice(1, PIN_LIMIT))
  expect(renderHook(() => usePinnedProjects('w2', 'u1', all)).result.current.pinned).toEqual([])
})

test('the toast for the 6th pin names the five pinned projects', async () => {
  render(<Toaster />)
  const view = renderHook(() => usePinnedProjects('w1', 'u1', all))
  for (const id of ids) act(() => view.result.current.toggle(id))
  expect(await screen.findByText('5 projects pinned. Unpin one first.')).toBeTruthy()
  expect(screen.getByText('Project a, Project b, Project c, Project d, Project e')).toBeTruthy()
})

test('a removed project drops its pin', () => {
  const view = renderHook(({ list }) => usePinnedProjects('w1', 'u1', list), { initialProps: { list: all } })
  act(() => view.result.current.toggle('b'))
  view.rerender({ list: named(['a']) })
  expect(view.result.current.pinned).toEqual([])
})

test('a pin made while the project list is still empty keeps the earlier pins', () => {
  localStorage.setItem('circleai.pins.u1.w1', JSON.stringify(['a']))
  const view = renderHook(({ list }) => usePinnedProjects('w1', 'u1', list), { initialProps: { list: [] as ReturnType<typeof named> } })
  act(() => view.result.current.toggle('b'))
  view.rerender({ list: named(['a', 'b']) })
  expect(view.result.current.pinned).toEqual(['a', 'b'])
})

test('no user id means toggle does nothing', () => {
  const view = renderHook(() => usePinnedProjects('w1', '', all))
  act(() => view.result.current.toggle('a'))
  expect(localStorage.length).toBe(0)
})

test('full or blocked storage does not throw', () => {
  const get = spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('blocked')
  })
  const set = spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('full')
  })
  const view = renderHook(() => usePinnedProjects('w1', 'u1', all))
  expect(view.result.current.pinned).toEqual([])
  expect(() => act(() => view.result.current.toggle('a'))).not.toThrow()
  get.mockRestore()
  set.mockRestore()
})

test('duplicate stored ids count once', () => {
  localStorage.setItem('circleai.pins.u1.w1', JSON.stringify(['a', 'a', 'b']))
  const view = renderHook(() => usePinnedProjects('w1', 'u1', all))
  expect(view.result.current.pinned).toEqual(['a', 'b'])
})
