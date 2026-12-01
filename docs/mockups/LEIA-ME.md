# Mockups

- `source/` guarda o código-fonte das telas (`*.dc.html`) e o `canvas.json` com a ordem das pranchas. Serve de referência para cores, medidas e textos. Os arquivos não abrem sozinhos no navegador: dependem do visualizador onde foram criados.
- As telas exportadas em PNG ficam nesta pasta, com o mesmo nome do arquivo-fonte: `Main.png`, `TableLobby.png`, `TableGame.png`, `TableEnd.png`, `Join.png`, `Hand.png`, `CellChoice.png`, `NeedleRegion.png`, `NeedleCell.png` e `Waiting.png`.
- Arquivos em `source/` (e a PNG de mesmo nome) e as telas:

| Arquivo | Tela |
| --- | --- |
| `Main.dc.html` | Visão geral: como funciona, peças, 12 símbolos, 4 cores e botões |
| `TableLobby.dc.html` | Mesa 1: lobby (QR, código, linhas e pessoas, formação) |
| `TableGame.dc.html` | Mesa 2: tapete em jogo |
| `TableEnd.dc.html` | Mesa 3: fim da partida (costura, classificação, revanche) |
| `Join.dc.html` | Celular 1: entrar na mesa |
| `Hand.dc.html` | Celular 2: minha vez, meus retalhos |
| `CellChoice.dc.html` | Celular 3: escolher a casa |
| `NeedleRegion.dc.html` | Celular 4: Agulha, passo 1 (escolher a parte do tapete) |
| `NeedleCell.dc.html` | Celular 5: Agulha, passo 2 (escolher a casa) |
| `Waiting.dc.html` | Celular 6: vez de outra pessoa |

- Telas que **ainda não existem** e devem ser desenhadas na Etapa 3 ou 4: início (criar mesa, entrar), **Tesoura** em 2 passos (só botões cortáveis), troca de retalho sem casa (confirmação), confirmação de jogada, aviso "bot assumiu", aviso "pessoa voltou", "saco reabastecido", "a mesa saiu do ar", empate, aviso de mesa não disponível em celular, montagem das 3 linhas no lobby (linha vazia ou com mais de 4 bloqueada; bots opcionais), nome livre com o apelido sorteado como sugestão, versão do tapete para 12 assentos.

## Os mockups são ilustrativos

O caso dos mockups (3 linhas de 2 pessoas, uma partida em andamento) ilustra o **layout**, não a lógica. Nas telas reais, textos, contagens e o tapete vêm do motor e dos dados. Diferenças que o código deve seguir (as regras mandam):

| Mockup | No jogo |
| --- | --- |
| Disposição das estampas no tapete embaralhada por uma semente simples. | A disposição vem do `rug-1.json`, **gerado e validado** (regras, seção 3.3). Nunca copie ou reconstrua a de outro jogo. |
| Código da mesa de exemplo ("K7P4QX"). | O código tem **6 caracteres**, do `packages/kit`, e o QR aparece **sempre** no lobby da mesa. |
| QR de exemplo (padrão pseudoaleatório) e endereço `trama.example/entrar`. | O QR é gerado pela biblioteca aprovada, com o endereço real da mesa. |
| Logo em SVG inline nos cabeçalhos. | O logo vem de `docs/brand/` (provisório). |
| Nomes "Raposa Atenta", "Capivara Serena", "Bot Pardal" etc. | Exemplos. No jogo, nome livre de até 10 caracteres, que começa com um apelido sorteado. |
| "5 pessoas: falta 1 para fechar 3 linhas de 2." | **Desatualizado:** linhas de tamanhos diferentes são válidas (por exemplo 2-2-1, regras, seção 4). O lobby só bloqueia linha vazia ou com mais de 4 assentos. |
| Chips do tapete e a "maior fila" ilustrativos; no mockup de fim, Marfim com fila de 4 e Ameixa com 5 em diagonal. | Tudo derivado do estado: botões, `seams` guardadas e `longestRun`. |
| Mesa mostra "Linha Ameixa: maior fila 4 de 5". | `longestRun` só serve para exibir (a costura vem de `state.seams`). Com a Borla, a fila conta a Borla como botão da linha. |
| Fio da costura desenhado por uma `div` girada. | `SeamThread` em SVG, por cima das casas da costura. |
| Botões, símbolos e Borlas com `clip-path`, `inset` e `border` por rapidez. | Em SVG inline, por causa dos navegadores de Smart TV antigos (spec, seção 2). |
| Tela da mesa em 1280 × 720 fixo. | Escala com a tela. Corpo de texto de pelo menos 18 px na base 1280 × 720. |
| Retalho "Estrela Azul" com casas C4 e H7 no celular. | As casas vêm do tapete e do estado (só as livres). |
| Cestos com 3 retalhos e "52 retalhos" no saco. | `basket` e `bagCount` do estado. |
| Botão "Revanche" na mesa. | Na TV, quem criou a mesa escolhe pelo celular; em tablet e notebook também dá para tocar. |
| Tela da mesa exibida sem restrição. | Só aparece quando o menor lado da tela física é ≥ 600 px. Em celular, a opção não existe. |
| Mockup de "Vez de outra pessoa" com a mão pequena (5 retalhos). | O tamanho da mão vem dos dados: 3 a 6 retalhos, e até **14** para quem está numa linha bem menor que as outras (compensação, regras, seção 4). A tela da mão precisa caber de 3 a 14 retalhos. |
| Cores de símbolo e de botão em hexadecimal fixo. | Tokens (spec, seção 10.1). Teste de daltonismo e de contraste em TV real (regras, seção 11, itens 7 e 8). |
