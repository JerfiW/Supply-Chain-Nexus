import { AxeBuilder } from '@axe-core/playwright'
import { test, expect } from '@playwright/test'

const live = process.env.NEXUS_LIVE === '1'
const root = (live ? 'https://jerfiw.github.io' : 'http://127.0.0.1:5174') + '/Supply-Chain-Nexus/'
for (const width of [1440, 360]) {
  test.describe('Guidance at ' + width, () => {
    test.use({ hasTouch: width < 400, viewport: { width, height: 850 } })
    test('read guides and trace the origin of value', async ({page}) => {
      test.setTimeout(100000)
      const errors: string[] = []
      page.on('pageerror', e => errors.push(e.message))
      page.on('response', r => { if (r.status()>=400) errors.push(r.url()) })
      const scan = async () => {
        const result = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
        expect(result.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([])
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
      }
      const guide = async (query:string, expected:string) => {
        await page.goto(root+query)
        const trigger = page.locator('.guideLink:visible')
        await expect(trigger).toHaveCount(1)
        if(width<400) await trigger.tap()
        else await trigger.press('Enter')
        const dialog = page.getByRole('dialog')
        await expect(dialog).toContainText(expected)
        await expect(dialog.getByRole('button',{name:'Close'})).toBeFocused()
        expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true)
        if (!query) {
          const coverage = dialog.locator('.coverageSummary')
          await expect(coverage).toContainText('Trade openness')
          await expect(coverage).toContainText('2024')
          await expect(coverage).toContainText('Search only')
          const counts = (await coverage.locator('dd').allTextContents()).map(Number)
          expect(counts.length).toBe(2)
          expect(counts[0] + counts[1]).toBe(174)
          expect(counts[1]).toBeGreaterThan(0)
          await scan()
        }
        if(width<400) await dialog.getByRole('button',{name:'Close'}).tap()
        else await page.keyboard.press('Escape')
        await expect(dialog).toBeHidden()
        if(width>400) await expect(trigger).toBeFocused()
      }
      await guide('', 'Effective partners')
      await guide('?area=Germany&profile=1','GDP')
      await guide('?area=Germany&view=supply','spare capacity')
      await guide('?view=lab','$14 shortfall')
      await guide('?view=tiva&area=Germany','foreign share')
      const links = page.getByRole('button',{ name:'Industry links · 2024' })
      if(width<400) await links.tap()
      else await links.press('Enter')
      const result = page.locator('.industryResult')
      await expect(result).toContainText('China (People’s Republic of) (C26) → Germany (C29) · 356.852 million USD',{timeout:18000})
      await scan()
      const set = (label:string, value:string) => page.getByLabel(label,{exact:true}).selectOption(value,{timeout:7000})
      await set('Exporting economy','CHN')
      await set('Origin industry','C29')
      await set('Exporting industry','C26')
      await expect(result).toContainText('Germany (C29) → China (People’s Republic of) (C26) · 168.956')
      await expect(page.getByLabel('Origin economy',{exact:true}).locator('option')).toHaveCount(82)
      await set('Origin economy','TWN')
      await expect(result).toContainText('Chinese Taipei')
      await page.getByRole('button',{name:'Value added over time'}).click()
      await expect(page.getByLabel('TiVA year')).toHaveValue('2024')
      expect(errors).toEqual([])
    })
  })
}

test('reject a corrupt industry partition and recover', async ({page})=>{
  test.skip(live)
  await page.route('**/industry/DEU.json',r=>r.fulfill({json:{}}),{times:1})
  await page.goto(root+'?area=Germany&view=tiva')
  await page.getByRole('button',{name:/Industry links/}).click()
  await expect(page.getByRole('alert')).toContainText('Could not verify')
  await page.getByRole('button',{name:'Retry'}).click()
  await expect(page.locator('.industryResult')).toContainText('356.852')
})
