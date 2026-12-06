# Trama de Cinco (`five-weave`): regras v1

Status: decisões aprovadas em conversa (01/12/2026). Valores marcados como **(inicial)** e regras marcadas como **(a testar)** são pontos de partida: serão calibrados por simulação de bots e por partidas reais e **podem mudar**. Identificadores de código em inglês (glossário na seção 14). Tudo (nome, arte, textos, sons, disposição do tapete) é original. O nome público "Trama de Cinco" é **definitivo** (liberado após a consulta ao INPI, 02/12/2026); ele vive em uma única constante de i18n (`appName`) e nunca fica espalhado pelo código.

Origem da mecânica: jogos de alinhar fichas com cartas ligadas às casas do tabuleiro (a família do "Sequence"). As regras de um jogo não são protegidas por direito autor, mas nome, arte, logotipo e a disposição das casas podem ser. Por isso o jogo não usa nada do original: nem o nome, nem o baralho, nem a arte, nem a disposição do tabuleiro (seção 3.3).

## 1. Resumo

O tapete é uma grade de 10 × 10 casas, cada uma com uma **estampa**. Cada pessoa tem na mão alguns **retalhos**, e cada retalho mostra uma estampa. Na sua vez, a pessoa joga um retalho e põe um **botão** da sua **linha** (equipe) numa das duas casas com aquela estampa. Quem ligar **5 botões em fila** (horizontal, vertical ou diagonal) faz uma **costura**. Sempre há **3 linhas**, e vence a primeira que fizer **1 costura**. Retalhos especiais: a **Agulha** põe um botão em qualquer casa livre e a **Tesoura** corta um botão de outra linha.

A **mesa** (TV, notebook ou tablet) mostra o tapete para todos. Os **celulares** são a mão de cada pessoa: os retalhos aparecem só ali. Duração prevista: 20 a 40 minutos (inicial). De 3 a 12 jogadores (pessoas ou bots), em 3 linhas de 1 a 4 jogadores cada. Para todas as idades (8+).

## 2. Decisões fechadas

| Tema | Decisão |
| --- | --- |
| Jogadores | **3 a 12 assentos** (pessoa ou bot), com pelo menos 1 pessoa. Com menos de 3 pessoas, bots completam até 3. Seção 4. |
| Formação | **Sempre 3 linhas** (Ameixa, Marfim e Grafite), cada uma com **1 a 4 assentos**. As linhas podem ter tamanhos diferentes (por exemplo, 2-2-1). Seção 4. |
| Vez | **Por linha:** Ameixa → Marfim → Grafite → Ameixa…; dentro de cada linha, as pessoas se revezam. Cada linha joga 1 vez por rodada, seja qual for o tamanho dela. Seção 4. |
| Escopo da v1 | **Dois modos.** **Mesa + celulares:** a tela grande (TV, notebook ou tablet) mostra o tapete e cada celular é a mão de uma pessoa. **Online:** cada pessoa vê o tapete e a própria mão no próprio aparelho (incluído em 06/12/2026, seção 15). Partida solo contra bots fica para depois (seção 10). |
| Tela da mesa | Só em tela grande: menor lado da tela física ≥ 600 px CSS. Tablet conta. Celular nunca, nem deitado. |
| Informação escondida | Só o **conteúdo das mãos** e a **ordem do saco**. Todo o resto é público: tapete, botões, cesto (retalhos jogados e trocados), quantos retalhos cada pessoa tem e quantos restam no saco. O servidor só envia a cada celular a própria mão. |
| Tapete | Um único tapete fixo na v1: 48 estampas × 2 casas + 4 Borlas nos cantos. **Disposição gerada e validada por simulação**, nunca copiada de outro jogo (seção 3.3). |
| Estampas | 12 símbolos × 4 cores = 48. Cada estampa aparece em exatamente 2 casas e em 2 retalhos. |
| Retalhos | 104 no saco: 96 de estampa, 4 Agulhas e 4 Tesouras. |
| Costura | **Exatamente 5 casas** em fila (botões da mesma linha ou Borla), ligadas por um fio. Só esses 5 botões ficam **travados** (nenhuma Tesoura os corta). Um 6º botão na mesma fila continua cortável. Seção 6. |
| Borlas | Os 4 cantos valem como botão de qualquer linha, e ninguém pode ocupá-los. |
| Troca | 1 troca de "retalho sem casa" por turno, antes de jogar. Seção 5. |
| Reposição | Automática, no fim da jogada. Se o saco esvaziar, o cesto é embaralhado de volta. |
| Primeira vez | O servidor sorteia a **linha** que começa (todas com a mesma chance); joga primeiro o 1º assento dela. Na revanche, começa a linha seguinte. |
| Bots | Entram na v1. São **opcionais**: o grupo decide se completa as linhas com bots (o mínimo é 3 assentos). Também substituem quem desconecta e são a régua das simulações. |
| Desconexão | Bot assume e todos são avisados. A pessoa volta a qualquer momento e retoma no início do próprio turno. |
| Dicas | **Sem dicas.** O app não tem chat, sugestão nem dica de jogada, e os bots não dão dica. A regra "não dar dicas à própria linha" faz parte das regras do jogo; como não dá para verificar por voz, é uma combinação de honra do grupo. Cada mão fica só no celular. |
| Desfazer | Não existe. Toda jogada confirmada vira pública. Para evitar toque errado, a jogada pede confirmação (seção 5). |
| Dados pessoais | Sem conta e sem chat. **Nome livre de até 10 caracteres**, que começa preenchido com um apelido sorteado das listas (adjetivo + animal). Proteções na seção 13. |
| Público | Todas as idades (8+), gratuito, sem compras, sem anúncios, sem rastreadores. |

## 3. Peças e tapete

### 3.1 Peças

