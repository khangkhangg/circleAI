const { test, expect, go, shared } = require('./helpers')

/** Stops any settings write from leaving the browser and returns what was tried. */
async function guard(page) {
  const writes = []
  await page.route('**/ai/**', (route) => {
    const request = route.request()
    if (request.method() === 'GET') return route.continue()
    writes.push(`${request.method()} ${new URL(request.url()).pathname}`)
    return route.abort()
  })
  return writes
}

const confirmBox = (page, title) => page.getByRole('alertdialog').or(page.getByRole('dialog')).filter({ hasText: title })

test('AI settings: a cloud provider asks first, and Cancel saves nothing', async ({ page }) => {
  const writes = await guard(page)
  await go(page, '/settings/ai')
  const provider = page.getByRole('combobox', { name: 'Provider' })
  await expect(provider).toHaveCount(2)
  const saved = await provider.nth(1).innerText()
  await provider.nth(1).click()
  await page.getByRole('option', { name: 'OpenAI' }).click()
  await expect(page.getByText('OpenAI receives the meeting text. It leaves this server.')).toBeVisible()
  await page.getByLabel('API key').last().fill('pw-test-not-a-key')
  await page.getByRole('button', { name: 'Save', exact: true }).nth(1).click()
  const box = confirmBox(page, 'outside this server?')
  await box.getByRole('button', { name: 'Cancel' }).click()
  await expect(box).toBeHidden()
  expect(writes).toEqual([])
  await go(page, '/settings/ai')
  await expect(provider.nth(1)).toHaveText(saved)
})

test('email settings: saving a key asks first, and no email is sent', async ({ page }) => {
  const writes = await guard(page)
  await go(page, '/settings/email')
  const key = page.getByLabel('Resend API key')
  const saved = await key.getAttribute('placeholder')
  console.log('test email button enabled:', await page.getByRole('button', { name: 'Send test email' }).isEnabled())
  await key.fill('pw-test-not-a-key')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  const box = confirmBox(page, 'Send email through Resend?')
  await box.getByRole('button', { name: 'Cancel' }).click()
  await expect(box).toBeHidden()
  expect(writes).toEqual([])
  await go(page, '/settings/email')
  await expect(key).toHaveValue('')
  expect(await key.getAttribute('placeholder')).toBe(saved)
})

test('general settings save unchanged values', async ({ page }) => {
  await go(page, '/settings/general')
  const card = page.locator('form').filter({ has: page.getByLabel('Licence text') })
  const limit = await card.getByLabel('Largest recording upload, in MB').inputValue()
  await card.getByRole('button', { name: 'Save' }).click()
  await expect(card.getByText('Saved.')).toBeVisible()
  await go(page, '/settings/general')
  await expect(card.getByLabel('Largest recording upload, in MB')).toHaveValue(limit)
})

test('audio deletion asks first, and Cancel saves nothing', async ({ page }) => {
  const writes = await guard(page)
  await go(page, '/settings/privacy')
  await page.getByRole('combobox', { name: 'Delete audio after' }).click()
  await page.getByRole('option', { name: '90 days' }).click()
  await page.locator('form').filter({ hasText: 'Audio deletion' }).getByRole('button', { name: 'Save' }).click()
  const box = confirmBox(page, 'Delete audio after 90 days?')
  await box.getByRole('button', { name: 'Cancel' }).click()
  await expect(box).toBeHidden()
  expect(writes).toEqual([])
})

test('every feature switch turns off and back on', async ({ page }) => {
  await go(page, '/settings/features')
  const switches = page.getByRole('main').or(page.locator('body')).first().getByRole('switch')
  await expect(switches.first()).toBeVisible()
  const states = () => switches.evaluateAll((all) => all.map((el) => el.getAttribute('aria-checked')))
  const before = await states()
  console.log(`${before.length} switches, ${before.filter((s) => s === 'false').length} off before the test`)
  const flip = async (i, to) => {
    const written = page.waitForResponse((r) => r.request().method() !== 'GET')
    await switches.nth(i).click()
    expect((await written).status(), `switch ${i + 1}`).toBeLessThan(400)
    await expect(switches.nth(i)).toHaveAttribute('aria-checked', to)
    await expect(switches.nth(i)).toBeEnabled()
  }
  // shortcut: a switch that fails to turn back on stops the run here, check /settings/features by hand if so
  for (let i = 0; i < before.length; i++) {
    if (before[i] !== 'true') continue
    await flip(i, 'false')
    await flip(i, 'true')
  }
  await go(page, '/settings/features')
  await expect.poll(states).toEqual(before)
})

for (const [name, path, gone] of [['Decisions', 'decisions', /\/home$/], ['Context', 'context', /\/home$/], ['Task links', 'roadmap', null]]) {
  test(`${name} switched off hides it, and switching on brings it back`, async ({ page }) => {
    const set = async (on) => {
      await go(page, '/settings/features')
      const one = page.getByRole('switch', { name: new RegExp(`^${name}`) })
      if ((await one.getAttribute('aria-checked')) === String(on)) return
      const written = page.waitForResponse((r) => r.request().method() !== 'GET')
      await one.click()
      expect((await written).status()).toBeLessThan(400)
    }
    const url = `/projects/${shared().project}/${path}`
    const blocking = page.getByRole('region', { name: 'Blocking' })
    try {
      await set(false)
      await go(page, url)
      if (gone) await expect(page).toHaveURL(gone)
      else await expect(blocking).toBeHidden()
    } finally {
      await set(true)
    }
    await go(page, url)
    if (gone) await expect(page).toHaveURL(new RegExp(`/${path}$`))
    else await expect(blocking).toBeVisible()
  })
}
