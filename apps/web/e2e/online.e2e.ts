import AxeBuilder from '@axe-core/playwright'
import {
  expect,
  test,
  type Browser,
  type BrowserContext,
  type Locator,
  type Page,
} from '@playwright/test'

/**
 * Salas de verdade: a mesa e os celulares em navegadores separados, ligados ao Worker local
 * (`wrangler dev`, com prazos curtos: o bot assume 1,5 s depois de a pessoa cair na vez dela).
 */
const TABLE = { viewport: { width: 1280, height: 720 }, screen: { width: 1280, height: 720 } }
const PHONE = {
  viewport: { width: 390, height: 844 },
  screen: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
}
const END = /fez a costura!|Empate!/

async function axe(page: Page, label: string) {
  const results = await new AxeBuilder({ page }).analyze()
  expect(results.violations, label).toEqual([])
}

/**
 * Espera a sala nascer. A suíte cria muitas salas seguidas e o servidor limita a criação por
 * minuto (10 por endereço): se o limite barrar, toca em "Tentar de novo" até a janela passar,
 * como uma pessoa faria.
 */
async function untilCreated(page: Page, created: Locator) {
  await expect(async () => {
    const retry = page.getByRole('button', { name: 'Tentar de novo' })
    if (await retry.isVisible()) await retry.click()
    await expect(created).toBeVisible({ timeout: 2_000 })
  }).toPass({ timeout: 75_000, intervals: [5_000] })
}

/** Abre a mesa num navegador de tela grande e devolve o código da sala. */
async function openTable(
  browser: Browser,
): Promise<{ context: BrowserContext; page: Page; code: string }> {
  const context = await browser.newContext({ ...TABLE, locale: 'pt-BR' })
  const page = await context.newPage()
  await page.goto('/#/mesa')
  await untilCreated(page, page.getByText('Aponte a câmera do celular'))
  const code = await page.evaluate(() => localStorage.getItem('five-weave:table-room'))
  if (code === null) throw new Error('a mesa não guardou o código')
  await expect(page.getByText(code, { exact: true })).toBeVisible()
  return { context, page, code }
}

/** Um celular entra com um nome. */
async function joinPhone(browser: Browser, code: string, name: string) {
  const context = await browser.newContext({ ...PHONE, locale: 'pt-BR' })
  const page = await context.newPage()
  await page.goto(`/#/entrar?mesa=${code}`)
  await page.getByLabel('SEU NOME').fill(name)
  await page.getByRole('button', { name: 'Entrar na mesa' }).click()
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
  return { context, page }
}

/** O anfitrião põe um bot na linha indicada. */
async function addBot(host: Page, team: 'Ameixa' | 'Marfim' | 'Grafite') {
  const section = host.locator('section.box', { hasText: `Linha ${team}` })
  await section.getByRole('button', { name: /Adicionar bot/ }).click()
  await expect(section.getByText(/· Bot/)).toBeVisible()
}

/** Uma jogada qualquer pela tela do celular: escolher, confirmar. */
async function playTurn(me: Page) {
  const cards = me.locator('.hand button')
  const live = cards.filter({ hasNotText: /Sem casa livre/ })
  if ((await live.count()) === 0) {
    await cards.first().click()
    await me.getByRole('button', { name: /Trocar o retalho sem casa/ }).click()
    await me.getByRole('button', { name: /^Trocar / }).click()
    return
  }
  await live.first().click()
  await me.getByRole('button', { name: /^(Jogar |Usar a )/ }).click()
  const where = me.getByRole('heading', { name: 'Onde pôr o botão?' })
  const step1 = me.getByRole('heading', { name: /passo 1 de 2/ })
  await expect(where.or(step1)).toBeVisible()
  if (await where.isVisible()) {
    await me.locator('.option').first().click()
    await me.getByRole('button', { name: /^Jogar .* em / }).click()
  } else {
    await me.locator('.region:not([disabled])').first().click()
    await me.locator('.cell.ok').first().click()
    await me.getByRole('button', { name: / em [A-J]\d+$/ }).click()
  }
}

const myTurn = (me: Page): Locator => me.getByRole('heading', { name: /^Sua vez/ })

