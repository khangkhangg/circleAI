import { describe, expect, mock, test } from 'bun:test'
import { fireEvent, render, screen } from '@testing-library/react'
import { UnderlineTabs } from './UnderlineTabs'

const tabs = [['a', 'Alpha'], ['b', 'Beta']] as const

describe('UnderlineTabs', () => {
  test('tab kind marks the selected tab and reports a click', () => {
    const onChange = mock(() => {})
    render(<UnderlineTabs label="Views" tabs={tabs} value="a" onChange={onChange} />)
    expect(screen.getByRole('tab', { name: 'Alpha' }).getAttribute('aria-selected')).toBe('true')
    fireEvent.click(screen.getByRole('tab', { name: 'Beta' }))
    expect(onChange).toHaveBeenCalledWith('b')
  })
  test('toggle kind uses pressed buttons with the shared focus ring and no box', () => {
    render(<UnderlineTabs kind="toggle" label="Range" tabs={tabs} value="b" onChange={() => {}} />)
    const beta = screen.getByRole('button', { name: 'Beta' })
    expect(beta.getAttribute('aria-pressed')).toBe('true')
    expect(beta.className).toContain('focus-visible:shadow-focus')
    expect(beta.className).not.toContain('rounded')
  })
})
