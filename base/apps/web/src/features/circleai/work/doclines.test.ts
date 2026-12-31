import { expect, test } from 'bun:test'
import { isPrd, requirementLines } from './doclines'

test('requirements are the list under its heading and nothing after it', () => {
  const doc = 'Goal\nPick a time.\n\n## Requirements\n\n1. Show free slots\n- Show a loading state\n\nOpen questions\n1. Which time?'
  expect(requirementLines(doc).map((line) => line.text)).toEqual(['Show free slots', 'Show a loading state'])
  expect(requirementLines('No list here\n1. step')).toEqual([])
})

test('a doc with Problem and Requirements headings is a PRD (finding 77)', () => {
  expect(isPrd('## Problem\n\n## Goals\n\n## Requirements\n- a')).toBe(true)
  expect(isPrd('## Requirements\n- a')).toBe(false)
})