test.describe('salas: mesa e celulares', () => {
  test('criar mesa, entrar, montar o lobby e jogar até o fim (1 pessoa e 2 bots)', async ({
    browser,
  }) => {
    test.setTimeout(240_000)
    const table = await openTable(browser)
    await axe(table.page, 'mesa: lobby')
    const ana = await joinPhone(browser, table.code, 'Ana')
    await expect(table.page.getByText('Ana', { exact: true })).toBeVisible()
    await axe(ana.page, 'celular: lobby')
    await addBot(ana.page, 'Marfim')
    await addBot(ana.page, 'Grafite')
    await ana.page.getByRole('button', { name: 'Começar a partida' }).click()
    await expect(table.page.getByText('AGORA JOGA', { exact: true })).toBeVisible()
    await axe(table.page, 'mesa: em jogo')

    // a pessoa joga cada vez dela pela tela do celular até a partida acabar
    const phoneEnd = ana.page.getByText(/Sua linha venceu!|Linha \S+ venceu\.|Empate: ninguém/)
    let turns = 0
    for (;;) {
      await expect(myTurn(ana.page).or(phoneEnd)).toBeVisible({ timeout: 20_000 })
      if (await phoneEnd.isVisible()) break
      if (turns === 0) await axe(ana.page, 'celular: minha vez')
      await playTurn(ana.page)
      turns += 1
      await expect(myTurn(ana.page)).toBeHidden()
    }
    expect(turns).toBeGreaterThan(3)
    await expect(table.page.getByRole('heading', { name: END })).toBeVisible()
    await axe(table.page, 'mesa: fim')

    // revanche pelo celular do anfitrião
    await ana.page.getByRole('button', { name: /Revanche/ }).click()
    await expect(table.page.getByText('AGORA JOGA', { exact: true })).toBeVisible()
    await Promise.all([table.context.close(), ana.context.close()])
  })

  test('nome repetido é recusado pelo servidor; a mesa não abre no celular', async ({
    browser,
  }) => {
    const table = await openTable(browser)
    const ana = await joinPhone(browser, table.code, 'Ana')
    const context = await browser.newContext({ ...PHONE, locale: 'pt-BR' })
    const other = await context.newPage()
    await other.goto(`/#/entrar?mesa=${table.code}`)
    await other.getByLabel('SEU NOME').fill('ana')
    await other.getByRole('button', { name: 'Entrar na mesa' }).click()
    await expect(other.getByRole('alert')).toHaveText('Esse nome já está na mesa. Escolha outro.')
    await other.getByLabel('SEU NOME').fill('Bruno')
    await other.getByRole('button', { name: 'Entrar na mesa' }).click()
    await expect(other.getByRole('heading', { level: 1, name: 'Bruno' })).toBeVisible()

    await other.goto('/#/mesa')
    await expect(other.getByText(/A mesa só abre em tela grande/)).toBeVisible()
    await Promise.all([table.context.close(), ana.context.close(), context.close()])
  })

  test('quem cai: o bot assume na vez da pessoa; ela volta pelo mesmo aparelho', async ({
    browser,
  }) => {
    test.setTimeout(120_000)
    const table = await openTable(browser)
    const ana = await joinPhone(browser, table.code, 'Ana')
    await addBot(ana.page, 'Marfim')
    await addBot(ana.page, 'Grafite')
    await ana.page.getByRole('button', { name: 'Começar a partida' }).click()
    await expect(table.page.getByText('AGORA JOGA', { exact: true })).toBeVisible()

    // a página fecha (o celular "cai"); o token fica guardado no aparelho
    await ana.page.close()
    await expect(table.page.getByText('Ana saiu do jogo. Um bot joga no lugar.')).toBeVisible({
      timeout: 20_000,
    })
    // o bot joga a vez dela; a mesa segue mostrando as jogadas
    await expect(table.page.getByText(/Ana pôs|Ana cortou|Ana trocou/)).toBeVisible({
      timeout: 20_000,
    })

    // volta pelo mesmo aparelho: retoma no início da própria vez
    const again = await ana.context.newPage()
    await again.goto(`/#/entrar?mesa=${table.code}`)
    await expect(table.page.getByText('Ana voltou ao jogo.')).toBeVisible({ timeout: 20_000 })
    await expect(myTurn(again)).toBeVisible()
    await playTurn(again)
    // a jogada foi aceita: a vez passou (os bots jogam logo em seguida, então o texto
    // "Ana pôs..." pode sumir da mesa antes de ser conferido)
    await expect(myTurn(again)).toBeHidden()
    await Promise.all([table.context.close(), ana.context.close()])
  })

  test('a mesa tem botão de som, que fica lembrado no aparelho', async ({ browser }) => {
    const table = await openTable(browser)
    const toggle = table.page.getByRole('button', { name: 'Som ligado' })
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    await toggle.click()
    await expect(table.page.getByRole('button', { name: 'Som desligado' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    await table.page.reload()
    await expect(table.page.getByRole('button', { name: 'Som desligado' })).toBeVisible()
    await axe(table.page, 'mesa: lobby com o botão de som')
    await table.context.close()
  })

  test('a mesa cai e volta: a partida continua e os celulares avisam', async ({ browser }) => {
    const table = await openTable(browser)
    const ana = await joinPhone(browser, table.code, 'Ana')
    await addBot(ana.page, 'Marfim')
    await addBot(ana.page, 'Grafite')
    await ana.page.getByRole('button', { name: 'Começar a partida' }).click()
    await expect(table.page.getByText('AGORA JOGA', { exact: true })).toBeVisible()

    await table.page.close()
    await expect(ana.page.getByText('A mesa saiu do ar. A partida continua.')).toBeVisible()
    // a partida continua sem a mesa
    await expect(myTurn(ana.page)).toBeVisible({ timeout: 20_000 })
    await playTurn(ana.page)

    // a mesa reabre no mesmo aparelho e volta para a mesma sala
    const tv = await table.context.newPage()
    await tv.goto('/#/mesa')
    await expect(tv.getByText('AGORA JOGA', { exact: true })).toBeVisible()
    await expect(tv.getByText(table.code, { exact: true })).toBeVisible()
    await expect(ana.page.getByText('A mesa voltou.')).toBeVisible()
    await Promise.all([table.context.close(), ana.context.close()])
  })

  test('Como jogar: "?" no celular e botão na mesa abrem as regras; Esc fecha', async ({
    browser,
  }) => {
    const table = await openTable(browser)
    await table.page.getByRole('button', { name: 'Como jogar' }).click()
    const tableDialog = table.page.getByRole('dialog', { name: 'Como jogar' })
    await expect(tableDialog.getByRole('heading', { name: 'O objetivo' })).toBeVisible()
    await axe(table.page, 'mesa: Como jogar aberto')
    await table.page.keyboard.press('Escape')
    await expect(tableDialog).toBeHidden()

    const ana = await joinPhone(browser, table.code, 'Ana')
    const help = ana.page.getByRole('button', { name: 'Como jogar' })
    await expect(help).toHaveText('?')
    await help.click()
    const dialog = ana.page.getByRole('dialog', { name: 'Como jogar' })
    await expect(dialog.getByRole('heading', { name: 'Como jogar' })).toBeFocused()
    await axe(ana.page, 'celular: Como jogar aberto')
    await dialog.getByRole('button', { name: 'Fechar' }).click()
    await expect(dialog).toBeHidden()
    await expect(help).toBeFocused()
    await Promise.all([table.context.close(), ana.context.close()])
  })

  test('o anfitrião encerra a partida e todos voltam ao lobby', async ({ browser }) => {
    const table = await openTable(browser)
    const ana = await joinPhone(browser, table.code, 'Ana')
    const bruno = await joinPhone(browser, table.code, 'Bruno')
    await addBot(ana.page, 'Grafite')
    await ana.page.getByRole('button', { name: 'Começar a partida' }).click()
    await expect(table.page.getByText('AGORA JOGA', { exact: true })).toBeVisible()
    // só quem administra vê "Encerrar a partida"
    await expect(bruno.page.getByRole('button', { name: 'Encerrar a partida' })).toHaveCount(0)
    await ana.page.getByRole('button', { name: 'Encerrar a partida' }).click()
    await ana.page
      .getByRole('dialog', { name: 'Encerrar a partida?' })
      .getByRole('button', { name: 'Encerrar a partida' })
      .click()
    await expect(table.page.getByText('Aponte a câmera do celular')).toBeVisible()
    await expect(
      bruno.page.getByText('Ana encerrou a partida. Todos voltaram ao lobby.'),
    ).toBeVisible()
    await expect(bruno.page.getByRole('button', { name: 'Sair da mesa' })).toBeVisible()
    await Promise.all([table.context.close(), ana.context.close(), bruno.context.close()])
  })

  test('quem sai da partida vira bot; sem nenhuma pessoa, a sala é encerrada', async ({
    browser,
  }) => {
    const table = await openTable(browser)
    const ana = await joinPhone(browser, table.code, 'Ana')
    const bruno = await joinPhone(browser, table.code, 'Bruno')
    await addBot(ana.page, 'Grafite')
    await ana.page.getByRole('button', { name: 'Começar a partida' }).click()
    await expect(table.page.getByText('AGORA JOGA', { exact: true })).toBeVisible()

    await bruno.page.getByRole('button', { name: 'Sair da partida' }).click()
    await bruno.page
      .getByRole('dialog', { name: 'Sair da partida?' })
      .getByRole('button', { name: 'Sair da partida' })
      .click()
    await expect(
      bruno.page
        .getByRole('button', { name: 'Criar mesa nesta tela' })
        .or(bruno.page.getByRole('heading', { name: 'Entrar numa mesa' })),
    ).toBeVisible()
    await expect(table.page.getByText('Bruno saiu do jogo. Um bot joga no lugar.')).toBeVisible()

    await ana.page.getByRole('button', { name: 'Sair da partida' }).click()
    await ana.page
      .getByRole('dialog', { name: 'Sair da partida?' })
      .getByRole('button', { name: 'Sair da partida' })
      .click()
    await expect(
      table.page.getByRole('heading', { name: 'Esta mesa foi encerrada.' }),
    ).toBeVisible()
    await Promise.all([table.context.close(), ana.context.close(), bruno.context.close()])
  })

  test('Voltar na mesa fecha a sala para todos', async ({ browser }) => {
    const table = await openTable(browser)
    const ana = await joinPhone(browser, table.code, 'Ana')
    await table.page.getByRole('button', { name: 'Voltar' }).click()
    await table.page
      .getByRole('dialog', { name: 'Fechar esta mesa?' })
      .getByRole('button', { name: 'Fechar a mesa' })
      .click()
    await expect(table.page.getByRole('button', { name: 'Criar mesa nesta tela' })).toBeVisible()
    await expect(ana.page.getByRole('heading', { name: 'Esta mesa foi encerrada.' })).toBeVisible()
    // a mesa esquece a sala: criar de novo abre uma sala nova
    expect(
      await table.page.evaluate(() => localStorage.getItem('five-weave:table-room')),
    ).toBeNull()
    await Promise.all([table.context.close(), ana.context.close()])
  })

  test('modo online: cria a sala pelo celular, convida pelo link e cada um vê o tapete', async ({
    browser,
  }) => {
    test.setTimeout(120_000)
    // Ana cria a sala no celular
    const anaCtx = await browser.newContext({ ...PHONE, locale: 'pt-BR' })
    const ana = await anaCtx.newPage()
    await ana.goto('/')
    await ana.getByRole('button', { name: 'Criar sala online' }).click()
    await untilCreated(ana, ana.getByText('código da sala'))
    await ana.getByLabel('SEU NOME').fill('Ana')
    await ana.getByRole('button', { name: 'Entrar na sala' }).click()
    await expect(ana.getByRole('heading', { name: 'Convide os amigos' })).toBeVisible()
    await axe(ana, 'online: convite no celular')
    const code = new URLSearchParams(new URL(ana.url()).hash.split('?')[1]).get('mesa') ?? ''
    expect(code).toMatch(/^[A-Z0-9]{6}$/)

    // Bruno entra pelo link, num notebook
    const brunoCtx = await browser.newContext({
      ...TABLE,
      viewport: { width: 1366, height: 768 },
      locale: 'pt-BR',
    })
    const bruno = await brunoCtx.newPage()
    await bruno.goto(`/#/entrar?mesa=${code}`)
    await bruno.getByLabel('SEU NOME').fill('Bruno')
    await bruno.getByRole('button', { name: 'Entrar na sala' }).click()
    await expect(bruno.getByRole('heading', { name: 'Convide os amigos' })).toBeVisible()

    await addBot(ana, 'Grafite')
    await ana.getByRole('button', { name: 'Começar a partida' }).click()
    // cada aparelho mostra o tapete (casas com rótulo) e a própria mão
    for (const page of [ana, bruno]) {
      await expect(page.getByRole('img', { name: /^Casa A1, Borla/ })).toBeVisible()
    }
    await axe(bruno, 'online: partida no notebook')

    // quem tiver a vez escolhe um retalho: as duas casas aparecem marcadas no próprio tapete
    const players = [ana, bruno]
    // a vez é de uma das pessoas (cada aparelho tem a própria página, por isso o poll)
    await expect
      .poll(async () => (await myTurn(ana).isVisible()) || (await myTurn(bruno).isVisible()), {
        timeout: 20_000,
      })
      .toBe(true)
    const me = (await myTurn(ana).isVisible()) ? ana : bruno
    const other = me === ana ? bruno : ana
    await me
      .locator('.hand button')
      .filter({ hasNotText: /Agulha|Tesoura|Sem casa livre/ })
      .first()
      .click()
    await expect(me.locator('svg text.mark', { hasText: /^1$/ })).toBeVisible()
    await expect(other.locator('svg text.mark')).toHaveCount(0)
    await me.getByRole('button', { name: /^Jogar / }).click()
    await me.locator('.option').first().click()
    await me.getByRole('button', { name: /^Jogar .* em / }).click()
    // a jogada aparece no tapete do outro aparelho
    await expect(
      other.getByRole('img', { name: /botão Linha (Ameixa|Marfim), última jogada/ }),
    ).toBeVisible()
    await Promise.all(players.map((p) => p.context().close()))
  })
})