| Peça | Nome | Descrição |
| --- | --- | --- |
| Tabuleiro | **Tapete** | 10 × 10 casas. Colunas A a J, linhas 1 a 10 (de cima para baixo). Exemplo: "C4" é a coluna C, linha 4. |
| Casa | **Estampa** | Um símbolo liso e uma cor sobre um ladrilho escuro com pesponto. |
| Símbolos (12) | Círculo, Quadrado, Triângulo, Losango, Pentágono, Hexágono, Octógono, Cruz, Estrela, Brilho, Seta, Coração | formas simples, reconhecíveis a 3 m |
| Cores (4) | Vermelho, Azul, Amarelo, Verde | tons suaves, com luminosidades diferentes |
| Ficha | **Botão** | Cor, formato e 4 furinhos. Cada linha tem o seu. |
| Equipe | **Linha** | Sempre 3: **Ameixa** (violeta, botão redondo), **Marfim** (quase branco, botão quadrado arredondado) e **Grafite** (quase preto, botão triangular). |
| Carta | **Retalho** | Mostra uma estampa (ou é especial). Só no celular de quem o tem. |
| Retalho especial | **Agulha** (4) | Vale para qualquer casa livre. |
| Retalho especial | **Tesoura** (4) | Corta um botão de outra linha que não esteja numa costura. |
| Cantos | **Borlas** (4) | Valem como botão de qualquer linha. |
| Baralho | **Saco** | De onde saem os retalhos. A reposição é automática. |
| Descarte | **Cesto** | Retalhos jogados ou trocados. Fica à vista de todos. |
| Sequência | **Costura** | Exatamente 5 casas da mesma linha em fila (botões ou Borla), ligadas por um fio. |

Os botões têm cor **e** formato (acessibilidade). As estampas têm símbolo **e** cor, e as coordenadas A–J / 1–10 identificam cada casa sem depender de cor.

### 3.2 Contagem do saco

48 estampas × 2 retalhos = 96, mais 4 Agulhas e 4 Tesouras = **104 retalhos**. Como cada estampa tem 2 casas e 2 retalhos, a conta fecha: cada retalho de estampa aponta exatamente para duas casas, e há 2 retalhos para cada par de casas.

### 3.3 Disposição do tapete (original, gerada e validada)

A disposição é um **dado** (`rug-1.json`), gerado por uma ferramenta com semente registrada e validada por testes e por simulação. **Ninguém deve digitar ou copiar a disposição de um tabuleiro comercial.**

Restrições duras (o gerador as garante e o teste de dados as verifica):

1. Os 4 cantos são Borlas. As outras 96 casas têm 48 estampas, **cada uma exatamente 2 vezes**.
2. As 2 casas da mesma estampa ficam a pelo menos 3 casas de distância uma da outra (distância de Chebyshev ≥ 3).
3. Casas vizinhas (8 vizinhas) nunca têm o mesmo símbolo.

Metas suaves **(a testar)**, que o gerador otimiza e a simulação confere:

4. Em qualquer fila de 5 casas, no máximo 1 símbolo repetido e no máximo 2 casas da mesma cor.
5. As 2 casas de cada estampa ficam em regiões diferentes do tapete (por exemplo, em quadrantes diferentes), e cada quadrante tem uma mistura parecida de símbolos e cores.
6. Equilíbrio: em simulação, nenhum assento tem vantagem relevante (seção 9).

Tapetes novos (outras disposições) ficam para depois da v1.

## 4. Preparação e formações

Sempre **3 linhas** (Ameixa, Marfim e Grafite), cada uma com **1 a 4 assentos**: de **3 a 12 jogadores** no total. As linhas podem ter tamanhos diferentes (por exemplo, 2-2-1 ou 4-4-1). Bots são opcionais: completam linhas se o grupo quiser, e com menos de 3 pessoas completam até 3.

| Jogadores | Retalhos na mão (inicial) |
| --- | --- |
| 3 ou 4 | 6 |
| 5 ou 6 | 5 |
| 7, 8 ou 9 | 4 |
| 10, 11 ou 12 | 3 |

- **Costuras para vencer:** 1, em qualquer formação.
- **Vez por linha:** a vez segue Ameixa → Marfim → Grafite → Ameixa… Quando chega a vez de uma linha, joga a próxima pessoa dela, em revezamento (na ordem em que entraram). Cada linha joga **1 vez por rodada**, seja qual for o tamanho dela; quem está sozinho na linha joga em todas as rodadas. Companheiros de linha nunca jogam em sequência. Exemplo com 2-2-1 (Ana e Bruno; Carla e Diego; Elisa):

  | Rodada | Ameixa | Marfim | Grafite |
  | --- | --- | --- | --- |
  | 1 | Ana | Carla | Elisa |
  | 2 | Bruno | Diego | Elisa |
  | 3 | Ana | Carla | Elisa |

- **Retalhos na mão:** dependem do total de jogadores (tabela acima). Com mais gente, cada um segura menos, para sobrar saco.
- **Compensação das linhas menores (calibrada na Etapa 2):** uma linha com mais assentos segura mais retalhos no conjunto das mãos e, sem compensação, vence muito mais (68% na 4-1-1). Por isso, cada pessoa de uma linha menor recebe retalhos a mais: 60% da diferença de retalhos entre a maior linha e a sua, dividida pelas pessoas da sua linha (arredondado). Exemplos: 2-1-1 → 6, 10 e 10 retalhos; 4-4-1 → 4, 4 e 11; 4-1-1 → 5, 14 e 14. Com linhas iguais, nada muda. Tabela completa em `docs/simulation-report.md`. **(inicial)**
- **Quem formou a mesa** (o primeiro celular a entrar) monta as linhas, adiciona bots se quiser e inicia a partida pelo celular.
- **Início:** o servidor embaralha o saco com a semente, distribui as mãos e sorteia a linha que começa.

## 5. O turno

Em cada turno, a pessoa da vez faz, **nesta ordem**:

1. **(Opcional) Trocar um retalho sem casa.** Um retalho de estampa é "sem casa" quando as 2 casas da estampa já têm botão. A Agulha é "sem casa" se não houver casa livre. A Tesoura é "sem casa" se não houver botão que possa ser cortado. A pessoa mostra o retalho (ele vai para o cesto, à vista de todos) e recebe outro do saco. **Só 1 troca por turno** e só antes de jogar.
2. **Jogar um retalho:**
   - **Retalho de estampa:** escolhe uma das 2 casas com aquela estampa que esteja livre e põe um botão da sua linha. Se uma das casas já tem botão, só resta a outra.
   - **Agulha:** põe um botão da sua linha em **qualquer casa livre** (nunca numa Borla).
   - **Tesoura:** corta **um botão de outra linha** que não esteja numa costura. A casa fica livre. Cortar usa a jogada inteira: a pessoa não põe botão nesse turno.
