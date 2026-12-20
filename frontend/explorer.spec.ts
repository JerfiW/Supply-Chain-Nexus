import { AxeBuilder } from '@axe-core/playwright'
import { test, expect, type Page } from '@playwright/test'
for (const width of [1440, 375]) {
  test('explorer at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 })
    await page.goto('http://127.0.0.1:5174/Supply-Chain-Nexus/')
    await page.getByLabel('Find a country or territory').selectOption({ label: 'Germany' })
    await expect(page.locator('.active')).toHaveCount(1)
    await expect(page.locator('output')).toContainText('DEU')
    await page.getByLabel('Zoom in').click()
    await expect(page.getByLabel('Zoom out')).toBeEnabled()
    await page.getByText('Methodology').click()
    const fresh = page.getByRole('region', { name: 'Data freshness' })
    await expect(fresh).toContainText('World Bank WDI')
    await expect(fresh).toContainText('2024 merchandise figures are provisional')
    await expect(fresh).toContainText('Modelled industry estimates')
    await expect(fresh.getByRole('link')).toHaveAttribute('href', /Nexus\/actions$/)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
    await page.getByText(/Back to explorer/).click()
    await expect(page.locator('h1')).toHaveText('Germany')
    await page.getByRole('button', { name: 'Reset view' }).click()
    await expect(page.locator('.active')).toHaveCount(0)
    const select = page.getByLabel('Find a country or territory')
    await expect(select.locator('option')).toHaveCount(241)
    await select.selectOption({ label: 'Singapore' })
    await expect(page.locator('output')).toContainText('No separate polygon')
    await expect(page.locator('.active')).toHaveCount(0)
    await select.selectOption({ label: 'Taiwan' })
    await expect(page.locator('output')).toContainText('No matching economy')
    await select.selectOption({ label: 'Kosovo' })
    await expect(page.locator('output')).toContainText('XKX')
    await expect(page.locator('.active')).toHaveCount(1)
    await select.selectOption({ label: 'Mayotte (Overseas France)' })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  })
}

test('a missing economy file leaves the map usable', async ({ page }) => {
  await page.route('**/data/economies.json', (route) => route.abort())
  await page.goto('http://127.0.0.1:5174/Supply-Chain-Nexus/')
  await page.getByLabel('Find a country or territory').selectOption({ label: 'France' })
  await expect(page.getByRole('alert')).toContainText('Directory unavailable')
  await expect(page.locator('.active')).toHaveCount(1)
})

const root = 'http://127.0.0.1:5174/Supply-Chain-Nexus/'
const select = (p: Page, label: string, value: string) =>
  p.getByRole('combobox', { name: label, exact: true }).selectOption(value)
async function open(page: Page) {
  await page.goto(root + '?area=Germany')
  await expect(page.getByTestId('primary')).toHaveText('79.05%')
}

test('World Bank denominators, comparison, missingness and URL replay', async ({ page }) => {
  await open(page)
  await select(page, 'Indicator', 'exportsPct')
  await expect(page.getByTestId('primary')).toHaveText('41.31%')
  await select(page, 'Indicator', 'importsPct')
  await expect(page.getByTestId('primary')).toHaveText('37.74%')
  await select(page, 'Indicator', 'goodsTradePct')
  await expect(page.getByTestId('primary')).toHaveText('65.09%')
  await select(page, 'Compare with', '2022')
  await expect(page.getByTestId('change')).toHaveText('Δ -12.10 pp')
  await page.reload()
  await expect(page.getByTestId('change')).toHaveText('Δ -12.10 pp')
  await select(page, 'Indicator', 'tradePct')
  await select(page, 'Year', '1960')
  await expect(page.getByTestId('primary')).toHaveText('Unavailable')
  await expect(page.getByTestId('change')).toContainText('Unavailable')
  await expect(page.locator('.partners')).toContainText('2022–2024 only')
  await select(page, 'Indicator', 'geography')
  await expect(page.locator('.legend')).toHaveCount(0)
})

test('BACI shares, concentration, flow direction and restricted periods', async ({ page }) => {
  const resources: string[] = []
  page.on('request', (r) => resources.push(r.url()))
  await open(page)
  await select(page, 'Year', '2025')
  await expect(page.getByTestId('primary')).toHaveText('77.97%')
  await select(page, 'Indicator', 'supplierHhi')
  await expect(page.getByTestId('primary')).toHaveText('0.0466')
  await expect(page.getByRole('combobox', { name: 'Year', exact: true }).locator('option')).toHaveText([
    '2024',
    '2023',
    '2022',
  ])
  await page.getByRole('button', { name: 'Exports', exact: true }).click()
  await expect(page.getByTestId('primary')).toHaveText('0.0435')
  await select(page, 'Indicator', 'from')
  await expect(page.getByTestId('primary')).toHaveText('11.11%')
  await expect(page.locator('.equation')).toContainText('149,480,011,357 / 1,345,366,379,845 USD')
  await page.getByText('Trade links').click()
  await expect(page.locator('.linkNote')).toContainText('1/1 links')
  await expect(page.locator('[marker-end]')).toHaveCount(1)
  await page.getByRole('button', { name: 'Exports', exact: true }).click()
  await expect(page.getByTestId('primary')).toHaveText('5.81%')
  await expect(page.locator('.equation')).toContainText('90,179,531,116 / 1,553,266,741,115 USD')
  await select(page, 'Compare with', '2022')
  await expect(page.getByTestId('change')).toHaveText('Δ -1.11 pp')
  await select(page, 'Destination', 'DEU')
  await expect(page.getByTestId('primary')).toHaveText('Unavailable')
  await expect(page.locator('.notice')).toContainText('itself')
  expect(resources.filter((r) => /\/(flows|hhi)-2025/.test(r))).toEqual([])
  expect(resources.filter((r) => r.includes('/data/')).every((r) => r.startsWith(root))).toBeTruthy()
})

