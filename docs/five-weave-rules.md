# Trama de Cinco (`five-weave`): regras v1

Status: decisões aprovadas em conversa (01/12/2026). Valores marcados como **(inicial)** e regras marcadas como **(a testar)** são pontos de partida: serão calibrados por simulação de bots e por partidas reais e **podem mudar**. Identificadores de código em inglês (glossário na seção 14). Tudo (nome, arte, textos, sons, disposição do tapete) é original. O nome público "Trama de Cinco" é **provisório** e ainda depende de consulta ao INPI; por isso ele vive em uma única constante de i18n (`appName`) e nunca fica espalhado pelo código.

Origem da mecânica: jogos de alinhar fichas com cartas ligadas às casas do tabuleiro (a família do "Sequence"). As regras de um jogo não são protegidas por direito autor, mas nome, arte, logotipo e a disposição das casas podem ser. Por isso o jogo não usa nada do original: nem o nome, nem o baralho, nem a arte, nem a disposição do tabuleiro (seção 3.3).

## 1. Resumo

O tapete é uma grade de 10 × 10 casas, cada uma com uma **estampa**. Cada pessoa tem na mão alguns **retalhos**, e cada retalho mostra uma estampa. Na sua vez, a pessoa joga um retalho e põe um **botão** da sua **linha** (equipe) numa das duas casas com aquela estampa. Quem ligar **5 botões em fila** (horizontal, vertical ou diagonal) faz uma **costura**. Com 2 linhas, vence quem fizer 2 costuras; com 3 linhas, vence quem fizer 1. Retalhos especiais: a **Agulha** põe um botão em qualquer casa livre e a **Tesoura** corta um botão de outra linha.

A **mesa** (TV, notebook ou tablet) mostra o tapete para todos. Os **celulares** são a mão de cada pessoa: os retalhos aparecem só ali. Duração prevista: 20 a 40 minutos (inicial). De 2 a 12 pessoas (ou bots). Para todas as idades (8+).

## 2. Decisões fechadas

| Tema | Decisão |
| --- | --- |
| Jogadores | 2, 3, 4, 6, 8, 9, 10 ou 12 assentos (pessoa ou bot), com pelo menos 1 pessoa. Seção 4. |
| Formação | Individual (até 3) ou em linhas de tamanho igual: 2 ou 3 linhas. Seção 4. |
| Escopo da v1 | **Mesa + celulares.** A tela grande (TV, notebook ou tablet) mostra o tapete e cada celular é a mão de uma pessoa. Online "cada um em casa" e partida solo contra bots ficam para depois (seção 10). |
| Tela da mesa | Só em tela grande: menor lado da tela física ≥ 600 px CSS. Tablet conta. Celular nunca, nem deitado. |
| Informação escondida | Só o **conteúdo das mãos** e a **ordem do saco**. Todo o resto é público: tapete, botões, cesto (retalhos jogados e trocados), quantos retalhos cada pessoa tem e quantos restam no saco. O servidor só envia a cada celular a própria mão. |
| Tapete | Um único tapete fixo na v1: 48 estampas × 2 casas + 4 Borlas nos cantos. **Disposição gerada e validada por simulação**, nunca copiada de outro jogo (seção 3.3). |
| Estampas | 12 símbolos × 4 cores = 48. Cada estampa aparece em exatamente 2 casas e em 2 retalhos. |
| Retalhos | 104 no saco: 96 de estampa, 4 Agulhas e 4 Tesouras. |
| Costura | **Exatamente 5 casas** em fila (botões da mesma linha ou Borla), ligadas por um fio. Só esses 5 botões ficam **travados** (nenhuma Tesoura os corta). Um 6º botão na mesma fila continua cortável. Seção 6. |
| Borlas | Os 4 cantos valem como botão de qualquer linha, e ninguém pode ocupá-los. |
| Troca | 1 troca de "retalho sem casa" por turno, antes de jogar. Seção 5. |
| Reposição | Automática, no fim da jogada. Se o saco esvaziar, o cesto é embaralhado de volta. |
| Primeira vez | Quem começa é sorteado pelo servidor. Na revanche, o início passa para o assento seguinte. |
| Bots | Entram na v1. Completam para um número válido de jogadores (5 → 6, 7 → 8, 11 → 12) e substituem quem desconecta. Também são a régua das simulações. |
| Desconexão | Bot assume e todos são avisados. A pessoa volta a qualquer momento e retoma no início do próprio turno. |
| Dicas | **Sem dicas.** O app não tem chat, sugestão nem dica de jogada, e os bots não dão dica. A regra "não dar dicas à própria linha" faz parte das regras do jogo; como não dá para verificar por voz, é uma combinação de honra do grupo. Cada mão fica só no celular. |
| Desfazer | Não existe. Toda jogada confirmada vira pública. Para evitar toque errado, a jogada pede confirmação (seção 5). |
| Dados pessoais | Sem conta, sem chat, sem texto livre. Apelido montado por listas (adjetivo + animal). |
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
| Equipe | **Linha** | **Ameixa** (violeta, botão redondo), **Marfim** (quase branco, botão quadrado arredondado) e **Grafite** (quase preto, botão triangular). |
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

