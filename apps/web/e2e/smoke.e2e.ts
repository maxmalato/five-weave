import AxeBuilder from '@axe-core/playwright'
import { appName } from '@five-weave/content'
import { expect, test } from '@playwright/test'

test.describe('tela inicial (build de produção)', () => {
  test.use({ locale: 'pt-BR' })

  test('mostra o nome do jogo e as opções de entrar', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(appName)
    await expect(page).toHaveTitle(appName)
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
    await expect(page.getByRole('heading', { name: 'Entrar numa mesa' })).toBeVisible()
  })

  test('em tela grande, oferece criar a mesa', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('button', { name: 'Criar mesa nesta tela' })).toBeVisible()
  })

  test('valida o código da mesa (6 caracteres)', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel('Código da mesa').fill('K7P')
    await page.getByRole('button', { name: 'Entrar na mesa' }).click()
    await expect(page.getByText('O código tem 6 letras ou números.')).toBeVisible()
  })

  test('não tem violações de acessibilidade (axe-core)', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const results = await new AxeBuilder({ page }).analyze()
    expect(results.violations).toEqual([])
  })

  test('o sandbox não existe no build de produção', async ({ page }) => {
    await page.goto('/#/sandbox')
    await expect(page.getByText('Sandbox de desenvolvimento')).toHaveCount(0)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(appName)
  })
})

test.describe('em celular', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    screen: { width: 390, height: 844 },
    locale: 'pt-BR',
  })

  test('não oferece criar a mesa e explica o motivo', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('button', { name: 'Criar mesa nesta tela' })).toHaveCount(0)
    await expect(page.getByText(/A mesa só abre em tela grande/)).toBeVisible()
  })
})

test.describe('em inglês', () => {
  test.use({ locale: 'en-US' })

  test('troca o idioma da página', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.getByRole('heading', { name: 'Join a table' })).toBeVisible()
  })
})
