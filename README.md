# Trama de Cinco

[English version](README.en.md)

Jogo de alinhar 5 botões para o navegador, para 3 a 12 jogadores (pessoas ou bots) em 3 linhas, de 20 a 40 minutos, para todas as idades (8+). Dá para jogar de dois jeitos: **mesa + celulares** (a tela grande é o **tapete**, e cada celular é a **mão** de uma pessoa) ou **online** (cada pessoa vê o tapete e a própria mão no próprio aparelho, de onde estiver). Os retalhos de cada pessoa aparecem só no aparelho dela. Quem liga 5 botões em fila faz uma **costura**. Vence a primeira linha que fizer 1 costura.

Roda em celular, tablet, desktop e Smart TV com navegador, e pode ser instalado como app (PWA).

**Jogar:** [tramadecinco.codemalato.workers.dev](https://tramadecinco.codemalato.workers.dev). Na TV (ou notebook ou tablet), escolha "Criar mesa nesta tela" e os celulares entram pelo QR. Para jogar cada um no seu aparelho, escolha "Criar sala online" e mande o link aos amigos. Dentro do jogo, o "?" (celular) e o botão "Como jogar" (tela grande) explicam as regras.

## Como se joga

1. **A mesa:** na TV (ou notebook ou tablet), abra o jogo e toque em "Criar mesa nesta tela". Aparecem um QR e um código de 6 caracteres.
2. **Entrar:** cada pessoa lê o QR com o celular (ou digita o código) e escolhe um nome de até 10 letras. O nome começa com um apelido sorteado.
3. **Lobby:** quem entrou primeiro é o anfitrião. Ele monta as 3 linhas (Ameixa, Marfim e Grafite, de 1 a 4 pessoas cada), põe bots se quiser e começa a partida.
4. **A vez:** passa por linha (Ameixa → Marfim → Grafite), com revezamento dentro de cada linha. Assim, linhas de tamanhos diferentes jogam o mesmo número de vezes. Linhas menores recebem mais retalhos na mão, para o jogo ficar justo.
5. **Jogar:** na sua vez, escolha um retalho da mão e ponha um botão numa das duas casas com a mesma estampa. Confirme, e a jogada aparece na mesa.
   - **Agulha:** põe um botão em qualquer casa livre.
   - **Tesoura:** corta um botão de outra linha (menos os que estão numa costura).
   - **Retalho sem casa:** dá para trocar 1 por vez.
   - Os 4 cantos (**Borlas**) valem para todas as linhas.
6. **Vencer:** 5 botões da sua linha em fila (horizontal, vertical ou diagonal) fazem uma costura, e a linha vence. Se ninguém tiver mais jogada, é empate.

**Modo online:** toque em "Criar sala online" em qualquer aparelho e escolha seu nome (quem cria é o anfitrião). Mande o link aos amigos (ou passe o código de 6 caracteres, ou mostre o QR). Cada um vê o tapete e a própria mão na mesma tela; o resto do jogo é igual. Ao escolher um retalho, as casas dele aparecem marcadas com 1 e 2 só na sua tela.

Regras completas em [docs/five-weave-rules.md](docs/five-weave-rules.md).

## Recursos

- **Informação escondida:** cada celular só recebe a própria mão; a mesa não recebe mão nenhuma. O servidor confere cada jogada.
- **Quem cai não trava o jogo:** um bot joga no lugar e a pessoa volta no início da própria vez. Se a mesa cair, a partida continua.
- **Acessível:** nada depende só de cor (botões com formato e furinhos, estampas com símbolo), alvos de toque grandes, foco visível, jogo inteiro por teclado, rótulos para leitor de tela e respeito ao "reduzir movimento".
- **Na TV:** texto legível a 3 m e compatível com navegadores de Smart TV antigos.
- **Sons** originais, sintetizados no próprio app, com botão para desligar: na mesa (modo mesa) ou em cada aparelho (modo online).
- **Como jogar** sempre à mão: um "?" no celular e o botão "Como jogar" na tela grande.
- **Sair e encerrar:** qualquer pessoa pode sair (um bot joga no lugar), o anfitrião pode encerrar a partida e a mesa pode fechar a sala.
- **Idiomas:** português e inglês.

## Situação

Etapa 7 (Partidas reais e publicação), em andamento. O jogo está publicado na Cloudflare e é atualizado sozinho a cada mudança na `main`. Última versão: [v0.9.1](https://github.com/maxmalato/five-weave/releases/tag/v0.9.1) (primeira publicação, Como jogar, sair, encerrar e voltar). Desde então: novo endereço e o modo online.

Falta para a v1.0: partidas reais com família e amigos em formações diferentes (duração e equilíbrio), ajuste do bot casual, o teste em aparelhos reais ([roteiro](docs/device-test.md)) e a revisão jurídica (LGPD e ECA Digital). Veja o [roadmap](docs/ROADMAP.md).

## Como rodar

Requisitos: Node 24 LTS e pnpm 12.

```bash
pnpm install     # instala as dependências
pnpm lint        # ESLint, Prettier, nome do jogo (appName) e compatibilidade com Smart TV
pnpm typecheck   # tipos (TypeScript estrito)
pnpm test        # testes (Vitest; o servidor roda no runtime da Cloudflare)
pnpm build       # build do app web (com orçamento de tamanho) e do servidor
pnpm e2e         # testes de ponta a ponta (Playwright + axe-core)
```

- **Com a TV e os celulares na rede Wi-Fi de casa:** `pnpm serve:lan` e abra, na TV, o endereço que o comando mostrar ([roteiro](docs/device-test.md)).
- **No computador:** rode `pnpm --filter @five-weave/server dev` (servidor local) e, em outro terminal, `pnpm --filter @five-weave/web dev`. Abra `http://localhost:5173/#/mesa` numa janela grande e entre por outras janelas (com tela de celular nas ferramentas do navegador).
- **Publicar:** cada mudança na `main` vai para o ar sozinha na Cloudflare, depois de todos os testes ([passo a passo](docs/deploy.md)).
- **Telas sem servidor:** `pnpm --filter @five-weave/web dev` e abra `http://localhost:5173/#/sandbox` (mesa e celulares lado a lado; só em desenvolvimento).

## Estrutura

| Pasta | Conteúdo |
| --- | --- |
| `packages/engine` | Motor de regras: puro, determinístico, sem I/O |
| `packages/content` | Textos (PT-BR e EN), dados validados, tapete `rug-1`, apelidos e filtro de nomes |
| `packages/protocol` | Mensagens entre o app e o servidor |
| `packages/kit` | Salas, assentos, reconexão e limites (sem conhecer o jogo) |
| `packages/bots` | Bots ideal, casual e aleatório (só com a visão do próprio assento) |
| `packages/sim` | Simulação em lote e gerador do tapete |
| `apps/web` | App em Svelte 5 + Vite (mesa, celular e sandbox de desenvolvimento) |
| `apps/server` | Cloudflare Worker + um Durable Object por sala |

## Qualidade

Testes de unidade e de propriedades (fast-check) no motor; teste de vazamento no motor e no servidor; servidor testado no runtime da Cloudflare (partida inteira, 12 conexões, desconexão); E2E com mesa e celulares em navegadores separados e axe-core em todas as telas; checagens de CSS e JavaScript para Smart TV; orçamento de tamanho; simulação reduzida na CI. A CI roda no GitHub Actions a cada envio; na `main`, publica o jogo e, em seguida, confere se o site, as salas e as proteções de segurança respondem no endereço publicado.

## Documentação

- [Regras](docs/five-weave-rules.md) e [especificação técnica](docs/five-weave-tech-spec.md)
- [Roadmap](docs/ROADMAP.md)
- [Relatório da simulação](docs/simulation-report.md) e [relatório de cores](docs/color-report.md)
- [Checklist de acessibilidade](docs/accessibility-checklist.md) e [desempenho](docs/performance.md)
- [Roteiro de teste em aparelhos reais](docs/device-test.md) e [publicação](docs/deploy.md)
- [Mockups](docs/mockups/LEIA-ME.md), [telas](docs/screens/LEIA-ME.md) e [marca](docs/brand/LEIA-ME.md)
- [Instruções para o Claude Code](CLAUDE.md)

## Privacidade

Sem conta, sem chat, sem dicas, sem compras, sem anúncios, sem rastreadores e sem analytics. O único texto livre é o nome do jogador (até 10 caracteres, com filtro de palavras impróprias), que some com a sala em até 12 horas e nunca vai para log.

## Licença

A definir pelo dono do projeto.