Pessoas válidas: **2, 3, 4, 6, 8, 9, 10 e 12**. Com outro número, a mesa oferece completar com bots (5 → 6, 7 → 8, 11 → 12) e explica o motivo do bloqueio.

| Pessoas | Formação | Costuras para vencer | Retalhos na mão |
| --- | --- | --- | --- |
| 2 | 2 linhas de 1 | 2 | 7 |
| 3 | 3 linhas de 1 | 1 | 6 |
| 4 | 2 linhas de 2 | 2 | 6 |
| 6 | 2 linhas de 3, ou 3 linhas de 2 | 2, ou 1 | 5 |
| 8 | 2 linhas de 4 | 2 | 4 |
| 9 | 3 linhas de 3 | 1 | 4 |
| 10 | 2 linhas de 5 | 2 | 3 |
| 12 | 2 linhas de 6, ou 3 linhas de 4 | 2, ou 1 | 3 |

- **Ordem dos assentos:** alternada entre as linhas (A, B, C, A, B, C…). Companheiros de linha não jogam em sequência.
- **Linhas:** com 2 linhas usam-se Ameixa e Marfim; com 3, as três. Cada pessoa joga com os botões da sua linha.
- **Quem formou a mesa** (o primeiro celular a entrar) escolhe a formação quando há mais de uma opção, e inicia a partida pelo celular.
- **Início:** o servidor embaralha o saco com a semente, distribui as mãos e sorteia quem começa.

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

**Sem jogada possível:** se, depois da troca, todos os retalhos da mão não têm jogada possível, o turno é pulado automaticamente, com aviso à mesa. Se **todas as pessoas pularem em sequência** (uma volta completa), a partida termina **empatada** (regras, seção 7). É um caso raríssimo, mas precisa de teste.

**Saco vazio:** quando o saco esvazia, o cesto é embaralhado de volta (pelo servidor, com a semente) e vira o novo saco. Os botões do tapete não mudam. O aviso "o saco foi reabastecido" aparece na mesa. Se o saco e o cesto ficarem sem retalhos, a mão não é reposta.

**O que a mesa mostra:** só depois da confirmação. Ela **nunca** mostra prévia de qual retalho está escolhido nem das casas dele, porque isso revelaria a mão. Depois da jogada, a mesa destaca a última casa (contorno) e escreve em texto quem jogou e o quê.

## 6. Costuras e vitória

**Definição.** Uma **costura** são **exatamente 5 casas em fila reta** (horizontal, vertical ou diagonal), em que cada casa tem botão da mesma linha **ou é uma Borla**. Quando um botão novo completa uma ou mais costuras, elas passam a existir e **ficam registradas** no jogo, cada uma com as suas 5 casas.

**Só 5 botões ficam travados.** Os botões das costuras (as Borlas não têm botão) não podem ser cortados pela Tesoura. Um 6º, 7º ou 8º botão na mesma fila **não** trava e continua cortável. Uma costura **nunca** se desfaz.

