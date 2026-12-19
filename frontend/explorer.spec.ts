import {test,expect} from '@playwright/test'
for(const width of [1440,375]){
  test('explorer at '+width,async({page})=>{
    await page.setViewportSize({width,height:850})
    await page.goto('http://127.0.0.1:5174/Supply-Chain-Nexus/')
    await page.getByRole('combobox').selectOption({label:'Germany'})
    await expect(page.locator('.active')).toHaveCount(1)
    await page.getByLabel('Zoom in').click()
    await expect(page.getByLabel('Zoom out')).toBeEnabled()
    await page.getByText('Methodology').click()
    await page.getByText(/Back to explorer/).click()
    await expect(page.locator('h1')).toHaveText('Germany')
    await page.getByText('Reset view').click()
    await expect(page.locator('.active')).toHaveCount(0)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
  })
}
