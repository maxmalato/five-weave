# Relatório de simulação: tapete `rug-1`

Gerado pelo `simulate` (`packages/sim`). 10000 partidas por cenário, sementes 1 em diante, tapete `rug-1` (semente 20261201), regras de `/tmp/claude-0/-home-user-five-weave/d21cd6cf-257f-52a6-8a2c-45bb05cfa461/scratchpad/exp/rules-nocomp.json` e bots de `packages/content/data/bots.json`. Os números exatos estão no JSON ao lado.

## Resultados por cenário

| Cenário | Ameixa | Marfim | Grafite | Empates | Linha que começa | Herói | Jogadas (mediana; p10–p90) | Agulhas | Tesouras | Trocas | Pulos |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ideal-2-1-1 | 49.1% | 23.3% | 24.4% | 3.2% | 32.9% | — | 44; 22–79 | 2.80 | 2.39 | 2.70 | 0.45 |
| ideal-2-2-1 | 38.3% | 38.0% | 20.6% | 3.0% | 33.5% | — | 45; 22–79 | 2.83 | 2.45 | 2.75 | 0.50 |
| ideal-3-1-1 | 58.9% | 18.9% | 20.0% | 2.1% | 33.8% | — | 43; 21–76 | 2.72 | 2.29 | 2.58 | 0.63 |
| ideal-3-2-1 | 50.5% | 30.8% | 16.5% | 2.2% | 34.0% | — | 43; 21–76 | 2.88 | 2.47 | 2.91 | 0.57 |
| ideal-3-3-1 | 41.6% | 39.8% | 16.6% | 2.1% | 34.1% | — | 44; 22–78 | 2.83 | 2.44 | 2.80 | 0.69 |
| ideal-4-1-1 | 68.2% | 15.2% | 15.5% | 1.1% | 34.0% | — | 39; 19–72 | 2.71 | 2.18 | 2.37 | 0.52 |
| ideal-4-2-1 | 55.5% | 26.3% | 16.6% | 1.6% | 33.8% | — | 44; 22–77 | 2.81 | 2.38 | 2.81 | 0.75 |
| ideal-4-2-2 | 49.4% | 24.3% | 24.7% | 1.6% | 33.5% | — | 44; 22–76 | 2.92 | 2.51 | 2.86 | 0.63 |
| ideal-4-4-1 | 42.5% | 43.2% | 13.0% | 1.3% | 33.9% | — | 42; 20–73 | 2.91 | 2.43 | 2.84 | 0.64 |

Agulhas, Tesouras, trocas e pulos: média por partida.

## Retalhos sem casa e quadrantes

| Cenário | Turnos com retalho sem casa (início / meio / fim) | Costuras por quadrante (TE / TD / BE / BD) | Botões no tapete nos empates (mediana) | Empates com desempate pela maior fila |
| --- | --- | --- | --- | --- |
| ideal-2-1-1 | 1.1% / 1.2% / 32.9% | 26.9% / 25.1% / 25.2% / 22.9% | 96 | 3.0% |
| ideal-2-2-1 | 1.0% / 1.2% / 32.4% | 26.3% / 24.8% / 24.7% / 24.2% | 96 | 2.9% |
| ideal-3-1-1 | 1.0% / 1.2% / 34.3% | 26.1% / 25.1% / 24.8% / 23.9% | 96 | 2.0% |
| ideal-3-2-1 | 1.0% / 1.4% / 39.5% | 26.0% / 25.7% / 25.3% / 23.0% | 96 | 2.1% |
| ideal-3-3-1 | 0.8% / 1.3% / 35.5% | 26.3% / 25.6% / 25.4% / 22.8% | 96 | 1.9% |
| ideal-4-1-1 | 1.0% / 1.4% / 39.7% | 25.4% / 26.1% / 25.1% / 23.5% | 96 | 1.1% |
| ideal-4-2-1 | 0.8% / 1.3% / 36.1% | 25.6% / 25.4% / 25.7% / 23.2% | 96 | 1.5% |
| ideal-4-2-2 | 0.8% / 1.4% / 38.4% | 26.4% / 25.3% / 25.4% / 22.9% | 96 | 1.6% |
| ideal-4-4-1 | 0.9% / 1.5% / 43.7% | 26.2% / 25.1% / 25.4% / 23.3% | 96 | 1.2% |

