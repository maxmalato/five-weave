# CLAUDE.md

Instruções para o Claude Code neste repositório. Leia antes de qualquer tarefa. Segue o padrão do `village-flood`, do `senhorio-web` e do `magnifier-cases`.

## O projeto

Trama de Cinco (`five-weave`): jogo de **alinhar 5 botões** para o navegador, de 3 a 12 assentos (pessoas ou bots), sempre em **3 linhas** de 1 a 4 assentos, no modo **mesa + celulares**: uma tela grande (TV, notebook ou tablet) mostra o tapete e cada celular é a mão de uma pessoa. Tema têxtil: tapete (10 × 10 estampas), botões, retalhos (cartas), Agulha (vale para qualquer casa livre), Tesoura (corta um botão de outra linha) e costura (5 botões em fila). Vence a primeira linha que fizer 1 costura. A vez passa **por linha** (Ameixa → Marfim → Grafite), com revezamento dentro de cada linha, para linhas de tamanhos diferentes jogarem o mesmo número de turnos. Roda em celular, tablet, desktop e Smart TV com navegador, como PWA. Todas as idades (8+).

- Regras: `docs/five-weave-rules.md`.
- Especificação técnica: `docs/five-weave-tech-spec.md`.
- Situação das etapas: `docs/ROADMAP.md`. Confira antes de começar e atualize ao começar ou fechar uma etapa.
- Mockups: `docs/mockups/` (leia `LEIA-ME.md`, que lista as diferenças entre os mockups e as regras).
- Marca: `docs/brand/` (logo em SVG e PNG; leia `LEIA-ME.md`).
- Decisões: seção "Registro de decisões" no fim de `docs/five-weave-rules.md`. Decisão nova entra no topo, com data e motivo.

Ordem de leitura: regras, especificação técnica, roadmap.

## Valores e regras ainda em teste

Todo valor marcado **(inicial)** e toda regra marcada **(a testar)** nos documentos é hipótese e **pode mudar**. Por isso:

- Nenhum desses valores fica fixo no código. Contagem de retalhos, tamanhos de mão, formações e metas ficam em dados validados por schema (spec, seção 7).
- Antes de mudar um valor, rode a simulação e registre o resultado. Mudança de valor é mudança em dados, não em código.
- Se um documento estiver ambíguo ou duas regras se contradisserem, **não invente**: pergunte ao dono do projeto ou registre em "Pontos em aberto" (regras, seção 11).
- **Fora da v1:** partida solo contra bots, vários tapetes, temporizador de turno. (O modo online, cada um no próprio aparelho, entrou na v1 em 06/12/2026.) Não escreva esse código nem reserve campos no estado.
- **Sem dicas e sem chat:** o app não tem sugestão, dica de jogada nem chat; os bots não dão dica. Mesmo não verificável, "não dar dicas à própria linha" é regra do jogo.
- **Sala:** código sempre com **6 caracteres** e, no modo mesa, o lobby da mesa **sempre** mostra um QR que abre a sala com o código. Durante a partida, a mesa mostra só o código de 6 caracteres, no cabeçalho. Não há senha separada.

## Idioma

| Item | Idioma |
| --- | --- |
| Pastas, arquivos, nomes no código, ações, eventos, chaves do JSON, branches | Inglês |
| Documentos em `docs/`, comentários no código | PT-BR |
| Textos do jogo (interface) | PT-BR e inglês (i18n desde o início) |
| README | **Duas versões, obrigatórias:** `README.md` (PT-BR) e `README.en.md` (inglês), com link de uma para a outra e conteúdo equivalente. Mantenha as duas atualizadas a cada etapa. Mudou uma, mude a outra na mesma tarefa. |
| Mensagens de commit | PT-BR no imperativo ("Adiciona detecção de costuras") |

