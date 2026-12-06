<script lang="ts">
  import { DEFAULT_RUG_ID, getRug } from '@five-weave/content'
  import { canShowTable } from '@five-weave/kit'
  import { onDestroy, untrack } from 'svelte'
  import { useI18n } from './i18n.svelte.ts'
  import { createRoom } from './net/api.ts'
  import { RoomConnection } from './net/connection.svelte.ts'
  import { lobbySeats } from './net/lobby.ts'
  import {
    loadSoundOn,
    loadTableRoom,
    loadToken,
    saveSoundOn,
    saveTableRoom,
    saveToken,
  } from './net/storage.ts'
  import ConfirmDialog from './ConfirmDialog.svelte'
  import HowToPlay from './HowToPlay.svelte'
  import { SoundPlayer } from './sound/synth.ts'
  import { soundsFor } from './sound/table-sounds.ts'
  import TableEnd from './table/TableEnd.svelte'
  import TableFrame from './table/TableFrame.svelte'
  import TableGame from './table/TableGame.svelte'
  import TableLobby from './table/TableLobby.svelte'
  import ToastStack from './ToastStack.svelte'
  import './phone/phone.css'

  /**
   * A tela da mesa (TV, notebook ou tablet): cria a sala (ou volta à que abriu antes, com o token
   * dela) e só desenha a visão da mesa, que nunca tem mão nenhuma.
   */
  const { appName }: { appName: string } = $props()
  const i18n = useI18n()
  const { t } = i18n
  const rug = getRug(DEFAULT_RUG_ID)
  let connection = $state<RoomConnection | null>(null)
  let failed = $state(false)

  // Sons só na mesa (decisão do dono do projeto). Ligados por padrão; o navegador só libera o
  // áudio depois de um toque, clique ou tecla nesta página.
  const sound = new SoundPlayer(loadSoundOn())
  let soundOn = $state(sound.enabled)
  const playEvents = (events: Parameters<typeof soundsFor>[0]) => {
    sound.play(soundsFor(events))
  }
  // "Voltar" (lobby): fecha a sala para todos e volta ao início desta tela.
  let confirmClose = $state(false)
  let leaving = $state(false)
  function goHome() {
    saveTableRoom(null)
    location.hash = '#/'
  }
  function closeTable() {
    leaving = true
    connection?.send({ type: 'close-room' })
    // se a confirmação do servidor não chegar logo, a tela volta ao início mesmo assim
    setTimeout(goHome, 3000)
  }
  $effect(() => {
    if (leaving && connection?.status === 'gone') goHome()
  })

  function toggleSound() {
    soundOn = !soundOn
    sound.enabled = soundOn
    saveSoundOn(soundOn)
    sound.unlock()
  }
  $effect(() => {
    const unlock = () => {
      sound.unlock()
    }
    document.addEventListener('pointerdown', unlock)
    document.addEventListener('keydown', unlock)
    // quem criou a mesa acabou de tocar em "Criar mesa": o áudio já pode começar
    unlock()
    return () => {
      document.removeEventListener('pointerdown', unlock)
      document.removeEventListener('keydown', unlock)
    }
  })

  async function open(fresh: boolean) {
    failed = false
    connection?.dispose()
    connection = null
    const previous = fresh ? null : loadTableRoom()
    if (previous !== null && loadToken('table', previous) !== null) {
      connection = new RoomConnection(previous, 'table', t, playEvents)
      return
    }
    try {
      const { code, tableToken } = await createRoom('table')
      if (tableToken === null) throw new Error('A mesa precisa do token dela.')
      saveToken('table', code, tableToken)
      saveTableRoom(code)
      connection = new RoomConnection(code, 'table', t, playEvents)
    } catch {
      failed = true
    }
  }

  $effect(() => {
    // celular não abre mesa: vai para a tela de jogador com um aviso curto (regras, seção 8)
    if (!canShowTable(window.screen)) {
      location.hash = '#/entrar?aviso=mesa'
      return
    }
    // só ao montar: `open` lê e troca a conexão, que não pode virar dependência do efeito
    untrack(() => {
      void open(false)
    })
  })

  onDestroy(() => {
    connection?.dispose()
    sound.dispose()
  })

  const room = $derived(connection?.room ?? null)
  const view = $derived(connection?.game?.viewer === 'table' ? connection.game : null)
  const joinUrl = $derived(
    room === null ? '' : `${location.origin}/#/entrar?mesa=${encodeURIComponent(room.code)}`,
  )
  const shortUrl = `${location.host}/entrar`
