import { expect, test } from 'bun:test'

test('standalone web apps opt into iOS safe-area insets', async () => {
  const html = await Bun.file(new URL('../../../index.html', import.meta.url)).text()
  expect(html).toContain('viewport-fit=cover')
  expect(html).toMatch(/apple-mobile-web-app-capable/)
  expect(html).toMatch(/apple-mobile-web-app-status-bar-style/)
  expect(html).toContain('rel="manifest"')
  const manifest = await Bun.file(new URL('../../../public/manifest.webmanifest', import.meta.url)).json()
  expect(manifest.display).toBe('standalone')
  expect(manifest.scope).toBe('/')
})

test('the app shell fills the webview and only pads the dock in standalone mode', async () => {
  const shell = await Bun.file(new URL('../../features/circleai/shell/ShellFrame.tsx', import.meta.url)).text()
  expect(shell).toContain('pt-safe-top')
  expect(shell).not.toMatch(/100dvh/)
  const css = await Bun.file(new URL('../../index.css', import.meta.url)).text()
  expect(css).toContain('@media (display-mode: standalone)')
  expect(css).toContain('height: var(--app-height, 100vh)')
  const dock = await Bun.file(new URL('./MobileDock.tsx', import.meta.url)).text()
  expect(dock).toContain('min-h-14') // --dock-height (56px)
  expect(dock).toContain('pt-3') // padding-top 12px
  // the dock only extends behind the home indicator when installed (standalone)
  expect(dock).toContain('[@media(display-mode:standalone)]:pb-[env(safe-area-inset-bottom,0px)]')
})

test('the phone dock has no hairline', async () => {
  // the dock carries no border in any state
  const dock = await Bun.file(new URL('./MobileDock.tsx', import.meta.url)).text()
  expect(dock).not.toMatch(/border/)
})
