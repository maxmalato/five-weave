# Trama de Cinco

[English version](README.en.md)

Jogo de alinhar 5 botões para o navegador, para 2 a 12 pessoas (ou bots), de 20 a 40 minutos, para todas as idades (8+). A tela grande (TV, notebook ou tablet) é o **tapete**, e cada celular é a **mão** de uma pessoa: os retalhos aparecem só ali. Quem liga 5 botões em fila faz uma **costura** (só esses 5 botões ficam travados). Com 2 linhas vence quem fizer 2 costuras; com 3 linhas, 1.

Roda em celular, tablet, desktop e Smart TV com navegador, como PWA.

> O nome "Trama de Cinco" é provisório e depende de consulta ao INPI.

## Como se joga

- Na sua vez, jogue um retalho e ponha um botão numa das duas casas com a mesma estampa.
- **Agulha:** vale para qualquer casa livre. **Tesoura:** corta um botão de outra linha.
- Os 4 cantos (Borlas) valem para todas as linhas.
- Linhas: Ameixa, Marfim e Grafite.

## Modo

- **Mesa + celulares:** a tela grande mostra o tapete e os celulares são a mão. Só em telas grandes (tablet, notebook, TV). Online "cada um em casa" e solo contra bots ficam para depois da v1.

## Situação

Etapa 1 (Motor, costuras e dados): o motor de regras está pronto e testado, sem telas ainda. O tapete atual é provisório. Veja `docs/ROADMAP.md`.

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

Estrutura: `packages/engine` (motor de regras, puro e determinístico), `content` (textos e dados validados), `protocol` (mensagens), `kit` (salas), `bots`, `sim` (simulação), `apps/web` (Svelte 5 + Vite) e `apps/server` (Cloudflare Workers). A CI roda no GitHub Actions a cada envio.

## Documentação

- [Regras](docs/five-weave-rules.md)
- [Especificação técnica](docs/five-weave-tech-spec.md)
- [Roadmap](docs/ROADMAP.md)
- [Mockups](docs/mockups/LEIA-ME.md)
- [Instruções para o Claude Code](CLAUDE.md)

## Privacidade

Sem conta, sem chat, sem dicas, sem texto livre, sem anúncios e sem rastreadores. Só apelidos gerados por listas.

## Licença

A definir pelo dono do projeto.
