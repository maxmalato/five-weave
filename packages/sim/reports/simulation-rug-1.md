# Relatório de simulação: tapete `rug-1`

Gerado pelo `simulate` (`packages/sim`). 10000 partidas por cenário, sementes 1 em diante, tapete `rug-1` (semente 20261201), regras de `packages/content/data/rules.json` e bots de `packages/content/data/bots.json`. Os números exatos estão no JSON ao lado.

## Resultados por cenário

| Cenário | Ameixa | Marfim | Grafite | Empates | Linha que começa | Herói | Jogadas (mediana; p10–p90) | Agulhas | Tesouras | Trocas | Pulos |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ideal-1-1-1 | 31.7% | 32.2% | 30.9% | 5.2% | 32.5% | — | 50; 25–86 | 2.77 | 2.40 | 2.53 | 0.29 |
| ideal-2-1-1 | 33.2% | 31.8% | 32.0% | 3.1% | 32.8% | — | 41; 19–76 | 3.00 | 2.56 | 3.31 | 0.31 |
| ideal-2-2-1 | 33.0% | 34.1% | 29.7% | 3.2% | 33.4% | — | 45; 22–79 | 2.92 | 2.55 | 3.01 | 0.43 |
| ideal-2-2-2 | 32.0% | 32.2% | 32.8% | 3.0% | 32.6% | — | 45; 22–80 | 2.96 | 2.62 | 3.09 | 0.46 |
| ideal-3-1-1 | 34.1% | 32.3% | 31.1% | 2.5% | 34.0% | — | 40; 18–74 | 3.12 | 2.63 | 3.68 | 0.42 |
| ideal-3-2-1 | 32.0% | 35.1% | 31.0% | 1.9% | 33.5% | — | 39; 18–71 | 3.13 | 2.65 | 3.35 | 0.37 |
| ideal-3-3-1 | 31.8% | 32.9% | 33.0% | 2.3% | 34.1% | — | 43; 21–77 | 2.97 | 2.56 | 3.15 | 0.53 |
| ideal-3-3-3 | 32.3% | 32.9% | 32.8% | 2.1% | 33.3% | — | 43; 21–75 | 3.01 | 2.63 | 2.97 | 0.56 |
| ideal-4-1-1 | 30.1% | 34.8% | 33.7% | 1.5% | 33.7% | — | 37; 17–70 | 3.39 | 2.78 | 4.10 | 0.40 |
| ideal-4-2-1 | 32.0% | 31.9% | 34.5% | 1.6% | 33.7% | — | 40; 19–74 | 3.10 | 2.63 | 3.44 | 0.50 |
| ideal-4-2-2 | 33.9% | 32.4% | 32.3% | 1.5% | 34.1% | — | 41; 20–73 | 3.11 | 2.67 | 3.26 | 0.50 |
| ideal-4-4-1 | 31.6% | 31.8% | 35.3% | 1.4% | 34.6% | — | 40; 19–72 | 3.16 | 2.65 | 3.35 | 0.54 |
| ideal-4-4-4 | 32.3% | 32.6% | 33.5% | 1.7% | 34.4% | — | 45; 23–77 | 2.96 | 2.57 | 2.85 | 0.70 |
| skill-1-1-1 | 32.5% | 32.4% | 32.4% | 2.8% | 32.3% | 88.6% | 53; 26–85 | 2.87 | 2.41 | 2.45 | 0.19 |
| casual-1-1-1 | 31.4% | 33.1% | 32.6% | 2.9% | 33.3% | — | 48; 26–79 | 2.69 | 2.31 | 1.88 | 0.18 |
| casual-2-2-2 | 33.2% | 33.1% | 32.4% | 1.2% | 33.7% | — | 44; 23–71 | 2.85 | 2.46 | 1.95 | 0.22 |

Agulhas, Tesouras, trocas e pulos: média por partida.

## Retalhos sem casa e quadrantes

