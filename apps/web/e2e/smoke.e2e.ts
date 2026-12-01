import AxeBuilder from '@axe-core/playwright'
import { appName } from '@five-weave/content'
import { expect, test } from '@playwright/test'

test.describe('página provisória', () => {
  test.use({ locale: 'pt-BR' })

  test('mostra o nome do jogo em PT-BR', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(appName)
    await expect(page).toHaveTitle(appName)
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  })

  test('não tem violações de acessibilidade (axe-core)', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const results = await new AxeBuilder({ page }).analyze()
    expect(results.violations).toEqual([])
  })
})

test.describe('em inglês', () => {
  test.use({ locale: 'en-US' })

  test('troca o idioma da página', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.getByText('Under construction.')).toBeVisible()
  })
})
