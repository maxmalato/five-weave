# Trama de Cinco (`five-weave`): especificação técnica para o Claude Code

Pré-requisito: ler `docs/five-weave-rules.md`. Este documento é a base para implementar a v1. Nomes de código em inglês. A stack é uma proposta que reaproveita a do Enchente na Vila (`village-flood`), a do Senhorio Web (`senhorio-web`) e a do Casos da Lupa (`magnifier-cases`); confirmar antes de iniciar. Siga as documentações oficiais de cada tecnologia, arquitetura limpa e segurança por padrão.

Valores marcados **(inicial)** e regras marcadas **(a testar)** no documento de regras são hipóteses. Seus parâmetros ficam em dados de configuração (seção 7), nunca fixos no código.

## 1. Objetivos e fora de escopo (v1)

Objetivos: jogo de alinhar botões para 3 a 12 assentos (pessoas ou bots), sempre em 3 linhas de 1 a 4 assentos,, no modo **mesa + celulares**: uma tela grande (TV, notebook ou tablet) mostra o tapete e cada celular é a mão de uma pessoa. PWA para celular, tablet, desktop e navegador de Smart TV. Um tapete fixo (disposição gerada e validada), 12 símbolos × 4 cores, retalhos, Agulha e Tesoura, costuras, bots (ideal, casual, aleatório) e simulação em lote.

Fora de escopo da v1: contas, ranking, chat, texto livre além do nome do jogador (até 10 caracteres), dicas ou sugestões de jogada, partida solo contra bots, vários tapetes, temporizador de turno, compras e anúncios (seções 12 e 13).

## 2. Stack proposta

TypeScript estrito, Svelte 5, Vite, `vite-plugin-pwa` (Workbox), pnpm monorepo, Vitest, fast-check, Playwright, axe-core, Cloudflare Workers com um Durable Object por sala (armazenamento SQLite, WebSocket). Validador de schema para os dados (por exemplo Zod; confirmar). Gerador de QR: biblioteca pequena e mantida (por exemplo `qrcode-generator`; **dependência de produção nova: pedir aprovação**). Sem engine 3D nem canvas: o tapete é HTML + SVG.

**Navegadores de Smart TV são antigos.** Defina o alvo de build conservador (por exemplo `es2017` e CSS com autoprefixer) e **teste em TV real** antes de fechar a etapa de mesa. Para a tela da mesa, evite recursos recentes: `gap` em flexbox, `inset`, `aspect-ratio`, `:is()`/`:where()`, `clip-path` para desenhar peças, `structuredClone` e encadeamento opcional sem transpilar. Desenhe peças (botões, símbolos, borlas, fio) em **SVG inline** e use CSS Grid com `grid-gap`. Avalie `@vitejs/plugin-legacy` só se a TV real exigir. **(a testar)**

## 3. Estrutura sugerida

```
apps/web            Svelte 5 PWA (tela da mesa, tela do jogador, sandbox de desenvolvimento)
apps/server         Worker + Durable Object (sala)
packages/engine     regras puras, tapete, costuras, PRNG (sem I/O)
packages/content    símbolos, cores, tapete rug-1, textos PT-BR e EN, listas de apelidos (sugestão de nome)
packages/protocol   tipos de mensagem cliente/servidor
packages/kit        salas, assentos, reconexão, limites, modo mesa (agnóstico de jogo)
packages/bots       botMove e as políticas ideal, casual e aleatória
packages/sim        CLI de simulação em lote, gerador e avaliador de tapete
```

`packages/kit` vem do `senhorio-web` e do `village-flood` (ciclo de vida da sala, token de assento com hash, limite de mensagens, expiração, modo mesa, máquina de desconexão). Ele conhece o jogo só por uma interface:

```ts
interface GameDefinition<State, Action, Event, Config, SeatView, TableView> {
  id: string
  newGame(config: Config, seed: number): State
  transition(state: State, action: Action, ctx: Ctx): Result<State, Event>
  actorsOf(state: State): SeatId[]
  viewFor(state: State, seat: SeatId | 'table'): SeatView | TableView   // NÃO é identidade neste jogo
  botMove(view: SeatView, policy: BotPolicy, ctx: BotContext): BotDecision  // só a visão do próprio assento
}
```

Neste jogo, `newGame` também recebe os dados (`GameData`: regras e tapete, já validados pelo `content`), porque o motor não depende de nenhum pacote. A `GameDefinition` do jogo é montada no servidor com esses dados (Etapa 4).

Diferença importante em relação ao `village-flood`: aqui existe informação escondida **por assento**. `viewFor(state, seat)` devolve só a mão daquele assento; `viewFor(state, 'table')` não tem mão nenhuma. Nenhuma das duas traz a ordem do saco nem a semente. O servidor só envia o resultado de `viewFor`. O bot recebe a visão do próprio assento, nunca o estado completo.

## 4. Domínio (`packages/engine`)