</script>

{#if rug === undefined}
  <main class="phone-screen"><h1>{t('tableFailed')}</h1></main>
{:else if connection?.status === 'gone'}
  <main class="phone-screen message">
    <h1>{t('tableGone')}</h1>
    <button
      type="button"
      class="btn primary"
      onclick={() => {
        saveTableRoom(null)
        void open(true)
      }}
    >
      {t('newTable')}
    </button>
  </main>
{:else if failed}
  <main class="phone-screen message">
    <h1>{t('tableFailed')}</h1>
    <button
      type="button"
      class="btn primary"
      onclick={() => {
        void open(false)
      }}
    >
      {t('tryAgain')}
    </button>
  </main>
{:else if connection === null || room === null}
  <main class="phone-screen message" aria-busy="true">
    <h1>{t('tableOpening')}</h1>
  </main>
{:else}
  <div class="table-page" data-testid="table">
    <TableFrame>
      {#if room.status === 'lobby' || view === null}
        <TableLobby
          {appName}
          roomCode={room.code}
          {joinUrl}
          {shortUrl}
          seats={lobbySeats(room)}
          teams={['plum', 'ivory', 'graphite']}
          ready={room.startProblem === null}
        />
      {:else if view.status === 'finished'}
        <TableEnd
          {view}
          {rug}
          onRematch={() => {
            connection?.send({ type: 'rematch', swapTeams: false })
          }}
          onSwapTeams={() => {
            connection?.send({ type: 'rematch', swapTeams: true })
          }}
          onClose={() => {
            connection?.send({ type: 'back-to-lobby' })
          }}
        />
      {:else}
        <TableGame {view} {rug} roomCode={room.code} {appName} last={connection.last} />
      {/if}
      <ToastStack toasts={connection.toasts} />
      <div class="tools {room.status === 'lobby' ? 'tools-lobby' : 'tools-game'}">
        {#if room.status === 'lobby'}
          <button type="button" class="tool" onclick={() => (confirmClose = true)}>
            <span aria-hidden="true">←</span>
            {t('tableBack')}
          </button>
        {/if}
        <button type="button" class="tool" aria-pressed={soundOn} onclick={toggleSound}>
          <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span>
          {soundOn ? t('soundOn') : t('soundOff')}
        </button>
        <HowToPlay mode={room.status === 'lobby' ? 'text' : 'icon'} />
      </div>
      <ConfirmDialog
        bind:open={confirmClose}
        title={t('closeRoomTitle')}
        text={t('closeRoomText')}
        confirmLabel={t('closeRoomConfirm')}
        cancelLabel={t('cancel')}
        onConfirm={closeTable}
      />
      {#if connection.status === 'reconnecting'}
        <p class="offline" role="status">{t('connectionLost')}</p>
      {/if}
    </TableFrame>
  </div>
{/if}

<style>
  .table-page {
    width: 100vw;
    height: 100vh;
  }

  .message {
    max-width: 520px;
    margin: 0 auto;
    justify-content: center;
  }

  /* botões da mesa: lado a lado sem `gap` (navegador de TV antigo) */
  .tools {
    position: absolute;
    white-space: nowrap;
  }

  /* lobby: no alto, entre o logo e "Mesa aberta"; partida: embaixo da coluna das linhas */
  .tools-lobby {
    top: 40px;
    left: 430px;
  }

  .tools-game {
    left: 24px;
    bottom: 12px;
  }

  .tool {
    display: inline-block;
    margin-right: 10px;
    vertical-align: middle;
    min-height: 48px;
    padding: 6px 16px;
    border-radius: 24px;
    border: 2px solid #5e7280;
    background: #2a3945;
    color: #f4ebdd;
    font-size: 18px;
    font-weight: 800;
    cursor: pointer;
  }

  .offline {
    position: absolute;
    top: 12px;
    left: 50%;
    width: 480px;
    margin: 0 0 0 -240px;
    padding: 10px 16px;
    border-radius: 12px;
    background: #d9776f;
    color: #1e2a33;
    font-size: 20px;
    font-weight: 800;
    text-align: center;
  }
</style>
