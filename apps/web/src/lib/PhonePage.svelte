<script lang="ts">
  import { DEFAULT_RUG_ID, PLAYER_NAME_MAX, getRug, pickNickname } from '@five-weave/content'
  import type { Action, SeatId, TeamId } from '@five-weave/engine'
  import { onDestroy } from 'svelte'
  import ConfirmDialog from './ConfirmDialog.svelte'
  import { useI18n } from './i18n.svelte.ts'
  import { ApiError, roomInfo } from './net/api.ts'
  import { RoomConnection } from './net/connection.svelte.ts'
  import { lobbySeats } from './net/lobby.ts'
  import { loadSoundOn, saveSoundOn } from './net/storage.ts'
  import OnlineGame from './online/OnlineGame.svelte'
  import OnlineLobby from './online/OnlineLobby.svelte'
  import { SoundPlayer } from './sound/synth.ts'
  import { soundsFor } from './sound/table-sounds.ts'
  import JoinScreen from './phone/JoinScreen.svelte'
  import PhoneGame from './phone/PhoneGame.svelte'
  import PhoneLobby from './phone/PhoneLobby.svelte'
  import ToastStack from './ToastStack.svelte'
  import './phone/phone.css'

  /**
   * O aparelho de quem joga: entra na sala pelo código, escolhe o nome e só recebe a visão do
   * próprio assento. Volta sozinho com o token guardado no aparelho.
   * - Modo mesa: só a mão (o tapete está na tela grande).
   * - Modo online (sala sem mesa): o tapete e a mão no mesmo aparelho, com os sons da partida.
   */
  const { appName, code }: { appName: string; code: string } = $props()
  const i18n = useI18n()
  const { t } = i18n
  const rug = getRug(DEFAULT_RUG_ID)
  const roomCode = (() => code)()

  // Modo online: cada aparelho é a própria mesa e toca os sons (decisão do dono do projeto).
  let infoOnline = $state(false)
  const sound = new SoundPlayer(loadSoundOn())
  let soundOn = $state(sound.enabled)
  function toggleSound() {
    soundOn = !soundOn
    sound.enabled = soundOn
    saveSoundOn(soundOn)
    sound.unlock()
  }
  const connection = new RoomConnection(roomCode, 'seat', t, (events) => {
    if (online) sound.play(soundsFor(events))
  })
  onDestroy(() => {
    connection.dispose()
    sound.dispose()
  })
  $effect(() => {
    const unlock = () => {
      if (online) sound.unlock()
    }
    document.addEventListener('pointerdown', unlock)
    document.addEventListener('keydown', unlock)
    return () => {
      document.removeEventListener('pointerdown', unlock)
      document.removeEventListener('keydown', unlock)
    }
  })

  /** Sorteio da sugestão de nome (no aparelho; o servidor valida o nome escolhido). */
  const draw = (max: number) => (crypto.getRandomValues(new Uint32Array(1))[0] ?? 0) % max
  let suggestion = $state(pickNickname(draw, i18n.locale, PLAYER_NAME_MAX))
  let joinedCount = $state(0)
  let lookupError = $state<string | null>(null)

  $effect(() => {
    roomInfo(roomCode).then(
      (info) => {
        joinedCount = info.seats
        infoOnline = info.mode === 'online'
        if (info.status !== 'lobby' && connection.status === 'join') lookupError = 'gameStarted'
      },
      (error: unknown) => {
        lookupError = error instanceof ApiError ? error.code : 'network'
      },
    )
  })

  const JOIN_ERRORS: Readonly<Record<string, Parameters<typeof t>[0]>> = {
    invalidName: 'joinNameRefused',
    nameTaken: 'joinNameTaken',
    roomFull: 'joinRoomFull',
    gameStarted: 'joinGameStarted',
    notFound: 'joinNotFound',
    tooManyRequests: 'joinTooMany',
  }
  const joinError = $derived.by(() => {
    const code = connection.error ?? lookupError
    if (code === null) return null
    const key = JOIN_ERRORS[code]
    return key === undefined ? null : t(key)
  })

  const room = $derived(connection.room)
  const online = $derived(room === null ? infoOnline : room.table === null)
  const joinUrl = `${location.origin}/#/entrar?mesa=${encodeURIComponent(roomCode)}`
  const view = $derived(connection.game?.viewer === 'seat' ? connection.game : null)
  const seats = $derived(room === null ? [] : lobbySeats(room))
  const me = $derived(seats.find((s) => s.id === connection.seat))
  const locale = $derived(i18n.locale)

  // Sair de vez (todos) e encerrar a partida (só o anfitrião), sempre com confirmação.
  let confirmLeave = $state(false)
  let confirmEnd = $state(false)
  const inGame = $derived(room !== null && room.status !== 'lobby')
  function leave() {
    connection.leave()
    location.hash = '#/'
  }
</script>