Fases pela quantidade de botões no tapete: início (menos de 20), meio (20 a 49), fim (50 ou mais). Quadrante da costura pela casa do meio dela. Última coluna: empates que continuariam empatados se valesse o desempate pela maior fila (proposta, ainda não é regra).

## Metas (regras, seção 9)

| Meta | Cenário | Valor | Esperado | Situação |
| --- | --- | --- | --- | --- |
| vitórias da linha plum | ideal-2-1-1 | 49.1% | 28.0% a 39.0% | fora (a testar) |
| vitórias da linha ivory | ideal-2-1-1 | 23.3% | 28.0% a 39.0% | fora (a testar) |
| vitórias da linha graphite | ideal-2-1-1 | 24.4% | 28.0% a 39.0% | fora (a testar) |
| vitórias da linha que começa | ideal-2-1-1 | 32.9% | 28.0% a 39.0% | cumpre |
| empates | ideal-2-1-1 | 3.2% | até 0.5% | fora (a testar) |
| Tesouras por partida | ideal-2-1-1 | 2.39 | pelo menos 0.334 | cumpre |
| maior fatia de costuras num quadrante | ideal-2-1-1 | 26.9% | até 35.0% | cumpre |
| vitórias da linha plum | ideal-2-2-1 | 38.3% | 28.0% a 39.0% | cumpre |
| vitórias da linha ivory | ideal-2-2-1 | 38.0% | 28.0% a 39.0% | cumpre |
| vitórias da linha graphite | ideal-2-2-1 | 20.6% | 28.0% a 39.0% | fora (a testar) |
| vitórias da linha que começa | ideal-2-2-1 | 33.5% | 28.0% a 39.0% | cumpre |
| empates | ideal-2-2-1 | 3.0% | até 0.5% | fora (a testar) |
| Tesouras por partida | ideal-2-2-1 | 2.45 | pelo menos 0.334 | cumpre |
| maior fatia de costuras num quadrante | ideal-2-2-1 | 26.3% | até 35.0% | cumpre |
| vitórias da linha plum | ideal-3-1-1 | 58.9% | 28.0% a 39.0% | fora (a testar) |
| vitórias da linha ivory | ideal-3-1-1 | 18.9% | 28.0% a 39.0% | fora (a testar) |
| vitórias da linha graphite | ideal-3-1-1 | 20.0% | 28.0% a 39.0% | fora (a testar) |
| vitórias da linha que começa | ideal-3-1-1 | 33.8% | 28.0% a 39.0% | cumpre |
| empates | ideal-3-1-1 | 2.1% | até 0.5% | fora (a testar) |
| Tesouras por partida | ideal-3-1-1 | 2.29 | pelo menos 0.334 | cumpre |
| maior fatia de costuras num quadrante | ideal-3-1-1 | 26.1% | até 35.0% | cumpre |
| vitórias da linha plum | ideal-3-2-1 | 50.5% | 28.0% a 39.0% | fora (a testar) |
| vitórias da linha ivory | ideal-3-2-1 | 30.8% | 28.0% a 39.0% | cumpre |
| vitórias da linha graphite | ideal-3-2-1 | 16.5% | 28.0% a 39.0% | fora (a testar) |
| vitórias da linha que começa | ideal-3-2-1 | 34.0% | 28.0% a 39.0% | cumpre |
| empates | ideal-3-2-1 | 2.2% | até 0.5% | fora (a testar) |
| Tesouras por partida | ideal-3-2-1 | 2.47 | pelo menos 0.334 | cumpre |
| maior fatia de costuras num quadrante | ideal-3-2-1 | 26.0% | até 35.0% | cumpre |
| vitórias da linha plum | ideal-3-3-1 | 41.6% | 28.0% a 39.0% | fora (a testar) |
| vitórias da linha ivory | ideal-3-3-1 | 39.8% | 28.0% a 39.0% | fora (a testar) |
| vitórias da linha graphite | ideal-3-3-1 | 16.6% | 28.0% a 39.0% | fora (a testar) |
| vitórias da linha que começa | ideal-3-3-1 | 34.1% | 28.0% a 39.0% | cumpre |
| empates | ideal-3-3-1 | 2.1% | até 0.5% | fora (a testar) |
| Tesouras por partida | ideal-3-3-1 | 2.44 | pelo menos 0.334 | cumpre |
| maior fatia de costuras num quadrante | ideal-3-3-1 | 26.3% | até 35.0% | cumpre |
| vitórias da linha plum | ideal-4-1-1 | 68.2% | 28.0% a 39.0% | fora (a testar) |
| vitórias da linha ivory | ideal-4-1-1 | 15.2% | 28.0% a 39.0% | fora (a testar) |
| vitórias da linha graphite | ideal-4-1-1 | 15.5% | 28.0% a 39.0% | fora (a testar) |
| vitórias da linha que começa | ideal-4-1-1 | 34.0% | 28.0% a 39.0% | cumpre |
| empates | ideal-4-1-1 | 1.1% | até 0.5% | fora (a testar) |
| Tesouras por partida | ideal-4-1-1 | 2.18 | pelo menos 0.334 | cumpre |
| maior fatia de costuras num quadrante | ideal-4-1-1 | 26.1% | até 35.0% | cumpre |
| vitórias da linha plum | ideal-4-2-1 | 55.5% | 28.0% a 39.0% | fora (a testar) |
| vitórias da linha ivory | ideal-4-2-1 | 26.3% | 28.0% a 39.0% | fora (a testar) |
| vitórias da linha graphite | ideal-4-2-1 | 16.6% | 28.0% a 39.0% | fora (a testar) |
| vitórias da linha que começa | ideal-4-2-1 | 33.8% | 28.0% a 39.0% | cumpre |
| empates | ideal-4-2-1 | 1.6% | até 0.5% | fora (a testar) |
| Tesouras por partida | ideal-4-2-1 | 2.38 | pelo menos 0.334 | cumpre |
| maior fatia de costuras num quadrante | ideal-4-2-1 | 25.7% | até 35.0% | cumpre |
| vitórias da linha plum | ideal-4-2-2 | 49.4% | 28.0% a 39.0% | fora (a testar) |
| vitórias da linha ivory | ideal-4-2-2 | 24.3% | 28.0% a 39.0% | fora (a testar) |
| vitórias da linha graphite | ideal-4-2-2 | 24.7% | 28.0% a 39.0% | fora (a testar) |
| vitórias da linha que começa | ideal-4-2-2 | 33.5% | 28.0% a 39.0% | cumpre |
| empates | ideal-4-2-2 | 1.6% | até 0.5% | fora (a testar) |
| Tesouras por partida | ideal-4-2-2 | 2.51 | pelo menos 0.334 | cumpre |
| maior fatia de costuras num quadrante | ideal-4-2-2 | 26.4% | até 35.0% | cumpre |
| vitórias da linha plum | ideal-4-4-1 | 42.5% | 28.0% a 39.0% | fora (a testar) |
| vitórias da linha ivory | ideal-4-4-1 | 43.2% | 28.0% a 39.0% | fora (a testar) |
| vitórias da linha graphite | ideal-4-4-1 | 13.0% | 28.0% a 39.0% | fora (a testar) |
| vitórias da linha que começa | ideal-4-4-1 | 33.9% | 28.0% a 39.0% | cumpre |
| empates | ideal-4-4-1 | 1.3% | até 0.5% | fora (a testar) |
| Tesouras por partida | ideal-4-4-1 | 2.43 | pelo menos 0.334 | cumpre |
| maior fatia de costuras num quadrante | ideal-4-4-1 | 26.2% | até 35.0% | cumpre |
