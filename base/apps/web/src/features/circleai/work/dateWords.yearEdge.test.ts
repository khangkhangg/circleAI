import { afterEach, expect, setSystemTime, test } from 'bun:test'
import { parseDay, yearNote } from './dateWords'

afterEach(() => setSystemTime())

test('typed dates move to next year once they have passed', () => {
	const today = new Date(2026, 11, 30)
	expect(parseDay('jan 1', today)).toBe('2027-01-01')
	expect(parseDay('dec 31', today)).toBe('2026-12-31')
	expect(parseDay('12/30', today)).toBe('2026-12-30')
	expect(parseDay('12/29', today)).toBe('2027-12-29')
})

test('relative words and weekdays cross the new year', () => {
	const eve = new Date(2026, 11, 31)
	expect(parseDay('tomorrow', eve)).toBe('2027-01-01')
	expect(parseDay('next week', eve)).toBe('2027-01-07')
	expect(parseDay('in 2 days', eve)).toBe('2027-01-02')
	expect(parseDay('fri', eve)).toBe('2027-01-01')
	expect(parseDay('mon', eve)).toBe('2027-01-04')
	expect(parseDay('fri', new Date(2027, 0, 1))).toBe('2027-01-08')
})

test('a leap day never turns into 1 March', () => {
	expect(parseDay('feb 29', new Date(2028, 2, 5))).toBeNull()
	expect(parseDay('feb 29', new Date(2028, 0, 5))).toBe('2028-02-29')
	expect(parseDay('feb 29', new Date(2026, 11, 30))).toBeNull()
})

test('the year note names next year only', () => {
	const today = new Date(2026, 11, 30)
	expect(yearNote('2026-12-31', today)).toBe('')
	expect(yearNote('2027-01-01', today)).toContain('2027')
})
