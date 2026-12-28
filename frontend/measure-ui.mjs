// Run after npm run build. Local Edge, no production analytics or remote services.
import { preview } from 'vite'
import { chromium } from '@playwright/test'

const server = await preview({ preview: { host: '127.0.0.1', port: 5183, strictPort: true } })
const browser = await chromium.launch({ channel: 'msedge' })
try {
  console.log('width run mapReadyMs resourceBytes globeReadyMs sliderMedianMs sliderP95Ms')
  for (const width of [1440, 375]) {
    for (let run = 1; run <= 3; run++) {
      const page = await browser.newPage({
        viewport: { width, height: 850 },
        hasTouch: width < 400,
        deviceScaleFactor: width < 400 ? 1 : 0.62,
      })
      const click = name => page.getByRole('button', { name, exact: true }).click()
      await page.goto('http://127.0.0.1:5183/Supply-Chain-Nexus/')
      await page.locator('.mapHead .byline').filter({ hasText: 'economies with data' }).waitFor()
      const stats = await page.evaluate(() => [
        Math.round(performance.now()),
        performance.getEntriesByType('resource').reduce((n, r) => n + r.transferSize, 0),
      ])
      const start = Date.now()
      await click('Globe')
      await page.locator('.globe[data-ready="true"]').waitFor()
      const globe = Date.now() - start
      await click('Flat')
      const search = page.getByRole('searchbox')
      await search.fill('Germany')
      await search.press('Enter')
      await click('Full country profile')
      await page.locator('.history .readout').waitFor()
      await click('Scenario Laboratory')
      await page.locator('[data-testid=net]').waitFor()
      // Synthetic input through synchronous layout. This excludes actual paint and is not INP.
      const slider = await page.getByRole('slider', { name: 'Disruption severity' }).evaluate(async el => {
        const times = []
        const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
        for (let i = 10; i < 40; i++) {
          await new Promise(requestAnimationFrame)
          const t = performance.now()
          set.call(el, i)
          el.dispatchEvent(new Event('input', { bubbles: true }))
          await Promise.resolve()
          document.querySelector('.labHeadline').getBoundingClientRect()
          times.push(performance.now() - t)
        }
        times.sort((a, b) => a - b)
        return [times[15], times[28]].map(x => x.toFixed(1))
      })
      console.log(width, run, ...stats, globe, ...slider)
      await page.close()
    }
  }
} finally {
  await browser.close()
  await server.close()
}
