import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'

/**
 * Fluxos do jogo no sandbox de desenvolvimento (mesa + celulares ligados ao motor em memória).
 * Os cenários (`preset`) montam o estado para chegar rápido a cada tela.
 */
const NO_BOTS = 100_000

function sandbox(params: Record<string, string | number>): string {
  const query = new URLSearchParams(
    Object.entries({ sizes: '1-1-1', humans: 1, delay: NO_BOTS, ...params }).map(([k, v]) => [
      k,
      String(v),
    ]),
  )
  return `/#/sandbox?${query.toString()}`
}

const phone = (page: Page, seat = 's1'): Locator => page.getByTestId(`phone-${seat}`)
const table = (page: Page): Locator => page.getByTestId('table')

async function axe(page: Page, label: string) {
  const results = await new AxeBuilder({ page }).analyze()
  expect(results.violations, label).toEqual([])
}

async function pickCard(screen: Locator, text: RegExp) {
  await screen.locator('.hand button', { hasText: text }).first().click()
}

/** Agulha ou Tesoura: escolhe a 1ª parte possível e a 1ª casa possível, e confirma. */
async function useSpecial(screen: Locator, verb: RegExp, confirm: RegExp) {
  await screen.getByRole('button', { name: verb }).click()
  await screen.locator('.region:not([disabled])').first().click()
  await screen.locator('.cell.ok').first().click()
  await screen.getByRole('button', { name: confirm }).click()
}

test.describe('sandbox: partidas', () => {
  test.use({ locale: 'pt-BR', viewport: { width: 1700, height: 1900 } })

  test('vitória com costura: o celular joga e a mesa mostra o fim', async ({ page }) => {
    await page.goto(sandbox({ preset: 'win' }))
    const me = phone(page)
    // O cenário deixa o 1º retalho de estampa da mão fechando a costura na casa 1.
    await me
      .locator('.hand button')
      .filter({ hasNotText: /Agulha|Tesoura/ })
      .first()
      .click()
    await me.getByRole('button', { name: /^Jogar / }).click()
    await expect(me.getByRole('heading', { name: 'Onde pôr o botão?' })).toBeVisible()
    await me.locator('.option').first().click()
    await me.getByRole('button', { name: /^Jogar .* em / }).click()
    await expect(table(page).getByText('Linha Ameixa fez a costura!')).toBeVisible()
    await expect(me.getByText('Sua linha venceu!')).toBeVisible()
  })

  test('Agulha em 2 passos', async ({ page }) => {
    await page.goto(sandbox({ preset: 'needle' }))
    const me = phone(page)
    await pickCard(me, /Agulha/)
    await me.getByRole('button', { name: /Usar a Agulha/ }).click()
    await expect(me.getByRole('heading', { name: 'Agulha: passo 1 de 2' })).toBeVisible()
    await me.locator('.region:not([disabled])').first().click()
    await expect(me.getByRole('heading', { name: 'Agulha: passo 2 de 2' })).toBeVisible()
    await me.locator('.cell.ok').first().click()
    await me.getByRole('button', { name: /Usar a Agulha em/ }).click()
    await expect(table(page).getByText(/pôs um botão Ameixa em/)).toBeVisible()
  })

  test('Tesoura em 2 passos corta um botão de outra linha', async ({ page }) => {
    await page.goto(sandbox({ preset: 'scissors' }))
    const me = phone(page)
    await pickCard(me, /Tesoura/)
    await useSpecial(me, /Usar a Tesoura/, /Cortar o botão em/)
    await expect(table(page).getByText(/cortou um botão (Marfim|Grafite) em/)).toBeVisible()
  })

  test('troca de retalho sem casa (com confirmação)', async ({ page }) => {
    await page.goto(sandbox({ preset: 'swap' }))
    const me = phone(page)
    await pickCard(me, /Sem casa livre/)
    await me.getByRole('button', { name: /Trocar o retalho sem casa/ }).click()
    await expect(me.getByRole('heading', { name: 'Trocar o retalho sem casa' })).toBeVisible()
    await me.getByRole('button', { name: /^Trocar / }).click()
    await expect(table(page).getByText(/trocou .* \(sem casa\)/)).toBeVisible()
    await expect(me.getByText('Você já trocou nesta vez.')).toBeVisible()
  })

  test('empate quando ninguém tem jogada', async ({ page }) => {
    await page.goto(sandbox({ preset: 'draw' }))
    const me = phone(page)
    await pickCard(me, /Agulha/)
    await useSpecial(me, /Usar a Agulha/, /Usar a Agulha em/)
    await expect(table(page).getByRole('heading', { name: 'Empate!' })).toBeVisible()
    await expect(me.getByText('Empate: ninguém tinha jogada.')).toBeVisible()
  })

  test('entrar, montar as linhas e começar; os bots jogam', async ({ page }) => {
    await page.goto(sandbox({ humans: 2, delay: 50 }))
    await expect(table(page).getByText('Esperando 2 pessoas entrarem pelo celular.')).toBeVisible()
    await phone(page, 's1').getByRole('button', { name: 'Entrar na mesa' }).click()
    await phone(page, 's2').getByRole('button', { name: 'Entrar na mesa' }).click()
    await phone(page, 's1').getByRole('button', { name: 'Começar a partida' }).click()
    await expect(table(page).getByText('AGORA JOGA', { exact: true })).toBeVisible()
    // Depois da jogada de s1, o bot (Grafite) e s2 jogam; a mesa mostra a última jogada.
    await expect(phone(page, 's1').getByRole('heading', { name: /^Sua vez/ })).toBeVisible()
  })

  test('nome inválido não entra', async ({ page }) => {
    await page.goto(sandbox({ humans: 1 }))
    const me = phone(page)
    await me.getByLabel('SEU NOME').fill('<script>')
    await expect(me.getByText('Use de 1 a 10 letras, números ou espaço.')).toBeVisible()
    await expect(me.getByRole('button', { name: 'Entrar na mesa' })).toBeDisabled()
  })
})

