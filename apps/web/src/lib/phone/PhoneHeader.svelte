<script lang="ts">
  import { TEAM_NAME_KEY } from '@five-weave/content'
  import type { TeamId } from '@five-weave/engine'
  import { useI18n } from '../i18n.svelte.ts'
  import Glyph from '../pieces/Glyph.svelte'
  import LogoMark from '../pieces/LogoMark.svelte'

  // Cabeçalho do celular: logo, nome do jogo e a linha da pessoa.
  const { appName, team = null }: { appName: string; team?: TeamId | null } = $props()
  const { t } = useI18n()
</script>

<header class="head">
  <span class="brand"><LogoMark size={28} /><span class="app">{appName}</span></span>
  {#if team !== null}
    <span class="pill">
      <Glyph piece={{ kind: 'button', team }} size={18} />
      <span>{t(TEAM_NAME_KEY[team])}</span>
    </span>
  {/if}
</header>

<style>
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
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
  }

  .pill {
    padding: 6px 12px;
    border-radius: 999px;
    background: #2a3945;
    font-size: 15px;
    font-weight: 800;
  }
</style>
