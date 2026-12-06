<script lang="ts">
  import {
    colOf,
    coordOf,
    rowOf,
    COLUMN_LETTERS,
    type CellIndex,
    type RugLayout,
    type SeatView,
    type StampId,
  } from '@five-weave/engine'
  import { useI18n } from '../i18n.svelte.ts'
  import { isEmbedded } from '../online/embed.ts'
  import Glyph from '../pieces/Glyph.svelte'
  import RugBoard from '../pieces/RugBoard.svelte'
  import PhoneHeader from './PhoneHeader.svelte'
  import './phone.css'

  // Escolher a casa do retalho de estampa (mockup CellChoice) e confirmar.
  const {
    appName,
    view,
    rug,
    stamp,
    patchName,
    cells,
    onConfirm,
    onBack,
  }: {
    appName: string
    view: SeatView
    rug: RugLayout
    stamp: StampId
    patchName: string
    cells: readonly CellIndex[]
    onConfirm: (cell: CellIndex) => void
    onBack: () => void
  } = $props()
  const { t } = useI18n()
  const online = isEmbedded()
  let chosen = $state<CellIndex | null>(null)
  const me = $derived(view.seats.find((s) => s.id === view.me))
  const marks = $derived(Object.fromEntries(cells.map((cell, i) => [cell, String(i + 1)])))
</script>

<main class="phone-screen">
  <PhoneHeader {appName} team={me?.team ?? null} />
  <div class="head">
    <div class="stamp-box"><Glyph piece={{ kind: 'stamp', stamp }} size={40} /></div>
    <div>
      <h1>{t('wherePut')}</h1>
      <span class="sub">
        {cells.length === 1
          ? t('stampCellOne', { patch: patchName })
          : t('stampCells', { patch: patchName, n: cells.length })}
      </span>
    </div>
  </div>
  <div class="map"><RugBoard {rug} buttons={view.buttons} variant="map" {marks} /></div>
  {#each cells as cell, i (cell)}
    <button
      type="button"
      class="option"
      class:chosen={chosen === cell}
      aria-pressed={chosen === cell}
      onclick={() => (chosen = cell)}
    >
      <span class="num">{i + 1}</span>
      {t('cellOption', {
        cell: coordOf(cell),
        col: COLUMN_LETTERS.charAt(colOf(cell)),
        row: rowOf(cell) + 1,
      })}
    </button>
  {/each}
  <div class="spacer"></div>
  {#if chosen !== null}
    {@const cell = chosen}
    <button
      type="button"
      class="btn primary"
      onclick={() => {
        onConfirm(cell)
      }}
    >
      {t('confirmPlay', { patch: patchName, cell: coordOf(cell) })}
    </button>
    <p class="note">{t('confirmNote')}</p>
  {/if}
  <button type="button" class="btn" onclick={onBack}>{t('backToPatches')}</button>
  <p class="note">{t(online ? 'boardAfterConfirmOnline' : 'boardAfterConfirm')}</p>
</main>

<style>
  .head {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .stamp-box {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 64px;
    height: 64px;
    border: 2px dashed #5e7a90;
    border-radius: 14px;
    background: #2f4150;
  }

  .map {
    width: 100%;
    max-width: 360px;
    align-self: center;
  }

  .option {
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: 64px;
    padding: 10px 18px;
    border: 3px solid transparent;
    border-radius: 18px;
    background: #e8b04a;
    color: #1e2a33;
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 20px;
    text-align: left;
    cursor: pointer;
  }

  .option.chosen {
    border-color: #f4ebdd;
    outline: 3px solid #f4ebdd;
    outline-offset: 2px;
  }

  .num {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: #1e2a33;
    color: #e8b04a;
  }
</style>