test.describe('sandbox: idioma', () => {
  test.use({ viewport: { width: 1700, height: 1900 } })

  test('a interface em inglês', async ({ page }) => {
    await page.goto(sandbox({ preset: 'needle', locale: 'en' }))
    await expect(phone(page).getByRole('heading', { name: /^Your turn/ })).toBeVisible()
    await expect(table(page).getByText('NOW PLAYING', { exact: true })).toBeVisible()
  })
})

test.describe('acessibilidade (axe-core) em cada tela, isolada', () => {
  test.use({ locale: 'pt-BR' })

  test('mesa: lobby, jogo e fim', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 })
    await page.goto(sandbox({ humans: 2, only: 'table' }))
    await expect(page.getByText('Mesa aberta')).toBeVisible()
    await axe(page, 'lobby da mesa')
    await page.goto(sandbox({ preset: 'needle', only: 'table' }))
    await expect(page.getByText('AGORA JOGA', { exact: true })).toBeVisible()
    await axe(page, 'mesa em jogo')
    await page.goto(sandbox({ preset: 'win', autoplay: 'win', only: 'table' }))
    await expect(page.getByText('Linha Ameixa fez a costura!')).toBeVisible()
    await axe(page, 'fim da partida na mesa')
  })

  test('celular: entrar, mão, casa, Agulha, espera e fim', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(sandbox({ only: 's1' }))
    await expect(page.getByRole('button', { name: 'Entrar na mesa' })).toBeVisible()
    await axe(page, 'entrar')

    await page.goto(sandbox({ preset: 'win', only: 's1' }))
    await page
      .locator('.hand button')
      .filter({ hasNotText: /Agulha|Tesoura/ })
      .first()
      .click()
    await axe(page, 'mão')
    await page.getByRole('button', { name: /^Jogar / }).click()
    await page.locator('.option').first().click()
    await axe(page, 'escolher a casa')
    await page.getByRole('button', { name: /^Jogar .* em / }).click()
    await expect(page.getByText('Sua linha venceu!')).toBeVisible()
    await axe(page, 'fim no celular')

    await page.goto(sandbox({ preset: 'needle', only: 's1' }))
    await page.locator('.hand button', { hasText: 'Agulha' }).first().click()
    await page.getByRole('button', { name: /Usar a Agulha/ }).click()
    await axe(page, 'Agulha passo 1')
    await page.locator('.region:not([disabled])').first().click()
    await page.locator('.cell.ok').first().click()
    await axe(page, 'Agulha passo 2')
    await page.getByRole('button', { name: /Usar a Agulha em/ }).click()
    await expect(page.getByText('AGORA JOGA', { exact: true })).toBeVisible()
    await axe(page, 'vez de outra pessoa')
  })

  test('fim da partida no celular (sem anfitrião: espera a escolha)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(sandbox({ preset: 'win', autoplay: 'win', only: 's1' }))
    await expect(page.getByText('Sua linha venceu!')).toBeVisible()
    await axe(page, 'fim no celular do anfitrião')
  })
})

test.describe('mesa legível a 3 m', () => {
  test.use({ locale: 'pt-BR', viewport: { width: 1280, height: 720 } })

  for (const [name, params] of [
    ['lobby', { sizes: '4-4-4', humans: 6, only: 'table' }],
    ['jogo com 12 assentos', { sizes: '4-4-4', humans: 0, preset: 'needle', only: 'table' }],
    ['fim', { sizes: '4-4-4', humans: 1, preset: 'win', autoplay: 'win', only: 'table' }],
  ] as const) {
    test(`${name}: todo texto com pelo menos 18 px na base 1280 × 720, sem cortar`, async ({
      page,
    }) => {
      await page.goto(sandbox(params))
      await expect(page.locator('.stage main')).toBeVisible()
      const problems = await page.evaluate(() => {
        const out: string[] = []
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
        for (let n = walker.nextNode(); n !== null; n = walker.nextNode()) {
          const el = n.parentElement
          const text = n.textContent?.trim() ?? ''
          if (el === null || text === '' || el.closest('.visually-hidden') !== null) continue
          const box = el.getBoundingClientRect()
          if (box.width === 0) continue
          const size = parseFloat(getComputedStyle(el).fontSize)
          if (size < 18) out.push(`${String(size)}px: ${text.slice(0, 30)}`)
          if (box.bottom > 720.5 || box.right > 1280.5) out.push(`cortado: ${text.slice(0, 30)}`)
        }
        return out
      })
      expect(problems).toEqual([])
    })
  }
})