O nome público "Trama de Cinco" é **definitivo** (liberado após a consulta ao INPI, 02/12/2026). Mesmo assim, ele continua em uma única constante de i18n (`appName`) e nunca é espalhado pelo código. O nome de código é `five-weave`. Glossário PT para EN: regras, seção 14.

Respostas ao dono do projeto em PT-BR.

## Arquitetura (resumo da spec)

Arquitetura limpa: dependências apontam para dentro (UI e servidor dependem do motor; o motor não depende de ninguém).

- `packages/engine`: motor de regras em TypeScript puro. `transition(state, action, ctx)` é pura e devolve `{ ok, state, events, reason }`. Sem APIs de navegador ou da Cloudflare, sem I/O. Aleatoriedade só por PRNG com semente (nunca `Math.random`). Costuras ficam **registradas no estado** (`seams`, cada uma com exatamente 5 casas); os botões travados são derivados delas. Só os 5 botões da costura travam; os extras na mesma fila continuam cortáveis.
- `packages/content`: símbolos, cores, tapete `rug-1`, textos PT-BR e EN, listas de apelidos (sugestão de nome).
- `packages/protocol`: tipos das mensagens cliente/servidor.
- `packages/kit`: salas, assentos, reconexão, limites e modo mesa, **agnóstico de jogo** (só conhece `GameDefinition`). Vem do `senhorio-web` e do `village-flood`.
- `packages/bots`: `botMove` (políticas ideal, casual e aleatória), funções puras, **só sobre `SeatView`**.
- `packages/sim`: simulação em lote e gerador e avaliador de tapete (fora do `pnpm test`).
- `apps/web`: Svelte 5 + Vite + PWA. Só desenha a visão, envia ações e anima eventos. Nunca calcula regra.
- `apps/server`: Cloudflare Worker + um Durable Object por sala. Roda o mesmo motor, valida quem envia cada ação e **só envia `viewFor`**.
- Tapete, botões e símbolos em HTML + SVG, sem engine 3D e sem canvas.

## Comandos

Requisitos: Node 24 LTS (`.nvmrc`) e pnpm 12 (versão fixada em `packageManager`).

```bash
pnpm install                         # instala e gera os tipos do Worker (wrangler types)
pnpm lint                            # ESLint, Prettier e checagem do appName
pnpm typecheck                       # tsc em cada pacote e svelte-check no app web
pnpm test                            # Vitest em todos os pacotes
pnpm build                           # build do app web e build de teste do Worker
pnpm e2e                             # Playwright + axe-core (apps/web)
pnpm format                          # Prettier (código; os documentos .md não são formatados)
pnpm --filter @five-weave/web dev    # app web em desenvolvimento
pnpm --filter @five-weave/server dev # Worker local (wrangler dev)
```

Tapete, bots e simulação (`packages/sim`; fora do `pnpm test`):

```bash
pnpm --filter @five-weave/sim simulate --games 10000             # relatório em packages/sim/reports/
pnpm --filter @five-weave/sim simulate --rules <arquivo.json>    # experimento com outros dados
pnpm --filter @five-weave/sim sim:check                          # checagem reduzida da CI (quebra se uma meta falhar)
pnpm --filter @five-weave/sim rug:evaluate --rug rug-1 --games 2000
pnpm --filter @five-weave/sim rug:generate --id rug-1 --seed 20261201 --out ../content/rugs/rug-1.json
```

Dados do jogo: `packages/content/data/rules.json` (valores de regra, inclusive `handCompensation`), `data/bots.json` (pesos dos bots), `data/nicknames.json` (apelidos que sugerem o nome) e `rugs/rug-1.json` (o tapete do jogo, gerado). Todos validados com Zod (`zod/mini`) ao carregar. Metas da simulação em `packages/sim/data/targets.json` (`provisional: true` = "a testar": aparece no relatório mas não quebra a CI). O motor recebe regras e tapete como dados: `newGame(config, { rules, rug }, seed)`. Os bots recebem só a visão do assento: `botMove(view, policy, { rug, data, rng })`. Relatório da Etapa 2: `docs/simulation-report.md`.