```ts
type TeamId = 'plum' | 'ivory' | 'graphite'
type SymbolId = 'circle' | 'square' | 'triangle' | 'diamond' | 'pentagon' | 'hexagon'
              | 'octagon' | 'cross' | 'star' | 'sparkle' | 'chevron' | 'heart'
type HueId = 'red' | 'blue' | 'yellow' | 'green'
type StampId = number          // 0..47 = symbolIndex * 4 + hueIndex
type PatchId = number          // 0..103, uma peça física
type CellIndex = number        // 0..99 = row * 10 + col (row 0 = linha 1, col 0 = coluna A)
type SeatId = string

// Retalhos: ids derivados das quantidades dos dados (seção 7): primeiro as estampas
// (patchId = stampId * stampCopies + copy), depois as Agulhas, depois as Tesouras.
// Com os valores iniciais: 0..95 estampas, 96..99 Agulhas, 100..103 Tesouras.
type PatchKind = { kind: 'stamp'; stamp: StampId } | { kind: 'needle' } | { kind: 'scissors' }
function patchKind(id: PatchId, counts: PatchCounts): PatchKind | null

interface RugLayout {           // dado, em packages/content (seção 6)
  id: string                    // 'rug-1'
  seed: number                  // semente usada pelo gerador (registro)
  cells: (StampId | null)[]     // 100 entradas; null = Borla (cantos)
}

interface Seat { id: SeatId; team: TeamId; kind: 'human' | 'bot'; nickname: string }  // nome livre, até 10 caracteres (validado no servidor)

interface GameConfig {
  seats: Seat[]                 // as 3 linhas; dentro de cada linha, a ordem é a do revezamento
  rugId: string
  firstTeam?: TeamId            // revanche: a linha que começa; sem valor, o motor sorteia a linha
}

interface GameData {            // resolvido pelo chamador a partir do content
  rules: RulesData
  rug: RugLayout
}

interface Ctx { seat: SeatId }  // quem enviou a ação (o servidor confere com actorsOf)

interface Seam {
  team: TeamId
  cells: CellIndex[]            // exatamente 5 casas em reta (botões da linha ou Borla)
}

interface GameState {
  config: GameConfig
  rug: RugLayout                // cópia do tapete: o estado é autossuficiente
  patchCounts: PatchCounts      // dos dados; define os PatchId
  teams: TeamId[]               // as 3 linhas, na ordem da vez (dos dados)
  firstTeam: TeamId             // linha que começou (para a revanche)
  seamsToWin: number            // 1 (dos dados)
  buttons: (TeamId | null)[]    // 100 entradas
  seams: Seam[]                 // costuras feitas; nunca diminuem; guardadas no estado
  bag: PatchId[]                // ordem escondida
  basket: PatchId[]             // público; o último é o mais recente
  hands: Record<SeatId, PatchId[]>
  handSizes: Record<SeatId, number>  // mão de cada assento (total de jogadores + compensação)
  current: SeatId
  swapped: boolean              // já trocou neste turno
  nextInTeam: Record<TeamId, SeatId>  // quem joga na próxima vez de cada linha (revezamento)
  skipped: SeatId[]             // assentos pulados desde a última jogada (todos = empate)
  turn: number
  status: 'playing' | 'finished'
  result: { kind: 'win'; team: TeamId } | { kind: 'draw' } | null
  rng: RngState                 // PRNG com semente; nunca Math.random
}

type Action =
  | { type: 'swap'; patchId: PatchId }                       // trocar retalho sem casa
  | { type: 'play-stamp'; patchId: PatchId; cell: CellIndex } // retalho de estampa
  | { type: 'play-needle'; patchId: PatchId; cell: CellIndex }
  | { type: 'cut'; patchId: PatchId; cell: CellIndex }        // Tesoura

// Eventos são SEMPRE públicos (podem ir para a mesa e para todos os celulares).
type GameEvent =
  | { type: 'game-started'; first: SeatId }
  | { type: 'patch-swapped'; seat: SeatId; patchId: PatchId }
  | { type: 'button-placed'; seat: SeatId; team: TeamId; cell: CellIndex; patchId: PatchId }
  | { type: 'button-cut'; seat: SeatId; victim: TeamId; cell: CellIndex; patchId: PatchId }
  | { type: 'seam-formed'; team: TeamId; cells: CellIndex[]; seams: number }
  | { type: 'hand-refilled'; seat: SeatId; count: number }      // só a quantidade, nunca quais
  | { type: 'bag-reshuffled'; size: number }
  | { type: 'turn-skipped'; seat: SeatId }
  | { type: 'turn-passed'; next: SeatId }
  | { type: 'game-finished'; result: NonNullable<GameState['result']> }
```

### 4.1 Visões

```ts
interface PublicView {
  rugId: string                           // o cliente carrega o tapete do content
  patchCounts: PatchCounts                // pública: decodifica os PatchId (patchKind)
  seats: Seat[]; seamsToWin: number
  buttons: (TeamId | null)[]
  basket: PatchId[]; bagCount: number
  handCounts: Record<SeatId, number>
  current: SeatId; swapped: boolean; turn: number
  seams: Seam[]                           // públicas (a mesa desenha o fio)
  locked: CellIndex[]                     // derivado das costuras (só casas com botão)
  longestRun: Partial<Record<TeamId, number>>  // linhas em jogo; só para exibir (sem botão = 0)
  status: GameState['status']; result: GameState['result']
}
interface TableView extends PublicView { viewer: 'table' }     // sem mãos
interface SeatView extends PublicView {
  viewer: 'seat'
  me: SeatId
  hand: PatchId[]
  legal: LegalMoves                       // derivado só da própria mão e do tapete
}
interface LegalMoves {
  patches: { patchId: PatchId; cells: CellIndex[]; dead: boolean }[]
  canSwap: boolean
}
```

`legal` é uma conveniência calculada a partir da mão e do tapete. O servidor **sempre revalida** a ação.

## 5. Regras como funções

Todas puras, sem I/O, sem `Date` e sem `Math.random`. Aleatoriedade só pelo PRNG do estado (`sfc32` semeado por `splitmix32`; as funções recebem o estado do PRNG e devolvem o novo).

