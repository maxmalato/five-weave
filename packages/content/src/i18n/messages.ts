import { appName } from './app-name.ts'

/** Idiomas da interface (i18n desde o início). */
export const locales = ['pt-BR', 'en'] as const
export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = 'pt-BR'

/**
 * Textos em PT-BR. As chaves valem para todos os idiomas. Marcadores entre chaves ({name})
 * são trocados por `format`. Linguagem de leitura fácil (8 anos): frases curtas.
 */
const ptBR = {
  appName,
  tagline: 'Jogo de alinhar 5 botões. A tela grande é o tapete, e o celular é a sua mão.',

  // Início
  homeCreate: 'Criar mesa nesta tela',
  homeCreateHint: 'Esta tela vira o tapete. Os celulares entram pelo QR.',
  homeJoin: 'Entrar numa mesa',
  homeJoinHint: 'Digite o código de 6 letras que aparece na tela grande.',
  homeCodeLabel: 'Código da mesa',
  homeTableUnavailable:
    'A mesa só abre em tela grande (TV, notebook ou tablet). Neste aparelho, você entra como jogador.',
  homeCodeInvalid: 'O código tem 6 letras ou números.',

  // Lobby da mesa
  lobbyOpen: 'Mesa aberta',
  lobbyScan: 'Aponte a câmera do celular',
  lobbyOrOpen: 'Ou abra no celular:',
  lobbyCode: 'CÓDIGO DA MESA',
  lobbyTeams: 'Linhas: {sizes}',
  lobbyWinRule: 'Vence quem fizer 1 costura',
  lobbyHost: 'Anfitrião',
  lobbyOnPhone: 'No celular',
  lobbyBot: 'Bot',
  lobbyEmptySeat: 'Aguardando...',
  lobbyFreeSeat: 'Vaga livre',
  lobbyNeedTeams:
    'Cada linha precisa de pelo menos 1 jogador. Entre pelo celular ou adicione um bot.',
  lobbyReady: 'Tudo pronto. Quem criou a mesa ({name}) começa a partida pelo celular.',
  lobbyHostNote:
    'Quem criou a mesa monta as linhas e começa pelo celular. A mesa não precisa de toque nem de teclado.',
  lobbyBigHands: 'Linhas menores recebem mais retalhos na mão, para o jogo ficar justo.',
  lobbyStart: 'Começar a partida',
  lobbyWaiting: 'Esperando {n} pessoas entrarem pelo celular.',
  lobbyWaitingOne: 'Esperando 1 pessoa entrar pelo celular.',
  lobbyAddBot: 'Adicionar bot',
  lobbyMove: 'Mudar {name} para a {team}',
  lobbyRemove: 'Tirar {name}',
  lobbyRename: 'Trocar o nome de {name} por um apelido',
  lobbyAway: 'saiu',

  // Mesa em jogo
  nowPlays: 'AGORA JOGA',
  teamsTitle: 'LINHAS · VENCE QUEM FIZER 1 COSTURA',
  longestRun: 'Maior fila: {n} de 5',
  longestShort: '{n} de 5',
  lastPlay: 'ÚLTIMA JOGADA',
  noPlayYet: 'Ninguém jogou ainda.',
  playPlaced: '{name} pôs um botão {team} em {cell}',
  playCut: '{name} cortou um botão {team} em {cell}',
  playSwapped: '{name} trocou {patch} (sem casa)',
  playSkipped: '{name} não tinha jogada e passou a vez',
  basketTitle: 'CESTO · ÚLTIMOS RETALHOS',
  basketEmpty: 'O cesto está vazio.',
  basketNote: 'Jogados ficam à vista de todos.',
  bagTitle: 'SACO',
  bagCount: '{n} retalhos',
  tasselNote: 'Borlas nos 4 cantos valem para todas as linhas.',
  secretNote:
    'Os retalhos ficam só nos celulares. A mesa nunca mostra o que alguém escolheu antes de jogar.',
  boardLabel: 'Tapete',
  cellFree: 'Casa {cell}, {stamp}, livre',
  cellButton: 'Casa {cell}, {stamp}, botão {team}',
  cellTassel: 'Casa {cell}, Borla',
  cellLocked: ', travado na costura',
  cellLast: ', última jogada',

  // Avisos
  toastBagReshuffled:
    'O saco ficou vazio. Os retalhos do cesto foram misturados e voltaram para o saco.',
  toastBotTookOver: '{name} saiu do jogo. Um bot joga no lugar.',
  toastPlayerReturned: '{name} voltou ao jogo.',
  toastTableAway: 'A mesa saiu do ar. A partida continua.',
  toastTableBack: 'A mesa voltou.',
  toastGameEnded: '{name} encerrou a partida. Todos voltaram ao lobby.',
  toastSkipped: '{name} não tinha jogada e passou a vez.',

  // Fim da partida
  gameOver: 'FIM DA PARTIDA',
  teamWon: '{team} fez a costura!',
  seamSummary: '{names} ligaram 5 botões {direction}, de {from} até {to}.',
  seamSummaryOne: '{names} ligou 5 botões {direction}, de {from} até {to}.',
  directionHorizontal: 'na horizontal',
  directionVertical: 'na vertical',
  directionDiagonal: 'em diagonal',
  resultWon: '1 costura · venceu',
  drawTitle: 'Empate!',
  drawText: 'O tapete encheu e ninguém tinha jogada.',
  rematch: 'Revanche',
  swapTeams: 'Trocar as linhas',
  closeTable: 'Encerrar a mesa',
  endNote:
    'Na TV, quem criou a mesa escolhe pelo celular. Em tablet e notebook, também dá para tocar aqui.',

  // Celular: entrar
  joinTitle: 'Você vai entrar na mesa',
  joinCodeHint: 'código mostrado na tela grande',
  joinNameLabel: 'SEU NOME',
  joinNameHelp: 'Até 10 letras ou números. Não use o seu nome completo.',
  joinNameInvalid: 'Use de 1 a 10 letras, números ou espaço.',
  joinNameRefused: 'Esse nome não pode. Escolha outro.',
  joinNameTaken: 'Esse nome já está na mesa. Escolha outro.',
  joinRoomFull: 'A mesa já tem 12 assentos.',
  joinGameStarted: 'A partida já começou. Só volta quem já tinha assento.',
  joinNotFound: 'Não achamos essa mesa. Confira o código.',
  joinTooMany: 'Muitas tentativas. Espere um minuto e tente de novo.',
  connecting: 'Conectando...',
  connectionLost: 'Sem conexão. Tentando de novo...',
  moveRefused: 'Essa jogada não valeu. Escolha de novo.',
  tableOpening: 'Abrindo a mesa...',
  tableFailed: 'Não deu para abrir a mesa.',
  tableGone: 'Esta mesa foi encerrada.',
  tryAgain: 'Tentar de novo',
  newTable: 'Abrir outra mesa',
  backHome: 'Voltar ao início',
  homeOnline: 'Criar sala online',
  homeOnlineHint: 'Cada pessoa joga no próprio aparelho, de onde estiver. Você convida pelo link.',
  inviteTitle: 'Convide os amigos',
  inviteText: 'Mande o link ou o código. Cada pessoa joga no próprio aparelho e vê o tapete.',
  inviteShare: 'Compartilhar convite',
  inviteCopy: 'Copiar link',
  inviteCopied: 'Link copiado!',
  inviteMessage: 'Vem jogar comigo! Entre pela sala {code}:',
  onlineBoard: 'Tapete',
  onlineOpening: 'Criando a sala...',
  onlineFailed: 'Não deu para criar a sala.',
  joinCodeHintOnline: 'código da sala',
  lobbyCodeOnline: 'CÓDIGO DA SALA',
  joinTitleOnline: 'Você vai entrar na sala',
  joinHandHintOnline:
    'Neste aparelho você vê o tapete e a sua mão. Seus retalhos aparecem só aqui.',
  joinFoundOnline: 'Sala encontrada. {n} pessoas já entraram.',
  joinFoundOneOnline: 'Sala encontrada. 1 pessoa já entrou.',
  joinFoundFirstOnline: 'Sala encontrada. Você é a primeira pessoa.',
  joinButtonOnline: 'Entrar na sala',
  leaveRoomOnline: 'Sair da sala',
  leaveRoomTitleOnline: 'Sair da sala?',
  leaveRoomTextOnline: 'Você sai desta sala e volta para o início.',
  waitNextOnline: 'Olhe o tapete. Você joga em seguida.',
  waitAfterOnline: 'Olhe o tapete. Depois de {list}, a vez chega até você.',
  waitTurnsOnline: 'Olhe o tapete. Faltam {n} vezes até a sua.',
  boardAfterConfirmOnline: 'O botão aparece no tapete de todos depois que você confirmar.',
  lobbyNeedTeamsOnline:
    'Cada linha precisa de pelo menos 1 pessoa. Convide pelo link ou adicione um bot.',
  lobbyReadyOnline: 'Tudo pronto. {name} começa a partida.',
  onlineRoom: 'Sala {code}',
  cancel: 'Cancelar',
  leaveGame: 'Sair da partida',
  leaveGameTitle: 'Sair da partida?',
  leaveGameText: 'Um bot joga no seu lugar até o fim. Você não volta para esta partida.',
  leaveRoom: 'Sair da mesa',
  leaveRoomTitle: 'Sair da mesa?',
  leaveRoomText: 'Você sai desta mesa e volta para o início.',
  endGame: 'Encerrar a partida',
  endGameTitle: 'Encerrar a partida?',
  endGameText: 'A partida acaba sem vencedor e todos voltam ao lobby.',
  tableBack: 'Voltar',
  closeRoomTitle: 'Fechar esta mesa?',
  closeRoomText: 'Quem entrou pelo celular volta para o início.',
  closeRoomConfirm: 'Fechar a mesa',
  howToPlay: 'Como jogar',
  howToPlayClose: 'Fechar',
  howGoalTitle: 'O objetivo',
  howGoal:
    'Ligue 5 botões da sua linha em fila: na horizontal, na vertical ou na diagonal. Isso é uma costura. A primeira linha que fizer uma costura vence.',
  howTeamsTitle: 'As linhas',
  howTeams:
    'São 3 linhas: Ameixa, Marfim e Grafite, com 1 a 4 pessoas cada. A vez passa de linha em linha. Dentro da linha, cada pessoa joga na sua vez.',
  howTurnTitle: 'Na sua vez',
  howTurn:
    'Escolha um retalho da sua mão. Ele mostra uma estampa que aparece em 2 casas do tapete. Escolha uma delas para pôr o seu botão e confirme.',
  howSpecialTitle: 'Agulha e Tesoura',
  howSpecial:
    'A Agulha põe um botão em qualquer casa livre. A Tesoura tira um botão de outra linha, menos os que já estão numa costura.',
  howDeadTitle: 'Retalho sem casa',
  howDead:
    'Se as duas casas de um retalho já estiverem ocupadas, troque esse retalho por outro. Só 1 troca por vez.',
  howTasselTitle: 'Borlas',
  howTassel: 'Os 4 cantos do tapete valem como botão para todas as linhas.',
  howSecretTitle: 'Segredo',
  howSecret:
    'Seus retalhos aparecem só no seu celular. Não conte quais são para ninguém, nem para a sua linha.',
  howDrawTitle: 'Empate',
  howDraw: 'Se ninguém tiver jogada, a partida empata.',
  soundOn: 'Som ligado',
  soundOff: 'Som desligado',
  joinReroll: 'Sortear outro',
  joinHandHint: 'Este celular é a sua mão. Seus retalhos aparecem só aqui e ninguém mais vê.',
  joinFound: 'Mesa encontrada. {n} pessoas já entraram.',
  joinFoundOne: 'Mesa encontrada. 1 pessoa já entrou.',
  joinFoundFirst: 'Mesa encontrada. Você é a primeira pessoa.',
  joinButton: 'Entrar na mesa',

  // Celular: minha vez
  yourTurn: 'Sua vez, {name}',
  pickPatch: 'Escolha um retalho da sua mão.',
  cellsFree: '{n} casas livres',
  cellFreeOne: '1 casa livre',
  noFreeCell: 'Sem casa livre',
  anyFreeCell: 'Qualquer casa livre',
  cutsOne: 'Corta um botão',
  chosen: 'ESCOLHIDO',
  chosenCells: 'Casas livres: {cells}. Na próxima tela você escolhe uma.',
  chosenNeedle: 'Na próxima tela você escolhe a parte do tapete e a casa.',
  chosenScissors: 'Na próxima tela você escolhe o botão que vai cortar.',
  chosenDead: 'Este retalho não tem casa livre. Você pode trocá-lo.',
  playPatch: 'Jogar {patch}',
  usePatch: 'Usar a {patch}',
  swapButton: 'Trocar o retalho sem casa (1 troca por vez)',
  swapUsed: 'Você já trocou nesta vez.',
  pickFirst: 'Escolha um retalho',

  // Celular: escolher a casa
  wherePut: 'Onde pôr o botão?',
  stampCells: '{patch} tem {n} casas livres.',
  stampCellOne: '{patch} tem 1 casa livre.',
  cellOption: 'Casa {cell} · coluna {col}, linha {row}',
  mapLabel: 'Mapa do tapete. {options}',
  mapOption: 'Opção {n}: casa {cell}.',
  backToPatches: 'Voltar aos retalhos',
  boardAfterConfirm: 'O botão só aparece na mesa depois que você confirmar.',

  // Celular: Agulha e Tesoura em 2 passos
  needleStep1: 'Agulha: passo 1 de 2',
  needleStep2: 'Agulha: passo 2 de 2',
  needleIntro:
    'A Agulha vale para qualquer casa livre. Para acertar o toque, primeiro escolha uma das 4 partes e depois a casa.',
  scissorsStep1: 'Tesoura: passo 1 de 2',
  scissorsStep2: 'Tesoura: passo 2 de 2',
  scissorsIntro:
    'A Tesoura corta um botão de outra linha que não esteja numa costura. Primeiro escolha a parte do tapete.',
  pickRegion: 'Escolha a parte do tapete.',
  regionTopLeft: 'Em cima, à esquerda',
  regionTopRight: 'Em cima, à direita',
  regionBottomLeft: 'Embaixo, à esquerda',
  regionBottomRight: 'Embaixo, à direita',
  regionRange: 'colunas {cols} · linhas {rows}',
  regionFree: '{n} casas livres',
  regionFreeOne: '1 casa livre',
  regionTargets: '{n} botões para cortar',
  regionTargetOne: '1 botão para cortar',
  regionNone: 'Nada aqui',
  chosenCell: 'ESCOLHIDA',
  chosenCellText: 'Casa {cell} · coluna {col}, linha {row}',
  needleBlocked: 'Casas com botão e as Borlas ficam bloqueadas.',
  scissorsBlocked: 'Só dá para cortar botões de outra linha que não estejam numa costura.',
  pickCell: 'Toque numa casa.',
  useNeedleAt: 'Usar a Agulha em {cell}',
  cutAt: 'Cortar o botão em {cell}',
  backToRegions: 'Voltar às 4 partes',

  // Celular: confirmar
  confirmPlay: 'Jogar {patch} em {cell}',
  confirmNote: 'Depois de confirmar, não dá para desfazer.',
  back: 'Voltar',

  // Celular: trocar
  swapTitle: 'Trocar o retalho sem casa',
  swapText:
    '{patch} não tem casa livre. Ele vai para o cesto, à vista de todos, e você recebe outro do saco. Só 1 troca por vez.',
  swapConfirm: 'Trocar {patch}',

  // Celular: vez de outra pessoa
  waitNext: 'Olhe a mesa. Você joga em seguida.',
  waitAfter: 'Olhe a mesa. Depois de {list}, a vez chega até você.',
  waitTurns: 'Olhe a mesa. Faltam {n} vezes até a sua.',
  yourHand: 'SUA MÃO · SÓ VOCÊ VÊ',
  thinkNote: 'Você pode pensar na próxima jogada, mas só joga na sua vez.',
  longestTitle: 'MAIOR FILA DE CADA LINHA',
  waitNote: 'Quando for a sua vez, esta tela muda e o celular vibra (se o aparelho permitir).',
  turnAnnounce: 'Agora joga {name}, da {team}.',
  yourTurnAnnounce: 'Sua vez.',

  // Celular: fim
  endYouWon: 'Sua linha venceu!',
  endTeamWon: '{team} venceu.',
  endDraw: 'Empate: ninguém tinha jogada.',
  endWaitHost: 'Quem criou a mesa escolhe: revanche ou encerrar.',

  // Peças
  teamPlum: 'Linha Ameixa',
  teamIvory: 'Linha Marfim',
  teamGraphite: 'Linha Grafite',
  teamPlumShort: 'Ameixa',
  teamIvoryShort: 'Marfim',
  teamGraphiteShort: 'Grafite',
  needle: 'Agulha',
  scissors: 'Tesoura',
  tassel: 'Borla',
} as const

