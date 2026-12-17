import { expect, test } from 'bun:test'

// the skip link focuses `main`, so the shell must own exactly one, with the id the link names
test('the shell has one main landmark with id main, and its pages add no second one', async () => {
  const shell = await Bun.file(new URL('./ShellFrame.tsx', import.meta.url)).text()
  expect(shell).toContain('<main id="main"')
  for (const page of ['../templates/TemplatesPage.tsx', '../privacy/PrivacyPage.tsx', '../../chat/pages/ChatPage.tsx']) {
    expect(await Bun.file(new URL(page, import.meta.url)).text()).not.toContain('<main')
  }
})