- `stampOfCell(rug, cell)`, `cellsOfStamp(rug, stamp)` (exatamente 2 casas), `coordOf(cell)` ("C4") e `parseCoord`.
- `newSeams(rug, buttons, seams, team, cell): Seam[]`: costuras criadas pelo botão posto em `cell`. Para cada uma das 4 direções (linha, coluna e as duas diagonais), considera as janelas de **5 casas** que contêm `cell`, em que toda casa é botão da linha **ou** Borla (`rug.cells[i] === null`) e que dividem **no máximo 1 casa** com cada costura já feita da mesma linha. Em cada direção vale **a primeira janela** (a mais perto do topo; na horizontal, a mais perto da esquerda; na diagonal que desce para a esquerda, "mais perto do topo" vence, interpretação registrada nas regras, seção 11); se houver duas janelas na mesma direção que dividem só 1 casa entre si (9 casas contínuas, botão no meio), valem **as duas**. Direções diferentes podem criar costuras na mesma jogada (dividem só `cell`).
- `lockedCells(rug, seams): Set<CellIndex>`: casas **com botão** (não Borla) que fazem parte de alguma costura. Só os 5 botões da costura travam; um 6º botão na mesma fila continua cortável. Derivado de `state.seams`.
- `longestRun(rug, buttons, team): number`: maior fila contínua da linha (a Borla conta como da linha), nas 4 direções; filas só de Borla não contam (sem botão, 0). **Só para exibir** ("maior fila 4 de 5"); não decide costura nem vitória.
- `cutTargets(state, team)`: casas com botão de outra linha e que não estão travadas.
- `playableCells(state, seat, patchId)`: estampa → as casas livres entre as 2 da estampa; Agulha → todas as casas livres (exceto Borlas); Tesoura → `cutTargets`.
- `isDead(state, seat, patchId)` (a Tesoura depende da linha do assento): sem nenhuma casa jogável (estampa com as 2 casas ocupadas; Agulha sem casa livre; Tesoura sem alvo).
- `validTeams(rules, counts)`: sempre as 3 linhas, cada uma com `teamSize.min` a `teamSize.max` assentos (1 a 4), e um tamanho de mão para o total. `teamCounts(rules, seats)`, `minPlayers` (3), `maxPlayers` (12), `botsNeeded(rules, humans)` (com 1 pessoa, 2 bots) e `handSizeFor(rules, players)` vêm dos dados (seção 7). `membersOf(seats, team)` dá a ordem do revezamento.
- `canShowTable({ width, height })` fica no `packages/kit` (modo mesa), não no motor.
- `viewFor(state, seat | 'table')`: ver 4.1 e a seção 11 (vazamento).

**`newGame(config, data, seed)`:** valida as linhas (3, de 1 a 4 assentos cada), os assentos (ids únicos, nenhum chamado `table`, linha conhecida) e o tapete; monta os retalhos a partir dos dados; embaralha o saco com o PRNG; distribui as mãos; sorteia a **linha** que começa, com chances iguais (ou usa `config.firstTeam`), e começa pelo 1º assento dela; devolve `{ ok: true, state, events }` com o evento `game-started`, ou `{ ok: false, reason }` com `rug-mismatch`, `invalid-rug`, `invalid-formation`, `invalid-seats` ou `not-enough-patches`.

**`transition(state, action, ctx)`:** devolve `{ ok: true, state, events } | { ok: false, reason }` e **nunca muta a entrada**. Razões: `game-over`, `not-your-turn`, `invalid-action` (formato inválido), `patch-not-in-hand`, `wrong-patch-kind`, `cell-not-allowed`, `swap-already-used`, `patch-not-dead`, `nothing-to-draw`.

Ordem de cada ação:

1. **`swap`:** exige `!swapped`, retalho na mão e `isDead`. **Compra primeiro** (se o saco estiver vazio, embaralha o cesto de volta, com evento `bag-reshuffled`; se saco e cesto estiverem vazios, recusa com `nothing-to-draw`) e **só depois** põe o retalho trocado no cesto. Assim o mesmo retalho nunca volta na mesma troca. Marca `swapped = true`. O turno **não** passa. Depois verifica `autoSkipIfStuck`.
2. **`play-stamp` / `play-needle`:** valida a casa por `playableCells`; põe o botão da linha do assento; repõe a mão (compra antes de pôr o retalho jogado no cesto, com a mesma regra de embaralhar); evento `button-placed`; chama `newSeams` e guarda as novas costuras em `state.seams` (emite `seam-formed` para cada uma); se o total de costuras da linha chegar a `seamsToWin`, emite `game-finished`.
3. **`cut` (Tesoura):** valida a casa em `cutTargets`; esvazia a casa; repõe a mão; evento `button-cut`. Não põe botão.
4. **Fim do turno:** zera `swapped` e `skipped` e passa a vez **por linha**: a linha seguinte (Ameixa → Marfim → Grafite → Ameixa…) joga com `nextInTeam[linha]`, que avança para o próximo membro dela (revezamento). Incrementa `turn` e emite `turn-passed`. Se o assento da vez não tem jogada (`autoSkipIfStuck`), emite `turn-skipped`, acrescenta o assento a `skipped` e segue. Quando `skipped` tiver todos os assentos, `status = 'finished'` com `draw`.

`autoSkipIfStuck(state, seat)`: verdadeiro quando nenhum retalho da mão tem jogada **e** (já houve troca neste turno **ou** a troca é impossível por falta de retalho para comprar **ou** a mão está vazia). No início do turno com retalhos mortos, a pessoa **escolhe** trocar (a troca é uma ação), então não há pulo automático.

## 6. Tapete: dados e gerador

`packages/content/rugs/rug-1.json` (`RugLayout`). **Nunca** digitar, copiar ou reconstruir a disposição de um tabuleiro comercial. O arquivo nasce do gerador com semente registrada.