Pacotes: `@five-weave/engine`, `content`, `protocol`, `kit`, `bots`, `sim`, `web` e `server`. As versões das dependências ficam no catálogo do `pnpm-workspace.yaml` (use `"catalog:"` nos `package.json`). O pnpm bloqueia versões publicadas há menos de 1 dia e scripts de instalação fora da lista `allowBuilds`: não desligue essas proteções.

As fronteiras da arquitetura são regras do ESLint (`eslint.config.js`): o motor não importa nenhum pacote e não usa `Math.random`, `Date` nem APIs de ambiente; os bots só usam o motor e o conteúdo; o `kit` não conhece o jogo. O `scripts/check-app-name.mjs` falha se o nome público aparecer no código fora da constante `appName`.

Para rodar o E2E com um Chromium já instalado (sem `playwright install`), defina `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`.

Sandbox de desenvolvimento (Etapa 3; só no `dev`, fora do build de produção): `http://localhost:5173/#/sandbox`. Mostra a mesa e os celulares lado a lado, com o motor em memória no lugar do servidor. Parâmetros: `sizes=2-1-1` (assentos por linha), `humans=2` (quantos são pessoas; o resto é bot), `seed`, `locale=en`, `preset=win|needle|scissors|swap|draw` (partida pronta para testar), `only=table` ou `only=s2` (uma tela só), `delay` (ms antes da jogada do bot) e `autoplay=win`. Capturas das telas em `docs/screens/`.

Salas de verdade (Etapa 4): em um terminal, `pnpm --filter @five-weave/server dev` (Worker na porta 8787); em outro, `pnpm --filter @five-weave/web dev` (o Vite repassa `/api` ao Worker). Abra `http://localhost:5173/#/mesa` numa janela grande e `http://localhost:5173/#/entrar?mesa=CÓDIGO` em outras (com tela de celular nas ferramentas do navegador). O E2E tem três projetos: `smoke` e `online` (build de produção servido pelo Worker local em 8788, com o bot assumindo em 1,5 s) e `sandbox` (servidor do Vite). Os testes do servidor rodam no workerd (`@cloudflare/vitest-plugin`) e entram no `pnpm test`. O `pnpm build` compila o site antes do Worker (o Worker serve `apps/web/dist`).

O `scripts/check-tv-css.mjs` (no `pnpm lint` e no build do app web) falha se a mesa ou as peças usarem CSS que a Smart TV não entende (`gap` em flexbox, `inset`, `aspect-ratio`, `:is()`, `:where()`, `clip-path`). O `scripts/check-tv-js.mjs` falha se o JavaScript do app usar funções que não existem no Chromium 63 (base da mesa) e que não estão em `apps/web/src/polyfills.ts` (complementos carregados primeiro, só quando faltam). Não use `bind:clientWidth`/`bind:clientHeight` na mesa (exigem ResizeObserver). Texto da mesa: pelo menos 18 px na base 1280 × 720 (um E2E confere).

PWA (Etapa 5): `vite-plugin-pwa` no `apps/web/vite.config.ts` (manifesto com o `appName`, ícones em `apps/web/public/`, copiados de `docs/brand/`; a API nunca vem do cache). Teste em aparelhos reais: `pnpm serve:lan` (build + Worker na rede local, porta 8787) e o roteiro `docs/device-test.md`. Cores: `node scripts/color-report.mjs` e `docs/color-report.md`.

