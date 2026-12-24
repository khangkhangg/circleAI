import { expect, test } from 'bun:test'
import { render, screen } from '@testing-library/react'
import { SettingsCard } from './SettingsCard'

test('a settings card has a border, no shadow, and a 14/600 title that is not underlined (UE14)', () => {
  const { container } = render(<SettingsCard title="Members" description="Who is in"><p>x</p></SettingsCard>)
  const card = container.querySelector('section')!
  expect(card.className).toContain('border-border')
  expect(card.className).not.toContain('shadow')
  const title = screen.getByText('Members')
  expect(title.className).toContain('font-semibold')
  expect(title.className).not.toContain('underline')
})