- **Gerador (`packages/sim`, comando `rug:generate --id <id> --seed N --out <arquivo>`):** parte de uma permutação aleatória e melhora por recozimento simulado até satisfazer as restrições duras (modo `--hard-only`) e, no modo completo (padrão), continua o recozimento com as metas suaves, sem nunca aceitar um tapete que quebre uma restrição dura.
- **Restrições duras** (o teste de dados as verifica): 4 Borlas nos cantos; 48 estampas, cada uma exatamente 2 vezes; as 2 casas de uma estampa a distância de Chebyshev ≥ 3; casas vizinhas (8 vizinhas) nunca com o mesmo símbolo.
- **Metas suaves (a testar):** em qualquer fila de 5 casas, no máximo 1 símbolo repetido e no máximo 2 casas da mesma cor; as 2 casas de cada estampa em quadrantes diferentes; mistura parecida de símbolos e cores por quadrante.
- **Avaliador (`rug:evaluate --rug <id> [--games N]`):** lista as métricas acima e, com `--games`, roda a simulação de equilíbrio (vitórias por linha e costuras por quadrante). O resultado versionado fica em `packages/sim/reports/`.
- **Tapete final (Etapa 2):** `packages/content/rugs/rug-1.json`, semente 20261201: zero restrições duras quebradas e zero desvio em todas as metas suaves (janelas de 5, gêmeas em quadrantes diferentes, mistura por quadrante). Substituiu o `rug-dev` provisório.
- **Viabilidade conferida (01/12/2026):** um recozimento simulado ingênuo em Python, só como teste de conceito (a disposição gerada foi descartada), achou em cerca de 93 mil trocas uma disposição que cumpre as 3 restrições duras **e** a meta suave 4 (fila de 5 sem símbolo repetido mais de 1 vez e sem mais de 2 casas da mesma cor). As metas 5 e 6 não foram testadas. O gerador real fica para a Etapa 2.
- **Histórico (Etapa 1):** a versão mínima do gerador (só restrições duras) gerou o `rug-dev` provisório, já removido, e a fixture de teste do motor (`rug-test`, semente 1).
- O tapete é carregado por `rugId`. Outros tapetes entram sem mudar o motor.

## 7. Dados de configuração

Tudo que as regras marcam **(inicial)** vive em dados validados por schema, não no código:

```ts
interface RulesData {                          // packages/content/data/rules.json
  patchCounts: { stampCopies: number; needles: number; scissors: number }  // inicial: 2, 4, 4
  handSizeByPlayers: Record<string, number>   // 3–4: 6, 5–6: 5, 7–9: 4, 10–12: 3 (todo total de 3 a 12)
  handCompensation: number                     // 0,6: mão maior para linhas menores (ver abaixo)
  seamsToWin: number                           // 1
  teamSize: { min: number; max: number }       // 1 a 4 assentos por linha
  teamOrder: TeamId[]                          // ['plum','ivory','graphite']: as 3 linhas, na ordem da vez
}
interface BotData {                            // packages/content/data/bots.json
  ideal: {
    attackWeights: number[]                    // 5 pesos: janela própria com 0 a 4 casas
    seamBonus: number                          // fechar costura
    defenseWeights: number[]                   // 5 pesos: janela adversária com 0 a 4 casas
    unlockFactor: number                       // fração do ataque ao abrir janela própria com a Tesoura
    specialPenalty: number                     // custo de gastar Agulha ou Tesoura
  }
  casual: { mistakeRate: number; ignoreThreatRate: number; wasteSpecialRate: number }
}
```

**Compensação de mão (`handCompensation`).** Uma linha com mais assentos segura mais retalhos no conjunto das mãos e, com isso, guarda as casas de que precisa e impede bloqueios. Cada assento recebe `round(handCompensation × (retalhos da maior linha − retalhos da sua linha) ÷ assentos da sua linha)` retalhos a mais, contando as mãos sem bônus. Com 0,6 (calibrado na Etapa 2): 2-1-1 (mão 6) → a linha de 1 fica com 10; 4-4-1 (mão 4) → 11; 4-1-1 (mão 5) → 14.

Textos (PT-BR e EN, i18n desde o início) e listas de apelidos ficam em `packages/content`. Os dados são validados com Zod (`zod/mini`) ao carregar, com regras cruzadas (tamanho de mão para todo total possível de assentos, retalhos suficientes para as mãos, `teamSize` coerente, tapete com as restrições duras). Apelidos sorteados (adjetivo + animal, com concordância de gênero em PT-BR, "Raposa Atenta", e adjetivo antes em inglês, "Watchful Fox") só preenchem o campo de nome; o nome final é livre (seção 8). `appName` é uma constante única de i18n (nome provisório).

## 8. Protocolo e salas

- Reaproveitar o protocolo do `kit`: código de sala **sempre de 6 caracteres** (alfabeto sem caracteres ambíguos como 0/O e 1/I/L; confirmar com o `kit`), token de assento guardado como hash SHA-256, limite de 40 mensagens por 10 s, expiração de 12 h, assento de mesa com token próprio.
- **Fluxo:** a tela da mesa cria a sala (`create-room`, só se `canShowTable(window.screen)`), mostra o código de **6 caracteres**, o endereço curto e o **QR, sempre no lobby** (em qualquer versão; o QR abre a sala já com o código). Durante a partida, a mesa mostra só o código, no cabeçalho. Não há senha separada. Cada celular entra com o código (`join`), recebe um apelido sorteado e um token de assento. O primeiro assento é o **anfitrião**.
- **Lobby (fase `lobby`):** o anfitrião envia `set-team` (move um assento de linha), `add-bot`, `remove-bot`, `rename-seat` (trocar nome impróprio por um apelido sorteado) e `start`; cada pessoa envia `set-name` para o próprio assento. O servidor valida `validTeams` e chama `newGame`. Entrar novos assentos só é aceito no lobby.
- **Partida (fase `playing`):** `action` (só de `actorsOf(state)`), `state` (sempre o resultado de `viewFor`, mais os `events` públicos da transição, para a mesa animar), `resync` (visão completa na reconexão) e eventos de desconexão (`seat-away`, `bot-took-over`, `player-returned`, `table-away`, `table-back`).
- O servidor guarda o estado completo (com mãos e saco) e **só envia `viewFor`**. Nenhuma mensagem, log ou erro pode conter mão alheia, ordem do saco ou a semente.
- A semente é gerada no servidor (fonte de aleatoriedade do ambiente).
- Sem contas. **Nome do jogador:** texto livre de até 10 caracteres (só letras, números e espaço), validado no servidor com filtro de palavras impróprias (PT-BR e EN); começa preenchido com um apelido sorteado; some com a sala e nunca vai para log (regras, seção 13). Nada de dado pessoal em logs.

### 8.1 Como foi implementado (Etapa 4)

