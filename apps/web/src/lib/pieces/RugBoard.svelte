<script lang="ts">
  import { stampName } from '@five-weave/content'
  import {
    COLUMN_LETTERS,
    colOf,
    coordOf,
    rowOf,
    type CellIndex,
    type RugLayout,
    type Seam,
    type TeamId,
  } from '@five-weave/engine'
  import { TEAM_NAME_KEY } from '@five-weave/content'
  import { useI18n } from '../i18n.svelte.ts'
  import { COLORS } from '../theme.ts'
  import ButtonShape from './ButtonShape.svelte'
  import StampShape from './StampShape.svelte'
  import TasselShape from './TasselShape.svelte'

  /**
   * O tapete inteiro num único SVG (viewBox), que escala mantendo a proporção sem depender de
   * `aspect-ratio`, `gap` ou `clip-path` (navegadores de Smart TV antigos).
   * - `table`: mesa em jogo (estampas, botões, última jogada, costuras);
   * - `map`: mapa pequeno do celular (só botões, Borlas e as opções numeradas);
   * - `end`: fim da partida (costuras em destaque, o resto apagado).
   */
  const {
    rug,
    buttons,
    seams = [],
    locked = [],
    last = null,
    variant = 'table',
    marks = {},
  }: {
    rug: RugLayout
    buttons: readonly (TeamId | null)[]
    seams?: readonly Seam[]
    locked?: readonly CellIndex[]
    last?: CellIndex | null
    variant?: 'table' | 'map' | 'end'
    marks?: Readonly<Record<number, string>>
  } = $props()

  const i18n = useI18n()
  const { t } = i18n
  const cells = Array.from({ length: 100 }, (_, i) => i)
  const inSeam = $derived(new Set(seams.flatMap((s) => [...s.cells])))
  const lockedSet = $derived(new Set(locked))
  const isMap = $derived(variant === 'map')

  function label(cell: CellIndex): string {
    const coord = coordOf(cell)
    const stamp = rug.cells[cell]
    if (stamp === null || stamp === undefined) return t('cellTassel', { cell: coord })
    const team = buttons[cell]
    let text =
      team === null || team === undefined
        ? t('cellFree', { cell: coord, stamp: stampName(stamp, i18n.locale) })
        : t('cellButton', {
            cell: coord,
            stamp: stampName(stamp, i18n.locale),
            team: t(TEAM_NAME_KEY[team]),
          })
    if (lockedSet.has(cell)) text += t('cellLocked')
    if (cell === last) text += t('cellLast')
    return text
  }

  const center = (cell: CellIndex) => ({ x: colOf(cell) * 100 + 50, y: rowOf(cell) * 100 + 50 })
  const mapLabel = $derived(
    t('mapLabel', {
      options: Object.entries(marks)
        .map(([cell, mark]) => t('mapOption', { n: mark, cell: coordOf(Number(cell)) }))
        .join(' '),
    }),
  )
</script>

<svg
  class="rug"
  viewBox="-40 -40 1040 1040"
  role={isMap ? 'img' : 'group'}
  aria-label={isMap ? mapLabel : t('boardLabel')}
