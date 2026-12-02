<script lang="ts">
  import { TEAM_NAME_KEY } from '@five-weave/content'
  import type { TeamId } from '@five-weave/engine'
  import { useI18n } from '../i18n.svelte.ts'
  import Glyph from '../pieces/Glyph.svelte'
  import { TEAM_STYLE } from '../theme.ts'

  // Cartão de uma linha na mesa: nome, pessoas e maior fila.
  const { team, members, longest }: { team: TeamId; members: string; longest: number } = $props()
  const { t } = useI18n()
</script>

<div class="card" style="border-left-color: {TEAM_STYLE[team].accent};">
  <div class="title">
    <Glyph piece={{ kind: 'button', team }} size={24} />
    <span class="name">{t(TEAM_NAME_KEY[team])}</span>
  </div>
  <span class="members">{members}</span>
  <span class="longest">{t('longestRun', { n: longest })}</span>
</div>

<style>
  .card {
    background: #2a3945;
    border-radius: 16px;
    padding: 10px 14px;
    border-left: 8px solid;
    margin-bottom: 10px;
  }

  .title {
    display: flex;
    align-items: center;
  }

  .name {
    margin-left: 10px;
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 20px;
  }

  .members {
    display: block;
    font-size: 18px;
    color: #dce3e8;
  }

  .longest {
    display: block;
    font-size: 18px;
    font-weight: 800;
    color: #e8b04a;
  }
</style>