- **`packages/kit`:** a sala é um conjunto de funções puras sobre um registro serializável (`createRoom`, `joinRoom`, `reconnect`, `disconnect`, `leave`, `setName`, `renameSeat`, `setTeam`, `addBot`, `removeSeat`, `startGame`, `act`, `tick`, `rematch`, `backToLobby`), sem rede, relógio nem aleatoriedade própria: o servidor passa `now`, as sementes e os nomes sorteados. Vem do kit do `village-flood`, com uma diferença: a `GameDefinition` tem `viewFor(state, assento | 'table')`, e o kit só entrega visões (`gameViewFor`). O bot recebe `viewFor` do próprio assento, nunca o estado. `roomView` traz o lobby (nomes, linhas, presença, anfitrião, `startProblem`), sem tokens.
- **`packages/protocol`:** tipos do jogo sobre o envelope do kit (`FiveWeaveServerMessage`, `FiveWeaveRoomView`, `GameView`), `parseAction` (Zod) e `parseTeam`.
- **`apps/server`:** o Worker responde em `/api/*` e serve o site (`apps/web/dist`) no resto. Rotas: `GET /api/health`, `POST /api/rooms` (corpo `{ "mode": "table" | "online" }`; sem corpo, `table`. No modo mesa, a mesa recebe o token dela; no modo online, `tableToken` é `null` e quem entra primeiro é o anfitrião), `GET /api/rooms/CÓDIGO` (resumo sem nomes, com o `mode` da sala) e `GET /api/rooms/CÓDIGO/ws` (WebSocket). Um Durable Object por sala (`Room`, SQLite, WebSocket com hibernação, alarme para bots, prazo de 20 s e expiração de 12 h). A definição do jogo (`definition.ts`) junta motor, dados do `content` e bots (política casual). A semente e o PRNG dos bots vêm de `crypto.getRandomValues` e ficam só no registro da sala.
- **Mensagens do cliente:** `hello` (com token: volta; com nome: entra), `set-name`, `set-team`, `add-bot`, `remove-seat`, `rename-seat`, `start`, `action`, `rematch` (com ou sem troca de linhas), `back-to-lobby`, `end-game` (só o anfitrião: encerra a partida em andamento e volta todos ao lobby), `close-room` (só a mesa: fecha a sala para todos), `resync`, `leave` (sair de vez: no lobby libera o assento; na partida, um bot assume na hora e o token deixa de valer; sem nenhuma pessoa, a sala acaba). A mesa só envia `hello`, `resync`, `rematch`, `back-to-lobby` e `close-room`.
- **Mensagens do servidor:** `welcome` (assento e token, só para quem entrou), `state` (sala + visão da partida de quem recebe), `update` (o mesmo + eventos públicos + quem jogou), `notice` (`player-away`, `bot-took-over`, `player-returned`, `table-away`, `table-back`) `closed` (a sala acabou: `table-closed` ou `everyone-left`; o servidor fecha as conexões e apaga o registro) e `error` (código e detalhe, sem dados de jogo). Avisos (`notice`) também incluem `game-ended`.
- **Limites:** 40 mensagens por 10 s por conexão; mensagem de até 4 KB; por endereço (Rate Limiting da Cloudflare): 10 salas criadas e 120 consultas ou entradas por minuto. O endereço só serve de chave do limite.
- **Nome:** `parsePlayerName` (formato + filtro de `data/blocked-names.json`) no servidor; nome repetido na mesa é recusado. Nomes de bot e o apelido de troca são sorteados no servidor, sem repetir.
- **Cliente (`apps/web`):** `RoomConnection` (WebSocket, reconexão com espera crescente, `resync` ao voltar para a aba). Tokens no `localStorage` do aparelho (o servidor guarda só o hash). A mesa lembra a sala que abriu: recarregar não cria outra. Rotas `#/mesa`, `#/entrar?mesa=CÓDIGO` e o endereço curto `/entrar`.

## 9. Desconexão e bots

Máquina de estados por assento humano, do `kit`: `connected` → `away` → `bot-controlled` (após cerca de 20 s na vez dele, ou ao chegar o turno dele) → `returning` → `connected` (no início do turno dele). Eventos `bot-took-over` e `player-returned` alimentam o aviso na mesa e nos celulares. A mesa desconectada **não** pausa a partida (regras, seção 8); `table-away` e `table-back` só geram aviso. **(a testar)**

`packages/bots`, funções puras sobre `SeatView`:

- `botMove(view, policy, { rug, data, rng })`: `policy` é `'ideal' | 'casual' | 'random'`; devolve `{ action, rng }`. Recebe só a visão do próprio assento, o tapete (público, conferido com `view.rugId`), os parâmetros `BotData` e o estado do PRNG do bot. Determinística: mesma visão, mesmos dados e mesmo PRNG, mesma decisão.
- **Ideal (heurística de uma jogada; pesos em `bots.json`):** avalia as 192 janelas de 5 casas do tapete. Para cada jogada legal, soma
  - **ataque:** para cada janela de 5 casas que contém a casa-alvo e **não tem botão de outra linha**, ganho por passar de `n` para `n + 1` botões da própria linha (as Borlas contam), com pesos crescentes (por exemplo 1, 4, 16, 64) e peso muito alto se a jogada completar a última costura necessária;
  - **defesa:** valor de ocupar a casa-alvo quando ela quebra janelas adversárias com 3 ou 4 botões (a Agulha e os retalhos de estampa); para a **Tesoura**, valor de cortar um botão que reduz a melhor janela adversária;
  - **economia:** penalidade pequena por gastar Agulha e Tesoura quando o ganho for baixo, para guardá-las para momentos decisivos;
  - **troca:** troca retalho sem casa sempre que possível, antes de jogar.
  - empate entre jogadas: sorteio com o PRNG do bot. Costura de verdade conferida com `newSeams` do motor.