**Quantas costuras uma jogada cria.** Para cada reta que passa pelo botão novo, valem as seguintes regras:

1. Só conta uma janela de 5 casas que contenha o botão novo, com todas as casas da linha (botão ou Borla), e que **divida no máximo 1 casa** com cada costura já feita pela mesma linha.
2. Se mais de uma janela da mesma reta serve, vale **a primeira** (a mais perto do topo ou da esquerda).
3. Se duas janelas da mesma reta dividem só 1 casa entre si (nove casas contínuas, completadas por um botão no meio), valem **as duas**: são 2 costuras.
4. Retas diferentes se cruzam em um único ponto, então uma jogada pode criar costuras em retas diferentes ao mesmo tempo (por exemplo, completar uma linha e uma coluna).

A Borla pode participar de várias costuras, também de linhas diferentes.

**Vitória.** Depois de cada jogada, se a linha tem pelo menos o número de costuras da partida (2 com 2 linhas, 1 com 3 linhas), ela vence. Não existe empate por vitória simultânea, porque só um botão entra por vez.

**Exemplo.** Em uma partida de 4 pessoas (2 linhas de 2), a Linha Ameixa tem 4 botões em diagonal e põe o 5º com um retalho. A mesa desenha o fio pelos 5 botões: 1 costura. Falta mais 1. Se depois ela puser um 6º botão na mesma diagonal, a costura continua valendo 1, o 6º botão não trava e uma Tesoura pode cortá-lo.

**Caso raro: 9 botões na mesma reta.** A segunda costura na mesma reta (9 casas contínuas) depende da ordem em que os botões entraram: se a primeira costura travou as 5 casas do meio, a segunda não cabe. Costuras em retas diferentes não têm esse problema. Em simulação de uma reta isolada, a ordem fez perder a segunda costura em cerca de 1 de cada 4 casos de 9 casas (o motor nunca cria costuras a mais que o máximo possível). A frequência no jogo real deve ser medida na Etapa 2 (seção 11, item 1).

**Consequência técnica:** as costuras ficam no **estado** (cada uma com as 5 casas), porque quais 5 botões travaram depende do que aconteceu antes. As casas travadas são derivadas das costuras. O número de costuras de uma linha **nunca diminui** (propriedade testada).

## 7. Fim da partida

- **Vitória:** a linha que atingiu o número de costuras. A tela final mostra o fio das costuras, a classificação por costuras e a maior fila de cada linha.
- **Empate:** quando todos pulam em sequência (seção 5). A tela diz "ninguém tinha jogada" e oferece revanche.
- **Revanche:** mesma mesa, mesmos assentos e mesma formação, ou trocar as linhas. O início passa para o assento seguinte e o saco é reembaralhado.

## 8. Modos de jogo

Na v1 existe um modo: **mesa + celulares**.

- **Mesa:** a tela grande (TV, notebook ou tablet) cria a sala e mostra o código, o endereço curto e um QR. **A tela da mesa só é oferecida quando `Math.min(screen.width, screen.height) ≥ 600`** (tela física, não janela nem orientação). Em celular, a opção não existe, e abrir o endereço da mesa leva à tela de jogador com um aviso curto. É uma barreira de interface, não de segurança. A mesa não precisa de toque nem de teclado: tudo se controla pelos celulares.
- **Celulares:** cada pessoa entra pelo QR ou pelo código, ganha um apelido (sorteado por listas, com "sortear outro") e vê a própria mão. Tablets e notebooks também podem ser assentos de jogador (a tela de jogador é a do celular), mas um mesmo aparelho não é mesa e jogador ao mesmo tempo.
- **Lobby:** a mesa lista as linhas e as pessoas. O primeiro celular a entrar é o **anfitrião**: ele escolhe a formação (quando há mais de uma opção), adiciona bots para completar e inicia a partida. Se o anfitrião sair no lobby, o seguinte assume. Entrar só é possível antes de a partida começar; depois, só volta quem já tinha assento.
- **Código da sala e QR:** em **qualquer versão** do jogo, o código da sala tem sempre **6 caracteres** (maiúsculas e números, sem os ambíguos 0/O e 1/I/L; confirmar com o `kit`) e, no modo mesa, a tela da mesa **sempre** mostra um **QR** que abre o endereço da sala já com o código, para facilitar a entrada. Dá para digitar o código também. Não há senha separada. O servidor limita tentativas de entrada.
- **Desconexão:**
  1. A mesa e os celulares são avisados ("Raposa Atenta desconectou, o bot assumiu").
  2. O bot entra após cerca de 20 s na vez da pessoa, ou no início do próximo turno dela.
  3. A pessoa volta com o código e o token do assento e retoma no início do próprio turno seguinte, nunca no meio do turno de um bot.
  4. O assento não é removido por inatividade.
