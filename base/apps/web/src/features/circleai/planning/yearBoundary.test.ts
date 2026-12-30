import { afterEach, expect, setSystemTime, test } from 'bun:test'
import { axis, fitZoom, frame, months, periodStart, place } from './timeline'
import { currentPeriod, nextPeriod, periodOf, periods, periodsFor, scaleOf } from './words'

afterEach(() => setSystemTime())

test('periods roll to 2027-Q1 on the last night and the first morning of the year', () => {
	setSystemTime(new Date(2026, 11, 31, 23, 59))
	expect(currentPeriod(new Date())).toBe('2026-Q4')
	expect(periods(new Date())).toEqual(['2026-Q3', '2026-Q4', '2027-Q1', '2026', '2027'])
	setSystemTime(new Date(2027, 0, 1, 0, 0))
	expect(currentPeriod(new Date())).toBe('2027-Q1')
	expect(periods(new Date())).toEqual(['2026-Q4', '2027-Q1', '2027-Q2', '2027', '2028'])
	setSystemTime(new Date(2027, 0, 4))
	expect(periodOf('quarter', new Date())).toBe('2027-Q1')
	expect(periodOf('year', new Date())).toBe('2027')
})

test('month menu and next period cross December', () => {
	expect(periodsFor('month', new Date(2026, 11, 31))).toEqual(['2026-11', '2026-12', '2027-01'])
	expect(periodsFor('month', new Date(2027, 0, 1))).toEqual(['2026-12', '2027-01', '2027-02'])
	expect(nextPeriod('2026-Q4')).toBe('2027-Q1')
	expect(nextPeriod('2026')).toBe('2027')
	expect(scaleOf('2027-01')).toBe('month')
})

test('a period starts on its first day, months and years too', () => {
	expect(periodStart('2026-Q4')).toBe('2026-10-01')
	expect(periodStart('2027-Q1')).toBe('2027-01-01')
	expect(periodStart('2027')).toBe('2027-01-01')
	expect(periodStart('2026-12')).toBe('2026-12-01')
})

test('day counts cross the new year and a leap day', () => {
	expect(place('2027-01-01', '2026-12-31', 10)).toBe(10)
	expect(place('2028-03-01', '2028-02-28', 100)).toBe(2)
	expect(place('2027-01-01', '2026-10-01', 92)).toBe(100)
	expect(fitZoom(['2027-01-01'], '2026-12-31')).toBe('month')
	expect(frame('2026-12-01', 'month', '2027-01-04', []).days).toBeGreaterThan(0)
})

test('headers name Q1 2027 once and list weeks from the first Monday', () => {
	const out = axis('2026-12-01', 120, 'quarter')
	expect(out.top.map((item) => item.name)).toEqual(['Q4 2026', 'Q1 2027'])
	const weeks = axis('2026-12-28', 14, 'month').bottom.map((item) => item.name)
	expect(weeks).toEqual(['28', '4'])
	expect(months('2026-12-15', 40).map((item) => item.name.length > 0)).toEqual([true, true])
})