- **Casual:** o ideal com defeitos configuráveis (`mistakeRate` 0,15: joga ao acaso; `ignoreThreatRate` 0,3: ignora a defesa; `wasteSpecialRate` 0,3: não economiza especiais), a calibrar com partidas reais (Etapa 7).
- **Aleatório:** linha de base. Escolhe uma ação legal ao acaso (mas troca o retalho sem casa).
- O bot roda no servidor, sempre a mesma função pura, e **nunca** recebe mãos alheias nem a ordem do saco.

## 10. UI (Svelte 5)

Telas (alinhadas aos mockups em `docs/mockups/`):

- **Mesa (tela grande):** lobby (QR, código, linhas e pessoas, formação), tapete em jogo (vez, linhas e maior fila (`longestRun`), última jogada, cesto, saco, Borlas), fim da partida (costuras, classificação, revanche). Avisos: bot assumiu, pessoa voltou, saco reabastecido, mesa sem conexão.
- **Celular (jogador):** entrar na mesa (nome, já preenchido com um apelido sorteado), minha mão e vez, escolher a casa (até 2 botões grandes com coordenadas + mapa pequeno só para orientar), **Agulha em 2 passos** (4 partes do tapete, depois a grade 5 × 5), **Tesoura** (mesmos 2 passos, só com botões cortáveis), vez de outra pessoa (mão visível e tapete resumido), confirmação, troca de retalho sem casa, fim da partida.
- **Sandbox de desenvolvimento** (só em desenvolvimento): uma página que mostra a mesa e vários celulares lado a lado, ligados ao mesmo motor, para testar sem aparelhos. Não é parte do produto.

Componentes sugeridos: `RugBoard`, `RugCell`, `StampGlyph`, `ButtonPiece` (formato por linha + 4 furinhos), `SeamThread` (fio por cima das casas da costura), `TeamList`, `BasketStrip`, `TurnCard`, `LobbyPanel`, `QrBlock`, `PatchCard`, `HandRow`, `CellChoice`, `RegionPicker`, `RegionGrid`, `ConfirmBar`, `ToastNotice`.

Regras de UI:

- A mesa **nunca** mostra prévia do retalho escolhido nem das casas dele: só depois da confirmação.
- A mesa só mostra a opção "criar mesa" quando `canShowTable(window.screen)`. Em celular, a rota da mesa redireciona para a tela de jogador com um aviso curto. É uma barreira de interface.
- Alvos de toque de pelo menos 44 px; botões principais de 56 a 64 px; a grade da Agulha com casas de 60 px. Sem gesto de pinça.
- Texto da mesa legível a 3 m (corpo de pelo menos 18 px na base 1280 × 720, escalando com a tela); coordenadas A–J e 1–10 nas bordas.
- Toda jogada pede confirmação ("Jogar Estrela Azul em C4"). Depois de confirmada, não há como desfazer.
- Vez, última jogada e avisos em `aria-live`. `prefers-reduced-motion` respeitado. PT-BR e EN.
- O tapete escala com a tela (a base de projeto é 1280 × 720). A área do tapete usa o menor lado disponível, sem depender de `aspect-ratio` (seção 2).

### 10.1 Tokens e peças dos mockups

Mockups: `docs/mockups/` (telas de referência) e `docs/mockups/source/` (código-fonte).

| Token | Valor |
| --- | --- |
| Fundo, painel, ladrilho, pesponto | `#1E2A33`, `#2A3945`, `#2F4150`, `#4E6578` |
| Creme (texto, anel do botão) | `#F4EBDD` |
| Mostarda (destaque, última jogada, Borla) | `#E8B04A` |
| Texto secundário | `#B8C4CC` e `#DCE3E8` |
| Cores do símbolo | Vermelho `#D9776F`, Azul `#7FA6E0`, Amarelo `#E6C86B`, Verde `#9ED6A8` |
| Botões | Ameixa `#A78BFA`, Marfim `#EFE6D2`, Grafite `#141B21` (furinhos `#A9B6BF`) |
| Fontes | Fredoka (títulos), Nunito (texto) |

Estampa: ladrilho `#2F4150` com raio 8 px, borda tracejada de 1,5 px `#4E6578` a 3 px da borda, e o símbolo ocupando 56% do centro. Botão: anel creme de 3 px, preenchimento da linha, ocupa cerca de 80% da casa. Formatos: Ameixa = círculo; Marfim = quadrado com cantos arredondados; Grafite = triângulo. **Furinhos:** nos formatos redondo e quadrado, 4 furos em 2 × 2 a 38% e 62% (nas duas direções); **no triângulo**, 4 furos em 2 × 2 centralizados no centro de massa, a 40% e 60% da largura e a 55% e 72% da altura. Última jogada: contorno de 4 px em mostarda. Costura: fio tracejado creme de 6 px passando pelos centros das casas.

Os 12 símbolos (caixa de 100 × 100, `fill` da cor do símbolo), na ordem dos índices de `SymbolId`:

```
circle    M50 16a34 34 0 1 0 .01 0Z
square    M30 22H70Q78 22 78 30V70Q78 78 70 78H30Q22 78 22 70V30Q22 22 30 22Z
triangle  M50 18L84 78H16Z
diamond   M50 14L86 50L50 86L14 50Z
pentagon  M50 16L84 41L71 82H29L16 41Z
hexagon   M32 20H68L88 50L68 80H32L12 50Z
octagon   M36 16H64L84 36V64L64 84H36L16 64V36Z
cross     M40 16H60V40H84V60H60V84H40V60H16V40H40Z
star      M50 12L60.5 37.5L88 40L67 58.5L73.5 86L50 71.5L26.5 86L33 58.5L12 40L39.5 37.5Z
sparkle   M50 10Q55 45 90 50Q55 55 50 90Q45 55 10 50Q45 45 50 10Z
chevron   M14 64L50 28L86 64L74 76L50 52L26 76Z
heart     M50 84C20 62 12 42 24 28C34 17 46 23 50 34C54 23 66 17 76 28C88 42 80 62 50 84Z
```

A Borla (canto) é um desenho de borla em mostarda sobre o ladrilho. Os mockups usam `clip-path` e `inset` por rapidez; a implementação usa SVG (seção 2).