test('select directly, hover and search an economy outside the geometry', async ({ page }) => {
  await open(page)
  const brazil = page.locator('[data-name="Brazil"]')
  await brazil.hover()
  await expect(page.getByRole('tooltip')).toContainText('Brazil')
  await expect(page.getByRole('tooltip')).toContainText('2024')
  await brazil.click()
  await expect(page.locator('h1')).toHaveText('Brazil')
  const search = page.getByRole('searchbox')
  await search.fill('SGP')
  await search.press('Enter')
  await expect(page.getByTestId('primary')).toHaveText('313.30%')
  await expect(page.locator('output')).toContainText('No separate polygon')
  await page.getByText('Trade links').click()
  await expect(page.locator('.linkNote')).toContainText('0/5')
  await page.locator('.partner').first().click()
  await expect(page.locator('.equation')).toContainText('Singapore')
})

test('reject damaged data and recover on retry', async ({ page }) => {
  await page.route('**/wdi-2024.json', (r) => r.fulfill({ json: { DEU: [0] } }), { times: 1 })
  await page.goto(root + '?area=Germany')
  await expect(page.getByRole('alert')).toContainText('World Bank 2024')
  await page.getByText('Retry').click()
  await expect(page.getByTestId('primary')).toHaveText('79.05%')
})

test('MapLibre renders a local interactive layer and returns to flat', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await open(page)
  await page.getByRole('button', { name: 'Globe' }).click()
  await expect(page.locator('.globe[data-ready="true"]')).toBeVisible({ timeout: 12000 })
  await expect(page.locator('.maplibregl-canvas')).toBeVisible()
  await expect(async () => {
    await page.locator('.maplibregl-canvas').hover()
    await expect(page.getByRole('tooltip')).toContainText('Germany', { timeout: 500 })
  }).toPass({ timeout: 6000 })
  await page.getByRole('button', { name: 'Flat' }).click()
  await expect(page.locator('.atlas')).toBeVisible()
  expect(errors).toEqual([])
})

for (const width of [1440, 375]) {
  test('accessibility and bilateral layout ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 })
    await open(page)
    await select(page, 'Indicator', 'from')
    await select(page, 'Compare with', '2023')
    await expect(page.getByTestId('change')).toHaveText('Δ +0.40 pp')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    expect(result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
  })
}

test('true zero is different from a missing observation', async ({ page }) => {
  await open(page)
  await select(page, 'Indicator', 'goodsExportsPct')
  await select(page, 'Year', '2025')
  const directory = page.getByLabel('Find a country or territory')
  await directory.selectOption('Tuvalu')
  await expect(page.getByTestId('primary')).toHaveText('0.00%')
  await directory.selectOption('Kosovo')
  await expect(page.getByTestId('primary')).toHaveText('Unavailable')
  await select(page, 'Indicator', 'supplierHhi')
  await directory.selectOption('Mayotte (Overseas France)')
  await expect(page.locator('.notice')).toContainText('no separate BACI flows')
})

test('slow historical requests cannot replace a later selection', async ({ page }) => {
  await open(page)
  let resume!: () => void
  const wait = new Promise<void>((resolve) => {
    resume = resolve
  })
  await page.route('**/wdi-1995.json', async (r) => {
    await wait
    await r.continue()
  })
  const started = page.waitForRequest('**/wdi-1995.json')
  await select(page, 'Year', '1995')
  await started
  await expect(page.locator('.mapHead')).toContainText('Loading observations')
  await select(page, 'Year', '2025')
  await expect(page.getByTestId('primary')).toHaveText('77.97%')
  const finished = page.waitForResponse('**/wdi-1995.json')
  resume()
  await finished
  await expect(page.getByTestId('primary')).toHaveText('77.97%')
})

test('flat map can be panned by keyboard and pointer', async ({ page }) => {
  await open(page)
  await page.getByLabel('Zoom in').click()
  const map = page.locator('.atlas')
  const before = await map.getAttribute('viewBox')
  await map.press('ArrowLeft')
  const moved = await map.getAttribute('viewBox')
  expect(moved).not.toBe(before)
  const box = (await map.boundingBox())!
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x - 60, y, { steps: 4 })
  await page.mouse.up()
  expect(await map.getAttribute('viewBox')).not.toBe(moved)
  await expect(page.locator('h1')).toHaveText('Germany')
})


test('globe chunk failure preserves the flat explorer', async ({ page }) => {
  await page.route(/\/(Globe-[^/]+\.js|Globe\.tsx)(\?.*)?$/, (route) => route.abort())
  await open(page)
  await page.getByRole('button', { name: 'Globe' }).click()
  await expect(page.locator('.fallback')).toContainText('Globe unavailable')
  await expect(page.locator('.atlas')).toBeVisible()
  await expect(page.getByTestId('primary')).toHaveText('79.05%')
})
