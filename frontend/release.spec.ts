import { readFile } from 'node:fs/promises'
import { AxeBuilder } from '@axe-core/playwright'
import { test, expect } from '@playwright/test'

const root = process.env.NEXUS_LIVE === '1'
  ? 'https://jerfiw.github.io/Supply-Chain-Nexus/'
  : 'http://127.0.0.1:5174/Supply-Chain-Nexus/'

for (const width of [1440, 375]) {
  test('home, deep links and release journeys at ' + width, async ({ page }) => {
    test.setTimeout(150000)
    const errors: string[] = []
    const headings: string[] = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
    page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
    page.on('request', r => { if (r.url().endsWith('.bin')) headings.push(r.url()) })
    await page.setViewportSize({ width, height: 850 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const button = (name: string) => page.getByRole('button', { name, exact: true })
    const click = (name: string) => button(name).click()
    const select = (name: string, value: string) =>
      page.getByRole('combobox', { name, exact: true }).selectOption(value)
    const has = (selector: string, text: string) =>
      expect(page.locator(selector)).toContainText(text, { timeout: 18000 })
    const logo = page.getByRole('link', { name: 'Nexus home · World map' })
    const layout = async () => {
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      const checks = await new AxeBuilder({ page })
        .withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
      expect(checks.violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([])
    }
    const clean = async () => {
      await has('.mapHead','economies with data')
      await expect(page).toHaveURL(root)
      await expect(page.locator('.panel, .land.active, .profile')).toHaveCount(0)
      await expect(page.locator('.atlas')).toBeVisible()
      expect(await page.evaluate(() => {
        const bottom = document.querySelector('header')!.getBoundingClientRect().bottom
        return [...document.querySelectorAll('nav button')].every(b =>
          b.getBoundingClientRect().bottom <= bottom && b.scrollWidth <= b.clientWidth)
      })).toBe(true)
      await expect(page.getByText('Created by Jerfi Wigley',{ exact: true })).toBeVisible()
      for (const name of ['Trade in Value Added','Scenario Laboratory']) {
        await expect(button(name)).toBeVisible()
      }
    }
    const start = Date.now()
    await page.goto(root)
    await clean()
    console.log(width,'home ready ms',Date.now()-start,'transfer',await page.evaluate(() =>
      performance.getEntriesByType('resource').reduce((s,r) => s+(r as PerformanceResourceTiming).transferSize,0)))
    expect(headings).toEqual([])
    await page.keyboard.press('Tab')
    await expect(button('Skip to content')).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(logo).toBeFocused()
    await layout()
    if (width === 1440) {
      await click('Globe')
      await expect(page.locator('.globe[data-ready="true"]')).toBeVisible({ timeout: 16000 })
      await click('Flat')
    }
    await page.locator('[data-name="Brazil"]').click()
    await click('Full country profile')
    await expect(page.getByRole('heading',{name:'Brazil'})).toBeVisible()
    const search = page.getByRole('searchbox')
    await search.fill('DEU')
    await search.press('Enter')
    await select('Compare economy','FRA')
    await has('.history .readout','68.30%')
    await select('Observation year','2022')
    await has('.profile','77.19%')
    await page.reload()
    await expect(page.getByLabel('Compare economy')).toHaveValue('FRA')
    await expect(page.getByRole('combobox', { name: 'Observation year', exact: true })).toHaveValue('2022')
    await click('← Back to map')
    await expect(page.getByTestId('primary')).toHaveText('79.05%')
    await click('Full country profile')
    await select('Compare economy','CHI')
    await has('.highlights','Unavailable')
    await click('Trading partners')
    await has('.inspection','149,480,011,357 / 1,345,366,379,845')
    await logo.press('Enter')
    await clean()

    await page.goto(root+'?area=Germany')
    await expect(page.getByTestId('primary')).toHaveText('79.05%')
    const productStart = Date.now()
    await click('Supply chains')
    await has('.marketSplit','22,894,031,789')
    console.log(width,'battery ready ms',Date.now()-productStart)
    expect(headings).toEqual([root+'data/products/8507.bin'])
    await has('.strategy','0.3428')
    await click('Bilateral')
    await has('.strategy','12,523,659,470')
    await has('.strategy','372,998,615')
    await click('Suppliers')
    await select('Supplier status','other')
    await has('.tableScroll tbody tr:first-child','No record')
    await click('Dependencies')
    const input = page.getByLabel('Find HS product')
    await input.fill('854231')
    await input.press('Enter')
    await has('.strategy>h2','854231')
    await select('Product or group','batteries')
    await select('Combine with group','clean')
    await has('.marketSplit','25,732,447,100')
    await page.reload()
    await has('.strategy','6 unique HS22 codes')
    await has('.marketSplit','25,732,447,100')
    await logo.click()
    await clean()

    await click('Trade in Value Added')
    await select('TiVA economy','DEU')
    await has('.tiva','19.674%')
    await select('TiVA industry','C26')
    await has('.tiva','19.429%')
    await logo.click()
    await clean()
    const labStart = Date.now()
    await click('Scenario Laboratory')
    await expect(page.getByTestId('net')).toContainText('4,383,280,814.5',{timeout:18000})
    console.log(width,'lab ready ms',Date.now()-labStart)
    await click('Pin for comparison')
    await page.getByRole('slider',{name:'Duration'}).press('ArrowLeft')
    await select('Baseline year','2022')
    await has('#comparison','7,858,520,857')
    const shared = page.url()
    expect(new URL(shared).searchParams.has('pin')).toBe(true)
    await logo.click()
    await clean()
    await page.goto(shared)
    await has('#comparison','11 mo')
    await has('#comparison','12 mo')
    await page.reload()
    await has('#comparison','12,523,659,470')
    const pending = page.waitForEvent('download')
    await page.getByRole('button',{name:/Download CSV/}).click()
    const csv = await readFile(await (await pending).path(),'utf8')
    expect(csv).toContain('850760')
    expect(csv).toContain('CEPII')
    await logo.click()
    await clean()
    await click('Methodology')
    await has('article','World Bank dataset terms')
    await has('article','OECD data terms')
    await has('article','Etalab 2.0')
    await layout()
    expect(errors).toEqual([])
  })
}

for (const width of [375, 1536]) {
  test('agent navigation and slider feedback ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 })
    await page.goto(root)
    const agent = page.getByRole('button', { name: 'Trade Analyst Agent' })
    await agent.press('Enter')
    await expect(page).toHaveURL(/view=agent/)
    await page.reload()
    await expect(page.getByRole('link', { name: /View the agent/ })).toHaveAttribute('href',
      'https://www.agensi.io/skills/nexus-global-trade-supply-chain-risk-analyst')
    await expect(page.locator('.agentPage')).toContainText('remains free')
    await expect.poll(() => page.evaluate(() => {
      const line = document.querySelector('.toolLine')!.getBoundingClientRect()
      const tab = document.querySelector('nav [aria-pressed=true]')!.getBoundingClientRect()
      return Math.abs(line.bottom-tab.bottom) + Math.abs(line.left-tab.left)
    })).toBeLessThan(2)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    const audit = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa']).analyze()
    expect(audit.violations.map(v => v.id)).toEqual([])
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.getByRole('button', {name:'Scenario Laboratory',exact:true}).click()
    await expect(page.locator('.toolLine')).toHaveCSS('transition-duration','0s')
    for (const name of ['Disruption severity','Assumed recovery']) {
      const slider = page.getByRole('slider', { name })
      await slider.press('End')
      await expect(slider).toHaveAttribute('aria-valuetext','100%')
      await expect(page.locator('.labSlider').filter({has:slider}).locator('b')).toHaveCSS('animation-name','none')
    }
  })
}