- **Mesa desconectada:** a partida continua e os celulares mostram "a mesa saiu do ar". Uma nova tela de mesa pode se reconectar com o token da mesa (guardado no aparelho dela). **(a testar)**
- **Bots:** completam a linha e substituem quem desconecta. Usam só a informação pública (a visão do próprio assento) e nunca as mãos dos outros nem a ordem do saco. O bot de partida usa a política "casual" por padrão. O bot "ideal" serve às simulações. **(a testar)**
- **Apelidos:** montados por listas (adjetivo + animal, em PT-BR e EN). Sem texto livre.

## 9. Metas de dificuldade e simulação

As metas abaixo são **hipóteses** a validar. Ainda não houve simulação: ela depende do motor e dos bots (Etapa 2 do roadmap). Todas se medem em 10.000 partidas por formação, com sementes fixas.

| Medida | Meta (inicial) |
| --- | --- |
| Vantagem de quem joga primeiro (2 linhas, bot ideal contra bot ideal) | taxa de vitória do 1º entre 45% e 55% |
| Equilíbrio de assentos e de linhas (3 linhas) | nenhuma linha fora de 28% a 39% |
| Habilidade importa | bot ideal contra bot aleatório vence pelo menos 90% das vezes (2 linhas) |
| Duração | mediana de 25 a 70 jogadas no total para 4 pessoas (2 linhas de 2); o intervalo por formação é calibrado na Etapa 2 |
| Empates | menos de 0,5% das partidas |
| Retalhos sem casa | frequência registrada por fase da partida (sem meta; só para decidir se a troca precisa de ajuste) |
| Tesoura | pelo menos 1 uso a cada 3 partidas, para não ser peça morta |
| Tapete | nenhum quadrante concentra mais de 35% das costuras formadas |

Se uma meta falhar, a calibração mexe **nos dados** (tapete, quantidade de Tesouras e Agulhas, tamanho da mão) e nunca no código das regras.

## 10. Depois da v1

Só começam depois que a v1 estiver finalizada:

- **Online "cada um em casa":** cada pessoa com tabuleiro e mão no mesmo aparelho (tabuleiro responsivo). A base de servidor é a mesma.
- **Partida solo contra bots** (mesma tela única).
- **Mais tapetes** (outras disposições) e novos conjuntos de peças.
- **Temporizador de turno opcional.** (Não haverá dica de jogada nem sugestão entre companheiros: seção 2.)

## 11. Pontos em aberto e hipóteses a validar

