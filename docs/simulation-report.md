# Relatório da Etapa 2: tapete, bots e simulação

Data: 01/12/2026. Resumo para o dono do projeto, com uma recomendação para cada ponto aberto das regras (seção 11). Os números completos, gerados pela ferramenta, estão em `packages/sim/reports/`:

- `simulation-rug-1.md` e `.json`: simulação final (10.000 partidas por cenário, 16 cenários, dados calibrados);
- `simulation-rug-1-sem-compensacao.md` e `.json`: as mesmas formações desiguais **sem** a compensação de mão, para comparação;
- `rug-rug-1.md` e `.json`: avaliação do tapete final.

Como reproduzir (sementes fixas: o resultado é sempre o mesmo):

```bash
pnpm --filter @five-weave/sim simulate --games 10000
```

## 1. O que foi feito

- **Tapete final `rug-1`** (semente 20261201), gerado pelo `rug:generate`: zero restrições duras quebradas e **zero desvio em todas as metas suaves** (nenhuma janela de 5 com símbolo repetido mais de 1 vez ou com mais de 2 casas da mesma cor; as 2 casas de cada estampa em quadrantes diferentes; 2 de cada símbolo e 6 de cada cor em cada quadrante). Substituiu o `rug-dev` provisório. Original: nasceu do gerador, nunca foi digitado.
- **Bots** ideal, casual e aleatório, que só veem a visão do próprio assento.
- **Simulação em lote** com 13 formações (iguais e desiguais), o bot ideal contra 2 aleatórios e bots casuais.
- **Uma calibração nos dados:** compensação de mão para linhas menores (`handCompensation = 0,6`, seção 3).
- **Checagem na CI:** 1.000 partidas em 3 cenários; quebra o build se uma meta sair do intervalo.

## 2. Resultados (bots ideais, 10.000 partidas por formação)

| Meta (regras, seção 9) | Resultado | Situação |
| --- | --- | --- |
| Cada linha vence entre 28% e 39% | 29,7% a 35,3% em todas as 13 formações | cumpre |
| A linha que começa vence entre 28% e 39% | 32,5% a 34,6% | cumpre |
| Linhas de tamanhos diferentes | 29,7% a 35,3% (com a compensação) | cumpre |
| Duração: mediana de 25 a 70 jogadas (1-1-1) | 50 (10% das partidas com até 25; 10% com 86 ou mais) | cumpre |
| Tesoura: pelo menos 1 uso a cada 3 partidas | cerca de 2,5 por partida | cumpre |
| Nenhum quadrante com mais de 35% das costuras | 23% a 27% | cumpre |
| Empates: menos de 0,5% | **1,4% a 5,2%** (casuais: 1,2% a 2,9%) | **fora**: seção 4.1 |
| Bot ideal contra aleatório vence 90% | **88,6%** (91% das partidas decididas) | **fora**: seção 4.2 |

Outras medidas:

- **Agulha:** cerca de 3 por partida (das 4 que existem).
- **Retalho sem casa:** quase não aparece no início e no meio da partida (1% a 3% dos turnos); no fim (50 botões ou mais no tapete), de 19% a 72% dos turnos começam com pelo menos um, conforme a formação. A troca é útil justamente aí.
- **Duração por formação:** mediana de 37 a 50 jogadas; mais gente não deixa a partida mais longa.

## 3. Linhas de tamanhos diferentes (ponto 19): calibrado

**Achado.** Sem compensação, a linha com mais assentos vence muito mais: 49% na 2-1-1, 59% na 3-1-1, **68% na 4-1-1** e 43% contra 13% na 4-4-1. A causa não é a Agulha nem a Tesoura (sem elas, o efeito continua). É a quantidade de retalhos que a linha segura no conjunto das mãos: uma linha de 4 segura 4 mãos, guarda os retalhos das casas de que precisa e impede que as outras bloqueiem.

**Calibração (só dados).** Cada assento de uma linha menor recebe retalhos a mais: `round(0,6 × (retalhos da maior linha − retalhos da sua linha) ÷ assentos da sua linha)`. Testei 0,55, 0,6, 0,65, 0,7 e 0,8; o 0,6 deixou todas as formações desiguais entre 29,7% e 35,3%.

Tamanho da mão por assento (Ameixa / Marfim / Grafite; as formações com as mesmas quantidades em outra ordem são iguais):