Modo online (Etapa 7, 06/12/2026): "Criar sala online" (`#/online`) cria a sala sem mesa (`POST /api/rooms` com `{ mode: 'online' }`) e leva à tela de entrar; quem entra primeiro é o anfitrião. Telas em `apps/web/src/lib/online/` (`OnlineLobby` com convite por link, código e QR; `OnlineGame` com tapete e mão; `OnlineHeader`). Elas reaproveitam as telas do celular dentro do contexto `setEmbedded()` (`embed.ts`): sem o cabeçalho do celular e com textos que falam do tapete em vez da mesa. As casas do retalho escolhido aparecem marcadas (1 e 2) só no próprio aparelho (`onPreview` do `PhoneGame`). Sons em cada aparelho. Sandbox: `mode=online&only=s1`.

Publicação (Etapa 7): o job `deploy` da CI publica na Cloudflare (`wrangler deploy`, endereço `workers.dev`) a cada envio à `main`, depois de todos os testes; usa os segredos `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` do GitHub Actions e é pulado sem eles. Branches `develop/*` nunca publicam. Cabeçalhos de segurança (CSP etc.) em `apps/web/public/_headers`; um E2E confere. Passo a passo em `docs/deploy.md`.

Acabamento (Etapa 6): sons sintetizados na mesa e, no modo online, em cada aparelho (`apps/web/src/lib/sound/`, Web Audio, sem arquivos; nenhuma informação só por som); animações só de opacidade ou tracejado, desligadas por `prefers-reduced-motion`; mesa e celular carregados sob demanda no `App.svelte`; `scripts/check-bundle-size.mjs` (no build do app web) limita o JavaScript comprimido. Checklists em `docs/accessibility-checklist.md` e `docs/performance.md`. Nos componentes Svelte, use seletores só de classe: seletor de elemento dentro de outro gera `:where()`. A interface (`apps/web/src`, fora de `src/sandbox/`) não pode importar funções de regra do motor nem os bots (ESLint).

## Regras de trabalho

- **Siga a documentação oficial** de cada tecnologia (Svelte 5, Vite, vite-plugin-pwa, Cloudflare Workers/Durable Objects, Vitest, Playwright). Evite soluções obsoletas ou depreciadas.
- **Stack confirmada** com o dono do projeto em 01/12/2026 (regras, "Registro de decisões"). Mudança de stack ou de versão principal precisa de nova aprovação.
- **Testes obrigatórios.** Toda mudança no motor vem com teste (Vitest). Propriedades com fast-check (conservação dos 104 retalhos, costuras que nunca diminuem e nunca passam de 1 casa em comum entre si, botão travado nunca é cortado, `transition` nunca muta a entrada, replay determinístico, `legal` igual à força bruta, `viewFor` nunca vaza). Rode `pnpm lint`, `pnpm typecheck` e `pnpm test` antes de cada commit. Etapa com teste falhando não fecha.
- **Motor, tapete, bots e simulação primeiro.** Não comece a interface antes de a Etapa 2 (simulação) fechar e o dono aprovar. Os números abertos são calibrados ali, quando mudar custa pouco.
- **Branches:** a `main` é a versão publicada. Nunca commite direto na `main`. Toda tarefa nova começa numa branch criada a partir da `main` atualizada, com o nome `develop/nome-da-tarefa` (minúsculas e hífens, em inglês). Envie a branch para o GitHub, onde o CI roda os testes sem publicar. O dono do projeto testa e faz o merge; não faça merge nem abra pull request sem pedido.
- **Commits pequenos** por funcionalidade, em PT-BR no imperativo; uma tag por etapa (ver roadmap).
- **Tags e releases são criadas manualmente pelo dono do projeto.** Ao fechar uma etapa, avise e passe o passo a passo: nome da tag, commit (hash curto), título e descrição sugeridos, e o caminho no GitHub (Releases → Draft a new release).
- **Dois computadores:** o GitHub é a única fonte da verdade. No início da sessão, confira se a cópia local está atualizada (`git pull`); ao terminar, deixe tudo commitado e enviado.
- **Dependências:** só bibliotecas conhecidas e mantidas; ferramentas de teste e build como dependências de desenvolvimento. Peça aprovação antes de adicionar dependência de produção nova (inclusive o validador de schema e o gerador de QR).
- **Originalidade (regra de ouro de propriedade intelectual):** nome, arte, textos, sons e **a disposição do tapete** são originais. Nada copiado de outros jogos (nem nomes, nem baralho, nem arte, nem a disposição das casas de um tabuleiro comercial). **Nunca digite nem reconstrua a disposição de outro tabuleiro**: o `rug-1.json` nasce do gerador, com semente registrada. As inspirações gerais servem só como ideias de mecânica.

