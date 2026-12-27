import { test, expect, type Page } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
import { readFile } from 'node:fs/promises'

const live = process.env.NEXUS_LIVE === '1'
const root = (live ? 'https://jerfiw.github.io' : 'http://127.0.0.1:5174') + '/Supply-Chain-Nexus/'
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const germany = root + '?area=Germany&profile=1&observation=2024&brief=1'
async function pdf(page: Page, name: string, format: 'A4' | 'Letter' = 'A4') {
  const file = await page.pdf({
    format,
    tagged: true,
    path: process.env.NEXUS_PRINT_PROOF ? '../data/interim/tmp/pdfs/' + name + '.pdf' : undefined,
  })
  expect(file.subarray(0, 5).toString()).toBe('%PDF-')
  expect(file.length).toBeGreaterThan(12000)
}
async function check(page: Page, width: number) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  const audit = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(audit.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
}
for (const width of [1440, 360]) {
  test.describe('Briefing ' + width, () => {
    test.use({ viewport: { width, height: 860 }, hasTouch: width < 400 })
    test('profile to custom briefing, print layout, CSV, scenario and shared link', async ({
      page,
    }) => {
      test.setTimeout(90000)
      const errors: string[] = [],
        goods: string[] = []
      page.on('pageerror', (err) => errors.push(err.message))
      page.on('response', (r) => {
        if (r.status() >= 400) errors.push(r.url())
      })
      page.on('request', (r) => {
        if (r.url().endsWith('.bin')) goods.push(r.url())
      })
      await page.goto(root + '?area=Germany&profile=1&observation=2024')
      if (width < 400) await button(page, 'Create briefing').tap()
      else await button(page, 'Create briefing').press('Enter')
      const doc = page.locator('.briefPaper')
      await expect(doc).toContainText('4,748,338,173,578.12', { timeout: 18000 })
      await expect(doc).toContainText('149,480,011,357')
      await expect(doc).toContainText('19.674%')
      await expect(doc.locator('tr').filter({ hasText: 'Real GDP growth' }).first()).toContainText(
        '0%',
      )
      expect(goods).toEqual([])
      await check(page, width)
      if (width > 400) await pdf(page, 'overview')
      await page.getByLabel('Five-year trend').press('Space')
      await expect(doc.locator('.history')).toHaveCount(0)
      await button(page, '← Back to profile').click()
      await button(page, 'Scenario Laboratory').click()
      await expect(page.getByTestId('net')).toContainText('4,383,280,814.5', { timeout: 15000 })
      await page.getByLabel('Inspect economy').selectOption('DEU')
      await button(page, 'Country profile ↗').click()
      await button(page, 'Create briefing').press('Enter')
      await page.getByLabel('Additional partner').selectOption('JPN')
      await page.getByLabel('TiVA activity').selectOption('C29')
      await page.getByLabel('Strategic product', { exact: true }).check()
      await page.getByLabel('Lab scenario', { exact: true }).check()
      await expect(doc).toContainText('4,383,280,814.5', { timeout: 18000 })
      for (const v of [
        'Hypothetical scenario',
        '50% disrupted',
        '30% of disruption',
        '12 months',
        'China → Germany',
        '22,894,031,789',
        '12,523,659,470',
        '43,997.971',
        '22.915%',
        'Supplier · Japan',
        'provisional',
        'terms-conditions/datasets',
      ])
        await expect(doc).toContainText(v)
      await check(page, width)
      if (process.env.NEXUS_PRINT_PROOF)
        await page.screenshot({ path: '../data/interim/tmp/pdfs/screen-' + width + '.png' })
      const grab = page.waitForEvent('download')
      await button(page, 'Download briefing CSV ↓').click()
      const csv = await readFile(await (await grab).path(), 'utf8')
      for (const s of [
        '"DEU"',
        '4748338173578.124',
        '4383280814.5',
        'OECD (2026)',
        '22.915',
        'Japan',
        'v1~supply',
        '850760',
        'CEPII BACI',
        'The World Bank',
      ])
        expect(csv).toContain(s)
      await page.evaluate(() =>
        Object.defineProperty(navigator, 'clipboard', {
          value: { writeText: async (url: string) => document.body.setAttribute('data-link', url) },
        }),
      )
      await button(page, 'Copy briefing link').press('Enter')
      await expect(page.locator('.briefControls [role=status]')).toHaveText(/copied|under Sources/)
      const url = await doc.locator('a').last().getAttribute('href')
      expect(url).toContain('case=')
      await expect(page.locator('body')).toHaveAttribute('data-link', url!)
      await page.goto(url!)
      await page.reload()
      await expect(doc).toContainText('4,383,280,814.5', { timeout: 18000 })
      await expect(doc).toContainText('22.915%')
      await page.evaluate(() => {
        window.print = () => {
          document.body.setAttribute('data-print', 'yes')
        }
      })
      await button(page, 'Print / Save PDF').press('Enter')
      await expect(page.locator('body')).toHaveAttribute('data-print', 'yes')
      await page.emulateMedia({ media: 'print' })
      await expect(page.locator('header')).toBeHidden()
      await expect(page.locator('.briefControls')).toBeHidden()
      await expect(doc).toBeVisible()
      await pdf(page, 'full-' + width, width > 400 ? 'A4' : 'Letter')
      await page.emulateMedia({ media: 'screen' })
      await page.getByLabel('Product or group', { exact: true }).selectOption('batteries')
      await page.getByLabel('Combine with group').selectOption('clean')
      await expect(doc.locator('.product')).toContainText('Shared codes counted once', {
        timeout: 18000,
      })
      await expect(doc.locator('.scenario')).toContainText('4,383,280,814.5')
      await page.getByLabel('Briefing year').selectOption('2025')
      await expect(doc).toContainText('BACI covers 2022–2024')
      await expect(doc.locator('.scenario')).toHaveCount(0)
      await expect(page).not.toHaveURL(/case=/)
      expect(errors).toEqual([])
    })
  })
}
test('territory, missing GDP, genuine zero and historical coverage', async ({ page }) => {
  test.setTimeout(60000)
  const doc = page.locator('.briefPaper')
  await page.goto(root + '?area=Channel+Islands&profile=1&observation=2024&brief=1')
  await expect(doc).toContainText('168,126', { timeout: 17000 })
  await expect(doc.locator('tr').filter({ hasText: 'Nominal GDP' })).toContainText('Unavailable')
  await expect(doc).toContainText('83 economies')
  await page.goto(root + '?area=Tuvalu&profile=1&observation=2025&brief=1')
  await expect(
    doc.locator('tr').filter({ hasText: 'Merchandise exports' }).locator('td').first(),
  ).toHaveText('0', { timeout: 15000 })
  await page.getByLabel('Briefing year').selectOption('1960')
  await expect(doc.locator('.history tbody tr')).toHaveCount(1)
  await expect(doc).toContainText('1960')
  await page.goto(germany.replace('2024', '2027'))
  await expect(page.getByRole('alert')).toContainText('Invalid report')
})
if (!live)
  test('failed data blocks export and permits retry', async ({ page }) => {
    await page.route('**/tiva/DEU.json', (r) => r.abort(), { times: 1 })
    await page.goto(germany)
    await expect(page.getByRole('alert')).toContainText('Could not verify')
    await expect(button(page, 'Download briefing CSV ↓')).toBeDisabled()
    await button(page, 'Retry').click()
    await expect(page.locator('.briefPaper')).toContainText('19.674%')
  })
