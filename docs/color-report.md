# Relatório de cores: daltonismo e contraste (Etapa 5)

Data: 02/12/2026. Responde aos pontos 7 (daltonismo) e 8 (contraste do Marfim e do Grafite na TV) das regras, seção 11. Os números saem de `node scripts/color-report.mjs` (contraste WCAG e distância de cor CIEDE2000, com daltonismo simulado pelas matrizes de Machado, Oliveira e Fernandes, 2009, na forma mais forte de cada tipo).

## 1. Resumo

- **Contraste das estampas:** as 4 cores passam de **3:1** sobre o ladrilho (o mínimo da WCAG para peças gráficas). A mais baixa é o Vermelho (3,4:1).
- **Marfim:** 8,5:1 sobre o ladrilho. Sem problema.
- **Grafite:** o preenchimento escuro tem só 1,6:1 sobre o ladrilho, mas o botão é reconhecido pelo **anel creme** (8,9:1), pelo **formato de triângulo** e pelos **furinhos claros**. Pela WCAG, basta a borda da peça ter contraste, e o anel tem.
- **Daltonismo:** nenhum par de cores das estampas fica abaixo de 10 (ponto em que começa a confundir) nos 3 tipos simulados. O par mais próximo é Vermelho × Verde na deuteranopia (13,4): o vermelho vira um oliva escuro e o verde um bege claro, diferentes pela claridade. Os botões continuam bem distintos (o par mais próximo é Ameixa × Marfim na tritanopia, 23,5) e também têm formato.
- **Sem depender de cor:** cada casa tem símbolo, cor e coordenada; o celular mostra o nome do retalho ("Estrela Vermelha") e as casas possíveis com a coordenada (C4). Quem confunde cores joga pelo texto do celular.

**Recomendação:** manter as cores. Conferir na TV real (Etapa 5), de longe e com a TV em modo de imagem padrão, se o Grafite e o anel aparecem bem (algumas TVs escurecem os tons escuros), e observar jogadores daltônicos nas partidas reais (Etapa 7).

## 2. Números

### Contraste sobre o ladrilho (WCAG; peças gráficas pedem 3:1)

| Cor | Sobre o ladrilho | Sobre o fundo |
| --- | --- | --- |
| Vermelho `#D9776F` | 3,4:1 | 4,8:1 |
| Azul `#7FA6E0` | 4,2:1 | 5,9:1 |
| Amarelo `#E6C86B` | 6,4:1 | 9,0:1 |
| Verde `#9ED6A8` | 6,3:1 | 8,8:1 |
| Ameixa `#A78BFA` | 3,9:1 | 5,4:1 |
| Marfim `#EFE6D2` | 8,5:1 | 11,8:1 |
| Grafite `#141B21` | 1,6:1 | 1,2:1 |
| Anel creme dos botões `#F4EBDD` | 8,9:1 | 12,4:1 |

### Distância entre cores das estampas (CIEDE2000; abaixo de 10 confunde, abaixo de 5 quase igual)

| Par | Normal | Protanopia | Deuteranopia | Tritanopia |
| --- | --- | --- | --- | --- |
| Vermelho × Azul | 37,7 | 33,8 | 39,6 | 58,0 |
| Vermelho × Amarelo | 36,6 | 23,9 | 16,7 | 19,8 |
| Vermelho × Verde | 50,4 | 20,7 | 13,4 | 52,1 |
| Azul × Amarelo | 46,8 | 47,7 | 49,8 | 40,5 |
| Azul × Verde | 37,7 | 37,1 | 35,3 | 12,0 |
| Amarelo × Verde | 23,9 | 11,8 | 14,2 | 39,7 |

### Distância entre botões (CIEDE2000; abaixo de 10 confunde, abaixo de 5 quase igual)

| Par | Normal | Protanopia | Deuteranopia | Tritanopia |
| --- | --- | --- | --- | --- |
| Ameixa × Marfim | 42,2 | 39,9 | 40,5 | 23,5 |
| Ameixa × Grafite | 48,9 | 51,7 | 50,6 | 49,0 |
| Marfim × Grafite | 83,3 | 82,3 | 84,0 | 83,4 |

## 3. Capturas com daltonismo simulado

Mesa em jogo, com a mesma partida:

| Arquivo | Visão |
| --- | --- |
| `docs/screens/daltonismo-0-normal.png` | Normal |
| `docs/screens/daltonismo-protanopia.png` | Protanopia (sem vermelho) |
| `docs/screens/daltonismo-deuteranopia.png` | Deuteranopia (sem verde), a mais comum |
| `docs/screens/daltonismo-tritanopia.png` | Tritanopia (sem azul), rara |

## 4. Limites

- A simulação é uma aproximação: TVs mudam cor, brilho e contraste conforme o modo de imagem.
- Contraste medido com as cores exatas dos tokens; reflexo de luz na tela da TV reduz o contraste real.
