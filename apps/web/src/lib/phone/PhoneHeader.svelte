<script lang="ts">
  import { TEAM_NAME_KEY, TEAM_SHORT_KEY } from '@five-weave/content'
  import type { TeamId } from '@five-weave/engine'
  import HowToPlay from '../HowToPlay.svelte'
  import { useI18n } from '../i18n.svelte.ts'
  import { isEmbedded } from '../online/embed.ts'
  import Glyph from '../pieces/Glyph.svelte'
  import LogoMark from '../pieces/LogoMark.svelte'

  // Cabeçalho do celular: logo, nome do jogo, a linha da pessoa e o "?" do Como jogar.
  const { appName, team = null }: { appName: string; team?: TeamId | null } = $props()
  const { t } = useI18n()
  // dentro da tela online, o cabeçalho é o dela
  const embedded = isEmbedded()
</script>

{#if !embedded}
  <header class="head">
    <span class="brand"><LogoMark size={28} /><span class="app">{appName}</span></span>
    <span class="side">
      {#if team !== null}
        <span class="pill">
          <Glyph piece={{ kind: 'button', team }} size={18} />
          <span aria-hidden="true">{t(TEAM_SHORT_KEY[team])}</span>
          <span class="visually-hidden">{t(TEAM_NAME_KEY[team])}</span>
        </span>
      {/if}
      <HowToPlay mode="icon" />
    </span>
  </header>
{/if}

<style>
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .side {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .brand,
  .pill {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .app {
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 20px;
    white-space: nowrap;
  }

  @media (max-width: 400px) {
    .app {
      font-size: 17px;
    }
  }

  /* celulares bem estreitos: fica só o logo (o nome aparece na tela inicial) */
  @media (max-width: 359px) {
    .app {
      display: none;
    }
  }

  .pill {
    padding: 6px 12px;
    border-radius: 999px;
    background: #2a3945;
    font-size: 15px;
    font-weight: 800;
    white-space: nowrap;
  }
</style>
