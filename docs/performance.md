# Desempenho em aparelhos modestos (Etapa 6)

Data: 02/12/2026. Medido no build de produção servido pelo Worker local, no Chromium, com a CPU **4× e 6× mais lenta** (aparelho modesto) e a rede de **"3G rápido"** (150 ms de latência, cerca de 1,6 Mb/s), sem service worker (primeira visita).

## 1. Tamanho

O JavaScript foi dividido: a tela inicial carrega o básico, e a mesa e o celular carregam só o próprio pedaço.

| Pedaço | Comprimido (gzip) |
| --- | --- |
| Básico (tela inicial, textos, tapete, regras de exibição) | 45 KB |
| Mesa (QR, tapete grande, sons) | 14,5 KB |
| Celular (mão, Agulha, Tesoura) | 9,4 KB |
| Comum à mesa e ao celular (avisos e conexão) | 6,2 KB |
| **O celular baixa** | **cerca de 61 KB** (antes da divisão: 70 KB) |
| CSS | 4 KB |

**Orçamento** (`scripts/check-bundle-size.mjs`, no build do app web): básico até 55 KB, cada pedaço até 25 KB, total até 95 KB. O build falha se passar.

## 2. Tempos

| Medida | CPU 4× | CPU 6× |
| --- | --- | --- |
| Mesa: abrir até aparecer o QR (cria a sala) | 1,9 s | 1,9 s |
| Celular: abrir o link do QR até o botão "Entrar" | 1,1 s | 1,3 s |
| Celular: entrar até o lobby | 0,5 s | 0,5 s |
| Celular: tocar num retalho | 0,07 s | 0,13 s |
| Celular: abrir "Onde pôr o botão?" | 0,17 s | 0,22 s |
| Confirmar no celular até a jogada aparecer na mesa | 0,17 s | 0,19 s |

Metas: toques respondem em até 0,3 s e as telas abrem em até 3 s na rede 3G. Todas cumpridas. Depois da primeira visita, o service worker guarda o app e a abertura fica mais rápida.

## 3. O que ajuda

- Tapete em um único SVG, sem canvas nem biblioteca gráfica.
- O servidor manda só a visão de cada aparelho (mensagens pequenas).
- Animações só de opacidade e do fio (baratas também em TV).
- Fontes só no alfabeto latino.

## 4. Limites

- Medido em computador com a CPU desacelerada, não em aparelho real. Conferir no teste em aparelhos reais (`docs/device-test.md`), principalmente na TV.
- A rede local do teste não tem a latência da internet até a Cloudflare.
