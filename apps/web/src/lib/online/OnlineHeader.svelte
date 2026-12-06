<script lang="ts">
  import { TEAM_NAME_KEY, TEAM_SHORT_KEY } from '@five-weave/content'
  import type { TeamId } from '@five-weave/engine'
  import HowToPlay from '../HowToPlay.svelte'
  import { useI18n } from '../i18n.svelte.ts'
  import Glyph from '../pieces/Glyph.svelte'
  import LogoMark from '../pieces/LogoMark.svelte'

  // Cabeçalho do modo online: logo, sala, a linha da pessoa, som e "Como jogar".
  const {
    appName,
    roomCode,
    team = null,
    soundOn,
    onToggleSound,
  }: {
    appName: string
    roomCode: string
    team?: TeamId | null
    soundOn: boolean
    onToggleSound: () => void
  } = $props()
  const { t } = useI18n()
</script>

<header class="online-head">
  <span class="brand"><LogoMark size={30} /><span class="app">{appName}</span></span>
  <span class="room">
    <span class="room-word" aria-hidden="true">{t('onlineRoom', { code: '' })}</span><span
      class="visually-hidden"
    >
      {t('onlineRoom', { code: roomCode })}
    </span><span aria-hidden="true">{roomCode}</span>
  </span>
  <span class="tools">
    {#if team !== null}
      <span class="pill">
        <Glyph piece={{ kind: 'button', team }} size={18} />
        <span class="pill-name" aria-hidden="true">{t(TEAM_SHORT_KEY[team])}</span>
        <span class="visually-hidden">{t(TEAM_NAME_KEY[team])}</span>
      </span>
    {/if}
    <button
      type="button"
      class="sound"
      aria-pressed={soundOn}
      aria-label={soundOn ? t('soundOn') : t('soundOff')}
      onclick={onToggleSound}
    >
      <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span>
    </button>
    <HowToPlay mode="auto" />
  </span>
</header>

<style>
  .online-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    padding: 12px 20px;
    background: #1e2a33;
    color: #f4ebdd;
  }

  .brand {
    display: flex;
    align-items: center;
    margin-right: 12px;
  }

  .app {
    margin-left: 8px;
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 20px;
    white-space: nowrap;
  }

  .room {
    font-weight: 800;
    font-size: 15px;
    letter-spacing: 0.06em;
    color: #e8b04a;
    white-space: nowrap;
  }

  .tools {
    display: flex;
    align-items: center;
    margin-left: auto;
  }

  .pill {
    display: flex;
    align-items: center;
    margin-right: 8px;
    padding: 6px 12px;
    border-radius: 999px;
    background: #2a3945;
    font-size: 15px;
    font-weight: 800;
    white-space: nowrap;
  }

  .pill-name {
    margin-left: 6px;
  }

  .sound {
    width: 48px;
    height: 48px;
    margin-right: 8px;
    border-radius: 24px;
    border: 2px solid #5e7280;
    background: #2a3945;
    font-size: 20px;
    cursor: pointer;
  }

  /* celular: numa linha só (sem o nome do jogo, sem a palavra "Sala" e só o botão da linha) */
  @media (max-width: 480px) {
    .online-head {
      flex-wrap: nowrap;
      padding: 10px 12px;
    }

    .app,
    .room-word,
    .pill-name {
      display: none;
    }

    .pill {
      padding: 6px 8px;
    }
  }
</style>