1. **Segunda costura na mesma reta (9 botões).** O motor trava só 5 botões por costura; a segunda costura de 9 casas depende da ordem dos botões (seção 6). Medir na Etapa 2 com que frequência isso acontece no jogo real; se for relevante, avaliar deixar quem completa a costura escolher qual janela travar.
2. **Vantagem de quem joga primeiro.** Medir na Etapa 2. Se passar da meta, avaliar uma compensação (por exemplo, o segundo assento começa com uma troca extra) **nos dados**.
3. **Temporizador de turno.** A v1 não tem. Se partidas travarem em pessoas indecisas, avaliar um aviso suave (sem tirar a vez).
4. **Internet obrigatória.** A v1 depende de um servidor na internet (mesa e celulares). Jogar sem internet no local não é suportado; avaliar rede local depois da v1.
5. **Mesa desconectada.** Política descrita na seção 8; testar em TV real.
6. **Contagem de retalhos na mesa.** Mostrar a quantidade de retalhos de cada pessoa pode poluir a tela. Decidir com a mockup.
7. **Daltonismo.** As 4 cores do símbolo (principalmente vermelho × verde) precisam de teste com simulador. O símbolo e as coordenadas já identificam a casa sozinhos.
8. **Contraste na TV.** Conferir Marfim e Grafite sobre o ladrilho em TV real, de longe.
9. **Retalho sem casa para a Tesoura.** O padrão é tratá-la como "sem casa" quando não há botão cortável. Confirmar.
10. **Tablet como assento.** Permitido pelo padrão. Confirmar a usabilidade da tela de jogador em tablet.
11. **Nome público.** "Trama de Cinco" é provisório (alternativas: Fio Cinco, Cinco Contas). Consulta ao INPI e revisão jurídica pelo dono do projeto.
12. ~~**Agulhas e Tesouras nos dados × `PatchId` fixo.**~~ **Decidido (01/12/2026):** um único campo `patchCounts` nos dados e `PatchId` derivado dele (spec, seções 4 e 7).
13. ~~**Onde fica `canShowTable`.**~~ **Decidido (01/12/2026):** função pura no `kit`, que recebe `{ width, height }`.
14. **Uma pessoa e bots na mesa.** A seção 2 pede "pelo menos 1 pessoa" e os bots completam a mesa, mas a partida solo contra bots fica fora da v1 (seção 10). Decidir se a v1 aceita 1 pessoa + 1 bot no modo mesa (lobby, Etapa 4). O motor aceita qualquer formação válida; quem decide é o lobby.
15. ~~**`Ctx` de `transition`.**~~ **Decidido (01/12/2026):** o `ctx` traz o assento que enviou a ação (`{ seat }`), que o servidor confere com `actorsOf`.
16. **Desempate de janelas na diagonal que desce para a esquerda.** A seção 6 diz "a mais perto do topo ou da esquerda". Nas diagonais as duas coisas se opõem: a janela mais perto do topo é a mais à direita. O motor usa "mais perto do topo" para vertical e diagonais, e "mais perto da esquerda" só para a horizontal. Confirmar.
17. **Idioma do apelido.** O apelido é um par (adjetivo, animal) que pode ser escrito em PT-BR ("Raposa Atenta") ou em inglês ("Watchful Fox"). Se a mesa e os celulares estiverem em idiomas diferentes, a mesma pessoa apareceria com nomes diferentes. Decidir na Etapa 4: um idioma por sala (o da mesa) ou cada aparelho no seu.

## 12. Acessibilidade

- Nada depende só de cor: o botão tem cor, formato e furinhos; a estampa tem símbolo e cor; o retalho sem casa tem borda tracejada, opacidade menor e o texto "Sem casa livre"; a costura tem fio e contorno; a última jogada tem contorno e texto.
- Alvos de toque de pelo menos 44 px (botões principais de 56 a 64 px), contraste mínimo 4,5:1 para texto, foco visível por teclado, rótulos de acessibilidade por casa ("Casa H3, livre"), anúncio da vez e das jogadas em `aria-live`.
- Na mesa, textos legíveis a 3 m e coordenadas A–J / 1–10 nas bordas.
- Respeitar `prefers-reduced-motion`. Textos em PT-BR e EN. Leitura fácil para 8 anos (frases curtas, sem jargão).
- Sem informação passada só por som.

## 13. Público, privacidade e conformidade

- Todas as idades (8+), gratuito. Sem conta, sem chat, sem texto livre, sem compras, sem anúncios, sem rastreadores. Só apelidos gerados por listas. Nada de dado pessoal em logs.
- Como o jogo pode ser acessado por crianças, a LGPD (art. 14, tratamento de dados de crianças e adolescentes) e o ECA Digital (Lei 15.211/2025) devem ser revisados pelo dono do projeto com um advogado antes da publicação. Este documento não é parecer jurídico.
- Tom leve. Visual e textos originais, sem nomes, personagens ou arte de outros jogos.
- Propriedade intelectual: o nome é provisório e depende do INPI; a disposição do tapete é gerada e validada (seção 3.3); arte, botões, retalhos e sons são originais.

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