<div class="phone" data-testid="phone">
  <ToastStack toasts={connection.toasts} size="phone" />
  {#if connection.status === 'gone' || lookupError === 'notFound'}
    <main class="phone-screen">
      <h1>{connection.closed === null ? t('joinNotFound') : t('tableGone')}</h1>
      <a class="btn primary" href="#/">{t('backHome')}</a>
    </main>
  {:else if connection.status === 'join'}
    <JoinScreen
      {appName}
      {roomCode}
      {joinedCount}
      {suggestion}
      error={joinError}
      {online}
      onReroll={() => {
        suggestion = pickNickname(draw, i18n.locale, PLAYER_NAME_MAX)
      }}
      onJoin={(name: string) => {
        lookupError = null
        connection.join(name)
      }}
    />
  {:else if room === null || me === undefined || rug === undefined}
    <main class="phone-screen" aria-busy="true">
      <h1>{connection.status === 'reconnecting' ? t('connectionLost') : t('connecting')}</h1>
    </main>
  {:else if (room.status === 'lobby' || view === null) && online}
    <OnlineLobby
      {appName}
      {roomCode}
      {joinUrl}
      {me}
      {seats}
      ready={room.startProblem === null}
      {soundOn}
      onToggleSound={toggleSound}
      onMove={(seat: SeatId, team: TeamId) => {
        connection.send({ type: 'set-team', seat, team })
      }}
      onAddBot={(team: TeamId) => {
        connection.send({ type: 'add-bot', team, locale })
      }}
      onRemoveBot={(seat: SeatId) => {
        connection.send({ type: 'remove-seat', seat })
      }}
      onRename={(seat: SeatId) => {
        connection.send({ type: 'rename-seat', seat, locale })
      }}
      onStart={() => {
        connection.send({ type: 'start' })
      }}
    />
  {:else if room.status === 'lobby' || view === null}
    <PhoneLobby
      {appName}
      {me}
      {seats}
      teams={['plum', 'ivory', 'graphite']}
      ready={room.startProblem === null}
      onMove={(seat: SeatId, team: TeamId) => {
        connection.send({ type: 'set-team', seat, team })
      }}
      onAddBot={(team: TeamId) => {
        connection.send({ type: 'add-bot', team, locale })
      }}
      onRemoveBot={(seat: SeatId) => {
        connection.send({ type: 'remove-seat', seat })
      }}
      onRename={(seat: SeatId) => {
        connection.send({ type: 'rename-seat', seat, locale })
      }}
      onStart={() => {
        connection.send({ type: 'start' })
      }}
    />
  {:else if online}
    <OnlineGame
      {appName}
      {roomCode}
      {view}
      {rug}
      last={connection.last}
      isHost={me.host}
      {soundOn}
      onToggleSound={toggleSound}
      onAction={(action: Action) => {
        connection.send({ type: 'action', action })
      }}
      onRematch={() => {
        connection.send({ type: 'rematch', swapTeams: false })
      }}
      onSwapTeams={() => {
        connection.send({ type: 'rematch', swapTeams: true })
      }}
      onClose={() => {
        connection.send({ type: 'back-to-lobby' })
      }}
    />
  {:else}
    <PhoneGame
      {appName}
      {view}
      {rug}
      last={connection.last}
      isHost={me.host}
      onAction={(action: Action) => {
        connection.send({ type: 'action', action })
      }}
      onRematch={() => {
        connection.send({ type: 'rematch', swapTeams: false })
      }}
      onSwapTeams={() => {
        connection.send({ type: 'rematch', swapTeams: true })
      }}
      onClose={() => {
        connection.send({ type: 'back-to-lobby' })
      }}
    />
  {/if}
  {#if connection.status === 'reconnecting' && room !== null}
    <p class="offline" role="status">{t('connectionLost')}</p>
  {/if}
  {#if room !== null && me !== undefined && connection.status !== 'gone' && connection.status !== 'join'}
    <footer class="exits">
      {#if inGame && me.host && room.status === 'playing'}
        <button type="button" class="exit" onclick={() => (confirmEnd = true)}>
          {t('endGame')}
        </button>
      {/if}
      <button type="button" class="exit" onclick={() => (confirmLeave = true)}>
        {inGame ? t('leaveGame') : online ? t('leaveRoomOnline') : t('leaveRoom')}
      </button>
    </footer>
    <ConfirmDialog
      bind:open={confirmLeave}
      title={inGame
        ? t('leaveGameTitle')
        : online
          ? t('leaveRoomTitleOnline')
          : t('leaveRoomTitle')}
      text={inGame ? t('leaveGameText') : online ? t('leaveRoomTextOnline') : t('leaveRoomText')}
      confirmLabel={inGame ? t('leaveGame') : online ? t('leaveRoomOnline') : t('leaveRoom')}
      cancelLabel={t('cancel')}
      onConfirm={leave}
    />
    <ConfirmDialog
      bind:open={confirmEnd}
      title={t('endGameTitle')}
      text={t('endGameText')}
      confirmLabel={t('endGame')}
      cancelLabel={t('cancel')}
      onConfirm={() => {
        connection.send({ type: 'end-game' })
      }}
    />
  {/if}
</div>

<style>
  .phone {
    position: relative;
    min-height: 100vh;
    background: #1e2a33;
  }

  /* sair e encerrar: no fim da tela, discretos, mas com alvo de toque grande */
  .exits {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
    padding: 8px 20px 28px;
  }

  .exit {
    min-height: 48px;
    padding: 6px 18px;
    border-radius: 24px;
    border: 2px solid #5e7280;
    background: transparent;
    color: #dce3e8;
    font-size: 16px;
    font-weight: 800;
    cursor: pointer;
  }

  .offline {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    margin: 0;
    padding: 12px 16px;
    background: #d9776f;
    color: #1e2a33;
    font-weight: 800;
    text-align: center;
  }
</style>
