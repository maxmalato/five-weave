# Telas da Etapa 3

Capturas das telas reais (`apps/web`), tiradas do sandbox de desenvolvimento com dados do motor. A mesa aparece na base 1280 × 720; o celular, em 390 px de largura. As telas que **não existiam nos mockups** estão marcadas como **nova**. **Aprovadas pelo dono do projeto em 02/12/2026**, sem mudanças.

Para ver ao vivo: `pnpm --filter @five-weave/web dev` e abra `http://localhost:5173/#/sandbox` (parâmetros no `CLAUDE.md`).

## Início

| Arquivo | Tela | Origem |
| --- | --- | --- |
| `inicio-tela-grande.png` | Início numa tela grande: criar mesa ou entrar com o código | **nova** |
| `inicio-celular.png` | Início no celular: só "entrar", com o aviso de que a mesa só abre em tela grande | **nova** |

## Mesa (tela grande)

| Arquivo | Tela | Origem |
| --- | --- | --- |
| `mesa-1-lobby.png` | Lobby: QR, código de 6 caracteres, as 3 linhas com pessoas e bots, aviso de mãos maiores para linhas menores | mockup `TableLobby` (montagem das linhas é **nova**) |
| `mesa-2-em-jogo.png` | Tapete em jogo: vez, linhas e maior fila, última jogada, cesto, saco, Borlas | mockup `TableGame` |
| `mesa-3-fim-vitoria.png` | Fim com vitória: costura com fio e contorno, linhas e revanche pelo celular | mockup `TableEnd` |
| `mesa-4-fim-empate.png` | Fim com empate (tapete sem jogada para ninguém) | **nova** |
| `mesa-5-doze-assentos.png` | Partida com 12 assentos (4-4-4): nomes das linhas em duas linhas de texto | **nova** |
| `mesa-6-aviso-bot-assumiu.png` | Aviso na parte de baixo: "bot assumiu" (o mesmo lugar serve para "pessoa voltou", "saco reabastecido", "a mesa saiu do ar" e "passou a vez") | **nova** |

## Celular (jogador)

| Arquivo | Tela | Origem |
| --- | --- | --- |
| `celular-1-entrar.png` | Entrar: nome livre de até 10 caracteres, começa com um apelido sorteado e tem "sortear outro" | mockup `Join` (nome livre é **novo**) |
| `celular-2-lobby-anfitriao.png` | Lobby de quem criou a mesa: mudar pessoas de linha, adicionar e tirar bots, começar | **nova** |
| `celular-3-minha-vez.png` | Minha vez: retalhos da mão, quantas casas livres cada um tem | mockup `Hand` |
| `celular-4-escolher-casa.png` | Escolher a casa (até 2 botões grandes + mapa só para orientar) e botão de confirmar | mockup `CellChoice` (confirmação é **nova**) |
| `celular-5-agulha-passo-1.png` | Agulha, passo 1: escolher a parte do tapete | mockup `NeedleRegion` |
| `celular-6-agulha-passo-2.png` | Agulha, passo 2: grade 5 × 5 da parte escolhida | mockup `NeedleCell` |
| `celular-7-tesoura-passo-1.png` | Tesoura, passo 1: partes do tapete com botões cortáveis | **nova** |
| `celular-8-tesoura-passo-2.png` | Tesoura, passo 2: só os botões cortáveis ficam ativos | **nova** |
| `celular-9-retalho-sem-casa.png` | Retalho sem casa: borda tracejada, opacidade menor e texto | **nova** |
| `celular-10-trocar.png` | Troca de retalho sem casa (confirmação) | **nova** |
| `celular-11-vez-de-outra-pessoa.png` | Vez de outra pessoa: quem joga, próximas vezes, mão visível e maior fila | mockup `Waiting` |
| `celular-12-fim-vitoria.png` | Fim da partida no celular (vitória) | **nova** |
| `celular-13-fim-empate.png` | Fim da partida no celular (empate) | **nova** |
| `celular-14-em-ingles.png` | Exemplo da interface em inglês | **nova** |

## Modo online (cada um no próprio aparelho)

Capturas da implementação real (servidor local), aprovadas como protótipo em 06/12/2026.

| Arquivo | Tela |
| --- | --- |
| `online-1-convite-celular.png` | Lobby no celular de quem criou: convite com link, "Copiar link", código da sala e QR, e as linhas |
| `online-2-convite-notebook.png` | Lobby em tela larga: convite à esquerda, linhas à direita |
| `online-3-celular-minha-vez.png` | Celular na vez da pessoa: tapete em cima, mão embaixo; as casas do retalho escolhido marcadas 1 e 2 só neste aparelho |
| `online-5-tablet.png` | Tablet em pé, vez de outra pessoa: tapete, quem joga e a própria mão |
| `online-6-notebook-minha-vez.png` | Notebook na vez da pessoa: tapete à esquerda, mão à direita |
| `online-7-tv-espera.png` | TV (1920 × 1080), vez de outra pessoa |
| `online-8-tablet-deitado.png` | Tablet deitado na vez da pessoa |

## Padrões novos

- **Confirmar toda jogada:** escolher (retalho, casa) e depois tocar no botão de confirmar ("Jogar Estrela Azul em C4"). Só então a mesa mostra a jogada.
- **Avisos curtos** (`aria-live`): no celular, presos no topo; na mesa, na parte de baixo, sumindo sozinhos.
- **O QR fica só no lobby da mesa**, onde as pessoas entram. Durante a partida, a mesa mostra só o código de 6 caracteres, no cabeçalho.
- **A mesa não mostra** quantos retalhos cada pessoa tem.