| Cenário | Turnos com retalho sem casa (início / meio / fim) | Costuras por quadrante (TE / TD / BE / BD) | Botões no tapete nos empates (mediana) | Empates com desempate pela maior fila |
| --- | --- | --- | --- | --- |
| ideal-1-1-1 | 1.1% / 1.1% / 23.9% | 27.4% / 25.1% / 24.3% / 23.2% | 96 | 4.9% |
| ideal-2-1-1 | 1.6% / 1.6% / 45.9% | 26.7% / 25.7% / 24.9% / 22.6% | 96 | 2.9% |
| ideal-2-2-1 | 1.1% / 1.4% / 37.0% | 26.3% / 25.2% / 25.2% / 23.4% | 96 | 3.0% |
| ideal-2-2-2 | 1.0% / 1.4% / 38.0% | 26.4% / 25.4% / 25.0% / 23.2% | 96 | 2.8% |
| ideal-3-1-1 | 1.7% / 1.8% / 54.2% | 26.3% / 26.4% / 24.3% / 23.0% | 96 | 2.4% |
| ideal-3-2-1 | 1.5% / 2.0% / 55.7% | 25.9% / 25.9% / 25.3% / 22.9% | 96 | 1.8% |
| ideal-3-3-1 | 1.1% / 1.5% / 41.9% | 26.1% / 26.6% / 24.0% / 23.2% | 96 | 2.2% |
| ideal-3-3-3 | 0.9% / 1.6% / 41.4% | 26.0% / 25.0% / 25.8% / 23.2% | 96 | 2.1% |
| ideal-4-1-1 | 2.0% / 2.7% / 72.0% | 26.1% / 24.8% / 25.3% / 23.8% | 96 | 1.4% |
| ideal-4-2-1 | 1.3% / 1.8% / 52.3% | 26.1% / 25.7% / 25.5% / 22.8% | 96 | 1.5% |
| ideal-4-2-2 | 1.1% / 1.8% / 51.0% | 25.8% / 25.3% / 25.7% / 23.3% | 96 | 1.4% |
| ideal-4-4-1 | 1.3% / 1.9% / 53.8% | 25.4% / 25.9% / 24.9% / 23.8% | 96 | 1.3% |
| ideal-4-4-4 | 0.7% / 1.5% / 36.2% | 26.1% / 25.5% / 25.4% / 23.0% | 96 | 1.6% |
| skill-1-1-1 | 1.3% / 1.8% / 18.6% | 25.6% / 26.0% / 26.5% / 22.0% | 95 | 2.6% |
| casual-1-1-1 | 1.1% / 1.3% / 19.7% | 26.7% / 25.4% / 25.3% / 22.6% | 95 | 2.7% |
| casual-2-2-2 | 1.1% / 1.7% / 30.4% | 25.9% / 25.7% / 25.5% / 22.9% | 96 | 1.2% |

Fases pela quantidade de botões no tapete: início (menos de 20), meio (20 a 49), fim (50 ou mais). Quadrante da costura pela casa do meio dela. Última coluna: empates que continuariam empatados se valesse o desempate pela maior fila (proposta, ainda não é regra).

## Metas (regras, seção 9)