### 10.2 Como foi implementado (Etapa 3)

- **Mesa em escala:** a tela da mesa é desenhada na base 1280 × 720 e escalada com `transform: scale` (`TableFrame`), sem `aspect-ratio`. O tapete é **um único SVG** (`RugBoard`, `viewBox="-40 -40 1040 1040"`, com as coordenadas A–J e 1–10 nas bordas); cada casa tem rótulo próprio ("Casa H3, livre"). A costura é um fio tracejado creme por cima de um contorno largo, para não depender só de cor.
- **CSS para Smart TV:** a mesa e as peças não usam `gap`, `inset`, `aspect-ratio`, `:is()`, `:where()` nem `clip-path`. O `scripts/check-tv-css.mjs` confere o CSS do build e os blocos `<style>` da mesa e das peças; roda no `pnpm lint` e no build do app web. Os seletores com escopo do Svelte usam só classes (seletor de elemento dentro de outro gera `:where()`).
- **Interface sem regra:** o app só lê a visão (`legal`, `upcoming`, `handCounts` etc.) e envia ações. Uma regra do ESLint proíbe importar funções de regra do motor (`newGame`, `transition`, `legalMoves`, `playableCells`, `cutTargets`, `viewFor` etc.) e o pacote de bots fora de `src/sandbox/`.
- **Confirmação:** toda jogada segue "escolher e depois confirmar"; a troca de retalho sem casa também tem confirmação.
- **Visão pública:** ganhou `upcoming`, as próximas vezes (cada assento aparece uma vez), calculada pelo motor.
- **Nome do jogador:** `cleanPlayerName` e `pickNickname` ficam no `content`, para o celular e o servidor usarem a mesma regra.
- **Mesa sem contagem de mãos:** a mesa não mostra quantos retalhos cada pessoa tem (decisão de 02/12/2026), embora `handCounts` esteja na visão pública.
- **Fontes e QR:** Fredoka e Nunito pelo `@fontsource` (servidas pelo próprio app); QR pelo `qrcode-generator`, desenhado em SVG.
- **Sandbox:** `#/sandbox`, só em desenvolvimento (importado por `import.meta.env.DEV`, fora do build de produção). Faz o papel do servidor em memória: guarda o estado, aplica `transition`, entrega `viewFor` a cada tela e move os bots (`botMove`, política casual). Mostra a mesa e os celulares lado a lado; parâmetros no `CLAUDE.md`.
- **E2E:** dois projetos do Playwright: `smoke` (build de produção, porta 4173) e `sandbox` (servidor de desenvolvimento, porta 5173), com axe-core em todas as telas.

### 10.3 Como foi implementado (Etapa 5)

- **PWA:** `vite-plugin-pwa` (gera o service worker com Workbox). Manifesto com o nome do `appName`, `display: standalone`, ícones 192, 512 e maskable (de `docs/brand/`). O app fica guardado no aparelho; `/api/*` nunca vem do cache (as salas precisam do servidor). O registro é um script pequeno que não faz nada sem service worker (TV antiga, endereço sem HTTPS).
- **Smart TV:** build em ES2017; complementos mínimos em `apps/web/src/polyfills.ts` (`globalThis`, `queueMicrotask`, `replaceAll`, `Object.fromEntries`, `flat`/`flatMap`), carregados antes de tudo e só quando faltam; base: Chromium 63. `scripts/check-tv-js.mjs` barra funções mais novas no bundle. A moldura da mesa mede a área com ResizeObserver quando existe e, senão, com o evento de redimensionar. Um E2E apaga essas funções do navegador e abre a mesa.
- **Legibilidade:** todo texto da mesa com pelo menos 18 px na base 1280 × 720 e nada cortado, inclusive com 12 assentos (E2E). A nota "os retalhos ficam só nos celulares" foi para a coluna da direita.
- **Cores:** `docs/color-report.md` (contraste WCAG e daltonismo simulado); cores mantidas.
- **Teste em aparelhos reais:** `pnpm serve:lan` e `docs/device-test.md`.

### 10.4 Como foi implementado (Etapa 6)

- **Sons (na mesa; no modo online, em cada aparelho):** sintetizados com Web Audio (`apps/web/src/lib/sound/`), sem arquivos nem dependência: começo, botão posto, corte, costura (5 notas subindo), vitória e empate. `soundsFor(events)` escolhe os sons pelos eventos públicos; o navegador só libera o áudio depois de um gesto. Botão "Som ligado/desligado" na mesa, lembrado no aparelho. Nenhuma informação só por som.
- **Animações:** só de opacidade e do tracejado do fio (botão aparecendo, contorno da última jogada, fio da costura correndo, avisos), instantâneas com `prefers-reduced-motion` (regra global no `app.css`).
- **Acessibilidade:** o título de cada tela nova do celular recebe o foco; E2E de alvos de 44 px, jogo só com teclado e reduzir movimento. Checklist em `docs/accessibility-checklist.md`.
- **Desempenho:** mesa e celular carregados sob demanda (o celular baixa cerca de 61 KB comprimidos); orçamento de tamanho no build (`scripts/check-bundle-size.mjs`). Medidas em `docs/performance.md`.
- **Marca:** nome definitivo; favicon simplificado (`favicon.svg` e `favicon-32.png`).

## 11. Testes

