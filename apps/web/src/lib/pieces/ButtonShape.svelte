<svelte:options namespace="svg" />

<script lang="ts">
  import type { TeamId } from '@five-weave/engine'
  import { COLORS, TEAM_STYLE } from '../theme.ts'

  // Botão da linha (formato + anel creme + 4 furinhos) dentro da caixa x, y, size.
  // Ameixa = círculo; Marfim = quadrado arredondado; Grafite = triângulo.
  const {
    team,
    x = 0,
    y = 0,
    size = 100,
    opacity = 1,
  }: { team: TeamId; x?: number; y?: number; size?: number; opacity?: number } = $props()
  const style = $derived(TEAM_STYLE[team])
  const holes = $derived(
    team === 'graphite'
      ? [
          [40, 55],
          [60, 55],
          [40, 72],
          [60, 72],
        ]
      : [
          [38, 38],
          [62, 38],
          [38, 62],
          [62, 62],
        ],
  )
</script>

<g transform="translate({x} {y}) scale({size / 100})" {opacity}>
  {#if team === 'plum'}
    <circle cx="50" cy="50" r="44" fill={style.fill} stroke={COLORS.cream} stroke-width="6" />
  {:else if team === 'ivory'}
    <rect
      x="7"
      y="7"
      width="86"
      height="86"
      rx="22"
      fill={style.fill}
      stroke={COLORS.cream}
      stroke-width="6"
    />
  {:else}
    <path
      d="M50 6L95 90H5Z"
      fill={style.fill}
      stroke={COLORS.cream}
      stroke-width="6"
      stroke-linejoin="round"
    />
  {/if}
  {#each holes as [cx, cy] (`${String(cx)}-${String(cy)}`)}
    <circle {cx} {cy} r="5" fill={style.holes} />
  {/each}
</g>