3. **Confirmar.** Toda jogada pede um toque de confirmação no celular ("Jogar Estrela Azul em C4"). Depois de confirmada, não há como desfazer.
4. **Repor.** O retalho jogado vai para o cesto e a mão volta ao tamanho inicial com retalhos do saco (automático e privado).
5. **Conferir costuras.** Se a linha chegou ao número de costuras da partida, ela vence na hora. Senão, passa a vez.

**Sem jogada possível:** se, depois da troca, todos os retalhos da mão não têm jogada possível, o turno é pulado automaticamente, com aviso à mesa. Se **todas as pessoas pularem** desde a última jogada (cada assento teve a vez e não tinha jogada), a partida termina **empatada** (seção 7). É um caso raríssimo, mas precisa de teste.

**Saco vazio:** quando o saco esvazia, o cesto é embaralhado de volta (pelo servidor, com a semente) e vira o novo saco. Os botões do tapete não mudam. O aviso "o saco foi reabastecido" aparece na mesa. Se o saco e o cesto ficarem sem retalhos, a mão não é reposta.

**O que a mesa mostra:** só depois da confirmação. Ela **nunca** mostra prévia de qual retalho está escolhido nem das casas dele, porque isso revelaria a mão. Depois da jogada, a mesa destaca a última casa (contorno) e escreve em texto quem jogou e o quê.

## 6. Costuras e vitória

**Definição.** Uma **costura** são **exatamente 5 casas em fila reta** (horizontal, vertical ou diagonal), em que cada casa tem botão da mesma linha **ou é uma Borla**. Quando um botão novo completa uma ou mais costuras, elas passam a existir e **ficam registradas** no jogo, cada uma com as suas 5 casas.

**Só 5 botões ficam travados.** Os botões das costuras (as Borlas não têm botão) não podem ser cortados pela Tesoura. Um 6º, 7º ou 8º botão na mesma fila **não** trava e continua cortável. Uma costura **nunca** se desfaz.

**Quantas costuras uma jogada cria.** Para cada reta que passa pelo botão novo, valem as seguintes regras:

1. Só conta uma janela de 5 casas que contenha o botão novo, com todas as casas da linha (botão ou Borla), e que **divida no máximo 1 casa** com cada costura já feita pela mesma linha.
2. Se mais de uma janela da mesma reta serve, vale **a primeira na ordem de leitura** (de cima para baixo e, na mesma altura, da esquerda para a direita). Isso vale igual para todas as direções: na diagonal que desce para a esquerda, vence a janela mais perto do topo.
3. Se duas janelas da mesma reta dividem só 1 casa entre si (nove casas contínuas, completadas por um botão no meio), valem **as duas**: são 2 costuras.
4. Retas diferentes se cruzam em um único ponto, então uma jogada pode criar costuras em retas diferentes ao mesmo tempo (por exemplo, completar uma linha e uma coluna).

A Borla pode participar de várias costuras, também de linhas diferentes.

**Vitória.** Depois de cada jogada, se a linha tem pelo menos o número de costuras da partida (**1**), ela vence. Não existe empate por vitória simultânea, porque só um botão entra por vez.

**Exemplo.** Em uma partida de 5 pessoas (2-2-1), a Linha Ameixa tem 4 botões em diagonal e põe o 5º com um retalho. A mesa desenha o fio pelos 5 botões: 1 costura, e a Linha Ameixa vence. Antes disso, um 6º botão numa fila de 5 não trava: se uma costura tivesse sido feita e a partida exigisse mais de uma, o 6º botão continuaria cortável.

**Caso raro: 9 botões na mesma reta.** A segunda costura na mesma reta (9 casas contínuas) depende da ordem em que os botões entraram: se a primeira costura travou as 5 casas do meio, a segunda não cabe. Costuras em retas diferentes não têm esse problema. Em simulação de uma reta isolada, a ordem fez perder a segunda costura em cerca de 1 de cada 4 casos de 9 casas (o motor nunca cria costuras a mais que o máximo possível). Com 1 costura para vencer, isso não muda o resultado: a primeira costura já vence (seção 11, item 1).

**Consequência técnica:** as costuras ficam no **estado** (cada uma com as 5 casas), porque quais 5 botões travaram depende do que aconteceu antes. As casas travadas são derivadas das costuras. O número de costuras de uma linha **nunca diminui** (propriedade testada).

## 7. Fim da partida

- **Vitória:** a linha que atingiu o número de costuras. A tela final mostra o fio das costuras, a classificação por costuras e a maior fila de cada linha.
- **Empate:** quando todos pulam desde a última jogada (seção 5). A tela diz "ninguém tinha jogada" e oferece revanche.
- **Revanche:** mesma mesa, mesmos assentos e mesmas linhas, ou trocar as linhas. Começa a linha seguinte à que começou a partida anterior, e o saco é reembaralhado.

## 8. Modos de jogo

Na v1 existem dois modos, que convivem: **mesa + celulares** e **online** (cada um no próprio aparelho). As regras do jogo são as mesmas nos dois.

