import { expect, test } from 'bun:test'
import { axis, behindPill, thin, fitZoom, frame, months, periodStart, place } from './timeline'

test('the track starts with the period and opens at the widest step that fits', () => {
  expect(periodStart('2026-Q4')).toBe('2026-10-01')
  expect(periodStart('2027')).toBe('2027-01-01')
  expect(fitZoom(['2026-12-11', '2027-02-12'], '2026-10-01')).toBe('quarter')
  expect(fitZoom(['2027-08-01'], '2026-10-01')).toBe('year')
  expect(place('2026-09-01', '2026-10-01', 49)).toBe(0)
  expect(months('2026-10-01', 182).map((month) => month.name)).toEqual(['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'])
})

test('the quarter header names both quarters above their months', () => {
  const { top, bottom, grid } = axis('2026-10-01', 182, 'quarter')
  expect([top.map((item) => item.name), bottom.length, grid.length]).toEqual([['Q4 2026', 'Q1 2027'], 6, 26])
})

test('month zoom shows the days around today, and a longer zoom grows to hold the last date', () => {
  expect(frame('2026-10-01', 'month', '2026-12-14', [])).toEqual({ start: '2026-11-28', days: 49 })
  expect(frame('2027-01-01', 'month', '2026-12-14', [])).toEqual({ start: '2027-01-01', days: 49 })
  expect(frame('2026-10-01', 'quarter', '2026-12-14', ['2027-02-12'])).toEqual({ start: '2026-10-01', days: 182 })
  expect(frame('2026-10-01', 'quarter', '2026-12-14', ['2027-07-02']).days).toBe(343)
})

test('month labels are not crowded, and none sits in the last 7 percent', () => {
  // 28 Nov opens the window, so the Nov label stands 3 days before Dec
  const { top, bottom } = axis('2026-11-28', 49, 'month')
  expect(top.map((item) => item.name)).toEqual(['Dec', 'Jan'])
  expect(Math.max(...bottom.map((item) => item.at))).toBeLessThan(93)
})

test('a month name close left of the Today pill is hidden, by pixels not percent', () => {
  expect(behindPill(48, 50, 1000)).toBe(true)
  expect(behindPill(40, 50, 450)).toBe(true)
  expect(behindPill(40, 50, 1000)).toBe(false)
  expect(behindPill(60, 50, 1000)).toBe(false)
})

test('a label that would run into the next one is dropped', () => {
  const months = ['Oct', 'Nov', 'Dec', 'Jan'].map((name, index) => ({ name, at: index * 8 }))
  expect(thin(months, 1000).map((item) => item.name)).toEqual(['Oct', 'Nov', 'Dec', 'Jan'])
  expect(thin(months, 200).map((item) => item.name)).toEqual(['Oct', 'Dec'])
})
