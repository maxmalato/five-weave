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

test.describe('PWA', () => {
  test('tem manifesto com nome, ícones e tela cheia, e registra o service worker', async ({
    page,
    request,
  }) => {
    await page.goto('/')
    const href = await page.locator('link[rel="manifest"]').getAttribute('href')
    expect(href).not.toBeNull()
    const manifest = (await (await request.get(href ?? '')).json()) as {
      name: string
      display: string
      start_url: string
      icons: { src: string; sizes: string; purpose?: string }[]
    }
    expect(manifest.name).toBe(appName)
    expect(manifest.display).toBe('standalone')
    expect(manifest.start_url).toBe('/')
    expect(manifest.icons.map((i) => i.sizes)).toEqual(['192x192', '512x512', '512x512'])
    expect(manifest.icons.some((i) => i.purpose === 'maskable')).toBe(true)
    for (const icon of manifest.icons) {
      const response = await request.get(`/${icon.src}`)
      expect(response.status()).toBe(200)
      expect(response.headers()['content-type']).toBe('image/png')
    }
    // o service worker assume a página (app guardado no aparelho)
    await expect
      .poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null), {
        timeout: 15_000,
      })
      .toBe(true)
  })

  test('a API das salas nunca vem do cache do service worker', async ({ page }) => {
    await page.goto('/')
    await expect
      .poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null), {
        timeout: 15_000,
      })
      .toBe(true)
    const health = await page.evaluate(async () => {
      const response = await fetch('/api/health')
      return { status: response.status, body: (await response.json()) as unknown }
    })
    expect(health).toEqual({ status: 200, body: { ok: true, protocol: 1 } })
  })
})