- **Mesa:** a tela grande (TV, notebook ou tablet) cria a sala e mostra o código, o endereço curto e um QR. **A tela da mesa só é oferecida quando `Math.min(screen.width, screen.height) ≥ 600`** (tela física, não janela nem orientação). Em celular, a opção não existe, e abrir o endereço da mesa leva à tela de jogador com um aviso curto. É uma barreira de interface, não de segurança. A mesa não precisa de toque nem de teclado: tudo se controla pelos celulares.
- **Aparelho do jogador:** a mão de cada pessoa fica no aparelho dela: celular, tablet ou notebook (a tela de jogador é a mesma). Cada pessoa entra pelo QR ou pelo código, escolhe o nome (até 10 caracteres; começa preenchido com um apelido sorteado, com "sortear outro") e vê a própria mão. Um mesmo aparelho não é mesa e jogador ao mesmo tempo.
- **Lobby:** a mesa lista as 3 linhas e as pessoas. O primeiro celular a entrar é o **anfitrião**: ele monta as linhas (1 a 4 assentos cada), adiciona bots se o grupo quiser e inicia a partida. O anfitrião pode trocar um nome impróprio por um apelido sorteado. Se o anfitrião sair no lobby, o seguinte assume. Entrar só é possível antes de a partida começar; depois, só volta quem já tinha assento.
- **Código da sala e QR:** em **qualquer versão** do jogo, o código da sala tem sempre **6 caracteres** (maiúsculas e números, sem os ambíguos 0/O e 1/I/L; confirmar com o `kit`) e, no modo mesa, o **lobby** da mesa **sempre** mostra um **QR** que abre o endereço da sala já com o código, para facilitar a entrada. Durante a partida, a mesa mostra só o código de 6 caracteres, no cabeçalho. Dá para digitar o código também. Não há senha separada. O servidor limita tentativas de entrada.
- **Desconexão:**
  1. A mesa e os celulares são avisados ("Raposa Atenta desconectou, o bot assumiu").
  2. O bot entra após cerca de 20 s na vez da pessoa, ou no início do próximo turno dela.
  3. A pessoa volta com o código e o token do assento e retoma no início do próprio turno seguinte, nunca no meio do turno de um bot.
  4. O assento não é removido por inatividade.
  5. **Sair de vez:** o botão "Sair da partida" põe um bot no lugar na hora e para sempre (sem volta). Se não sobrar nenhuma pessoa, a sala é encerrada.
- **Mesa desconectada:** a partida continua e os celulares mostram "a mesa saiu do ar". Uma nova tela de mesa pode se reconectar com o token da mesa (guardado no aparelho dela). **(a testar)**
- **Bots:** completam linhas (opcional) e substituem quem desconecta. Usam só a informação pública (a visão do próprio assento) e nunca as mãos dos outros nem a ordem do saco. O bot de partida usa a política "casual" por padrão. O bot "ideal" serve às simulações. **(a testar)**
- **Nomes:** livres, de até 10 caracteres, com as proteções da seção 13. O campo começa com um apelido sorteado das listas (adjetivo + animal, em PT-BR e EN).

### Modo online (cada um no próprio aparelho)

- **Criar:** "Criar sala online" na tela inicial, em qualquer aparelho (celular, tablet, notebook ou TV). A sala nasce **sem mesa**; quem criou entra primeiro e é o **anfitrião**.
- **Convite:** o lobby mostra o **link** da sala (com "Compartilhar" quando o aparelho oferece e "Copiar link"), o **código de 6 caracteres** e o **QR**. Durante a partida, o cabeçalho mostra só o código.
- **Tela:** cada aparelho mostra o **tapete** (público) e a **mão da própria pessoa** (só dela). Em tela estreita, um embaixo do outro; em tela larga, lado a lado. As casas do retalho escolhido aparecem marcadas (1 e 2) **só no aparelho de quem escolheu**, antes de confirmar; os outros veem a jogada só depois da confirmação.
- **Sons:** tocam em cada aparelho, ligados por padrão e com botão para desligar.
- **O resto é igual ao modo mesa:** lobby, linhas, bots, desconexão, sair, encerrar, revanche, limites e proteções de nome. Não há botão "Voltar" de mesa (não há mesa); a sala se encerra quando não sobra nenhuma pessoa.

## 9. Metas de dificuldade e simulação

As metas abaixo se medem em 10.000 partidas por formação, com sementes fixas (`packages/sim/data/targets.json`). Resultado da Etapa 2 (bots ideais, `rug-1`, compensação 0,6) na última coluna; detalhes e recomendações em `docs/simulation-report.md`.

| Medida | Meta (inicial) | Etapa 2 |
| --- | --- | --- |
| Vantagem de quem começa (bots ideais) | a linha que começa vence entre 28% e 39% das partidas | 32,5% a 34,6%: cumpre |
| Equilíbrio de linhas (bots ideais) | nenhuma linha fora de 28% a 39% | 29,7% a 35,3%: cumpre |
| Linhas de tamanhos diferentes (bots ideais) | em formações desiguais (por exemplo 2-2-1, 4-4-1), nenhuma linha fora de 28% a 39% | cumpre com a compensação (sem ela: até 68%) |
| Habilidade importa | bot ideal contra dois bots aleatórios vence pelo menos 85% das vezes (1-1-1) (ponto 21) | 88,6%: cumpre |
| Duração | mediana de 25 a 70 jogadas no total para 3 pessoas (1-1-1) | 50: cumpre (outras formações: 37 a 45) |
| Empates | até 6% das partidas com bots ideais e até 3% com bots casuais (ponto 20) | 1,4% a 5,2% (casuais: 1,2% a 2,9%): cumpre |
| Retalhos sem casa | frequência registrada por fase da partida (sem meta; só para decidir se a troca precisa de ajuste) | 1% a 3% dos turnos no início e no meio; 19% a 72% no fim |
| Tesoura | pelo menos 1 uso a cada 3 partidas, para não ser peça morta | cerca de 2,5 por partida: cumpre |
| Tapete | nenhum quadrante concentra mais de 35% das costuras formadas | 23% a 27%: cumpre |

Se uma meta falhar, a calibração mexe **nos dados** (tapete, quantidade de Tesouras e Agulhas, tamanho da mão, inclusive por tamanho de linha) e nunca no código das regras.

## 10. Depois da v1

Só começam depois que a v1 estiver finalizada:

- **Partida solo contra bots** (a mesma tela do modo online, sem convite).
- **Mais tapetes** (outras disposições) e novos conjuntos de peças.
- **Temporizador de turno opcional.** (Não haverá dica de jogada nem sugestão entre companheiros: seção 2.)

## 11. Pontos em aberto e hipóteses a validar

