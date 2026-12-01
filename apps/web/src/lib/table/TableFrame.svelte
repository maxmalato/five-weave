<script lang="ts">
  import type { Snippet } from 'svelte'

  /**
   * Moldura da mesa: desenha na base 1280 × 720 (mockups) e escala o conjunto para caber na
   * área disponível, sem `aspect-ratio` (navegadores de Smart TV antigos).
   */
  const { children }: { children: Snippet } = $props()
  let width = $state(1280)
  let height = $state(720)
  const scale = $derived(Math.min(width / 1280, height / 720))
</script>

<div class="frame" bind:clientWidth={width} bind:clientHeight={height}>
  <div class="stage" style="transform: scale({scale});">
    {@render children()}
  </div>
</div>

<style>
  .frame {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: #1e2a33;
  }

  .stage {
    position: absolute;
    top: 0;
    left: 0;
    width: 1280px;
    height: 720px;
    transform-origin: 0 0;
    font-size: 16px;
  }
</style>
