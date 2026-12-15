const { test, expect, go, shared, share } = require('./helpers')

test.describe.configure({ mode: 'serial' })
const stamp = new Date().toISOString().slice(5, 16).replace('T', ' ')
const meeting = `PW test meeting ${stamp}`

function wav(seconds = 2, rate = 16000) {
  const data = Buffer.alloc(seconds * rate * 2)
  for (let i = 0; i < data.length / 2; i++) data.writeInt16LE(Math.round(3000 * Math.sin(i * 440 * 2 * Math.PI / rate)), i * 2)
  const head = Buffer.alloc(44)
  head.write('RIFF', 0); head.writeUInt32LE(36 + data.length, 4); head.write('WAVEfmt ', 8)
  head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22)
  head.writeUInt32LE(rate, 24); head.writeUInt32LE(rate * 2, 28); head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34)
  head.write('data', 36); head.writeUInt32LE(data.length, 40)
  return Buffer.concat([head, data])
}

test('new project', async ({ page }) => {
  const name = `PW test ${stamp}`
  await go(page, '/projects/new')
  await page.getByLabel('Project name').fill(name)
  await page.getByRole('radio').nth(1).click()
  await page.getByRole('button', { name: 'Create project' }).click()
  await page.waitForURL(/\/projects\/[^/]+\/home/, { timeout: 120_000 })
  share({ project: page.url().match(/projects\/([^/]+)/)[1], projectName: name })
})

test('upload a wav and confirm speakers', async ({ page }) => {
  await go(page, `/notes/upload?project=${shared().project}`)
  await page.locator('input[type=file]').setInputFiles({ name: 'pw-test.wav', mimeType: 'audio/wav', buffer: wav() })
  await page.getByLabel('Title').fill(meeting)
  await page.getByRole('checkbox').click()
  await page.getByRole('button', { name: 'Upload and process' }).click()
  await page.waitForURL(/\/notes\/(?!upload)[^/?]+/, { timeout: 120_000 })
  share({ note: new URL(page.url()).pathname, meeting })
  await expect(page.getByRole('heading', { name: 'Who spoke?' })).toBeVisible({ timeout: 300_000 })
  const voices = page.getByRole('group').filter({ has: page.getByRole('button', { name: 'Someone else' }) })
  const count = await voices.count()
  expect(count).toBeGreaterThan(0)
  const labels = []
  for (let i = 0; i < count; i++) labels.push(await voices.nth(i).getAttribute('aria-label'))
  for (const [i, label] of labels.entries()) {
    const voice = page.getByRole('group', { name: label, exact: true })
    await voice.getByRole('button', { name: 'Someone else' }).click()
    await voice.getByLabel('Name of the speaker').fill(`PW test voice ${i + 1}`)
    await voice.getByLabel('Name of the speaker').press('Enter')
  }
  await page.getByRole('button', { name: 'Confirm names' }).click()
  // Confirmed: the list is gone, "Change names" sits in the top bar and the entered names show in the transcript.
  await expect(page.getByRole('heading', { name: 'Who spoke?' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Change names' })).toBeVisible()
  await expect(page.getByText('PW test voice 1').first()).toBeVisible()
  const waiting = page.locator('a[href^="/inbox/"]')
  await expect(waiting.first()).toBeVisible()
  share({ proposals: await waiting.evaluateAll((links) => links.map((a) => a.getAttribute('href'))) })
})

const proposal = async (page, index) => {
  const href = shared().proposals?.[index]
  expect(href, `proposal ${index + 1} of this meeting`).toBeTruthy()
  await go(page, href)
  return page.getByRole('region', { name: 'Proposed task' })
}

test('accept a proposal', async ({ page }) => {
  const box = await proposal(page, 0)
  share({ accepted: await page.getByRole('heading', { level: 1 }).innerText() })
  await box.getByRole('button', { name: /^Accept (task|change)$/ }).click()
  await expect(box).toBeHidden()
  await page.reload()
  await expect(page.getByText('Accepted', { exact: true }).first()).toBeVisible()
})

test('edit a proposal, then accept it', async ({ page }) => {
  const box = await proposal(page, 1)
  const title = `PW test edited ${stamp}`
  await box.getByRole('button', { name: 'Edit', exact: true }).click()
  await box.getByLabel('Title').fill(title)
  await box.getByRole('button', { name: /^Accept (task|change)$/ }).click()
  await expect(box).toBeHidden()
  await page.reload()
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
})

test('decline a proposal', async ({ page }) => {
  const box = await proposal(page, 2)
  await box.getByRole('button', { name: 'Decline', exact: true }).click()
  await box.getByLabel('Reason (optional)').fill('PW test reason')
  await box.getByRole('button', { name: 'Decline', exact: true }).click()
  await expect(box).toBeHidden()
  await page.reload()
  await expect(page.getByText('Declined', { exact: true }).first()).toBeVisible()
})

test('undo an accepted proposal', async ({ page }) => {
  await go(page, '/inbox?tab=applied')
  const mine = page.locator('section').filter({ hasText: shared().meeting })
  const row = mine.locator('div').filter({ hasText: shared().accepted }).filter({ has: page.getByRole('button', { name: 'Undo' }) }).last()
  await row.getByRole('button', { name: 'Undo' }).click()
  await expect(mine.getByRole('button', { name: 'Restore' }).first()).toBeVisible()
})
