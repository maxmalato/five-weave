<svelte:options namespace="svg" />

<script lang="ts">
  import { hueOf, symbolOf, SYMBOLS, type StampId } from '@five-weave/engine'
  import { HUE_COLORS, SYMBOL_PATHS } from '../theme.ts'

  // Símbolo da estampa dentro de uma caixa x, y, size (no SVG pai).
  const {
    stamp,
    x = 0,
    y = 0,
    size = 100,
    opacity = 1,
  }: { stamp: StampId; x?: number; y?: number; size?: number; opacity?: number } = $props()
  const path = $derived(SYMBOL_PATHS[SYMBOLS.indexOf(symbolOf(stamp))] ?? '')
  const fill = $derived(HUE_COLORS[hueOf(stamp)])
</script>

<g transform="translate({x} {y}) scale({size / 100})" {opacity}>
  <path d={path} {fill} />
</g>
