<script lang="ts">
  import { TEAM_NAME_KEY } from '@five-weave/content'
  import type { TeamId } from '@five-weave/engine'
  import { useI18n } from '../i18n.svelte.ts'
  import Glyph from '../pieces/Glyph.svelte'
  import LogoMark from '../pieces/LogoMark.svelte'
  import { TEAM_STYLE } from '../theme.ts'
  import type { LobbySeat } from '../types.ts'
  import QrCode from './QrCode.svelte'

  // Lobby da mesa (mockup TableLobby): QR SEMPRE visível, código de 6 caracteres e as 3 linhas.
  const {
    appName,
    roomCode,
    joinUrl,
    shortUrl,
    seats,
    teams,
    ready,
    pending = 0,
  }: {
    appName: string
    roomCode: string
    joinUrl: string
    shortUrl: string
    seats: readonly LobbySeat[]
    teams: readonly TeamId[]
    ready: boolean
    pending?: number
  } = $props()
  const { t } = useI18n()
  const host = $derived(seats.find((s) => s.host))
  const sizes = $derived(teams.map((team) => seats.filter((s) => s.team === team).length).join('-'))
</script>

<main class="lobby">
  <header class="top">
    <span class="logo"><LogoMark size={52} /><span class="app">{appName}</span></span>
    <span class="pill">{t('lobbyOpen')}</span>
  </header>

  <div class="body">
    <section class="join">
      <h2 class="scan">{t('lobbyScan')}</h2>
      <div class="qr"><QrCode url={joinUrl} label={`${t('lobbyScan')}: ${joinUrl}`} /></div>
      <div class="divider"></div>
      <div class="or">{t('lobbyOrOpen')}</div>
      <div class="url">{shortUrl}</div>
      <div class="kicker">{t('lobbyCode')}</div>
      <div class="code">{roomCode}</div>
    </section>

    <section class="teams">
      <div class="teams-head">
        <h1 class="formation">{t('lobbyTeams', { sizes })}</h1>
        <span class="rule">{t('lobbyWinRule')}</span>
      </div>
      <div class="columns">
        {#each teams as team, i (team)}
          <div
            class="column"
            style="border-top-color: {TEAM_STYLE[team].accent}; margin-right: {i < teams.length - 1
              ? 14
              : 0}px;"
          >
            <div class="column-title">
              <Glyph piece={{ kind: 'button', team }} size={32} />
              <span class="team-name">{t(TEAM_NAME_KEY[team])}</span>
            </div>
            {#each seats.filter((s) => s.team === team) as seat (seat.id)}
              <div class="seat" class:empty={!seat.joined}>
                <span class="seat-name">{seat.joined ? seat.name : t('lobbyEmptySeat')}</span>
                <span class="seat-sub">
                  {#if !seat.joined}{t('lobbyFreeSeat')}
                  {:else if seat.kind === 'bot'}{t('lobbyBot')}
                  {:else if seat.host}{t('lobbyHost')} · {t('lobbyOnPhone')}
                  {:else}{t('lobbyOnPhone')}{/if}
                </span>
              </div>
            {/each}
          </div>
        {/each}
      </div>
      <div class="status" role="status">
        <span class="status-icon" aria-hidden="true">!</span>
        <span>
          {ready
            ? t('lobbyReady', { name: host?.name ?? '' })
            : pending > 0
              ? pending === 1
                ? t('lobbyWaitingOne')
                : t('lobbyWaiting', { n: pending })
              : t('lobbyNeedTeams')}
        </span>
      </div>
      <p class="note">{t('lobbyHostNote')} {t('lobbyBigHands')}</p>
    </section>
  </div>
</main>

<style>
  .lobby {
    display: flex;
    flex-direction: column;
    width: 1280px;
    height: 720px;
    padding: 36px 56px;
    background: #1e2a33;
  }

  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 22px;
  }

  .logo {
    display: flex;
    align-items: center;
  }

  .app {
    margin-left: 14px;
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 40px;
    line-height: 1;
  }

  .pill {
    padding: 8px 18px;
    border-radius: 999px;
    background: #2a3945;
    font-size: 20px;
    font-weight: 800;
    color: #e8b04a;
  }

  .body {
    display: flex;
    flex: 1;
    min-height: 0;
  }

  .join {
    flex: none;
    width: 360px;
    margin-right: 32px;
    padding: 22px 24px;
    background: #2a3945;
    border-radius: 24px;
    text-align: center;
  }

  .scan {
    margin: 0 0 12px;
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 26px;
    line-height: 1.15;
  }

  .qr {
    width: 220px;
    height: 220px;
    margin: 0 auto 12px;
    padding: 10px;
    background: #f4ebdd;
    border-radius: 14px;
  }

  .divider {
    height: 2px;
    margin: 4px 0 12px;
    background: #3e505d;
  }

  .or {
    font-size: 18px;
    color: #dce3e8;
  }

  .url {
    margin: 4px 0 10px;
    font-size: 24px;
    font-weight: 800;
    word-break: break-all;
  }

  .kicker {
    font-size: 16px;
    font-weight: 800;
    letter-spacing: 0.08em;
    color: #b8c4cc;
  }

  .code {
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 46px;
    line-height: 1.1;
    letter-spacing: 0.1em;
    color: #e8b04a;
  }

  .teams {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
  }

  .teams-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    margin-bottom: 14px;
  }

  .formation {
    margin: 0;
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 28px;
  }

  .rule {
    font-size: 18px;
    color: #dce3e8;
  }

  .columns {
    display: flex;
    flex: 1;
    min-height: 0;
    margin-bottom: 14px;
  }

  .column {
    flex: 1;
    min-width: 0;
    padding: 14px 16px;
    background: #2a3945;
    border-radius: 22px;
    border-top: 8px solid;
    overflow: hidden;
  }

  .column-title {
    display: flex;
    align-items: center;
    margin-bottom: 12px;
  }

  .team-name {
    margin-left: 10px;
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 22px;
  }

  .seat {
    margin-bottom: 10px;
    padding: 8px 14px;
    border-radius: 14px;
    background: #34495a;
  }

  .seat.empty {
    background: transparent;
    border: 2px dashed #5e7280;
    color: #dce3e8;
  }

  .seat-name {
    display: block;
    font-family: 'Nunito', sans-serif;
    font-weight: 800;
    font-size: 20px;
  }

  .seat-sub {
    display: block;
    font-size: 15px;
    color: #dce3e8;
  }

  .status {
    display: flex;
    align-items: center;
    padding: 14px 20px;
    border-radius: 18px;
    background: #f4ebdd;
    color: #1e2a33;
    font-size: 19px;
    font-weight: 800;
  }

  .status-icon {
    flex: none;
    display: inline-block;
    width: 26px;
    height: 26px;
    margin-right: 14px;
    border: 3px solid #2a3945;
    border-radius: 50%;
    text-align: center;
    line-height: 20px;
    font-size: 16px;
  }

  .note {
    margin: 12px 0 0;
    font-size: 15px;
    color: #b8c4cc;
  }
</style>
