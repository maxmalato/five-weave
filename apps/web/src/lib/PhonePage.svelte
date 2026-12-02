<script lang="ts">
  import { DEFAULT_RUG_ID, PLAYER_NAME_MAX, getRug, pickNickname } from '@five-weave/content'
  import type { Action, SeatId, TeamId } from '@five-weave/engine'
  import { onDestroy } from 'svelte'
  import { useI18n } from './i18n.svelte.ts'
  import { ApiError, roomInfo } from './net/api.ts'
  import { RoomConnection } from './net/connection.svelte.ts'
  import { lobbySeats } from './net/lobby.ts'
  import JoinScreen from './phone/JoinScreen.svelte'
  import PhoneGame from './phone/PhoneGame.svelte'
  import PhoneLobby from './phone/PhoneLobby.svelte'
  import ToastStack from './ToastStack.svelte'
  import './phone/phone.css'

  /**
   * O celular (ou qualquer aparelho de jogador): entra na sala pelo código, escolhe o nome e só
   * recebe a visão do próprio assento. Volta sozinho com o token guardado no aparelho.
   */
  const { appName, code }: { appName: string; code: string } = $props()
  const i18n = useI18n()
  const { t } = i18n
  const rug = getRug(DEFAULT_RUG_ID)
  const roomCode = (() => code)()
  const connection = new RoomConnection(roomCode, 'seat', t)
  onDestroy(() => {
    connection.dispose()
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
  const view = $derived(connection.game?.viewer === 'seat' ? connection.game : null)
  const seats = $derived(room === null ? [] : lobbySeats(room))
  const me = $derived(seats.find((s) => s.id === connection.seat))
  const locale = $derived(i18n.locale)
</script>

<div class="phone" data-testid="phone">
  <ToastStack toasts={connection.toasts} size="phone" />
  {#if connection.status === 'gone' || lookupError === 'notFound'}
    <main class="phone-screen">
      <h1>{t('joinNotFound')}</h1>
      <a class="btn primary" href="#/">{t('backHome')}</a>
    </main>
  {:else if connection.status === 'join'}
    <JoinScreen
      {appName}
      {roomCode}
      {joinedCount}
      {suggestion}
      error={joinError}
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
</div>

<style>
  .phone {
    position: relative;
    min-height: 100vh;
    background: #1e2a33;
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