test.describe('animações', () => {
  test.use({ locale: 'pt-BR', viewport: { width: 1280, height: 720 } })

  const durations = (page: Page) =>
    page.evaluate(() =>
      ['.thread', '.appear', '.last-ring'].map((selector) => {
        const element = document.querySelector(selector)
        return element === null ? null : getComputedStyle(element).animationDuration
      }),
    )

  test('fio da costura, botão e última jogada animam', async ({ page }) => {
    await page.goto(sandbox({ preset: 'win', autoplay: 'win', only: 'table' }))
    await expect(page.locator('.thread').first()).toBeAttached()
    expect(await durations(page)).toEqual(['1.2s', '0.3s', null])
  })

  test('com "reduzir movimento" ligado, nada se move', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(sandbox({ preset: 'win', autoplay: 'win', only: 'table' }))
    await expect(page.locator('.thread').first()).toBeAttached()
    const [thread, appear] = await durations(page)
    expect(parseFloat(thread ?? '1')).toBeLessThan(0.001)
    expect(parseFloat(appear ?? '1')).toBeLessThan(0.001)
  })
})

test.describe('celular: toque e teclado', () => {
  test.use({
    locale: 'pt-BR',
    viewport: { width: 390, height: 844 },
    screen: { width: 390, height: 844 },
  })

  async function smallTargets(page: Page) {
    return page.evaluate(() =>
      [...document.querySelectorAll('button, a[href], input, select')]
        .filter((e) => {
          const r = e.getBoundingClientRect()
          return r.width > 0 && (r.width < 44 || r.height < 44)
        })
        .map((e) => (e.textContent || (e.getAttribute('aria-label') ?? '')).trim().slice(0, 30)),
    )
  }

  test('todo alvo de toque tem pelo menos 44 × 44 px', async ({ page }) => {
    await page.goto(sandbox({ humans: 2, only: 's1' }))
    expect(await smallTargets(page), 'entrar').toEqual([])
    await page.getByRole('button', { name: 'Entrar na mesa' }).click()
    expect(await smallTargets(page), 'lobby do anfitrião').toEqual([])
    await page.goto('about:blank')
    await page.goto(sandbox({ preset: 'needle', only: 's1' }))
    expect(await smallTargets(page), 'minha vez').toEqual([])
    await pickCard(page.locator('body'), /Agulha/)
    await page.getByRole('button', { name: /Usar a Agulha/ }).click()
    expect(await smallTargets(page), 'Agulha, passo 1').toEqual([])
    await page.locator('.region:not([disabled])').first().click()
    expect(await smallTargets(page), 'Agulha, passo 2').toEqual([])
  })

  test('dá para jogar só com o teclado (Tab e Enter), com foco visível', async ({ page }) => {
    await page.goto(sandbox({ preset: 'win', only: 's1' }))
    const tabTo = async (name: RegExp) => {
      for (let i = 0; i < 40; i++) {
        await page.keyboard.press('Tab')
        const focused = await page.evaluate(() => {
          const e = document.activeElement
          if (e === null || e === document.body) return null
          return {
            text: `${e.textContent} ${e.getAttribute('aria-label') ?? ''}`.trim(),
            outline: getComputedStyle(e).outlineStyle,
          }
        })
        if (focused !== null && name.test(focused.text)) {
          expect(focused.outline).not.toBe('none')
          return
        }
      }
      throw new Error(`não achei ${String(name)} com Tab`)
    }
    await tabTo(
      /^(?!.*(Agulha|Tesoura)).*(Círculo|Quadrado|Triângulo|Losango|Pentágono|Hexágono|Octógono|Cruz|Estrela|Brilho|Seta|Coração)/,
    )
    await page.keyboard.press('Enter')
    await tabTo(/^Jogar /)
    await page.keyboard.press('Enter')
    // a tela nova recebe o foco no título (o leitor de tela anuncia onde a pessoa está)
    await expect(page.getByRole('heading', { name: 'Onde pôr o botão?' })).toBeFocused()
    await tabTo(/\b[A-J]\d+\b/)
    await page.keyboard.press('Enter')
    await tabTo(/^Jogar .* em /)
    await page.keyboard.press('Enter')
    await expect(page.getByText('Sua linha venceu!')).toBeVisible()
  })
})