| Linhas | Mãos | Linhas | Mãos |
| --- | --- | --- | --- |
| 1-1-1 | 6 / 6 / 6 | 3-3-3 | 4 / 4 / 4 |
| 2-1-1 | 6 / 10 / 10 | 4-1-1 | 5 / 14 / 14 |
| 2-2-1 | 5 / 5 / 8 | 4-2-1 | 4 / 6 / 11 |
| 2-2-2 | 5 / 5 / 5 | 4-2-2 | 4 / 6 / 6 |
| 3-1-1 | 5 / 11 / 11 | 4-3-1 | 4 / 5 / 11 |
| 3-2-1 | 5 / 7 / 11 | 4-3-2 | 4 / 5 / 6 |
| 3-2-2 | 4 / 5 / 5 | 4-3-3 | 3 / 4 / 4 |
| 3-3-1 | 4 / 4 / 9 | 4-4-1 | 4 / 4 / 11 |
| 3-3-2 | 4 / 4 / 5 | 4-4-2 | 3 / 3 / 5 |
| 4-4-3 | 3 / 3 / 4 | 4-4-4 | 3 / 3 / 3 |

**Recomendação:** manter 0,6. **Atenção para a Etapa 3:** a tela do celular precisa mostrar mãos de **3 a 14 retalhos** (14 só para quem está sozinho na 4-1-1). Se 14 for demais para a tela, a alternativa é limitar a diferença entre as linhas no lobby (por exemplo, no máximo 2 assentos de diferença: a maior mão cai para 11).

## 4. Pontos que precisam da sua decisão

### 4.1 Empates (meta de 0,5%)

**Achado.** Os empates acontecem quando o tapete enche (96 botões) sem nenhuma costura: com 3 linhas, sempre há duas para bloquear quem ameaça fechar 5 em fila. Com bots ideais: 5,2% na 1-1-1, 3% com 2 por linha e cerca de 1,5% com 4 por linha. Com bots casuais (mais parecidos com pessoas): 2,9% na 1-1-1 e 1,2% na 2-2-2.

**O que não resolve:**

- Mudar quantidades nos dados: mais Tesouras, mais Agulhas, mãos maiores; o menor resultado foi 3,4% na 1-1-1. Sem Agulhas, os empates sobem para 13%.
- Desempate pela "maior fila": no tapete cheio, as linhas quase sempre empatam também na maior fila (na 1-1-1, os empates cairiam só de 5,2% para 4,9%).

**Opções:**

- **A (recomendo para a v1):** aceitar o empate como resultado raro e trocar a meta por "até 6% com bots ideais na 1-1-1 e até 3% com bots casuais". Conferir nas partidas reais (Etapa 7). A tela de empate já existe nas regras (seção 7).
- **B:** criar uma regra nova para o tapete cheio (por exemplo, a partida continua com cortes obrigatórios). Mexe na regra; precisaria de desenho e de nova simulação.

### 4.2 Meta de habilidade (bot ideal contra aleatório)

**Achado.** A meta "90%" veio do modo de 2 linhas (1 contra 1). Com 3 linhas, o bot ideal enfrenta dois adversários e não consegue bloquear os dois sempre: vence 88,6% (91% das partidas decididas). Mudar os pesos do bot não muda isso (88,4% a 89,3%).

**Recomendação:** trocar a meta por "bot ideal contra 2 aleatórios vence pelo menos 85%". Mostra que habilidade importa muito e corresponde ao jogo de 3 linhas.

### 4.3 Situação das duas metas

As duas ficaram marcadas como **"a testar"** em `packages/sim/data/targets.json`: aparecem no relatório como "fora (a testar)", mas não quebram a CI. Com a sua decisão, eu ajusto os valores e tiro a marcação.

## 5. Recomendação para cada ponto aberto (regras, seção 11)

| Ponto | Recomendação |
| --- | --- |
| 1. Segunda costura em 9 casas | Sem efeito: com 1 costura para vencer, a primeira já encerra a partida. Nada a fazer. |
| 2. Vantagem de quem começa | A linha que começa vence 32% a 35%, dentro da meta. **Nenhuma compensação.** |
| 3. Temporizador de turno | Não dá para medir com bots (o bot decide na hora). **Manter sem temporizador na v1** e observar nas partidas reais (Etapa 7). |
| 19. Linhas de tamanhos diferentes | **Compensação de mão 0,6, já aplicada** (seção 3). Decidir se mãos de até 14 retalhos são aceitáveis na tela. |
| Novo: empates | Decidir entre as opções A e B (seção 4.1). |
| Novo: meta de habilidade | Decidir a nova meta (seção 4.2). |

## 6. Limites desta simulação

- Bots não são pessoas: o ideal é forte e defensivo, o casual é uma aproximação. Os parâmetros do casual serão calibrados nas partidas reais (Etapa 7).
- A heurística do ideal olha uma jogada à frente; pessoas experientes podem jogar melhor ou pior.
- Os bots não combinam jogadas entre si, assim como as pessoas não podem (sem dicas).
