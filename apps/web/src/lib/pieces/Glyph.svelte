<script lang="ts">
  import type { StampId, TeamId } from '@five-weave/engine'
  import ButtonShape from './ButtonShape.svelte'
  import StampShape from './StampShape.svelte'
  import TasselShape from './TasselShape.svelte'

  // Uma peça solta (fora do tapete), num SVG próprio. Decorativa: o texto ao lado dá o nome.
  type Piece =
    | { kind: 'stamp'; stamp: StampId }
    | { kind: 'button'; team: TeamId }
    | { kind: 'tassel' }
    | { kind: 'needle' }
    | { kind: 'scissors' }
  const { piece, size = 24 }: { piece: Piece; size?: number } = $props()
</script>

<svg
  class="glyph"
  width={size}
  height={size}
  viewBox="0 0 100 100"
  aria-hidden="true"
  focusable="false"
>
  {#if piece.kind === 'stamp'}
    <StampShape stamp={piece.stamp} />
  {:else if piece.kind === 'button'}
    <ButtonShape team={piece.team} />
  {:else if piece.kind === 'tassel'}
    <TasselShape background="transparent" />
  {:else if piece.kind === 'needle'}
    <g transform="scale(4.1667)">
      <path
        d="M4.5 19.5L18 6"
        fill="none"
        stroke="#F4EBDD"
        stroke-width="2.2"
        stroke-linecap="round"
      />
      <ellipse
        cx="18"
        cy="6"
        rx="1.3"
        ry="3"
        transform="rotate(45 18 6)"
        fill="#E8B04A"
        stroke="#F4EBDD"
        stroke-width="1.4"
      />
      <path
        d="M5 19c2-.5 4 1 6 0"
        fill="none"
        stroke="#D9776F"
        stroke-width="1.6"
        stroke-linecap="round"
      />
    </g>
  {:else}
    <g transform="scale(4.1667)">
      <circle cx="6" cy="18" r="2.6" fill="none" stroke="#F4EBDD" stroke-width="2" />
      <circle cx="18" cy="18" r="2.6" fill="none" stroke="#F4EBDD" stroke-width="2" />
      <path
        d="M7.6 16L17 4M16.4 16L7 4"
        fill="none"
        stroke="#F4EBDD"
        stroke-width="2.2"
        stroke-linecap="round"
      />
    </g>
  {/if}
</svg>

<style>
  .glyph {
    display: block;
    flex: none;
  }
</style>