export type MessageKey = keyof typeof ptBR
export type Messages = Readonly<Record<MessageKey, string>>

const en: Messages = {
  appName,
  tagline:
    'A game about lining up 5 buttons. The big screen is the rug, and your phone is your hand.',

  homeCreate: 'Open a table on this screen',
  homeCreateHint: 'This screen becomes the rug. Phones join with the QR code.',
  homeJoin: 'Join a table',
  homeJoinHint: 'Type the 6-letter code shown on the big screen.',
  homeCodeLabel: 'Table code',
  homeTableUnavailable:
    'The table only opens on a big screen (TV, notebook or tablet). On this device, you join as a player.',
  homeCodeInvalid: 'The code has 6 letters or numbers.',

  lobbyOpen: 'Table open',
  lobbyScan: 'Point your phone camera here',
  lobbyOrOpen: 'Or open on your phone:',
  lobbyCode: 'TABLE CODE',
  lobbyTeams: 'Teams: {sizes}',
  lobbyWinRule: 'The first team to make 1 seam wins',
  lobbyHost: 'Host',
  lobbyOnPhone: 'On the phone',
  lobbyBot: 'Bot',
  lobbyEmptySeat: 'Waiting...',
  lobbyFreeSeat: 'Free seat',
  lobbyNeedTeams: 'Each team needs at least 1 player. Join with a phone or add a bot.',
  lobbyReady: 'All set. The host ({name}) starts the game on their phone.',
  lobbyHostNote:
    'The host sets up the teams and starts on their phone. The table needs no touch or keyboard.',
  lobbyBigHands: 'Smaller teams get more patches in hand, to keep the game fair.',
  lobbyStart: 'Start the game',
  lobbyWaiting: 'Waiting for {n} people to join on their phones.',
  lobbyWaitingOne: 'Waiting for 1 person to join on their phone.',
  lobbyAddBot: 'Add a bot',
  lobbyMove: 'Move {name} to the {team}',
  lobbyRemove: 'Remove {name}',
  lobbyRename: "Replace {name}'s name with a nickname",
  lobbyAway: 'left',

  nowPlays: 'NOW PLAYING',
  teamsTitle: 'TEAMS · FIRST TO MAKE 1 SEAM WINS',
  longestRun: 'Longest line: {n} of 5',
  longestShort: '{n} of 5',
  lastPlay: 'LAST MOVE',
  noPlayYet: 'Nobody has played yet.',
  playPlaced: '{name} put a {team} button on {cell}',
  playCut: '{name} cut a {team} button on {cell}',
  playSwapped: '{name} swapped {patch} (no free cell)',
  playSkipped: '{name} had no move and passed',
  basketTitle: 'BASKET · LAST PATCHES',
  basketEmpty: 'The basket is empty.',
  basketNote: 'Played patches stay in view.',
  bagTitle: 'BAG',
  bagCount: '{n} patches',
  tasselNote: 'Tassels in the 4 corners count for every team.',
  secretNote:
    'Patches stay on the phones. The table never shows what someone picked before they play.',
  boardLabel: 'Rug',
  cellFree: 'Cell {cell}, {stamp}, free',
  cellButton: 'Cell {cell}, {stamp}, {team} button',
  cellTassel: 'Cell {cell}, Tassel',
  cellLocked: ', locked in a seam',
  cellLast: ', last move',

  toastBagReshuffled: 'The bag is empty. The basket patches were mixed and put back in the bag.',
  toastBotTookOver: '{name} left the game. A bot plays instead.',
  toastPlayerReturned: '{name} is back.',
  toastTableAway: 'The table went offline. The game goes on.',
  toastTableBack: 'The table is back.',
  toastGameEnded: '{name} ended the game. Everyone is back in the lobby.',
  toastSkipped: '{name} had no move and passed.',

  gameOver: 'GAME OVER',
  teamWon: '{team} made the seam!',
  seamSummary: '{names} linked 5 buttons {direction}, from {from} to {to}.',
  seamSummaryOne: '{names} linked 5 buttons {direction}, from {from} to {to}.',
  directionHorizontal: 'across',
  directionVertical: 'down',
  directionDiagonal: 'diagonally',
  resultWon: '1 seam · won',
  drawTitle: 'Draw!',
  drawText: 'The rug filled up and nobody had a move.',
  rematch: 'Rematch',
  swapTeams: 'Change teams',
  closeTable: 'Close the table',
  endNote:
    'On a TV, the host chooses on their phone. On a tablet or notebook, you can also tap here.',

  joinTitle: 'You are joining the table',
  joinCodeHint: 'code shown on the big screen',
  joinNameLabel: 'YOUR NAME',
  joinNameHelp: 'Up to 10 letters or numbers. Do not use your full name.',
  joinNameInvalid: 'Use 1 to 10 letters, numbers or spaces.',
  joinNameRefused: "That name isn't allowed. Pick another.",
  joinNameTaken: 'That name is already at the table. Pick another.',
  joinRoomFull: 'The table already has 12 seats.',
  joinGameStarted: 'The game has started. Only people who already had a seat can come back.',
  joinNotFound: "We couldn't find that table. Check the code.",
  joinTooMany: 'Too many tries. Wait a minute and try again.',
  connecting: 'Connecting...',
  connectionLost: 'No connection. Trying again...',
  moveRefused: "That move didn't count. Choose again.",
  tableOpening: 'Opening the table...',
  tableFailed: "Couldn't open the table.",
  tableGone: 'This table was closed.',
  tryAgain: 'Try again',
  newTable: 'Open another table',
  backHome: 'Back to start',
  homeOnline: 'Create an online room',
  homeOnlineHint: 'Everyone plays on their own device, from anywhere. You invite with a link.',
  inviteTitle: 'Invite your friends',
  inviteText: 'Send the link or the code. Everyone plays on their own device and sees the rug.',
  inviteShare: 'Share invite',
  inviteCopy: 'Copy link',
  inviteCopied: 'Link copied!',
  inviteMessage: 'Come play with me! Join room {code}:',
  onlineBoard: 'Rug',
  onlineOpening: 'Creating the room...',
  onlineFailed: "Couldn't create the room.",
  joinCodeHintOnline: 'room code',
  lobbyCodeOnline: 'ROOM CODE',
  joinTitleOnline: 'You are joining the room',
  joinHandHintOnline:
    'On this device you see the rug and your hand. Your patches only show up here.',
  joinFoundOnline: 'Room found. {n} people have joined.',
  joinFoundOneOnline: 'Room found. 1 person has joined.',
  joinFoundFirstOnline: 'Room found. You are the first one.',
  joinButtonOnline: 'Join the room',
  leaveRoomOnline: 'Leave the room',
  leaveRoomTitleOnline: 'Leave the room?',
  leaveRoomTextOnline: 'You leave this room and go back to the start.',
  waitNextOnline: 'Watch the rug. You play next.',
  waitAfterOnline: 'Watch the rug. After {list}, it is your turn.',
  waitTurnsOnline: 'Watch the rug. {n} turns until yours.',
  boardAfterConfirmOnline: 'The button shows on everyone’s rug after you confirm.',
  lobbyNeedTeamsOnline: 'Each team needs at least 1 person. Invite with the link or add a bot.',
  lobbyReadyOnline: 'All set. {name} starts the game.',
  onlineRoom: 'Room {code}',
  cancel: 'Cancel',
  leaveGame: 'Leave the game',
  leaveGameTitle: 'Leave the game?',
  leaveGameText: 'A bot plays in your place until the end. You cannot come back to this game.',
  leaveRoom: 'Leave the table',
  leaveRoomTitle: 'Leave the table?',
  leaveRoomText: 'You leave this table and go back to the start.',
  endGame: 'End the game',
  endGameTitle: 'End the game?',
  endGameText: 'The game ends with no winner and everyone goes back to the lobby.',
  tableBack: 'Back',
  closeRoomTitle: 'Close this table?',
  closeRoomText: 'Everyone who joined by phone goes back to the start.',
  closeRoomConfirm: 'Close the table',
  howToPlay: 'How to play',
  howToPlayClose: 'Close',
  howGoalTitle: 'The goal',
  howGoal:
    'Connect 5 buttons of your team in a row: across, down or diagonally. That is a seam. The first team to make a seam wins.',
  howTeamsTitle: 'The teams',
  howTeams:
    'There are 3 teams: Plum, Ivory and Graphite, with 1 to 4 people each. The turn goes from team to team. Inside a team, people take turns.',
  howTurnTitle: 'On your turn',
  howTurn:
    'Pick a patch from your hand. It shows a stamp that is on 2 cells of the rug. Pick one of them for your button and confirm.',
  howSpecialTitle: 'Needle and Scissors',
  howSpecial:
    'The Needle places a button on any free cell. The Scissors remove a button from another team, except the ones already in a seam.',
  howDeadTitle: 'Patch with no free cell',
  howDead:
    'If both cells of a patch are taken, swap that patch for another one. Only 1 swap per turn.',
  howTasselTitle: 'Tassels',
  howTassel: 'The 4 corners of the rug count as a button for every team.',
  howSecretTitle: 'Secret',
  howSecret:
    'Your patches only show on your phone. Do not tell anyone which ones you have, not even your team.',
  howDrawTitle: 'Draw',
  howDraw: 'If nobody has a move, the game is a draw.',
  soundOn: 'Sound on',
  soundOff: 'Sound off',
  joinReroll: 'Pick another',
  joinHandHint:
    'This phone is your hand. Your patches only show up here, and nobody else sees them.',
  joinFound: 'Table found. {n} people have joined.',
  joinFoundOne: 'Table found. 1 person has joined.',
  joinFoundFirst: 'Table found. You are the first one.',
  joinButton: 'Join the table',

  yourTurn: 'Your turn, {name}',
  pickPatch: 'Pick a patch from your hand.',
  cellsFree: '{n} free cells',
  cellFreeOne: '1 free cell',
  noFreeCell: 'No free cell',
  anyFreeCell: 'Any free cell',
  cutsOne: 'Cuts a button',
  chosen: 'PICKED',
  chosenCells: 'Free cells: {cells}. On the next screen you pick one.',
  chosenNeedle: 'On the next screen you pick the part of the rug and the cell.',
  chosenScissors: 'On the next screen you pick the button to cut.',
  chosenDead: 'This patch has no free cell. You can swap it.',
  playPatch: 'Play {patch}',
  usePatch: 'Use the {patch}',
  swapButton: 'Swap the patch with no free cell (1 swap per turn)',
  swapUsed: 'You already swapped this turn.',
  pickFirst: 'Pick a patch',

  wherePut: 'Where does the button go?',
  stampCells: '{patch} has {n} free cells.',
  stampCellOne: '{patch} has 1 free cell.',
  cellOption: 'Cell {cell} · column {col}, row {row}',
  mapLabel: 'Map of the rug. {options}',
  mapOption: 'Option {n}: cell {cell}.',
  backToPatches: 'Back to the patches',
  boardAfterConfirm: 'The button only shows up on the table after you confirm.',

  needleStep1: 'Needle: step 1 of 2',
  needleStep2: 'Needle: step 2 of 2',
  needleIntro:
    'The Needle works on any free cell. To tap the right one, first pick one of the 4 parts, then the cell.',
  scissorsStep1: 'Scissors: step 1 of 2',
  scissorsStep2: 'Scissors: step 2 of 2',
  scissorsIntro:
    'The Scissors cut a button from another team that is not in a seam. First pick the part of the rug.',
  pickRegion: 'Pick the part of the rug.',
  regionTopLeft: 'Top left',
  regionTopRight: 'Top right',
  regionBottomLeft: 'Bottom left',
  regionBottomRight: 'Bottom right',
  regionRange: 'columns {cols} · rows {rows}',
  regionFree: '{n} free cells',
  regionFreeOne: '1 free cell',
  regionTargets: '{n} buttons to cut',
  regionTargetOne: '1 button to cut',
  regionNone: 'Nothing here',
  chosenCell: 'PICKED',
  chosenCellText: 'Cell {cell} · column {col}, row {row}',
  needleBlocked: 'Cells with a button and the Tassels are blocked.',
  scissorsBlocked: 'You can only cut buttons from another team that are not in a seam.',
  pickCell: 'Tap a cell.',
  useNeedleAt: 'Use the Needle on {cell}',
  cutAt: 'Cut the button on {cell}',
  backToRegions: 'Back to the 4 parts',

  confirmPlay: 'Play {patch} on {cell}',
  confirmNote: 'Once you confirm, there is no undo.',
  back: 'Back',

  swapTitle: 'Swap the patch with no free cell',
  swapText:
    '{patch} has no free cell. It goes to the basket, where everyone can see it, and you draw a new one from the bag. Only 1 swap per turn.',
  swapConfirm: 'Swap {patch}',

  waitNext: 'Look at the table. You play next.',
  waitAfter: 'Look at the table. After {list}, it is your turn.',
  waitTurns: 'Look at the table. {n} turns until yours.',
  yourHand: 'YOUR HAND · ONLY YOU SEE IT',
  thinkNote: 'You can plan your next move, but you only play on your turn.',
  longestTitle: 'LONGEST LINE OF EACH TEAM',
  waitNote: 'When it is your turn, this screen changes and the phone vibrates (if it can).',
  turnAnnounce: 'Now playing: {name}, {team}.',
  yourTurnAnnounce: 'Your turn.',

  endYouWon: 'Your team won!',
  endTeamWon: '{team} won.',
  endDraw: 'Draw: nobody had a move.',
  endWaitHost: 'The host chooses: rematch or close.',

  teamPlum: 'Plum team',
  teamIvory: 'Ivory team',
  teamGraphite: 'Graphite team',
  teamPlumShort: 'Plum',
  teamIvoryShort: 'Ivory',
  teamGraphiteShort: 'Graphite',
  needle: 'Needle',
  scissors: 'Scissors',
  tassel: 'Tassel',
}

