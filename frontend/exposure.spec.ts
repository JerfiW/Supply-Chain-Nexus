import { readFile } from 'node:fs/promises'
import { AxeBuilder } from '@axe-core/playwright'
import { test, expect } from '@playwright/test'

const live = process.env.NEXUS_LIVE === '1'
const url = (live ? 'https://jerfiw.github.io' : 'http://127.0.0.1:5174') +
  '/Supply-Chain-Nexus/?view=tiva&area=Germany'

for (const width of [1440, 360]) {
  test.describe('Foreign exposure ' + width, () => {
    test.use({viewport:{width,height:850}, hasTouch:width<400})
    test('compare origins, download and restore the selected OECD estimates', async ({page}) => {
      test.setTimeout(80000)
      const errors: string[] = []
      page.on('pageerror', e=>errors.push(e.message))
      page.on('response', r=>{if(r.status()>=400) errors.push(r.url())})
      const button = (name: string) => page.getByRole('button',{name,exact:true})
      const set = (name: string, value: string) =>
        page.getByRole('combobox',{name,exact:true}).selectOption(value,{timeout:10000})
      await page.goto(url)
      await set('TiVA industry','C29')
      await button('Industry links · 2024').click()
      await expect(page.locator('.industryResult')).toContainText('356.852',{timeout:16000})
      const open = button('Foreign exposure · 2024')
      if (width<400) await open.tap()
      else await open.press('Enter')
      const stats = page.locator('.exposureStats')
      const summary = page.locator('.originSummary')
      await expect(stats).toContainText('192,002.779')
      await expect(stats).toContainText('43,997.971')
      await expect(stats).toContainText('22.915%')
      await expect(summary).toContainText('2.506%')
      await expect(summary).toContainText('0.186%')
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
      const audit = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
      expect(audit.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([])
      const pending = page.waitForEvent('download')
      await button('Download exposure CSV ↓').click()
      const file = await pending
      const csv = await readFile(await file.path(),'utf8')
      expect(csv).toContain('EXGRVA",356.852,192002.779,0.1858577')
      expect(csv).toContain('OECD MAINSH EXGR_FVA')
      expect(csv).toContain('2026-12-21')
      expect(csv).toContain('Do not sum rows')
      await button('United States').press('Enter')
      await expect(summary).toContainText('149.023')
      await button('C24 · Basic metals').click()
      await expect(summary).toContainText('80.966')
      await set('Show origins','10')
      await page.reload()
      await expect(page.getByRole('combobox',{name:'Rank origins by'})).toHaveValue('industry')
      await expect(page.getByRole('combobox',{name:'Show origins'})).toHaveValue('10')
      await expect(summary).toContainText('80.966',{timeout:16000})
      await set('Show origins','82')
      await expect(page.locator('.exposureGrid table').first().locator('tbody tr')).toHaveCount(82)
      await set('Exporting economy','BRN')
      await expect(stats).toContainText('Unavailable')
      await set('Exporting economy','FRA')
      await set('Origin economy','ISL')
      await set('Origin industry','C20')
      await expect(summary).toContainText('-0.002')
      await expect(page.locator('.exposure')).toContainText('Negative estimates')
      await set('Exporting industry','C26')
      await expect(stats).toContainText('23,643.845')
      await button('Value added over time').click()
      await expect(page.getByLabel('TiVA year')).toBeVisible()
      expect(errors).toEqual([])
    })
  })
}

test('unavailable origin, partial file and recovery', async ({page})=>{
  test.skip(live)
  await page.route('**/industry/DEU.json',r=>r.fulfill({json:{}}),{times:1})
  await page.goto(url+'&lens=exposure&origin=ROW')
  await expect(page.getByRole('alert')).toContainText('Could not verify')
  await page.getByRole('button',{name:'Retry'}).click()
  await expect(page.getByRole('alert')).toContainText('selection is unavailable')
  await expect(page.locator('.exposureStats')).toHaveCount(0)
  await page.getByLabel('Origin economy',{exact:true}).selectOption('CHN')
  await expect(page.locator('.originSummary')).toContainText('356.852')
  await page.goto(url+'&lens=exposure&origin=DEU')
  await expect(page.getByRole('alert')).toContainText('selection is unavailable')
})
