#!/usr/bin/env bash
# Confere o jogo publicado (docs/deploy.md): site, API das salas e cabeçalhos de segurança.
# Não cria salas nem usa segredos. Uso: bash scripts/check-live.sh https://endereço-do-jogo
set -euo pipefail
url="${1:?informe o endereço publicado}"
failed=0
check() {
  if [ "$2" = "$3" ]; then echo "$1: ok"; else echo "$1: esperado '$3', veio '$2'"; failed=1; fi
}

# o Worker pode levar alguns segundos para responder depois da publicação
for _ in 1 2 3 4 5 6; do
  health=$(curl -sS --max-time 15 "$url/api/health" || true)
  [ "$health" = '{"ok":true,"protocol":1}' ] && break
  sleep 5
done
check "API (saúde)" "$health" '{"ok":true,"protocol":1}'
check "Tela inicial" "$(curl -sS -o /dev/null -w '%{http_code}' --max-time 15 "$url/")" "200"
check "Endereço curto /entrar" "$(curl -sS -o /dev/null -w '%{http_code}' --max-time 15 "$url/entrar")" "200"
check "Manifesto do PWA" "$(curl -sS -o /dev/null -w '%{http_code}' --max-time 15 "$url/manifest.webmanifest")" "200"
check "Sala inexistente" "$(curl -sS --max-time 15 "$url/api/rooms/ABCDEF")" '{"error":"notFound"}'

headers=$(curl -sSI --max-time 15 "$url/" | tr -d '\r' | tr '[:upper:]' '[:lower:]')
for header in "content-security-policy: default-src 'self'" "x-content-type-options: nosniff" \
  "x-frame-options: deny" "referrer-policy: no-referrer"; do
  if grep -qF "$header" <<<"$headers"; then echo "Cabeçalho ${header%%:*}: ok"; else
    echo "Cabeçalho ${header%%:*}: ausente"
    failed=1
  fi
done
exit "$failed"
