import { readFile } from 'node:fs/promises'
import { AxeBuilder } from '@axe-core/playwright'
import { test, expect, type Page } from '@playwright/test'
const root = 'http://127.0.0.1:5174/Supply-Chain-Nexus/'
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
async function open(p: Page) {
  await p.goto(root + '?area=Germany')
  await button(p, 'Full country profile').click()
  await expect(p.locator('.history .readout')).toContainText('79.05%')
}
async function search(p: Page, query: string) {
  const input = p.getByRole('searchbox')
  await input.fill(query)
  await input.press('Enter')
}
async function layout(p: Page, width: number) {
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  const result = await new AxeBuilder({ page: p })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
}
async function csv(p: Page, name: RegExp) {
  const done = p.waitForEvent('download')
  await p.getByRole('button', { name }).click()
  return readFile(await (await done).path(), 'utf8')
}

for (const width of [1440, 375]) {
  test('map to profile and same-year comparison at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 })
    await page.goto(root)
    await page.locator('[data-name="Brazil"]').click()
    await button(page, 'Full country profile').click()
    await expect(page.getByRole('heading', { name: 'Brazil' })).toBeVisible()
    await search(page, 'DEU')
    await page.getByLabel('Compare economy').selectOption('FRA')
    await expect(page.locator('.highlights')).toContainText('$56,855.03')
    await expect(page.locator('.highlights')).toContainText('0.00%')
    await expect(page.locator('.history .readout')).toContainText('68.30%')
    await expect(page.locator('.profile')).toContainText('25.88%')
    await expect(page.locator('.profile')).toContainText('21.47')
    await expect(page.locator('.profile')).toContainText('0.0435')
    await layout(page, width)
    await page.getByRole('combobox', { name: 'Observation year', exact: true }).selectOption('2022')
    await expect(page.locator('.profile')).toContainText('77.19%')
    await page.getByLabel('Trend indicator').selectOption('supplierHhi')
    await expect(page.locator('.history .readout')).toContainText('0.0453')
    await page.getByRole('slider').press('End')
    await expect(page.locator('.history .readout')).toContainText('0.0466')
    await page.reload()
    await expect(page.getByLabel('Compare economy')).toHaveValue('FRA')
    await expect(page.getByRole('combobox', { name: 'Observation year', exact: true })).toHaveValue(
      '2022',
    )
    await button(page, '← Back to map').click()
    await expect(page.getByTestId('primary')).toHaveText('79.05%')
  })
  test('partners and HS chapters at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 })
    const resources: string[] = []
    page.on('request', (r) => resources.push(r.url()))
    await open(page)
    await button(page, 'Trading partners').click()
    const detail = page.locator('.inspection')
    await expect(detail).toContainText('149,480,011,357 / 1,345,366,379,845')
    await expect(detail).toContainText('-59,300,480,241 USD')
    await expect(detail).toContainText('4.15%')
    await page.locator('button.barRow').nth(1).click()
    await expect(detail).toContainText('Netherlands → Germany')
    await button(page, 'Exports').click()
    await expect(page.locator('.exposure')).toContainText('35.27%')
    await page.locator('.exposure button').first().click()
    await expect(detail).toContainText('Germany → Austria')
    await expect(detail).toContainText('35.27% of 208,697,739,913 USD')
    await page.getByLabel('Inspect destination').selectOption('CHN')
    await expect(detail).toContainText('Germany → China')
    await expect(detail).toContainText('90,179,531,116 / 1,553,266,741,115')
    await expect(detail).toContainText('5.81%')
    await layout(page, width)
    await button(page, 'Product mix').click()
    await expect(detail).toContainText('276,830,465,255')
    await expect(detail).toContainText('17.82%')
    await button(page, 'Imports').click()
    await expect(detail).toContainText('200,350,623,756')
    await expect(detail).toContainText('14.89%')
    await expect(detail).toContainText('2024 provisional')
    await page.getByLabel('Inspect chapter').selectOption('84')
    await expect(detail).toContainText('166,159,867,544')
    await page.getByRole('combobox', { name: 'Observation year', exact: true }).selectOption('2022')
    await expect(detail).toContainText('171,468,052,592 / 1,523,243,521,211')
    await layout(page, width)
    // The chapter names now ship as a separate JS chunk. Check actual data URLs.
    const datasets = resources.filter(r => r.includes('chapters-') && !r.endsWith('.js'))
    expect(datasets).toContain(root + 'data/chapters-2024.json')
    expect(datasets.every(r => r.startsWith(root + 'data/'))).toBeTruthy()
  })
}