export const messages: Readonly<Record<Locale, Messages>> = { 'pt-BR': ptBR, en }

/** Troca os marcadores {nome} do texto pelos valores. Marcador sem valor fica como está. */
export function format(
  template: string,
  params: Readonly<Record<string, string | number>> = {},
): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => {
    const value = params[key]
    return value === undefined ? whole : String(value)
  })
}

/** Lista em linguagem natural: "A, B e C" / "A, B and C". */
export function joinList(items: readonly string[], locale: Locale): string {
  if (items.length <= 1) return items.join('')
  const last = items[items.length - 1] ?? ''
  return `${items.slice(0, -1).join(', ')} ${locale === 'pt-BR' ? 'e' : 'and'} ${last}`
}

/**
 * Escolhe o idioma a partir das preferências do aparelho (por exemplo `navigator.languages`).
 * Qualquer variante de português vira PT-BR; qualquer outro idioma reconhecido vira inglês.
 * Sem preferência reconhecida, usa o inglês (mais universal); lista vazia usa o padrão.
 */
export function pickLocale(preferred: readonly string[]): Locale {
  if (preferred.length === 0) return defaultLocale
  for (const tag of preferred) {
    const language = tag.trim().toLowerCase().split('-')[0]
    if (language === 'pt') return 'pt-BR'
    if (language === 'en') return 'en'
  }
  return 'en'
}
