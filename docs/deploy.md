# Publicação na Cloudflare (Etapa 7)

O jogo (site + salas) é **um único Worker** da Cloudflare, com um Durable Object por sala. A GitHub Actions publica sozinha **a cada mudança na `main`**, depois que todos os testes passam (job "Publicar na Cloudflare" no `.github/workflows/ci.yml`). Branches `develop/*` e pull requests nunca publicam. As releases continuam sendo criadas à mão, como marcos.

Endereço: `https://tramadecinco.SEU-SUBDOMINIO.workers.dev` (subdomínio `workers.dev` da conta, com HTTPS). A primeira parte é o nome do Worker (`name` em `apps/server/wrangler.jsonc`); o nome de código do projeto continua `five-weave`.

## 1. Preparar a conta (uma vez, no painel da Cloudflare)

1. Entre em [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers e Pages**. Se for a primeira vez, escolha o seu **subdomínio `workers.dev`** (ele vira parte do endereço do jogo).
2. Anote o **ID da conta** (Account ID): aparece na página inicial de Workers e Pages, na lateral, ou no menu da conta ("Copiar ID da conta").
3. Crie o **token** com o menor privilégio:
   - Ícone do perfil → **Perfil** → **Tokens de API** → **Criar token** → **Criar token personalizado**.
   - Nome: `five-weave GitHub Actions`.
   - Permissões:
     - Conta → **Workers Scripts** → **Editar**;
     - Conta → **Configurações da conta** (Account Settings) → **Ler**.
   - Recursos da conta: **Incluir** → só a sua conta.
   - (Opcional) Filtragem de IP e validade (TTL).
   - Crie e **copie o token**: ele aparece uma única vez.

Se a publicação falhar por falta de permissão, troque o token por um criado com o modelo **"Editar Cloudflare Workers"** (tem algumas permissões a mais).

## 2. Guardar os segredos no GitHub (uma vez)

No repositório: **Settings** → **Secrets and variables** → **Actions** → **New repository secret**:

| Nome | Valor |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | o token do passo 1.3 |
| `CLOUDFLARE_ACCOUNT_ID` | o ID da conta do passo 1.2 |

Regras:

- **Nunca** cole o token no chat, em issue, em commit ou em arquivo do repositório. O `.env.example` tem só valores fictícios.
- Se o token vazar, apague-o no painel da Cloudflare (Tokens de API → Excluir) e crie outro.
- (Opcional) Em **Settings** → **Environments** → `production`, dá para exigir sua aprovação antes de cada publicação ("Required reviewers").

Sem os dois segredos, o job de publicação é pulado com um aviso, e a CI continua verde. Os segredos só entram nos dois passos que falam com a Cloudflare (nunca na instalação de pacotes nem no build), e o GitHub os esconde (`***`) nos logs.

## 3. Publicar

1. Faça o merge na `main` (ou peça o merge).
2. Na aba **Actions**, a execução "CI" da `main` roda os testes e, no fim, **Publicar na Cloudflare**. Antes de publicar, o passo "Confere a conexão com a Cloudflare" (`scripts/check-cloudflare.sh`) testa o token, o acesso aos Workers da conta e o subdomínio `workers.dev`, imprimindo só "ok" ou o que falta (o repositório e os logs são públicos).
3. O log do passo `wrangler deploy` mostra o endereço `https://tramadecinco....workers.dev`. Em seguida, o passo "Confere o jogo publicado" (`scripts/check-live.sh`, sem segredos e sem criar salas) testa a API, a tela inicial, o endereço curto `/entrar`, o manifesto do PWA e os cabeçalhos de segurança; se algo falhar, a execução fica vermelha.
4. Abra o endereço numa TV, notebook ou tablet → "Criar mesa nesta tela" → os celulares entram pelo QR.

Primeira publicação: o Worker, o Durable Object das salas (com SQLite) e os limites de tentativas são criados juntos.

## 4. Voltar atrás

- **Painel:** Workers e Pages → `tramadecinco` → **Deployments** → escolha a versão anterior → **Rollback**.
- **Código:** reverter o commit na `main` (a CI publica a versão revertida).

## Trocar o nome do Worker (o endereço)

Mudar o `name` no `wrangler.jsonc` cria, na próxima publicação, um **Worker novo** com o novo endereço (e salas novas). O Worker antigo continua no ar, com a versão antiga, até ser apagado no painel: Workers e Pages → Worker antigo → **Configurações** → **Excluir**. As salas abertas no endereço antigo se perdem (elas expiram em 12 h de qualquer forma). Histórico: o Worker se chamava `five-weave` até 06/12/2026.

## 5. O que fica ligado e desligado

- **Sem logs guardados** (`observability` desligado) e sem telemetria do Wrangler (LGPD: nada de dado pessoal em log). Para investigar um problema ao vivo: `wrangler tail` (mostra só enquanto roda; nada fica gravado).
- **Sem endereços de prévia** por versão (`preview_urls` desligado).
- **Cabeçalhos de segurança** no site (`apps/web/public/_headers`): CSP só com o próprio endereço, proibido abrir dentro de outro site, sem câmera, microfone ou localização.
- Salas expiram em 12 h; limites de tentativas por endereço para criar e entrar em salas.

## 6. Plano da Cloudflare

O plano gratuito de Workers inclui Durable Objects com SQLite, com limites diários de uso. Para partidas em família e entre amigos, deve bastar. Confira os limites atuais no painel (Workers e Pages → Plano). Se a publicação recusar algum recurso por causa do plano (por exemplo, os limites de tentativas), a mensagem aparece no log do `wrangler deploy`.

## 7. Antes de divulgar (Etapa 7)

- Revisão jurídica (LGPD, dados de crianças, ECA Digital) pelo dono do projeto com um advogado.
- Teste em aparelhos reais (`docs/device-test.md`).
- Partidas reais para conferir duração e equilíbrio.