test('incomplete series, territory without geometry, missing years and genuine zero', async ({
  page,
}) => {
  await open(page)
  await page.getByLabel('Compare economy').selectOption('XKX')
  await expect(page.locator('.profile')).toContainText('113.79%')
  await expect(
    page.locator('.profile tr').filter({ hasText: 'Merchandise exports' }).first(),
  ).toContainText('Unavailable')
  await search(page, 'CHI')
  await expect(page.locator('.profile')).toContainText('No separate polygon')
  await expect(page.locator('.highlights')).toContainText('168.13K')
  await expect(page.locator('.highlights')).toContainText('Unavailable')
  await button(page, 'Trading partners').click()
  await expect(page.locator('.profile')).toContainText('Outside this BACI edition')
  await search(page, 'TUV')
  await page.getByRole('combobox', { name: 'Observation year', exact: true }).selectOption('2025')
  await expect(page.locator('.profile')).toContainText('BACI unavailable in 2025')
  await button(page, 'Overview').click()
  await expect(
    page.locator('.profile tr').filter({ hasText: 'Merchandise exports / GDP' }),
  ).toContainText('0.00%')
  await page.getByLabel('Compare economy').selectOption('')
  await search(page, 'MAF')
  await page.getByLabel('Trend indicator').selectOption('gdpUsd')
  await page.getByLabel('Years ending in observation year').selectOption('66')
  await page.locator('.profile summary').click()
  await expect(page.locator('.history tbody tr')).toHaveCount(66)
  await expect(page.locator('.history tbody tr').filter({ hasText: '2020' })).toContainText(
    'Unavailable',
  )
  await expect(page.locator('.history path.series0')).toHaveAttribute('d', /M.*M/)
})

test('CSV reproduces unrounded figures and attributes the selected source', async ({ page }) => {
  await open(page)
  await page.getByLabel('Compare economy').selectOption('CHI')
  const overview = await csv(page, /Download overview/)
  expect(overview).toContain('4748338173578.12')
  expect(overview).toContain('"CHI",2024,"Population","people",168126')
  expect(overview).toContain('"CHI",2024,"Nominal GDP","current USD",,')
  expect(overview).toContain('terms-conditions/datasets')
  await page.locator('.history summary').click()
  expect(await csv(page, /Download trend/)).toContain('79.0493145563878')
  await button(page, 'Trading partners').click()
  expect(await csv(page, /Download 2022/)).toContain('149480011357,1345366379845')
  await button(page, 'Product mix').click()
  const mix = await csv(page, /Download 2022/)
  expect(mix).toContain('200350623756,1345366379845')
  expect(mix).toContain('HS 01')
  expect(mix).toContain('provisional')
})

test('damaged product file can be retried and a partner can be mapped', async ({ page }) => {
  await page.route('**/chapters-2023.json', (r) => r.fulfill({ json: {} }), { times: 1 })
  await open(page)
  await button(page, 'Product mix').click()
  await expect(page.getByRole('alert')).toContainText('Could not load product data')
  await button(page, 'Retry').click()
  await expect(page.locator('.inspection')).toContainText('14.89%')
  await button(page, 'Trading partners').click()
  await page.getByLabel('Inspect supplier').selectOption('S19')
  await expect(page.locator('.inspection')).toContainText('Other Asia, nes')
  await expect(button(page, 'Map this supplier ↗')).toHaveCount(0)
  await page.getByLabel('Inspect supplier').selectOption('CHN')
  await button(page, 'Map this supplier ↗').click()
  await expect(page.getByTestId('primary')).toHaveText('11.11%')
  await expect(page.locator('.linkNote')).toContainText('1/1 links')
})

test('globe remains selected while inspecting a profile', async ({ page }) => {
  await page.goto(root + '?area=Germany')
  await button(page, 'Globe').click()
  await expect(page.locator('.globe[data-ready="true"]')).toBeVisible({ timeout: 12000 })
  await button(page, 'Full country profile').click()
  await expect(page.locator('.highlights')).toContainText('$4.75T')
  await button(page, '← Back to map').click()
  await expect(page.locator('.maplibregl-canvas')).toBeVisible()
})

test('profile placeholders track the real directory request', async ({ page }) => {
  let release!: () => void
  const ready = new Promise<void>(resolve => { release = resolve })
  await page.route('**/economies.json', async route => {
    await ready
    await route.continue()
  })
  await page.goto(root + '?area=Germany&profile=1')
  try {
    await expect(page.locator('.dataSkeleton')).toContainText('Loading profile')
  } finally {
    release()
  }
  await expect(page.locator('.highlights')).toBeVisible()
  await expect(page.locator('.dataSkeleton')).toHaveCount(0)
})