## Informação escondida (regra de ouro deste jogo)

- O conteúdo das mãos, a ordem do saco e a semente **nunca** saem do motor/servidor. A **mesa** só vê `TableView` (sem nenhuma mão). Cada **celular** só vê `SeatView` com a **própria** mão. Os bots só veem o `SeatView` do próprio assento.
- Eventos são sempre públicos: `hand-refilled` traz só a quantidade, nunca quais retalhos.
- A mesa **nunca** mostra prévia do retalho escolhido nem das casas dele: só depois da confirmação.
- Nenhum log, erro, evento de telemetria ou mensagem de teste pode conter mão alheia, ordem do saco ou semente. O teste de vazamento (spec, seção 11) é obrigatório e roda no motor e no servidor.

## Segurança e privacidade

- Nenhum segredo no repositório (chaves, tokens, senhas, IDs de conta da Cloudflare). Credenciais só no painel da Cloudflare, no `wrangler secret` ou nos segredos do GitHub Actions. Mantenha um `.env.example` só com valores fictícios.
- O servidor é a única fonte da verdade: valida `actorsOf` e toda ação antes de aplicar. O cliente nunca é confiável.
- Token de assento (e de mesa) guardado apenas como hash (SHA-256). Limite de 40 mensagens por 10 s por conexão. Limite de tentativas de entrada em sala (código de 6 caracteres). Sala expira em 12 h.
- Princípio do menor privilégio em permissões, tokens e acessos.
- Jogo para todas as idades: sem conta, sem chat, sem compras, sem anúncios, sem rastreadores, sem analytics (LGPD). Nada de dado pessoal em logs.
- **Nome do jogador:** único texto livre do jogo. Até 10 caracteres (letras, números e espaço), validado no servidor, com filtro de palavras impróprias, começando com um apelido sorteado; o anfitrião pode trocar um nome impróprio; some com a sala e nunca vai para log (regras, seção 13).
- Exemplos e testes com dados fictícios (nomes sugeridos: Ana, Bruno, Carla, Diego, Elisa, Fábio; apelidos como "Raposa Atenta"; endereços de exemplo `example.com`).
- LGPD (dados de crianças) e ECA Digital: o dono do projeto revisa com um advogado antes da publicação. Não afirme conformidade jurídica; registre dúvidas.

## Qualidade e acessibilidade

- Nada depende só de cor: botão com cor, formato e furinhos; estampa com símbolo e cor; retalho sem casa com borda tracejada, opacidade menor e texto; costura com fio e contorno.
- Alvos de toque de pelo menos 44 px, contraste mínimo 4,5:1, foco visível, rótulos por casa ("Casa H3, livre"), vez e jogadas em `aria-live`, `prefers-reduced-motion` respeitado. Linguagem de leitura fácil (8 anos). Texto da mesa legível a 3 m.
- axe-core em todas as telas.
- A tela da mesa só aparece quando `Math.min(screen.width, screen.height) >= 600` (tela física). Teste em aparelho real: celular (inclusive com "site para computador"), tablet, notebook e **navegador de Smart TV** antes de fechar a etapa de mesa.
- **Navegadores de Smart TV são antigos:** na tela da mesa, desenhe peças em SVG e evite `gap` em flexbox, `inset`, `aspect-ratio`, `:is()` e `clip-path` para desenhar peças (spec, seção 2). Os mockups usam esses recursos por rapidez; a implementação não deve copiá-los.