1. ~~**Segunda costura na mesma reta (9 botões).**~~ **Sem efeito (01/12/2026):** com sempre 3 linhas e 1 costura para vencer, a primeira costura já encerra a partida. O motor mantém a regra da seção 6 (dado `seamsToWin`).
2. ~~**Vantagem de quem começa.**~~ **Medido (Etapa 2):** a linha que começa vence 32% a 35%, dentro da meta. Nenhuma compensação.
3. **Temporizador de turno.** A v1 não tem. Não dá para medir com bots; recomendação da Etapa 2: manter sem e observar nas partidas reais (Etapa 7). Se partidas travarem em pessoas indecisas, avaliar um aviso suave (sem tirar a vez).
4. **Internet obrigatória.** A v1 depende de um servidor na internet (mesa e celulares). Jogar sem internet no local não é suportado; avaliar rede local depois da v1.
5. **Mesa desconectada.** Política descrita na seção 8; testar em TV real.
6. ~~**Contagem de retalhos na mesa.**~~ **Decidido (02/12/2026):** a mesa não mostra a quantidade de retalhos de cada pessoa.
7. **Daltonismo.** **Medido (Etapa 5, `docs/color-report.md`):** com protanopia, deuteranopia e tritanopia simuladas, nenhum par de cores das estampas fica abaixo de 10 em CIEDE2000 (o mais próximo é Vermelho × Verde na deuteranopia, 13,4, diferentes pela claridade). Recomendação: manter as cores; observar jogadores daltônicos nas partidas reais (Etapa 7).
8. **Contraste na TV.** **Medido (Etapa 5):** Marfim 8,5:1 sobre o ladrilho; o preenchimento do Grafite tem 1,6:1, mas o anel creme (8,9:1), o triângulo e os furinhos claros identificam o botão. Falta conferir em TV real, de longe.
9. **Retalho sem casa para a Tesoura.** O padrão é tratá-la como "sem casa" quando não há botão cortável. Confirmar.
10. **Tablet como assento.** Permitido pelo padrão. Confirmar a usabilidade da tela de jogador em tablet.
11. ~~**Nome público.**~~ **Decidido (02/12/2026):** "Trama de Cinco" é o nome definitivo, liberado pelo dono do projeto após a consulta ao INPI.
12. ~~**Agulhas e Tesouras nos dados × `PatchId` fixo.**~~ **Decidido (01/12/2026):** um único campo `patchCounts` nos dados e `PatchId` derivado dele (spec, seções 4 e 7).
13. ~~**Onde fica `canShowTable`.**~~ **Decidido (01/12/2026):** função pura no `kit`, que recebe `{ width, height }`.
14. ~~**Uma pessoa e bots na mesa.**~~ **Decidido (01/12/2026):** sempre 3 linhas e no mínimo 3 assentos; 1 pessoa + 2 bots é válido no modo mesa (TV, notebook ou tablet como mesa). Bots são opcionais acima disso.
15. ~~**`Ctx` de `transition`.**~~ **Decidido (01/12/2026):** o `ctx` traz o assento que enviou a ação (`{ seat }`), que o servidor confere com `actorsOf`.
16. ~~**Desempate de janelas na diagonal que desce para a esquerda.**~~ **Decidido (01/12/2026):** vale a primeira janela na ordem de leitura, igual para todas as direções (seção 6).
17. ~~**Idioma do apelido.**~~ **Decidido (01/12/2026):** o nome é texto livre de até 10 caracteres, igual em todas as telas. O apelido sorteado só preenche o campo no início, no idioma do aparelho da pessoa.
18. **Nome livre e crianças.** Nome livre pode receber o nome real de uma criança ou uma palavra imprópria, mostrada na TV. Proteções na seção 13; revisar com o advogado (LGPD, art. 14, e ECA Digital).
19. ~~**Equilíbrio entre linhas de tamanhos diferentes.**~~ **Calibrado (Etapa 2):** sem compensação, a maior linha vence até 68% (4-1-1), porque segura mais retalhos no conjunto das mãos. Com a compensação de mão 0,6 (seção 4), todas as formações ficam entre 29,7% e 35,3%. **Decidido (01/12/2026):** mãos de até 14 retalhos são aceitas, sem limitar a diferença entre as linhas.
20. ~~**Empates.**~~ **Decidido (01/12/2026):** o empate fica como resultado raro. Com bots ideais, 1,4% a 5,2% das partidas empatam; com casuais, 1,2% a 2,9%, sempre com o tapete cheio. A meta passa a ser até 6% (ideais) e até 3% (casuais); conferir nas partidas reais (Etapa 7).
21. ~~**Meta de habilidade.**~~ **Decidido (01/12/2026):** a meta passa a ser 85% (bot ideal contra 2 aleatórios), porque com 3 linhas ele enfrenta dois adversários. Resultado: 88,6%.
22. **Teste em aparelhos reais (Etapa 5).** A etapa foi fechada pelo dono do projeto em 02/12/2026 com o roteiro `docs/device-test.md` ainda por fazer (Smart TV, notebook em HDMI, tablet e 4 ou mais celulares, inclusive "site para computador", contraste do Grafite e daltonismo). Fazer antes da publicação; o que aparecer vira correção.

## 12. Acessibilidade

- Nada depende só de cor: o botão tem cor, formato e furinhos; a estampa tem símbolo e cor; o retalho sem casa tem borda tracejada, opacidade menor e o texto "Sem casa livre"; a costura tem fio e contorno; a última jogada tem contorno e texto.
- Alvos de toque de pelo menos 44 px (botões principais de 56 a 64 px), contraste mínimo 4,5:1 para texto, foco visível por teclado, rótulos de acessibilidade por casa ("Casa H3, livre"), anúncio da vez e das jogadas em `aria-live`.
- Na mesa, textos legíveis a 3 m e coordenadas A–J / 1–10 nas bordas.
- Respeitar `prefers-reduced-motion`. Textos em PT-BR e EN. Leitura fácil para 8 anos (frases curtas, sem jargão).
- Sem informação passada só por som.
- "Como jogar" sempre à mão: "?" com borda amarela no celular e botão "Como jogar" nas telas grandes; diálogo que prende o foco, fecha com Esc e devolve o foco ao botão.

