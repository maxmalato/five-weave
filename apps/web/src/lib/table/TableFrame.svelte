<script lang="ts">
  import type { Snippet } from 'svelte'

  /**
   * Moldura da mesa: desenha na base 1280 × 720 (mockups) e escala o conjunto para caber na
   * área disponível, sem `aspect-ratio` (navegadores de Smart TV antigos).
   */
  const { children }: { children: Snippet } = $props()
  let frame = $state<HTMLDivElement | null>(null)
  let width = $state(1280)
  let height = $state(720)
  const scale = $derived(Math.min(width / 1280, height / 720))

  // Mede a área sem `bind:clientWidth` (que exige ResizeObserver, ausente em TVs antigas):
  // usa ResizeObserver quando existe e, senão, o evento de redimensionar a janela.
  $effect(() => {
    const element = frame
    if (element === null) return
    const measure = () => {
      width = element.clientWidth
      height = element.clientHeight
    }
    measure()
    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(measure)
      observer.observe(element)
      return () => {
        observer.disconnect()
      }
    }
    window.addEventListener('resize', measure)
    return () => {
      window.removeEventListener('resize', measure)
    }
  })
</script>

<div class="frame" bind:this={frame}>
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
    font-size: 18px;
  }
</style>
