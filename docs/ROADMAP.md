# Trama de Cinco: roadmap

Segue o formato do roadmap do Casos da Lupa e do Enchente na Vila: cada etapa termina com testes passando, commit e tag. Uma etapa só começa quando a anterior fechou. Atualize a tabela de situação sempre que uma etapa começar ou fechar.

## Ordem e motivo

A ordem é **motor, tapete e simulação antes de qualquer tela**. Os números abertos (vantagem de quem joga primeiro, duração, valor da Tesoura, equilíbrio do tapete) são calibrados na Etapa 2, quando mudar custa quase nada. A interface só começa depois disso.

O jogo é mais simples que o Casos da Lupa (não há gerador de mistérios nem solucionador), mas tem dois pontos que merecem cuidado desde o início: a **informação escondida por assento** (cada celular só pode receber a própria mão) e o **tapete original**, gerado e validado, que nunca pode ser copiado de outro jogo.

## Situação

| Etapa | Situação | Tag |
| --- | --- | --- |
| 0 – Fundação | Concluída | `v0.1-foundation` |
| 1 – Motor, costuras e dados | Concluída | `v0.2-engine` |
| 2 – Tapete, bots e simulação | Concluída | `v0.3-rug-bots-sim` |
| 3 – Telas (mesa e celular, em sandbox) | Concluída | `v0.4-ui` |
| 4 – Mesa, salas e servidor | Concluída | `v0.5-table-online` |
| 5 – Mesa na TV e PWA | Concluída (teste em aparelhos reais pendente) | `v0.6-tv-pwa` |
| 6 – Acabamento | Concluída | `v0.9-polish` |
| 7 – Partidas reais e publicação | Concluída (revisão jurídica e roteiro completo em aparelhos reais pendentes) | `v1.0` |

## Etapa 0 – Fundação

Deixa o projeto pronto para receber código.

- Confirmar a stack com o dono do projeto.
- `CLAUDE.md`, `README.md` (PT-BR) e `README.en.md` (inglês) revisados, `docs/` com regras, especificação técnica e este roadmap, e `docs/mockups/`.
- Monorepo pnpm com `packages/engine`, `content`, `protocol`, `kit`, `bots`, `sim` e `apps/web`, `apps/server`, ainda sem lógica de jogo.
- TypeScript estrito, ESLint, Prettier, Vitest, fast-check e Playwright configurados, com um teste mínimo em cada pacote.
- CI no GitHub Actions: instalação, lint, tipos, testes e build.
- A constante `appName` em i18n (o nome público é provisório e depende da consulta ao INPI).
- Logo provisório já existe em `docs/brand/` (símbolo de 5 botões ligados por um fio). Ícones finais do PWA e favicon simplificado ficam para a Etapa 6.

**Pronto quando:** CI verde na `main`.

## Etapa 1 – Motor, costuras e dados

`packages/engine` e `packages/content`, sem I/O. Segue as seções 4, 5 e 7 da especificação.

- Tipos, estado, eventos e visões (`SeatView` e `TableView`) com `viewFor`.
- PRNG com semente (nunca `Math.random`), `newGame`, saco e cesto, reposição e embaralhamento.
- Dados validados por schema: contagem de retalhos, tamanhos de mão, formações, listas de apelidos. Tapete **provisório de desenvolvimento** (marcado como tal, não é o tapete final).
- `newSeams`, `lockedCells`, `longestRun`, `playableCells`, `isDead`, `cutTargets`, `validFormation`, `completeWithBots` (substituídas por `validTeams` e `botsNeeded` com a decisão de sempre 3 linhas), `canShowTable`, coordenadas.
- `transition` com `swap`, `play-stamp`, `play-needle` e `cut`; pulo automático e empate por volta completa de pulos.
- Testes de unidade, propriedades (conservação dos 104 retalhos, costuras que nunca diminuem (cada uma com 5 casas e no máximo 1 casa em comum com as outras), replay determinístico, `transition` pura) e vazamento (spec, seção 11).

**Pronto quando:** testes de unidade, de propriedades e de vazamento passam; mesma semente e mesmas ações geram o mesmo resultado; nenhuma regra ou valor de configuração fica fixo no código.

## Etapa 2 – Tapete, bots e simulação

`packages/bots` e `packages/sim`.

- Gerador e avaliador de tapete (`rug:generate`, `rug:evaluate`): restrições duras, metas suaves, semente registrada. Gera o `rug-1.json` **final**, original.
- Teste de dados do tapete na CI.
- Políticas `ideal`, `casual` e `aleatória`, só com `SeatView`.
- CLI de simulação em lote: 10.000 partidas por formação × política de bot, com sementes fixas. Formações iguais e desiguais (1-1-1, 2-2-1, 4-4-1, 4-1-1, 3-3-3, 4-4-4…).
- Métricas: vitória por assento e por linha (vantagem da linha que começa), vitória por tamanho de linha (regras, seção 11, item 19), duração, uso de Agulha e Tesoura, retalhos sem casa por fase, empates, vitórias por quadrante e diferença ideal − aleatório.
- Relatório em tabela e em JSON versionado. Calibração **só mexendo nos dados** (tapete, quantidade de Agulhas e Tesouras, tamanho da mão, compensação do segundo assento), nunca no código das regras.
- Uma versão reduzida da simulação roda na CI e quebra o build se uma meta sair do intervalo.

**Pronto quando:** o relatório existe e foi apresentado ao dono do projeto, com recomendação para cada ponto aberto das regras (seção 11): vantagem da linha que começa (item 2), temporizador (item 3) e equilíbrio entre linhas de tamanhos diferentes (item 19). O item 1 (segunda costura em 9 casas) deixou de afetar o resultado com 1 costura para vencer. As metas da seção 9 das regras são cumpridas ou a diferença está explicada. **Portão:** a Etapa 3 só começa depois da aprovação do dono do projeto.