## 13. Público, privacidade e conformidade

- Todas as idades (8+), gratuito. Sem conta, sem chat, sem compras, sem anúncios, sem rastreadores. Nada de dado pessoal em logs.
- **Nome do jogador:** o único texto livre do jogo. Até 10 caracteres, só letras, números e espaço; começa preenchido com um apelido sorteado das listas; passa por um filtro de palavras impróprias (PT-BR e EN); o anfitrião pode trocar um nome impróprio por um apelido sorteado; some com a sala (12 h) e nunca vai para log. A tela de entrada sugere não usar o nome completo. Revisar com o advogado (seção 11, item 18).
- Como o jogo pode ser acessado por crianças, a LGPD (art. 14, tratamento de dados de crianças e adolescentes) e o ECA Digital (Lei 15.211/2025) devem ser revisados pelo dono do projeto com um advogado antes da publicação. Este documento não é parecer jurídico.
- Tom leve. Visual e textos originais, sem nomes, personagens ou arte de outros jogos.
- Propriedade intelectual: o nome "Trama de Cinco" foi liberado após a consulta ao INPI; a disposição do tapete é gerada e validada (seção 3.3); arte, botões, retalhos e sons são originais.

## 14. Glossário PT para EN (nomes no código)

| PT | EN |
| --- | --- |
| Trama de Cinco | `five-weave` |
| Mesa | `table` |
| Assento | `seat` |
| Anfitrião | `host` |
| Tapete | `rug` |
| Casa | `cell` |
| Estampa | `stamp` |
| Símbolo, cor da estampa | `symbol`, `hue` |
| Borla | `tassel` |
| Botão | `button` |
| Linha (equipe) | `team` |
| Ameixa, Marfim, Grafite | `plum`, `ivory`, `graphite` |
| Retalho | `patch` |
| Agulha | `needle` |
| Tesoura | `scissors` |
| Retalho sem casa | `deadPatch` |
| Saco, cesto | `bag`, `basket` |
| Mão | `hand` |
| Costura | `seam` |
| Fila (contínua) | `run` |
| Travado | `locked` |
| Costuras para vencer | `seamsToWin` |
| Jogar, trocar, cortar | `play`, `swap`, `cut` |
| Pular a vez | `skip` |
| Empate | `draw` |
| Revanche | `rematch` |
| Formação | `formation` |
| Disposição do tapete | `rugLayout` |
| Visão do assento, visão da mesa | `SeatView`, `TableView` |
| Opinar | (não existe na v1) |

## 15. Registro de decisões

Decisão nova entra no topo, com data e motivo.

