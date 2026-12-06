<script lang="ts">
  import type { SeatId, TeamId } from '@five-weave/engine'
  import { useI18n } from '../i18n.svelte.ts'
  import PhoneLobby from '../phone/PhoneLobby.svelte'
  import QrCode from '../table/QrCode.svelte'
  import type { LobbySeat } from '../types.ts'
  import { setEmbedded } from './embed.ts'
  import OnlineHeader from './OnlineHeader.svelte'

  /**
   * Lobby do modo online: o convite (link para compartilhar, código de 6 caracteres e QR para quem
   * está perto) e as linhas, que o anfitrião monta como no modo mesa.
   */
  const {
    appName,
    roomCode,
    joinUrl,
    me,
    seats,
    ready,
    soundOn,
    onToggleSound,
    onMove,
    onAddBot,
    onRemoveBot,
    onRename,
    onStart,
  }: {
    appName: string
    roomCode: string
    joinUrl: string
    me: LobbySeat
    seats: readonly LobbySeat[]
    ready: boolean
    soundOn: boolean
    onToggleSound: () => void
    onMove: (seat: SeatId, team: TeamId) => void
    onAddBot: (team: TeamId) => void
    onRemoveBot: (seat: SeatId) => void
    onRename?: (seat: SeatId) => void
    onStart: () => void
  } = $props()
  setEmbedded()
  const { t } = useI18n()
  let copied = $state(false)
  const canShare = typeof navigator !== 'undefined' && 'share' in navigator

  async function share() {
    try {
      await navigator.share({ text: t('inviteMessage', { code: roomCode }), url: joinUrl })
    } catch {
      // a pessoa fechou o menu de compartilhar
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(joinUrl)
      copied = true
      setTimeout(() => (copied = false), 2500)
    } catch {
      // sem acesso à área de transferência: o link continua visível para copiar à mão
    }
  }
</script>

<div class="online">
  <OnlineHeader {appName} {roomCode} team={me.team} {soundOn} {onToggleSound} />
  <div class="online-body">
    <section class="invite" aria-labelledby="invite-title">
      <h2 id="invite-title" class="invite-title">{t('inviteTitle')}</h2>
      <p class="invite-text">{t('inviteText')}</p>
      <div class="link">{joinUrl}</div>
      {#if canShare}
        <button type="button" class="invite-btn primary" onclick={share}>{t('inviteShare')}</button>
      {/if}
      <button type="button" class="invite-btn" onclick={copy}>
        {copied ? t('inviteCopied') : t('inviteCopy')}
      </button>
      <div class="code-row">
        <div class="code-col">
          <span class="kicker">{t('lobbyCodeOnline')}</span>
          <span class="code">{roomCode}</span>
        </div>
        <div class="qr"><QrCode url={joinUrl} label={`${t('lobbyScan')}: ${joinUrl}`} /></div>
      </div>
    </section>
    <div class="panel">
      <PhoneLobby
        {appName}
        {me}
        {seats}
        teams={['plum', 'ivory', 'graphite']}
        {ready}
        {onMove}
        {onAddBot}
        {onRemoveBot}
        {...onRename === undefined ? {} : { onRename }}
        {onStart}
      />
    </div>
  </div>
</div>

<style>
  .online {
    min-height: 100vh;
    background: #1e2a33;
    color: #f4ebdd;
  }

  .invite {
    margin: 8px 20px 0;
    padding: 18px;
    border-radius: 18px;
    border: 3px solid #e8b04a;
    background: #2a3945;
  }

  .invite-title {
    margin: 0 0 6px;
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 24px;
  }

  .invite-text {
    margin: 0 0 12px;
    font-size: 16px;
    line-height: 1.35;
    color: #dce3e8;
  }

  .link {
    margin-bottom: 12px;
    padding: 10px 12px;
    border-radius: 12px;
    background: #1e2a33;
    font-size: 15px;
    word-break: break-all;
  }

  .invite-btn {
    display: block;
    width: 100%;
    min-height: 52px;
    margin-bottom: 10px;
    border-radius: 16px;
    border: 2px solid #5e7280;
    background: transparent;
    color: #f4ebdd;
    font-weight: 800;
    font-size: 17px;
    cursor: pointer;
  }

  .invite-btn.primary {
    border: 0;
    background: #e8b04a;
    color: #1e2a33;
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 20px;
  }

  .code-row {
    display: flex;
    align-items: center;
    margin-top: 6px;
  }

  .code-col {
    display: flex;
    flex: 1;
    flex-direction: column;
  }

  .kicker {
    font-size: 14px;
    font-weight: 800;
    letter-spacing: 0.08em;
    color: #b8c4cc;
  }

  .code {
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 36px;
    letter-spacing: 0.1em;
    color: #e8b04a;
  }

  .qr {
    width: 96px;
    height: 96px;
    border-radius: 10px;
    overflow: hidden;
  }

  /* telas largas: convite à esquerda, linhas à direita */
  @media (min-width: 900px) and (orientation: landscape) {
    .online-body {
      display: flex;
      align-items: flex-start;
      max-width: 1200px;
      margin: 0 auto;
    }

    .invite {
      flex: 1;
      margin: 16px 20px;
    }

    .qr {
      width: 180px;
      height: 180px;
    }

    .panel {
      flex: 1;
    }
  }
</style>