## Etapa 3 – Telas (mesa e celular, em sandbox)

`apps/web`, com o **sandbox de desenvolvimento**: a mesa e vários celulares lado a lado, ligados ao mesmo motor em memória, sem servidor.

- Telas fiéis aos mockups em `docs/mockups/`: lobby da mesa, tapete em jogo, fim da partida; entrar, minha mão e vez, escolher a casa, Agulha em 2 passos, vez de outra pessoa. **Telas que faltam nos mockups** (lista em `docs/mockups/LEIA-ME.md`) são desenhadas aqui e aprovadas.
- Peças em SVG: símbolos, botões (formato e furinhos), Borlas, fio da costura (spec, seção 10.1).
- Tesoura em 2 passos, troca de retalho sem casa, confirmação antes de cada jogada, avisos (bot assumiu, pessoa voltou, saco reabastecido).
- i18n PT-BR e EN. Acessibilidade (`aria-live`, `prefers-reduced-motion`, nada depende só de cor).

**Pronto quando:** uma partida completa no sandbox (3 a 12 assentos, linhas iguais e desiguais, com e sem bots), de ponta a ponta, sem erro; axe-core sem violações graves; E2E do fluxo básico (vitória com costura, Agulha, Tesoura, troca, empate).

## Etapa 4 – Mesa, salas e servidor

`packages/kit`, `apps/server`, `packages/protocol`.

- Salas com código de 6 caracteres (em qualquer versão), assento de mesa com token próprio, assentos de jogador, token como hash, limites e expiração.
- Lobby (anfitrião, 3 linhas de 1 a 4 assentos, bots opcionais, nome livre de até 10 caracteres com filtro) e início da partida.
- O servidor guarda as mãos e a ordem do saco e envia só `viewFor`. Teste de vazamento nas mensagens, inclusive `events`.
- Desconexão: bot assume, aviso, volta da pessoa no início do próprio turno. Mesa desconectada e reconectada. `resync` na reconexão. O servidor valida toda ação.
- Proteção contra tentativas de adivinhar o código da sala.

**Pronto quando:** E2E com a mesa e vários celulares cobrindo criar mesa, entrar, lobby, jogar até o fim, desconexão com bot assumindo e volta, mesa que cai e volta; teste de que ação de quem não é da vez é recusada; teste de que nenhuma mensagem contém mão alheia, ordem do saco ou semente; teste com 12 conexões.

## Etapa 5 – Mesa na TV e PWA

- Mesa em tela grande de verdade: escala do tapete, texto legível a 3 m, QR **sempre visível** no lobby da mesa (com o código de 6 caracteres) e endereço curto.
- `canShowTable(window.screen)`: a opção "criar mesa" só em tela grande; em celular, redireciona com aviso.
- PWA: instalável, ícones. A mesa e o jogador funcionam com a rede do local.
- Alvo de build conservador e teste em **navegador de Smart TV real**, notebook por HDMI e tablet. Resolver as pendências de daltonismo e de contraste do Marfim e do Grafite (regras, seção 11, itens 7 e 8).

**Pronto quando:** partida completa com uma TV (ou notebook em HDMI) e 4 ou mais celulares, em aparelhos reais, sem erro visual relevante.

## Etapa 6 – Acabamento

- Logo e ícones finais (a partir de `docs/brand/`, com favicon simplificado) e nome final (se o INPI liberar).
- Revisão de acessibilidade, sons (originais), animações com `prefers-reduced-motion`, desempenho em aparelhos modestos, leitura fácil para 8 anos.
- `README.md` e `README.en.md` finais, com os dois idiomas equivalentes.

**Pronto quando:** checklist de acessibilidade e de desempenho cumprido; READMEs revisados.

## Etapa 7 – Partidas reais e publicação

- Partidas com pessoas (família e amigos) em cada formação. Ajuste do bot casual e dos valores **nos dados**.
- Revisão jurídica (LGPD, ECA Digital) e consulta ao INPI pelo dono do projeto.
- Publicação na Cloudflare e tag `v1.0`.
- **Modo online** (cada um no próprio aparelho, tapete e mão na mesma tela), pedido pelo dono do projeto depois das partidas reais (06/12/2026): servidor com sala sem mesa, telas de convite e de partida, sons em cada aparelho, E2E e axe-core.

**Pronto quando:** partidas reais dentro das metas de duração e equilíbrio, e nenhum ponto "a testar" sem decisão registrada.

**Fechamento (06/12/2026):** o dono do projeto declarou a v1.0 depois das partidas reais com amigos e família (modo mesa e online). Ficam pendentes, registrados nas regras: a revisão jurídica (LGPD e ECA Digital) com advogado, o roteiro completo de `docs/device-test.md` (ponto 22) e a calibração por partidas reais dos valores "(inicial)" e das regras "(a testar)", que continuam nos dados.

## Depois da v1

Só começam depois que a v1 estiver finalizada: partida solo contra bots (a tela do modo online, sem convite), mais tapetes, temporizador de turno opcional, novos conjuntos de peças. (O modo online entrou na v1 em 06/12/2026.)

## Prompt sugerido para a primeira sessão

> Leia `CLAUDE.md`, `docs/five-weave-rules.md`, `docs/five-weave-tech-spec.md` e `docs/ROADMAP.md`. Faça a **Etapa 0 – Fundação**. Antes de criar qualquer arquivo, confirme comigo a stack proposta e liste dúvidas ou contradições que encontrar nos documentos. Trabalhe numa branch `develop/foundation`. Não comece a Etapa 1 sem eu aprovar.