- **01/12/2026 — Etapa 1 (motor e dados).** (1) `PatchId` derivado de `patchCounts` nos dados, sem o campo `specials` repetido (ponto 12). (2) `canShowTable` no `kit` (ponto 13). (3) `ctx = { seat }` (ponto 15). (4) PRNG `sfc32` semeado por `splitmix32`. (5) O motor recebe regras e tapete como dados (`newGame(config, data, seed)`), guarda o tapete no estado e não depende do `content`. (6) Visões com o campo `viewer` (`'table'` ou `'seat'`) e `rugId`. (7) Recusa `invalid-action` para ação mal formada. (8) Tapete **provisório** `rug-dev` gerado com as restrições duras (semente 20261201), até o `rug-1` da Etapa 2. Motivo: manter o motor puro, sem valores fixos no código e com informação escondida por assento.
- **01/12/2026 — Stack confirmada (Etapa 0).** TypeScript 6.0 estrito (o 7.0 ainda não é suportado pelo typescript-eslint nem pelo svelte-check), Svelte 5 + Vite 8 sem SvelteKit, vite-plugin-pwa (a partir da Etapa 5), pnpm 12 em monorepo com catálogo de versões, Node 24 LTS, Vitest 4.1 (exigido pelo `@cloudflare/vitest-pool-workers`), fast-check, Playwright + axe-core, ESLint + Prettier, Cloudflare Workers + Durable Objects (SQLite, WebSocket Hibernation). Dependências de produção aprovadas para quando forem usadas: **Zod 4** (dados e mensagens; Etapa 1) e **`qrcode-generator`** (QR da mesa; Etapa 4 ou 5). Código da sala com o alfabeto `ABCDEFGHJKMNPQRSTUVWXYZ23456789` (31 caracteres, sem 0/O e 1/I/L). `packages/kit` nasce neste repositório. Licença ainda a definir: pacotes com `"private": true` e `"license": "UNLICENSED"`. Motivo: versões atuais e compatíveis entre si, seguindo a documentação oficial.
- **01/12/2026 — Decisões do dono do projeto sobre o pacote.** (1) **Apenas 5 botões**: a costura trava só 5 botões; os extras continuam cortáveis; as costuras ficam registradas no estado (seção 6). (2) Tesoura sem alvo vale como "retalho sem casa" e pode ser trocada. (3) Código de sala sempre com 6 caracteres e QR sempre no modo mesa, em qualquer versão. (4) Mesa que cai: a partida continua e os celulares avisam. (5) **Sem dicas**: sem dica de jogada nem sugestão; a regra de não dar dicas à própria linha é combinação de honra.
- **01/12/2026 — Pacote da v1 aprovado.** Tema têxtil, visual com símbolos lisos sobre ladrilho com pesponto, 4 cores suaves (vermelho, azul, amarelo, verde) e linhas Ameixa, Marfim e Grafite (fora das 4 famílias de cor dos símbolos, para não confundir símbolo com botão). Furinhos do triângulo centralizados.
- **01/12/2026 — Filas de 6 a 8: substituída.** A primeira ideia (cada fila contínua vale `⌊(N − 1) / 4⌋` e trava a fila inteira) foi trocada pela decisão "apenas 5 botões" (próximo item).
- **01/12/2026 — v1 = mesa + celulares.** Online "cada um em casa" e solo contra bots ficam para depois. Motivo: o modo mesa já exercita servidor, salas, visão por assento e bots.
- **01/12/2026 — Sem chat nem sugestão.** Cada mão só existe no próprio celular. Reforçado pela decisão "sem dicas" acima.
- **01/12/2026 — Peças originais, sem relação com baralho.** Tema têxtil (tapete, estampas, botões, retalhos, agulha, tesoura, costura). Nome provisório "Trama de Cinco".
- **01/12/2026 — Tapete fixo, gerado e validado.** Uma disposição única na v1, com semente registrada e metas de simulação.