- **Unidade:** `newSeams`, `lockedCells` e `longestRun` (filas de 5 a 10 casas, em cada direção; Borla nos cantos e participando de duas costuras; empate entre janelas = a mais perto do topo/esquerda; 6 botões em fila = 1 costura e o 6º continua cortável; 9 casas completadas pelo botão do meio = 2 costuras; 9 casas em que a primeira costura travou as 5 casas do meio = só 1, e esse caso é documentado como dependência de ordem; costuras em direções diferentes na mesma jogada); `playableCells` e `isDead` para cada tipo de retalho; `cutTargets` (botão travado nunca é alvo; botão da própria linha nunca é alvo); `swap` (só 1 por turno, só retalho sem casa, compra antes de descartar, `nothing-to-draw`); reposição e embaralhamento do cesto; `validTeams` e `botsNeeded` (regras, seção 4); `handSizeFor`; vez por linha com revezamento (2-2-1, 4-1-1, 1-1-1); sorteio da linha que começa; pulo automático e empate quando todos os assentos pulam; `canShowTable` (tabela: 390×844 celular em pé e deitado = não; 768×1024 tablet = sim; 1280×720 notebook = sim; dobrável aberto); coordenadas ("C4" ↔ índice).
- **Propriedades (fast-check):**
  - conservação: `bag + basket + todas as mãos` são sempre os 104 retalhos, sem repetição;
  - a quantidade de botões no tapete = botões postos − botões cortados;
  - o número de costuras de cada linha **nunca diminui**, cada costura tem exatamente 5 casas em reta, e duas costuras da mesma linha nunca dividem mais de 1 casa;
  - botão travado nunca é removido;
  - `transition` nunca muta a entrada;
  - mesma semente e mesmas ações geram o mesmo resultado (replay);
  - `legal` de `SeatView` é igual à enumeração por força bruta;
  - o retalho trocado ou jogado nunca é comprado na mesma ação;
  - `viewFor` nunca vaza (ver abaixo).
- **Dados do tapete:** `rug-1.json` cumpre as restrições duras (4 Borlas; 48 estampas × 2; distância ≥ 3; vizinhas sem símbolo repetido). O teste roda na CI.
- **Vazamento:** construir um estado com retalhos reconhecíveis na mão de cada assento e uma ordem de saco conhecida; serializar `viewFor` para **cada assento** e para a **mesa**; garantir que a mesa não tem nenhuma mão, que cada assento só tem a própria mão, e que a ordem do saco e a semente não aparecem em nenhuma visão. O mesmo teste roda no servidor sobre as mensagens enviadas (inclusive `events`: `hand-refilled` só traz a quantidade).
- **Simulação (`packages/sim`, `simulate`, fora do `pnpm test`):** 10.000 partidas por cenário, com sementes fixas e `worker_threads`. Cenários: bots ideais em 13 formações (iguais e desiguais), 1 ideal contra 2 aleatórios (a linha ideal gira) e bots casuais. Metas em `packages/sim/data/targets.json` (uma meta pode ser marcada `provisional`, "a testar": aparece no relatório mas não quebra o build). Relatório em Markdown e JSON em `packages/sim/reports/`. A checagem reduzida (`sim:check`, 5.000 partidas em 3 cenários) roda na CI. Métricas: vitórias por assento e por linha (vantagem de quem joga primeiro), duração (jogadas), uso de Agulha e Tesoura, retalhos sem casa por fase, empates, vitórias por quadrante, ideal contra aleatório. Relatório em tabela e em JSON versionado. Uma versão reduzida roda na CI e **quebra o build** se uma meta (regras, seção 9) sair do intervalo.
- **Servidor (Etapa 4, `@cloudflare/vitest-plugin`, dentro do workerd):** rotas e limites; lobby (nome impróprio ou repetido, só o anfitrião comanda, anfitrião que sai); partida até o fim por WebSocket; ação fora da vez e da mesa recusadas; vazamento em TODAS as mensagens recebidas pela mesa e por cada celular (sem `hands`, `bag`, `rng`, `seed`, tokens alheios; mesa sem `hand` nem `legal`; `hand-refilled` só com a quantidade; a mão de cada celular igual à do estado); desconexão com bot assumindo e volta; mesa que cai e volta; 12 celulares + mesa.
- **E2E (Playwright):** criar mesa em viewport de tablet; em viewport de celular a opção não aparece; entrar com vários celulares; lobby (linhas montadas, linha vazia ou com mais de 4 bloqueada, bots opcionais, nome livre com filtro); jogar até vencer com costura; Agulha em 2 passos; Tesoura; troca de retalho sem casa; empate; desconexão com bot assumindo e volta; mesa desconectada e reconectada.
- **Acessibilidade (axe-core):** todas as telas.
- **Aparelhos reais:** celular (inclusive com "site para computador" ligado), tablet, notebook e **navegador de Smart TV** antes de fechar a etapa de mesa. Testar com 12 celulares conectados (carga e reconexão).

## 12. Pontos de extensão (depois da v1)

- **Solo contra bots:** a tela do modo online (tapete + mão), sem convite, sobre o mesmo motor e a mesma base de servidor.
- **Vários tapetes:** novos `RugLayout` gerados e validados, escolhidos no lobby.
- **Temporizador opcional:** só se a prática mostrar necessidade. (Dicas e sugestões de jogada não entram: decisão do dono do projeto.)
- **Novos conjuntos de peças** (outro tema visual) sem mudar o motor.

## 13. Segurança e privacidade

- Princípio do menor privilégio. Validar toda ação no servidor. O servidor é a única fonte da verdade e a única que conhece as mãos e a ordem do saco.
- Token de assento só como hash. Limites de frequência por conexão e por tentativa de entrada em sala (o código tem 6 caracteres; proteger contra adivinhação). Sala expira em 12 h.
- Dados pessoais mínimos (só o nome de até 10 caracteres, que some com a sala) e sem credenciais no repositório (variáveis de ambiente e `wrangler secret`; `.env.example` só com valores fictícios).
- Nenhum log com mão alheia, ordem do saco ou semente. Erros devolvidos ao cliente não citam esses dados.
- Sem rastreadores, anúncios ou compras. LGPD e ECA Digital: revisão com advogado antes da publicação.
- Em exemplos e testes, usar apenas dados fictícios (apelidos como "Raposa Atenta"; nomes de teste Ana, Bruno, Carla, Diego, Elisa, Fábio; endereços de exemplo `example.com`).

## 14. Marcos sugeridos

Veja `docs/ROADMAP.md`, que detalha as etapas, o critério de "pronto" de cada uma e a ordem recomendada (motor, tapete e simulação antes das telas).
