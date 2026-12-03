#!/usr/bin/env bash
# Confere a conexão com a Cloudflare antes de publicar (docs/deploy.md), sem mostrar nenhum dado
# da conta: imprime só "ok" ou o que falta. O repositório é público e os logs da Actions também.
# Usa CLOUDFLARE_API_TOKEN e CLOUDFLARE_ACCOUNT_ID do ambiente (segredos do GitHub Actions).
set -euo pipefail

if [ -z "${CLOUDFLARE_API_TOKEN:-}" ] || [ -z "${CLOUDFLARE_ACCOUNT_ID:-}" ]; then
  echo "Faltam os segredos CLOUDFLARE_API_TOKEN e/ou CLOUDFLARE_ACCOUNT_ID."
  exit 1
fi

api() {
  curl -sS --max-time 20 -H "Authorization: Bearer ${CLOUDFLARE_API_TOKEN}" \
    "https://api.cloudflare.com/client/v4$1"
}
success() { jq -r '.success' 2>/dev/null || echo false; }
failed=0

# 1. O token existe e está ativo (token de usuário ou de conta)
status=$(api "/user/tokens/verify" | jq -r 'if .success then .result.status else "" end' 2>/dev/null || true)
if [ "$status" != "active" ]; then
  status=$(api "/accounts/${CLOUDFLARE_ACCOUNT_ID}/tokens/verify" | jq -r 'if .success then .result.status else "" end' 2>/dev/null || true)
fi
if [ "$status" = "active" ]; then echo "Token: ok (ativo)"; else echo "Token: inválido, expirado ou sem acesso"; failed=1; fi

# 2. O token enxerga os Workers desta conta (permissão Workers Scripts)
if [ "$(api "/accounts/${CLOUDFLARE_ACCOUNT_ID}/workers/scripts" | success)" = "true" ]; then
  echo "Workers da conta: ok"
else
  echo "Workers da conta: sem acesso (confira o ID da conta e a permissão Workers Scripts: Editar)"
  failed=1
fi

# 3. A conta tem o subdomínio workers.dev escolhido (o endereço do jogo)
if [ "$(api "/accounts/${CLOUDFLARE_ACCOUNT_ID}/workers/subdomain" | jq -r '(.success and (.result.subdomain // "") != "")' 2>/dev/null || echo false)" = "true" ]; then
  echo "Subdomínio workers.dev: ok"
else
  echo "Subdomínio workers.dev: não configurado (painel: Workers e Pages)"
  failed=1
fi

exit "$failed"
