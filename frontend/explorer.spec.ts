import {test,expect} from '@playwright/test'
for(const width of [1440,375]){
  test('explorer at '+width,async({page})=>{
    await page.setViewportSize({width,height:850})
    await page.goto('http://127.0.0.1:5174/Supply-Chain-Nexus/')
    await page.getByRole('combobox').selectOption({label:'Germany'})
    await expect(page.locator('.active')).toHaveCount(1)
    await expect(page.locator('output')).toContainText('DEU')
    await page.getByLabel('Zoom in').click()
    await expect(page.getByLabel('Zoom out')).toBeEnabled()
    await page.getByText('Methodology').click()
    await page.getByText(/Back to explorer/).click()
    await expect(page.locator('h1')).toHaveText('Germany')
    await page.getByText('Reset view').click()
    await expect(page.locator('.active')).toHaveCount(0)
    const select=page.getByRole('combobox')
    await expect(select.locator('option')).toHaveCount(241)
    await select.selectOption({label:'Singapore'})
    await expect(page.locator('output')).toContainText('No separate polygon')
    await expect(page.locator('.active')).toHaveCount(0)
    await select.selectOption({label:'Taiwan'})
    await expect(page.locator('output')).toContainText('No matching economy')
    await select.selectOption({label:'Kosovo'})
    await expect(page.locator('output')).toContainText('XKX')
    await expect(page.locator('.active')).toHaveCount(1)
    await select.selectOption({label:'Mayotte (Overseas France)'})
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
  })
}


test('a missing economy file leaves the map usable',async({page})=>{
  await page.route('**/data/economies.json',route=>route.abort())
  await page.goto('http://127.0.0.1:5174/Supply-Chain-Nexus/')
  await page.getByRole('combobox').selectOption({label:'France'})
  await expect(page.locator('output')).toContainText('Directory unavailable')
  await expect(page.locator('.active')).toHaveCount(1)
})
