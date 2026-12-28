import { readFile } from 'node:fs/promises'
import { AxeBuilder } from '@axe-core/playwright'
import { test, expect, type Page } from '@playwright/test'
const root = 'http://127.0.0.1:5174/Supply-Chain-Nexus/'
const click = (p: Page, name: string) => p.getByRole('button', { name, exact: true }).click()
const set = (p: Page, name: string, v: string) =>
  p.getByRole('combobox', { name, exact: true }).selectOption(v)
const slider = (p: Page, name: string) => p.getByRole('slider', { name, exact: true })
async function open(p: Page) {
  await p.goto(root + '?area=Germany')
  await expect(p.getByTestId('primary')).toHaveText('79.05%')
  await click(p, 'Scenario Laboratory')
  await expect(p.getByTestId('net')).toContainText('4,383,280,814.5')
}
async function layout(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
  const axe = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect.soft(axe.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
}
for (const width of [1440, 375]) {
  test(
    'direct shortfall, keyboard, comparison, sharing, CSV and layout ' + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 840 })
      const requests: string[] = []
      page.on('request', (r) => {
        if (r.url().endsWith('.bin')) requests.push(r.url())
      })
      await open(page)
      await expect(page.getByTestId('percent')).toHaveText('19.15%')
      expect(
        await page
          .locator('.labProduct summary span')
          .evaluate(
            (el) =>
              el.getBoundingClientRect().bottom <
              document.querySelector('.labForm')!.getBoundingClientRect().top,
          ),
      ).toBeTruthy()
      expect((await page.locator('.labForm').boundingBox())!.width).toBeGreaterThan(300)
      await layout(page)
      await click(page, 'Pin for comparison')
      await slider(page, 'Disruption severity').press('Home')
      await expect(page.getByTestId('net')).toContainText('0 USD')
      await slider(page, 'Disruption severity').press('End')
      await slider(page, 'Assumed recovery').press('Home')
      await slider(page, 'Duration').press('ArrowLeft')
      await expect(page.getByTestId('percent')).toHaveText('54.70%')
      await slider(page, 'Assumed recovery').press('End')
      await expect(page.getByTestId('percent')).toHaveText('0.00%')
      await set(page, 'Baseline year', '2022')
      await expect(page.locator('#comparison')).toContainText('7,858,520,857')
      await expect(page.locator('#comparison')).toContainText('12,523,659,470')
      expect(requests).toEqual([root + 'data/products/8507.bin'])
      await page.reload()
      await expect(page.locator('#comparison')).toContainText('11 mo')
      await expect(page.locator('#comparison')).toContainText('12 mo')
      await layout(page)
      const pending = page.waitForEvent('download')
      await click(page, 'Download CSV ↓')
      const csv = await readFile(await (await pending).path(), 'utf8')
      expect(csv).toContain('"A","Selected total","DEU","CHN","imports"')
      expect(csv).toContain('"B","Selected total","DEU","CHN","imports"')
      expect(csv).toContain('12,50,30,12523659470,22894031789')
      expect(csv).toContain('11,100,100,7858520857')
      expect(csv).toContain('Uniform annual flow')
      expect(csv).toContain('provisional')
      await click(page, 'Swap A and B')
      await expect(page.getByTestId('annual')).toHaveText('12,523,659,470')
    },
  )
}
test('reduced UK demand for German electric vehicles and bilateral direction', async ({ page }) => {
  await open(page)
  await click(page, 'Pin for comparison')
  await set(page, 'Scenario type', 'demand')
  await set(page, 'Destination', 'GBR')
  await set(page, 'Baseline year', '2023')
  await page.locator('.labProduct summary').click()
  const search = page.getByLabel('Find HS product')
  await search.fill('870380')
  await search.press('Enter')
  await slider(page, 'Disruption severity').fill('40')
  await slider(page, 'Assumed recovery').fill('25')
  await slider(page, 'Duration').fill('6')
  await expect(page.getByTestId('annual')).toHaveText('5,278,558,904')
  await expect(page.getByTestId('net')).toContainText('791,783,835.6')
  await expect(page.getByTestId('percent')).toHaveText('3.81%')
  await expect(page.locator('#comparison')).toContainText('850760')
  await expect(page.locator('#comparison')).toContainText('870380')
  await expect(page.locator('#comparison')).toContainText('All relevant exports')
  await page.reload()
  await expect(page.getByTestId('net')).toContainText('791,783,835.6')
  await set(page, 'Scenario type', 'pair')
  await expect(page.locator('.labBreak')).toContainText('770,471,910')
  await expect(page.getByTestId('annual')).toHaveText('6,049,030,814')
  await set(page, 'Bilateral direction', 'forward')
  await expect(page.getByTestId('annual')).toHaveText('770,471,910')
  await set(page, 'Bilateral direction', 'reverse')
  await expect(page.getByTestId('annual')).toHaveText('5,278,558,904')
})

