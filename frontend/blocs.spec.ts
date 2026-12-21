import { readFile } from 'node:fs/promises'
import { AxeBuilder } from '@axe-core/playwright'
import { test, expect } from '@playwright/test'

const live = process.env.NEXUS_LIVE === '1'
const url = (live ? 'https://jerfiw.github.io' : 'http://127.0.0.1:5174') + '/Supply-Chain-Nexus/'

for (const width of [1440, 360]) {
  test.describe('Economic blocs ' + width, () => {
    test.use({ viewport: { width, height: 850 }, hasTouch: width < 400 })
    test('EU source checks, comparisons, product unions, keyboard, map, CSV and deep link', async ({
      page,
    }) => {
      test.setTimeout(120000)
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      page.on('response', (r) => {
        if (r.status() >= 400) errors.push(r.url())
      })
      const button = (name: string) => page.getByRole('button', { name, exact: true })
      const select = (name: string, value: string) =>
        page.getByRole('combobox', { name, exact: true }).selectOption(value, { timeout: 12000 })
      const stats = page.locator('.blocStats').first()
      const css = async () => {
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
        const audit = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .analyze()
        expect(audit.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
      }
      await page.goto(url)
      if (width < 400) await button('Economic blocs').tap()
      else await button('Economic blocs').press('Enter')
      await expect(stats).toContainText('3,774,172,205,849', { timeout: 20000 })
      for (const v of ['2,772,488,831,078', '2,651,291,149,215', '0.0829', '22.064%'])
        await expect(stats).toContainText(v)
      await expect(page.locator('.blocList li').first()).toContainText('611,725,505,996')
      await stats.locator('summary').press('Enter')
      await expect(stats.locator('.insideBloc li').first()).toContainText('→')
      await stats.locator('summary').press('Enter')
      await button('Exports').press('Enter')
      await expect(stats).toContainText('0.0784')
      await select('Compare with · Group B', 'g7')
      await expect(page.locator('.blocWarning')).toContainText('Germany')
      await button('Group B').click()
      await expect(page.locator('.blocBar + p').last()).toContainText('G7')
      await expect(page).toHaveURL(/focus=b/)
      await button('Group A').click()
      await button('Imports').click()
      await select('Goods covered', 'product')
      await expect(stats).toContainText('28,812,978,598', { timeout: 16000 })
      for (const v of ['18,861,393,335', '6,877,685,192', '0.7504', '86.473%'])
        await expect(stats).toContainText(v)
      await css()
      const pending = page.waitForEvent('download')
      await button('Download bloc CSV ↓').click()
      const csv = await readFile(await (await pending).path(), 'utf8')
      for (const v of [
        'CEPII BACI HS22 V202601',
        'provisional',
        '850760',
        'DEU Germany',
        '24915345180,28812978598,86.47264',
        'External exports',
        'G7',
        'Internal counted once',
        'Internal detail',
      ])
        expect(csv).toContain(v)
      await select('Product or group', 'batteries')
      await select('Combine with group', 'clean')
      await expect(page.getByText(/6 unique HS22 codes/)).toBeVisible()
      await select('Trade year', '2022')
      await select('Group A', 'custom:')
      await select('Add an economy to A', 'DEU')
      await select('Add an economy to A', 'SGP')
      await button('Remove Germany from A').press('Enter')
      await page.reload()
      await expect(stats).toContainText('Not applicable', { timeout: 18000 })
      await expect(page.locator('.blocs .kicker').last()).toContainText('2022')
      await expect(page.getByRole('button', { name: 'Remove Singapore from A' })).toBeVisible()
      await expect(page.getByRole('combobox', { name: 'Combine with group' })).toHaveValue('clean')
      await css()
      await page.locator('.blocs .land[data-name="Brazil"]').click()
      await expect(page.locator('.blocInspect')).toContainText('Brazil')
      await button('Country profile ↗').click()
      await expect(page.locator('h1').first()).toContainText('Brazil')
      await button('Economic blocs').click()
      await expect(stats).toContainText('Not applicable', { timeout: 12000 })
      await page.getByRole('link', { name: 'Nexus home · World map' }).click()
      await expect(page).toHaveURL(url)
      expect(errors).toEqual([])
    })
  })
}
if (!live)
  test('unsupported members block partial totals and broken annual data can be retried', async ({
    page,
  }) => {
    await page.route('**/flows-2023.json', (r) => r.abort(), { times: 1 })
    await page.goto(url + '?view=blocs&bloc=custom:DEU,MYT&sy=2023')
    await page.getByRole('button', { name: 'Retry' }).click()
    await expect(page.getByRole('alert')).toContainText('Mayotte')
    await expect(page.locator('.blocStats')).toHaveCount(0)
    await page.getByRole('button', { name: /Remove Mayotte/ }).click()
    await expect(page.locator('.blocStats')).toContainText('1 economy')
  })
