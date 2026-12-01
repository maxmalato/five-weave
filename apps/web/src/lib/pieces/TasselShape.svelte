<svelte:options namespace="svg" />

<script lang="ts">
  import { COLORS } from '../theme.ts'

  // Borla (canto do tapete) em mostarda, dentro da caixa x, y, size.
  const {
    x = 0,
    y = 0,
    size = 100,
    background = COLORS.tile,
  }: { x?: number; y?: number; size?: number; background?: string } = $props()
</script>

<g transform="translate({x} {y}) scale({size / 24})">
  <circle cx="12" cy="5" r="3" fill={COLORS.mustard} />
  <path d="M9 9.5h6l1.5 11.5h-9z" fill={COLORS.mustard} />
  <path d="M10.5 12v8M13.5 12v8" stroke={background} stroke-width="1" stroke-linecap="round" />
</g>