for (const w of [360, 1440])
  test('Recovery and privacy on Pages ' + w, async ({ page }) => {
    const calls: string[] = []
    await page.route('https://gateway.umami.is/**', (r) => {
      calls.push(r.request().url())
      return r.abort()
    })
    await page.setViewportSize({ width: w, height: 900 })
    await page.goto(root + '?view=lab')
    await expect(page.getByTestId('net')).toContainText('4,383,280,814.5', { timeout: 20000 })
    await page.locator('.sensitivity summary').press('Enter')
    const table = page.locator('.sensitivity table')
    await expect(table).toContainText('30% · selected')
    await expect(table.locator('tbody tr').last().locator('td').first()).toHaveText('0')
    await expect(page.locator('.privacy summary')).toContainText('off')
    await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute(
      'content',
      /object-src 'none'/,
    )
    expect(
      await page.evaluate(() =>
        document.querySelector('meta[name=referrer]')?.getAttribute('content'),
      ),
    ).toBe('no-referrer')
    const pending = page.waitForEvent('download')
    await button(page, 'Download sensitivity CSV ↓').click()
    expect(await readFile(await (await pending).path(), 'utf8')).toContain('4383280814.5')
    await check(page, w)
    expect(calls).toEqual([])
  })

// Isolated local component fixture. Simulate a configured site without contacting a provider.
if (!live)
  test('opt in, navigate, block transport and stop in a mock dashboard fixture', async ({
    page,
  }) => {
    const { build } = await import('vite')
    const result = await build({
      configFile: false,
      logLevel: 'error',
      publicDir: false,
      mode:'production',
      plugins: [
        {
          name: 'mock-usage-host',
          enforce:'pre',
          load(id) {
            if (id.endsWith('/briefing.spec.ts'))
              return `
        import React from 'react'
        import {createRoot} from 'react-dom/client'
        import {Privacy,feature} from '/src/usage.tsx'
        const root=createRoot(document.getElementById('fixture'))
        window.show=view=>root.render(React.createElement(Privacy,{view}))
        window.record=()=>feature('recovery-table')
        window.show('explorer')
      `
          },
          transform(code, id) {
            if (id.endsWith('/usage.tsx'))
              return code.replace(
                'location.origin, navigator.webdriver',
                "'https://jerfiw.github.io', false",
              )
          },
        },
      ],
      define: {
        'process.env.NODE_ENV': JSON.stringify('production'),
        'import.meta.env.VITE_UMAMI_WEBSITE_ID': JSON.stringify(
          '11111111-2222-3333-4444-555555555555',
        ),
      },
      build: { write: false, lib: { entry: 'briefing.spec.ts', name: 'Fixture', formats: ['iife'] } },
    })
    const output = Array.isArray(result) ? result[0] : result
    if (!('output' in output)) throw Error('Expected local build')
    const calls: string[] = []
    await page.route('**/*', (r) => {
      calls.push(r.request().postData() ?? '')
      return r.abort()
    })
    await page.route('http://localhost/fixture', r => r.fulfill({contentType:'text/html',body:'<div id="fixture"></div>'}))
    async function openFixture() {
      await page.goto('http://localhost/fixture')
      await page.addScriptTag({ content: output.output[0].code })
    }
    await openFixture()
    await button(page, 'Keep off').press('Enter')
    await page.reload()
    await page.addScriptTag({ content: output.output[0].code })
    await page.locator('summary').click()
    expect(calls).toEqual([])
    await button(page, 'Allow analytics').click()
    await expect.poll(() => calls.length).toBe(1)
    for (const view of ['supply', 'blocs', 'tiva', 'lab']) {
      await page.evaluate((v) => (window as any).show(v), view)
      await expect.poll(() => calls.at(-1)).toContain('/Supply-Chain-Nexus/' + view)
    }
    await page.evaluate(() => {
      ;(window as any).show('lab')
      ;(window as any).record()
    })
    await expect.poll(() => calls.length).toBe(6)
    expect(calls[5]).toContain('recovery-table')
    await button(page, 'Stop analytics').click()
    await page.evaluate(() => (window as any).record())
    await expect(button(page, 'Allow analytics')).toBeVisible()
    expect(calls.length).toBe(6)
    await openFixture()
    await expect(page.locator('.invitation')).toHaveCount(0)
    await page.locator('summary').click()
    await button(page, 'Allow analytics').click()
    await expect.poll(() => calls.length).toBe(7)
    await openFixture()
    await expect.poll(() => calls.length).toBe(8)
    await page.locator('summary').click()
    await button(page, 'Stop analytics').press('Enter')
    await openFixture()
    await expect(page.locator('summary')).toContainText('off')
    expect(calls.length).toBe(8)
  })
