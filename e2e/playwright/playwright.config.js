const os = require('os')
const fs = require('fs')
const path = require('path')
const { defineConfig } = require('@playwright/test')

// state and results stay outside the repo because they hold the session cookie
const tmp = path.join(os.tmpdir(), 'circleai-pw')

// shortcut: uses the newest cached headless shell because the installed Playwright wants one that is not cached, drop when they match
const cache = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright')
const shell = fs.existsSync(cache) && fs.readdirSync(cache).filter((n) => n.startsWith('chromium_headless_shell-')).sort().pop()
const launchOptions = shell ? { executablePath: path.join(cache, shell, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe') } : {}

module.exports = defineConfig({
  testDir: __dirname,
  outputDir: path.join(tmp, 'results'),
  globalSetup: './global-setup.js',
  workers: 1,
  timeout: 900_000,
  expect: { timeout: 120_000 },
  reporter: [['list']],
  use: {
    launchOptions,
    baseURL: process.env.PW_BASE || 'http://localhost:5275',
    storageState: path.join(tmp, 'state.json'),
    viewport: { width: 1440, height: 900 },
    actionTimeout: 120_000,
    navigationTimeout: 120_000,
    screenshot: 'only-on-failure',
  },
})