- **06/12/2026 — v1.0.** O dono do projeto declara a **v1.0** (jogo jogável, com os modos mesa + celulares e online), depois das partidas reais com amigos e família. Continuam pendentes e sem afirmação de conformidade: (1) a **revisão jurídica** (LGPD, dados de crianças e ECA Digital) com advogado; (2) o **roteiro completo em aparelhos reais** (ponto 22); (3) os valores **(inicial)** e as regras **(a testar)** seguem como hipóteses, calibradas nos dados. Motivo: decisão do dono do projeto.
- **06/12/2026 — Modo online na v1.** (1) O modo **online** (tapete e mão no mesmo aparelho) entra na v1 e **convive** com o modo mesa + celulares; a decisão de 01/12/2026 que o deixava para depois foi revista. (2) **Convite por link + código**, com o QR também no lobby. (3) **Sons em cada aparelho** no modo online (no modo mesa, continuam só na mesa). (4) Quem cria a sala entra primeiro e é o anfitrião. (5) O servidor e o `kit` não mudam de regra: a sala online é a mesma sala, sem token de mesa; `POST /api/rooms` recebe o modo. Motivo: pedido e aprovação do dono do projeto depois das partidas reais com amigos e família.
- **06/12/2026 — Endereço do jogo.** O Worker passa a se chamar `tramadecinco`: o jogo fica em `tramadecinco.codemalato.workers.dev` (antes, `five-weave....`). O nome de código do projeto, dos pacotes e do repositório continua `five-weave`. O Worker antigo é apagado no painel da Cloudflare depois da primeira publicação com o nome novo. Motivo: pedido do dono do projeto.
- **03/12/2026 — Como jogar, sair, encerrar e voltar.** (1) **Como jogar:** um "?" com borda amarela nas telas do celular e o botão "Como jogar" nas telas grandes (tela inicial e mesa), com as regras em leitura fácil. (2) **Sair da partida (todos):** um bot assume na hora e para sempre; quem saiu não volta para aquela partida. No lobby, "Sair da mesa" libera o assento. Se não sobrar nenhuma pessoa na partida, a sala é encerrada automaticamente. (3) **Encerrar a partida (só o anfitrião):** a partida acaba sem vencedor e todos voltam ao lobby da mesma sala. (4) **Voltar (mesa, no lobby):** fecha a sala para todos; os celulares veem "Esta mesa foi encerrada". As três ações pedem confirmação. Motivo: pedido e decisões do dono do projeto.
- **02/12/2026 — Publicação (Etapa 7).** (1) Publicação pela **GitHub Actions**, a cada mudança na `main`, depois que todos os testes passam; releases continuam manuais, como marcos (decisão do dono do projeto). (2) Endereço no **subdomínio `workers.dev`** da conta, com HTTPS. (3) Segredos `CLOUDFLARE_API_TOKEN` (token só com Workers Scripts: Editar e Account Settings: Ler) e `CLOUDFLARE_ACCOUNT_ID` nos segredos do GitHub Actions; sem eles, a publicação é pulada. (4) **Cabeçalhos de segurança** no site (CSP só com o próprio endereço, sem abrir dentro de outro site, sem câmera, microfone ou localização). Passo a passo em `docs/deploy.md`.
- **02/12/2026 — Etapa 6 (acabamento).** (1) **Nome definitivo:** "Trama de Cinco", liberado pelo dono do projeto após a consulta ao INPI (ponto 11); continua só na constante `appName`. (2) **Logo** de `docs/brand/` mantido e **favicon simplificado** (3 botões grandes, sem furinhos) para abas de 16 a 32 px. (3) **Sons só na mesa**, sintetizados no próprio app (Web Audio), ligados por padrão e com botão para desligar; os celulares continuam só vibrando (decisão do dono do projeto). (4) **Animações** leves, desligadas com "reduzir movimento". (5) No celular, o foco vai para o título de cada tela nova. (6) Avisos com palavras mais simples ("saiu do jogo", "um bot joga no lugar"). (7) Mesa e celular em pedaços separados e orçamento de tamanho no build. Motivo: critérios da Etapa 6.
- **02/12/2026 — Etapa 5 fechada.** O dono do projeto aprovou o merge e a release com o teste em aparelhos reais pendente (ponto 22). Motivo: decisão do dono do projeto.
- **02/12/2026 — Etapa 5 (mesa na TV e PWA).** (1) **PWA** com `vite-plugin-pwa` (da stack): instalável, ícones da marca, app guardado no aparelho e a API sempre pelo servidor (o jogo continua precisando de internet, ponto 4). (2) **Base da mesa: Chromium 63** (TVs de 2019 em diante, a confirmar na TV real), com complementos mínimos escritos no projeto, sem dependência nova; `@vitejs/plugin-legacy` só se a TV real exigir. (3) **Texto da mesa com pelo menos 18 px** na base 1280 × 720; a nota dos retalhos foi para a coluna da direita para caber 12 assentos. (4) **Cores mantidas** após medir contraste e daltonismo (`docs/color-report.md`). (5) **Teste em aparelhos reais pela rede Wi-Fi local** (`pnpm serve:lan`), sem publicar; publicar na Cloudflare depende do dono do projeto. Motivo: critérios da Etapa 5 e pontos 7 e 8.
- **02/12/2026 — Etapa 4 (mesa, salas e servidor).** (1) **Sala no `kit` como funções puras**, vinda do `village-flood`, com a visão por assento: o servidor só envia `viewFor` e o bot só recebe a visão do próprio assento. (2) **Nome repetido na mesma mesa é recusado** (sem diferença entre maiúsculas e minúsculas), para a mesa e os avisos não confundirem duas pessoas. (3) **Filtro de nomes** com lista própria em `packages/content/data/blocked-names.json` (PT-BR e EN, sem acento, com troca de algarismos por letras); é melhor esforço. Nenhum apelido sugerido é bloqueado (teste). (4) **Trocar nome impróprio:** no lobby do celular do anfitrião, um botão ✎ ao lado de cada pessoa troca o nome por um apelido sorteado pelo servidor. (5) **Anfitrião que cai ou sai** (no lobby ou na partida) passa o comando à primeira pessoa conectada, na ordem de entrada; quando volta, não retoma o comando. No lobby, quem caiu aparece como "saiu" e o anfitrião pode tirá-la; a partida só começa com todas as pessoas conectadas. (6) **Revanche e voltar ao lobby** podem vir do anfitrião ou da própria mesa (toque em tablet e notebook). Na revanche, quem caiu continua com o bot até voltar. (7) **Limites:** 40 mensagens por 10 s por conexão, mensagem de até 4 KB e, por endereço (Rate Limiting da Cloudflare), 10 salas criadas e 120 consultas ou entradas por minuto. (8) **Tokens** no armazenamento do próprio aparelho (`localStorage`); o servidor guarda só o hash. A mesa lembra a sala que abriu (recarregar não cria outra). (9) **Endereço curto** `/entrar` para digitar no celular. (10) Testes do servidor no runtime dos Workers com `@cloudflare/vitest-plugin` (novo nome do `@cloudflare/vitest-pool-workers` da stack; dependência só de desenvolvimento). Motivo: critérios da Etapa 4 do roadmap e regras, seções 8 e 13. Itens 2, 4 e 5 confirmados pelo dono do projeto em 02/12/2026; o nome repetido é avisado no celular ao entrar, antes da partida. Lista do filtro de nomes revisada pelo dono do projeto.
- **02/12/2026 — Aprovação das telas da Etapa 3.** (1) As telas novas (`docs/screens/`) foram **aprovadas** sem mudanças. (2) **A mesa não mostra** a quantidade de retalhos de cada pessoa (ponto 6). (3) **O QR aparece só no lobby da mesa**; durante a partida, a mesa mostra só o código de 6 caracteres, no cabeçalho. Motivo: decisão do dono do projeto; a contagem não ajuda quem olha a mesa, e o QR só serve para entrar.
- **01/12/2026 — Etapa 3 (telas em sandbox).** (1) **Fontes** Fredoka e Nunito pelo `@fontsource` (arquivos servidos pelo próprio app, sem chamar servidor externo; aprovado pelo dono do projeto). (2) **Confirmar toda jogada:** escolher e depois tocar no botão de confirmar; só então a mesa mostra a jogada. (3) A regra do nome (`cleanPlayerName`: letras, inclusive acentuadas, números e espaço, até 10) fica no `content`, para o celular e o servidor usarem a mesma; o apelido sorteado só sugere nomes que passam nela. Mais apelidos curtos nas listas (260 sugestões válidas em PT e 281 em EN). (4) Bots recebem nomes sem repetição na mesma mesa. (5) A visão pública ganhou `upcoming` (as próximas vezes), para a tela de espera mostrar quem joga depois. (6) O QR fica no lobby da mesa; durante a partida, a mesa mostra o código no cabeçalho. Motivo: telas fiéis aos mockups, sem regra na interface e sem dependência nova de produção além das aprovadas. Telas aprovadas em 02/12/2026 (`docs/screens/LEIA-ME.md`).
- **01/12/2026 — Decisões sobre o relatório da Etapa 2.** (1) **Empates:** aceitos como resultado raro; meta de até 6% com bots ideais e até 3% com casuais (ponto 20, opção A). (2) **Habilidade:** meta de 85% para o bot ideal contra 2 aleatórios (ponto 21). (3) **Mãos de até 14 retalhos** aceitas com a compensação 0,6, sem limitar a diferença entre as linhas (ponto 19). Motivo: decisão do dono do projeto sobre `docs/simulation-report.md`.
- **01/12/2026 — Etapa 2 (tapete, bots e simulação).** (1) Tapete final **`rug-1`** (semente 20261201), gerado com as restrições duras e todas as metas suaves cumpridas; substitui o `rug-dev` provisório. (2) **Compensação de mão para linhas menores** nos dados (`handCompensation = 0,6`), calibrada por simulação: sem ela, a maior linha vence até 68%; com ela, todas as linhas ficam entre 29,7% e 35,3% (ponto 19). (3) Bots ideal, casual e aleatório só com a visão do próprio assento; pesos e defeitos em `bots.json`. (4) As metas de empate e de habilidade ficam "a testar" até a decisão do dono do projeto (pontos 20 e 21). Motivo: resultados da simulação de 10.000 partidas por formação (`docs/simulation-report.md`).
- **01/12/2026 — Sempre 3 linhas, vez por linha e nome livre.** (1) **Sempre 3 linhas** (Ameixa, Marfim e Grafite), de **3 a 12 jogadores**, com **1 a 4 assentos por linha** e linhas de tamanhos diferentes permitidas. O modo de 2 linhas deixa de existir. Vence **1 costura**. (2) **Bots opcionais**; com menos de 3 pessoas, completam até 3 (ponto 14). (3) **Vez por linha** (Ameixa → Marfim → Grafite), com revezamento dentro de cada linha: todas as linhas jogam o mesmo número de turnos. (4) O servidor sorteia a **linha** que começa, com chances iguais; na revanche, começa a seguinte. (5) Empate quando todos os assentos pulam desde a última jogada. (6) Mão por total de jogadores (inicial): 6 para 3–4, 5 para 5–6, 4 para 7–9, 3 para 10–12. (7) Desempate de janelas pela **ordem de leitura** (ponto 16). (8) **Nome livre de até 10 caracteres** no lugar do apelido só por listas, com proteções (seção 13; pontos 17 e 18). Motivo: decisão do dono do projeto, para equilibrar mesas com qualquer número de pessoas, com ou sem bots.
- **01/12/2026 — Etapa 1 (motor e dados).** (1) `PatchId` derivado de `patchCounts` nos dados, sem o campo `specials` repetido (ponto 12). (2) `canShowTable` no `kit` (ponto 13). (3) `ctx = { seat }` (ponto 15). (4) PRNG `sfc32` semeado por `splitmix32`. (5) O motor recebe regras e tapete como dados (`newGame(config, data, seed)`), guarda o tapete no estado e não depende do `content`. (6) Visões com o campo `viewer` (`'table'` ou `'seat'`) e `rugId`. (7) Recusa `invalid-action` para ação mal formada. (8) Tapete **provisório** `rug-dev` gerado com as restrições duras (semente 20261201), até o `rug-1` da Etapa 2. Motivo: manter o motor puro, sem valores fixos no código e com informação escondida por assento.
- **01/12/2026 — Stack confirmada (Etapa 0).** TypeScript 6.0 estrito (o 7.0 ainda não é suportado pelo typescript-eslint nem pelo svelte-check), Svelte 5 + Vite 8 sem SvelteKit, vite-plugin-pwa (a partir da Etapa 5), pnpm 12 em monorepo com catálogo de versões, Node 24 LTS, Vitest 4.1 (exigido pelo `@cloudflare/vitest-pool-workers`), fast-check, Playwright + axe-core, ESLint + Prettier, Cloudflare Workers + Durable Objects (SQLite, WebSocket Hibernation). Dependências de produção aprovadas para quando forem usadas: **Zod 4** (dados e mensagens; Etapa 1) e **`qrcode-generator`** (QR da mesa; Etapa 4 ou 5). Código da sala com o alfabeto `ABCDEFGHJKMNPQRSTUVWXYZ23456789` (31 caracteres, sem 0/O e 1/I/L). `packages/kit` nasce neste repositório. Licença ainda a definir: pacotes com `"private": true` e `"license": "UNLICENSED"`. Motivo: versões atuais e compatíveis entre si, seguindo a documentação oficial.
- **01/12/2026 — Decisões do dono do projeto sobre o pacote.** (1) **Apenas 5 botões**: a costura trava só 5 botões; os extras continuam cortáveis; as costuras ficam registradas no estado (seção 6). (2) Tesoura sem alvo vale como "retalho sem casa" e pode ser trocada. (3) Código de sala sempre com 6 caracteres e QR sempre no modo mesa, em qualquer versão. (4) Mesa que cai: a partida continua e os celulares avisam. (5) **Sem dicas**: sem dica de jogada nem sugestão; a regra de não dar dicas à própria linha é combinação de honra.
- **01/12/2026 — Pacote da v1 aprovado.** Tema têxtil, visual com símbolos lisos sobre ladrilho com pesponto, 4 cores suaves (vermelho, azul, amarelo, verde) e linhas Ameixa, Marfim e Grafite (fora das 4 famílias de cor dos símbolos, para não confundir símbolo com botão). Furinhos do triângulo centralizados.
- **01/12/2026 — Filas de 6 a 8: substituída.** A primeira ideia (cada fila contínua vale `⌊(N − 1) / 4⌋` e trava a fila inteira) foi trocada pela decisão "apenas 5 botões" (próximo item).
- **01/12/2026 — v1 = mesa + celulares.** Online "cada um em casa" e solo contra bots ficam para depois. Motivo: o modo mesa já exercita servidor, salas, visão por assento e bots.
- **01/12/2026 — Sem chat nem sugestão.** Cada mão só existe no próprio celular. Reforçado pela decisão "sem dicas" acima.
- **01/12/2026 — Peças originais, sem relação com baralho.** Tema têxtil (tapete, estampas, botões, retalhos, agulha, tesoura, costura). Nome provisório "Trama de Cinco".
- **01/12/2026 — Tapete fixo, gerado e validado.** Uma disposição única na v1, com semente registrada e metas de simulação.