>
  {#each COLUMN_LETTERS.split('') as letter, col (letter)}
    <text x={col * 100 + 50} y="-12" text-anchor="middle" class="coord" aria-hidden="true">
      {letter}
    </text>
  {/each}
  {#each cells.slice(0, 10) as row (row)}
    <text x="-20" y={row * 100 + 62} text-anchor="middle" class="coord" aria-hidden="true">
      {row + 1}
    </text>
  {/each}

  {#each cells as cell (cell)}
    {@const x = colOf(cell) * 100}
    {@const y = rowOf(cell) * 100}
    {@const stamp = rug.cells[cell]}
    {@const team = buttons[cell]}
    {@const dim = variant === 'end' && !inSeam.has(cell)}
    <g
      role={isMap ? undefined : 'img'}
      aria-label={isMap ? undefined : label(cell)}
      aria-hidden={isMap ? 'true' : undefined}
    >
      <rect
        x={x + 3}
        y={y + 3}
        width="94"
        height="94"
        rx="12"
        fill={variant === 'end' && inSeam.has(cell) ? '#3B5163' : COLORS.tile}
      />
      {#if stamp === null || stamp === undefined}
        {#if isMap}
          <rect x={x + 3} y={y + 3} width="94" height="94" rx="12" fill="#8A6A2E" />
        {:else}
          <TasselShape x={x + 12} y={y + 12} size={76} />
        {/if}
      {:else}
        {#if !isMap}
          <rect
            x={x + 9}
            y={y + 9}
            width="82"
            height="82"
            rx="8"
            fill="none"
            stroke={COLORS.stitch}
            stroke-width="2.5"
            stroke-dasharray="7 5"
          />
        {/if}
        {#if team !== null && team !== undefined}
          <g class="appear">
            <ButtonShape
              {team}
              x={x + (isMap ? 22 : 10)}
              y={y + (isMap ? 22 : 10)}
              size={isMap ? 56 : 80}
              opacity={dim ? 0.45 : 1}
            />
          </g>
        {:else if !isMap}
          <StampShape {stamp} x={x + 22} y={y + 22} size={56} opacity={dim ? 0.45 : 1} />
        {/if}
      {/if}
      {#if marks[cell] !== undefined}
        <rect
          x={x + 5}
          y={y + 5}
          width="90"
          height="90"
          rx="12"
          fill={COLORS.cream}
          stroke={COLORS.mustard}
          stroke-width="8"
        />
        <text x={x + 50} y={y + 66} text-anchor="middle" class="mark">{marks[cell]}</text>
      {/if}
      {#if cell === last && variant === 'table'}
        <rect
          class="last-ring"
          x={x + 1}
          y={y + 1}
          width="98"
          height="98"
          rx="14"
          fill="none"
          stroke={COLORS.mustard}
          stroke-width="8"
        />
      {/if}
    </g>
  {/each}

  {#if !isMap}
    {#each seams as seam (`${seam.team}-${seam.cells.join('-')}`)}
      {@const from = center(seam.cells[0] ?? 0)}
      {@const to = center(seam.cells[seam.cells.length - 1] ?? 0)}
      <g aria-hidden="true">
        {#each seam.cells as cell (cell)}
          <rect
            x={colOf(cell) * 100 + 4}
            y={rowOf(cell) * 100 + 4}
            width="92"
            height="92"
            rx="12"
            fill="none"
            stroke={COLORS.cream}
            stroke-width="4"
          />
        {/each}
        <line
          x1={from.x}
          y1={from.y}
          x2={to.x}
          y2={to.y}
          stroke={COLORS.background}
          stroke-width="14"
          stroke-linecap="round"
          stroke-opacity="0.45"
        />
        <line
          class="thread"
          x1={from.x}
          y1={from.y}
          x2={to.x}
          y2={to.y}
          stroke={COLORS.cream}
          stroke-width="10"
          stroke-linecap="round"
          stroke-dasharray="22 16"
        />
      </g>
    {/each}
  {/if}
</svg>

<style>
  .rug {
    display: block;
    width: 100%;
    height: 100%;
  }

  .coord {
    fill: #b8c4cc;
    font-family: 'Nunito', system-ui, sans-serif;
    font-weight: 800;
    font-size: 26px;
  }

  /*
   * Animações leves, só de opacidade e do tracejado (funcionam em navegador de TV antigo).
   * Com prefers-reduced-motion, a regra global do app.css as deixa instantâneas.
   */
  .appear {
    animation: appear 0.3s ease-out both;
  }

  .last-ring {
    animation: ring 0.9s ease-out both;
  }

  .thread {
    animation: stitch 1.2s ease-out both;
  }

  @keyframes appear {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes ring {
    0% {
      opacity: 0;
    }
    40% {
      opacity: 1;
    }
    70% {
      opacity: 0.4;
    }
    100% {
      opacity: 1;
    }
  }

  /* o fio "corre" pelos 5 botões, como uma costura sendo feita */
  @keyframes stitch {
    from {
      stroke-dashoffset: 380;
      opacity: 0;
    }
    20% {
      opacity: 1;
    }
    to {
      stroke-dashoffset: 0;
      opacity: 1;
    }
  }

  .mark {
    fill: #1e2a33;
    font-family: 'Fredoka', system-ui, sans-serif;
    font-weight: 600;
    font-size: 46px;
  }
</style>
