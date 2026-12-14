const { chromium } = require('@playwright/test')
const { signIn } = require('./helpers')

module.exports = async (config) => {
  const { baseURL, storageState, launchOptions } = config.projects[0].use
  const browser = await chromium.launch(launchOptions)
  const page = await browser.newPage({ baseURL })
  await signIn(page)
  await page.context().storageState({ path: storageState })
  await browser.close()
}
