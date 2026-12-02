# Trama de Cinco

[English version](README.en.md)

Jogo de alinhar 5 botões para o navegador, para 3 a 12 jogadores (pessoas ou bots) em 3 linhas, de 20 a 40 minutos, para todas as idades (8+). A tela grande (TV, notebook ou tablet) é o **tapete**, e cada celular é a **mão** de uma pessoa: os retalhos aparecem só ali. Quem liga 5 botões em fila faz uma **costura** (só esses 5 botões ficam travados). Vence a primeira linha que fizer 1 costura. A vez passa por linha, então linhas de tamanhos diferentes jogam o mesmo número de vezes.

Roda em celular, tablet, desktop e Smart TV com navegador, como PWA.

> O nome "Trama de Cinco" é provisório e depende de consulta ao INPI.

## Como se joga

- Na sua vez, jogue um retalho e ponha um botão numa das duas casas com a mesma estampa.
- **Agulha:** vale para qualquer casa livre. **Tesoura:** corta um botão de outra linha.
- Os 4 cantos (Borlas) valem para todas as linhas.
- Sempre 3 linhas (Ameixa, Marfim e Grafite), de 1 a 4 jogadores cada. Bots são opcionais.

## Modo

- **Mesa + celulares:** a tela grande mostra o tapete e os celulares são a mão. Só em telas grandes (tablet, notebook, TV). Online "cada um em casa" e solo contra bots ficam para depois da v1.

## Situação

Etapa 5 (Mesa na TV e PWA) concluída: o app é instalável (PWA), a mesa é legível a 3 m e funciona em navegadores de Smart TV antigos. O teste em aparelhos reais (`docs/device-test.md`) fica pendente. Etapas anteriores: mesa e celulares jogam de verdade num servidor da Cloudflare (Worker + um Durable Object por sala), com código de 6 caracteres, QR, lobby, bots, desconexão com bot assumindo e volta. Capturas das telas em `docs/screens/`. Relatório da simulação em `docs/simulation-report.md`. Veja `docs/ROADMAP.md`.

## Desenvolvimento

Requisitos: Node 24 LTS e pnpm 12.

```bash
pnpm install     # instala as dependências
pnpm lint        # ESLint, Prettier e checagem do nome provisório
pnpm typecheck   # tipos (TypeScript estrito)
pnpm test        # testes (Vitest)
pnpm build       # build do app web e do servidor
pnpm e2e         # testes de ponta a ponta (Playwright + axe-core)
```

Para ver as telas sem aparelhos: `pnpm --filter @five-weave/web dev` e abra `http://localhost:5173/#/sandbox` (mesa e celulares lado a lado; só em desenvolvimento).

Para jogar com a TV e os celulares na rede Wi-Fi de casa: `pnpm serve:lan` e abra, na TV, o endereço que o comando mostrar (roteiro em `docs/device-test.md`).

Para jogar de verdade no computador: rode `pnpm --filter @five-weave/server dev` (servidor local) e, em outro terminal, `pnpm --filter @five-weave/web dev`. Abra `http://localhost:5173/#/mesa` numa janela grande e entre por outras janelas (com tela de celular nas ferramentas do navegador) com o código mostrado.

Estrutura: `packages/engine` (motor de regras, puro e determinístico), `content` (textos e dados validados), `protocol` (mensagens), `kit` (salas), `bots` (ideal, casual e aleatório), `sim` (simulação e gerador do tapete), `apps/web` (Svelte 5 + Vite) e `apps/server` (Cloudflare Workers). A CI roda no GitHub Actions a cada envio.

## Documentação

- [Regras](docs/five-weave-rules.md)
- [Especificação técnica](docs/five-weave-tech-spec.md)
- [Roadmap](docs/ROADMAP.md)
- [Relatório da simulação (Etapa 2)](docs/simulation-report.md)
- [Mockups](docs/mockups/LEIA-ME.md)
- [Telas da Etapa 3](docs/screens/LEIA-ME.md)
- [Instruções para o Claude Code](CLAUDE.md)

## Privacidade

Sem conta, sem chat, sem dicas, sem anúncios e sem rastreadores. O único texto livre é o nome do jogador (até 10 caracteres, com filtro), que some com a sala.

## Licença

A definir pelo dono do projeto.
