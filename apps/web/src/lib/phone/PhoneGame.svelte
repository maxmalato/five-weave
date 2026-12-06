<script lang="ts">
  import { TEAM_NAME_KEY } from '@five-weave/content'
  import {
    patchKind,
    type Action,
    type CellIndex,
    type PatchId,
    type RugLayout,
    type SeatView,
  } from '@five-weave/engine'
  import { tick } from 'svelte'
  import { useI18n } from '../i18n.svelte.ts'
  import { patchLabel, seatName } from '../labels.ts'
  import type { LastAction } from '../types.ts'
  import CellChoice from './CellChoice.svelte'
  import HandScreen from './HandScreen.svelte'
  import PhoneEnd from './PhoneEnd.svelte'
  import RegionGrid from './RegionGrid.svelte'
  import RegionPicker from './RegionPicker.svelte'
  import type { Region } from './regions.ts'
  import SwapScreen from './SwapScreen.svelte'
  import WaitingScreen from './WaitingScreen.svelte'

  /**
   * O celular durante a partida. Só desenha a SeatView (a própria mão) e envia ações; as casas
   * possíveis vêm de `view.legal`. Todo passo termina num botão de confirmação.
   */
  const {
    appName,
    view,
    rug,
    last,
    isHost,
    onAction,
    onRematch,
    onSwapTeams,
    onClose,
    onPreview,
  }: {
    appName: string
    view: SeatView
    rug: RugLayout
    last: LastAction | null
    isHost: boolean
    onAction: (action: Action) => void
    onRematch: () => void
    onSwapTeams: () => void
    onClose: () => void
    /** Modo online: as casas do retalho escolhido, para destacar no tapete do próprio aparelho. */
    onPreview?: (cells: readonly CellIndex[]) => void
  } = $props()

  type Step =
    | { kind: 'hand' }
    | { kind: 'cells' }
    | { kind: 'region'; mode: 'needle' | 'scissors' }
    | { kind: 'grid'; mode: 'needle' | 'scissors'; region: Region }
    | { kind: 'swap' }

  const i18n = useI18n()
  const { t } = i18n
  let step = $state<Step>({ kind: 'hand' })
  let selected = $state<PatchId | null>(null)
  const myTurn = $derived(view.status === 'playing' && view.current === view.me)
  const chosen = $derived(view.legal.patches.find((p) => p.patchId === selected))
  const kind = $derived(chosen === undefined ? null : patchKind(chosen.patchId, view.patchCounts))
  const name = $derived(
    chosen === undefined ? '' : patchLabel(chosen.patchId, view.patchCounts, i18n.locale, t),
  )

  // Nova vez (ou mão mudou): volta ao começo. A seleção some se o retalho saiu da mão.
  let lastTurn = -1
  $effect(() => {
    if (view.turn !== lastTurn) {
      lastTurn = view.turn
      step = { kind: 'hand' }
      if (!view.hand.includes(selected ?? -1)) selected = null
      // Vibra na vez da pessoa, só depois do primeiro toque na tela (regra dos navegadores).
      const active =
        typeof navigator !== 'undefined' &&
        'userActivation' in navigator &&
        navigator.userActivation.hasBeenActive
      if (myTurn && active && 'vibrate' in navigator) {
        navigator.vibrate(150)
      }
    }
  })

  const announce = $derived.by(() => {
    if (view.status !== 'playing') return ''
    if (myTurn) return t('yourTurnAnnounce')
    const current = view.seats.find((s) => s.id === view.current)
    return current === undefined
      ? ''
      : t('turnAnnounce', {
          name: seatName(view.seats, current.id),
          team: t(TEAM_NAME_KEY[current.team]),
        })
  })

  // Tela nova (outro passo, a vez, o fim): o foco vai para o título dela, para quem usa teclado
  // ou leitor de tela não ficar perdido no começo da página. Só quando o foco se perdeu (o botão
  // tocado sumiu); nunca tira o foco de outro lugar.
  let root = $state<HTMLDivElement | null>(null)
  const screenKey = $derived(
    view.status === 'finished'
      ? 'end'
      : !myTurn
        ? 'wait'
        : step.kind === 'grid'
          ? `grid-${step.region.id}`
          : step.kind,
  )
  let lastScreen = ''
  $effect(() => {
    const key = screenKey
    if (key === lastScreen) return
    const first = lastScreen === ''
    lastScreen = key
    if (first) return
    void tick().then(() => {
      const lost = document.activeElement === null || document.activeElement === document.body
      const heading = root?.querySelector('h1')
      if (!lost || heading === null || heading === undefined) return
      heading.setAttribute('tabindex', '-1')
      heading.focus()
    })
  })

  $effect(() => {
    onPreview?.(myTurn && chosen !== undefined && !chosen.dead ? chosen.cells : [])
  })

  function play() {
    if (chosen === undefined || chosen.dead || kind === null) return
    if (kind.kind === 'stamp') step = { kind: 'cells' }
    else step = { kind: 'region', mode: kind.kind }
  }

  function confirmCell(cell: CellIndex) {
    if (chosen === undefined || kind === null) return
    const patchId = chosen.patchId
    if (kind.kind === 'stamp') onAction({ type: 'play-stamp', patchId, cell })
    else if (kind.kind === 'needle') onAction({ type: 'play-needle', patchId, cell })
    else onAction({ type: 'cut', patchId, cell })
  }
</script>

<div class="visually-hidden" aria-live="polite">{announce}</div>

<div class="screen" bind:this={root}>
  {#if view.status === 'finished'}
    <PhoneEnd {appName} {view} {isHost} {onRematch} {onSwapTeams} {onClose} />
  {:else if !myTurn}
    <WaitingScreen {appName} {view} {last} />
  {:else if step.kind === 'cells' && chosen !== undefined && kind?.kind === 'stamp'}
    <CellChoice
      {appName}
      {view}
      {rug}
      stamp={kind.stamp}
      patchName={name}
      cells={chosen.cells}
      onConfirm={confirmCell}
      onBack={() => (step = { kind: 'hand' })}
    />
  {:else if step.kind === 'region' && chosen !== undefined}
    {@const mode = step.mode}
    <RegionPicker
      {appName}
      {view}
      {rug}
      {mode}
      allowed={chosen.cells}
      onPick={(region: Region) => {
        step = { kind: 'grid', mode, region }
      }}
      onBack={() => (step = { kind: 'hand' })}
    />
  {:else if step.kind === 'grid' && chosen !== undefined}
    {@const mode = step.mode}
    <RegionGrid
      {appName}
      {view}
      {rug}
      {mode}
      region={step.region}
      allowed={chosen.cells}
      onConfirm={confirmCell}
      onBack={() => (step = { kind: 'region', mode })}
    />
  {:else if step.kind === 'swap' && chosen !== undefined}
    {@const patchId = chosen.patchId}
    <SwapScreen
      {appName}
      {view}
      {patchId}
      patchName={name}
      onConfirm={() => {
        onAction({ type: 'swap', patchId })
        selected = null
        step = { kind: 'hand' }
      }}
      onBack={() => (step = { kind: 'hand' })}
    />
  {:else}
    <HandScreen
      {appName}
      {view}
      {selected}
      onSelect={(patchId: PatchId) => {
        selected = patchId
      }}
      onPlay={play}
      onSwap={() => (step = { kind: 'swap' })}
    />
  {/if}
</div>

<style>
  .screen {
    display: contents;
  }
</style>