| Meta | Cenário | Valor | Esperado | Situação |
| --- | --- | --- | --- | --- |
| vitórias da linha plum | ideal-1-1-1 | 31.7% | 28.0% a 39.0% | cumpre |
| vitórias da linha ivory | ideal-1-1-1 | 32.2% | 28.0% a 39.0% | cumpre |
| vitórias da linha graphite | ideal-1-1-1 | 30.9% | 28.0% a 39.0% | cumpre |
| vitórias da linha que começa | ideal-1-1-1 | 32.5% | 28.0% a 39.0% | cumpre |
| empates | ideal-1-1-1 | 5.2% | até 6.0% | cumpre |
| Tesouras por partida | ideal-1-1-1 | 2.40 | pelo menos 0.334 | cumpre |
| maior fatia de costuras num quadrante | ideal-1-1-1 | 27.4% | até 35.0% | cumpre |
| mediana de jogadas | ideal-1-1-1 | 50.00 | 25 a 70 | cumpre |
| vitórias da linha plum | ideal-2-1-1 | 33.2% | 28.0% a 39.0% | cumpre |
| vitórias da linha ivory | ideal-2-1-1 | 31.8% | 28.0% a 39.0% | cumpre |
| vitórias da linha graphite | ideal-2-1-1 | 32.0% | 28.0% a 39.0% | cumpre |
| vitórias da linha que começa | ideal-2-1-1 | 32.8% | 28.0% a 39.0% | cumpre |
| empates | ideal-2-1-1 | 3.1% | até 6.0% | cumpre |
| Tesouras por partida | ideal-2-1-1 | 2.56 | pelo menos 0.334 | cumpre |
| maior fatia de costuras num quadrante | ideal-2-1-1 | 26.7% | até 35.0% | cumpre |
| vitórias da linha plum | ideal-2-2-1 | 33.0% | 28.0% a 39.0% | cumpre |
| vitórias da linha ivory | ideal-2-2-1 | 34.1% | 28.0% a 39.0% | cumpre |
| vitórias da linha graphite | ideal-2-2-1 | 29.7% | 28.0% a 39.0% | cumpre |
| vitórias da linha que começa | ideal-2-2-1 | 33.4% | 28.0% a 39.0% | cumpre |
| empates | ideal-2-2-1 | 3.2% | até 6.0% | cumpre |
| Tesouras por partida | ideal-2-2-1 | 2.55 | pelo menos 0.334 | cumpre |
| maior fatia de costuras num quadrante | ideal-2-2-1 | 26.3% | até 35.0% | cumpre |
| vitórias da linha plum | ideal-2-2-2 | 32.0% | 28.0% a 39.0% | cumpre |
| vitórias da linha ivory | ideal-2-2-2 | 32.2% | 28.0% a 39.0% | cumpre |
| vitórias da linha graphite | ideal-2-2-2 | 32.8% | 28.0% a 39.0% | cumpre |
| vitórias da linha que começa | ideal-2-2-2 | 32.6% | 28.0% a 39.0% | cumpre |
| empates | ideal-2-2-2 | 3.0% | até 6.0% | cumpre |
| Tesouras por partida | ideal-2-2-2 | 2.62 | pelo menos 0.334 | cumpre |
| maior fatia de costuras num quadrante | ideal-2-2-2 | 26.4% | até 35.0% | cumpre |
| vitórias da linha plum | ideal-3-1-1 | 34.1% | 28.0% a 39.0% | cumpre |
| vitórias da linha ivory | ideal-3-1-1 | 32.3% | 28.0% a 39.0% | cumpre |
| vitórias da linha graphite | ideal-3-1-1 | 31.1% | 28.0% a 39.0% | cumpre |
| vitórias da linha que começa | ideal-3-1-1 | 34.0% | 28.0% a 39.0% | cumpre |
| empates | ideal-3-1-1 | 2.5% | até 6.0% | cumpre |
| Tesouras por partida | ideal-3-1-1 | 2.63 | pelo menos 0.334 | cumpre |
| maior fatia de costuras num quadrante | ideal-3-1-1 | 26.4% | até 35.0% | cumpre |
| vitórias da linha plum | ideal-3-2-1 | 32.0% | 28.0% a 39.0% | cumpre |
| vitórias da linha ivory | ideal-3-2-1 | 35.1% | 28.0% a 39.0% | cumpre |
| vitórias da linha graphite | ideal-3-2-1 | 31.0% | 28.0% a 39.0% | cumpre |
| vitórias da linha que começa | ideal-3-2-1 | 33.5% | 28.0% a 39.0% | cumpre |
| empates | ideal-3-2-1 | 1.9% | até 6.0% | cumpre |
| Tesouras por partida | ideal-3-2-1 | 2.65 | pelo menos 0.334 | cumpre |
| maior fatia de costuras num quadrante | ideal-3-2-1 | 25.9% | até 35.0% | cumpre |
| vitórias da linha plum | ideal-3-3-1 | 31.8% | 28.0% a 39.0% | cumpre |
| vitórias da linha ivory | ideal-3-3-1 | 32.9% | 28.0% a 39.0% | cumpre |
| vitórias da linha graphite | ideal-3-3-1 | 33.0% | 28.0% a 39.0% | cumpre |
| vitórias da linha que começa | ideal-3-3-1 | 34.1% | 28.0% a 39.0% | cumpre |
| empates | ideal-3-3-1 | 2.3% | até 6.0% | cumpre |
| Tesouras por partida | ideal-3-3-1 | 2.56 | pelo menos 0.334 | cumpre |
| maior fatia de costuras num quadrante | ideal-3-3-1 | 26.6% | até 35.0% | cumpre |
| vitórias da linha plum | ideal-3-3-3 | 32.3% | 28.0% a 39.0% | cumpre |
| vitórias da linha ivory | ideal-3-3-3 | 32.9% | 28.0% a 39.0% | cumpre |
| vitórias da linha graphite | ideal-3-3-3 | 32.8% | 28.0% a 39.0% | cumpre |
| vitórias da linha que começa | ideal-3-3-3 | 33.3% | 28.0% a 39.0% | cumpre |
| empates | ideal-3-3-3 | 2.1% | até 6.0% | cumpre |
| Tesouras por partida | ideal-3-3-3 | 2.63 | pelo menos 0.334 | cumpre |
| maior fatia de costuras num quadrante | ideal-3-3-3 | 26.0% | até 35.0% | cumpre |
| vitórias da linha plum | ideal-4-1-1 | 30.1% | 28.0% a 39.0% | cumpre |
| vitórias da linha ivory | ideal-4-1-1 | 34.8% | 28.0% a 39.0% | cumpre |
| vitórias da linha graphite | ideal-4-1-1 | 33.7% | 28.0% a 39.0% | cumpre |
| vitórias da linha que começa | ideal-4-1-1 | 33.7% | 28.0% a 39.0% | cumpre |
| empates | ideal-4-1-1 | 1.5% | até 6.0% | cumpre |
| Tesouras por partida | ideal-4-1-1 | 2.78 | pelo menos 0.334 | cumpre |
| maior fatia de costuras num quadrante | ideal-4-1-1 | 26.1% | até 35.0% | cumpre |
| vitórias da linha plum | ideal-4-2-1 | 32.0% | 28.0% a 39.0% | cumpre |
| vitórias da linha ivory | ideal-4-2-1 | 31.9% | 28.0% a 39.0% | cumpre |
| vitórias da linha graphite | ideal-4-2-1 | 34.5% | 28.0% a 39.0% | cumpre |
| vitórias da linha que começa | ideal-4-2-1 | 33.7% | 28.0% a 39.0% | cumpre |
| empates | ideal-4-2-1 | 1.6% | até 6.0% | cumpre |
| Tesouras por partida | ideal-4-2-1 | 2.63 | pelo menos 0.334 | cumpre |
| maior fatia de costuras num quadrante | ideal-4-2-1 | 26.1% | até 35.0% | cumpre |
| vitórias da linha plum | ideal-4-2-2 | 33.9% | 28.0% a 39.0% | cumpre |
| vitórias da linha ivory | ideal-4-2-2 | 32.4% | 28.0% a 39.0% | cumpre |
| vitórias da linha graphite | ideal-4-2-2 | 32.3% | 28.0% a 39.0% | cumpre |
| vitórias da linha que começa | ideal-4-2-2 | 34.1% | 28.0% a 39.0% | cumpre |
| empates | ideal-4-2-2 | 1.5% | até 6.0% | cumpre |
| Tesouras por partida | ideal-4-2-2 | 2.67 | pelo menos 0.334 | cumpre |
| maior fatia de costuras num quadrante | ideal-4-2-2 | 25.8% | até 35.0% | cumpre |
| vitórias da linha plum | ideal-4-4-1 | 31.6% | 28.0% a 39.0% | cumpre |
| vitórias da linha ivory | ideal-4-4-1 | 31.8% | 28.0% a 39.0% | cumpre |
| vitórias da linha graphite | ideal-4-4-1 | 35.3% | 28.0% a 39.0% | cumpre |
| vitórias da linha que começa | ideal-4-4-1 | 34.6% | 28.0% a 39.0% | cumpre |
| empates | ideal-4-4-1 | 1.4% | até 6.0% | cumpre |
| Tesouras por partida | ideal-4-4-1 | 2.65 | pelo menos 0.334 | cumpre |
| maior fatia de costuras num quadrante | ideal-4-4-1 | 25.9% | até 35.0% | cumpre |
| vitórias da linha plum | ideal-4-4-4 | 32.3% | 28.0% a 39.0% | cumpre |
| vitórias da linha ivory | ideal-4-4-4 | 32.6% | 28.0% a 39.0% | cumpre |
| vitórias da linha graphite | ideal-4-4-4 | 33.5% | 28.0% a 39.0% | cumpre |
| vitórias da linha que começa | ideal-4-4-4 | 34.4% | 28.0% a 39.0% | cumpre |
| empates | ideal-4-4-4 | 1.7% | até 6.0% | cumpre |
| Tesouras por partida | ideal-4-4-4 | 2.57 | pelo menos 0.334 | cumpre |
| maior fatia de costuras num quadrante | ideal-4-4-4 | 26.1% | até 35.0% | cumpre |
| bot ideal contra 2 aleatórios | skill-1-1-1 | 88.6% | pelo menos 85.0% | cumpre |
| empates (bots casuais) | casual-1-1-1 | 2.9% | até 3.0% | cumpre |
| empates (bots casuais) | casual-2-2-2 | 1.2% | até 3.0% | cumpre |