test('missing links, missing reference, slow responses and inspected trade links', async ({
  page,
}) => {
  await open(page)
  await page.locator('.labLinks summary').click()
  await expect(page.getByRole('region', { name: 'Selected trade links' })).toContainText('54.70%')
  await page.locator('.labProduct summary').click()
  const find = page.getByLabel('Find HS product')
  let release!: () => void
  const gate = new Promise<void>((done) => {
    release = done
  })
  await page.route('**/products/8703.bin', async (route) => {
    await gate
    await route.continue()
  })
  const started = page.waitForRequest('**/products/8703.bin')
  await find.fill('870380')
  await find.press('Enter')
  await started
  await expect(page.getByTestId('net')).toHaveCount(0)
  await find.fill('010121')
  await find.press('Enter')
  await expect(page.getByTestId('net')).toHaveText('Unavailable')
  await expect(page.locator('.labInspect')).toContainText('No recorded link')
  const complete = page.waitForResponse('**/products/8703.bin')
  release()
  await complete
  await set(page, 'Importer', 'TUV')
  await expect(page.getByTestId('result-reference')).toHaveText('Unavailable')
  await expect(page.getByTestId('percent')).toHaveText('Unavailable')
  await expect(page.locator('.labProduct summary')).toContainText('010121')
  await expect(page.locator('.lab [data-name="Germany"]')).toHaveAttribute('fill', '#786589')
  await expect(page.locator('.lab [data-name="Antarctica"]')).toHaveAttribute('fill', '#3f5267')
})
test('groups, residual links, missing reference, all importers and ranking', async ({ page }) => {
  await open(page)
  await set(page, 'Add supplier', 'S19')
  await expect(page.getByTestId('annual')).toHaveText('12,548,419,431')
  await set(page, 'Add importer', 'FRA')
  await expect(page.locator('.labBreak')).toContainText('France')
  await page.locator('.labProduct summary').click()
  await set(page, 'Product or group', 'batteries')
  await set(page, 'Combine with group', 'clean')
  await expect(page.locator('.labBreak th details summary')).toHaveText([
    '850231',
    '850650',
    '850760',
    '850790',
    '854142',
    '854143',
  ])
  await expect(page.locator('.labBreak')).toContainText('25,732,447,100')
  await set(page, 'Rank exposure by', 'percent')
  await set(page, 'Economies shown', '10')
  await expect(page.locator('.labRanks .barRow')).toHaveCount(10)
  await click(page, 'Include all importers →')
  await expect(page.locator('.labBreak tbody').first().locator('tr')).toHaveCount(225)
  await set(page, 'Supplier', 'DEU')
  await expect(page.locator('.labSummary h2')).toContainText('Germany, Other Asia, nes')
  await layout(page)
  await click(page, 'Reset example')
  await set(page, 'Supplier', 'S19')
  await expect(page.getByTestId('annual')).toHaveText('24,759,961')
  await set(page, 'Importer', 'SGP')
  await expect(page.locator('.labInspect')).toContainText('No separate polygon')
  await set(page, 'Scenario type', 'demand')
  await set(page, 'Destination', 'USA')
  await set(page, 'Add destination', 'CHN')
  await expect(page.locator('.labSummary h2')).toContainText(
    'Singapore → United States of America, China',
  )
})
test('map, globe, profile, research links and return to the laboratory', async ({ page }) => {
  await open(page)
  await set(page, 'Baseline year', '2023')
  await page.locator('.lab [data-name="France"]').dispatchEvent('click')
  await expect(page.getByLabel('Inspect economy')).toHaveValue('FRA')
  await click(page, 'Globe')
  await expect(page.locator('.lab .globe[data-ready="true"]')).toBeVisible({ timeout: 12000 })
  await click(page, 'Flat')
  await click(page, 'Country profile ↗')
  await expect(page.locator('.highlights')).toBeVisible()
  await expect(page).toHaveURL(/observation=2023/)
  await click(page, 'Scenario Laboratory')
  await expect(page.getByTestId('annual')).toHaveText('12,329,720,512')
  await click(page, 'Possible suppliers ↗')
  await expect(page.getByRole('region', { name: 'Candidate exporters' })).toBeVisible()
  await expect(page.getByLabel('Product year')).toHaveValue('2023')
  await click(page, 'Simulate this trade ↗')
  await expect(page.getByTestId('annual')).toHaveText('12,329,720,512')
  await click(page, 'Global explorer')
  await expect(page.getByTestId('primary')).toHaveText('79.05%')
})
test('invalid links and corrupt files fail closed and recover', async ({ page }) => {
  await page.goto(root + '?view=lab&case=v1~supply~2020~850760~~CHN~DEU~0~both~50~30~12')
  await expect(page.getByRole('alert')).toContainText('No simulation was run')
  await page.route('**/products/8507.bin', (r) => r.fulfill({ body: 'broken' }), { times: 1 })
  await click(page, 'Load example')
  await expect(page.getByRole('alert')).toContainText('Could not verify')
  await expect(page.getByTestId('net')).toHaveCount(0)
  await click(page, 'Retry')
  await expect(page.getByTestId('net')).toContainText('4,383,280,814.5')
})

test.describe('Touch scenario feedback', () => {
  test.use({hasTouch:true, viewport:{width:375,height:810}, reducedMotion:'reduce'})
  test('shortfall near sliders agrees with the summary and period shares', async ({page}) => {
    const requests: string[] = []
    page.on('request', req => requests.push(req.url()))
    await page.goto(root + '?view=lab&area=Germany')
    const preview = page.locator('.quickResult strong')
    await expect(preview).toHaveText('4,383,280,814.5 USD')
    expect(requests.some(url => /\/(flows|wdi|hhi)-2024.json/.test(url))).toBe(false)
    await expect(page.locator('.labStory b')).toHaveText(['72.65%','8.21%','19.15%'])
    const input = slider(page,'Assumed recovery')
    await input.tap({ position:{x:50,y:20} })
    await expect(input).not.toHaveValue('30')
    await expect(preview).toHaveText(await page.getByTestId('net').innerText())
    await input.press('End')
    await expect(preview).toHaveText('0 USD')
    await expect(page.locator('.labStory b').last()).toHaveText('0.00%')
  })
})
