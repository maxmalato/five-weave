<script lang="ts">
  import { TEAM_NAME_KEY } from '@five-weave/content'
  import {
    COLUMN_LETTERS,
    colOf,
    coordOf,
    rowOf,
    type CellIndex,
    type RugLayout,
    type SeatView,
  } from '@five-weave/engine'
  import { useI18n } from '../i18n.svelte.ts'
  import Glyph from '../pieces/Glyph.svelte'
  import PhoneHeader from './PhoneHeader.svelte'
  import { regionCells, type Region } from './regions.ts'
  import './phone.css'

  // Agulha ou Tesoura, passo 2: grade 5 × 5 com casas de 60 px (mockup NeedleCell).
  const {
    appName,
    view,
    rug,
    mode,
    region,
    allowed,
    onConfirm,
    onBack,
  }: {
    appName: string
    view: SeatView
    rug: RugLayout
    mode: 'needle' | 'scissors'
    region: Region
    allowed: readonly CellIndex[]
    onConfirm: (cell: CellIndex) => void
    onBack: () => void
  } = $props()
  const { t } = useI18n()
  let chosen = $state<CellIndex | null>(null)
  const me = $derived(view.seats.find((s) => s.id === view.me))
  const allowedSet = $derived(new Set(allowed))
  const cells = $derived(regionCells(region))
  const letters = $derived(COLUMN_LETTERS.slice(region.col0, region.col0 + 5).split(''))

  function cellLabel(cell: CellIndex): string {
    const team = view.buttons[cell]
    const base = coordOf(cell)
    if (rug.cells[cell] === null) return `${base}, ${t('tassel')}`
    if (team !== null && team !== undefined) return `${base}, ${t(TEAM_NAME_KEY[team])}`
    return base
  }
</script>

<main class="phone-screen">
  <PhoneHeader {appName} team={me?.team ?? null} />
  <div>
    <h1>{t(mode === 'needle' ? 'needleStep2' : 'scissorsStep2')}</h1>
    <span class="sub">
      {t(region.name)} · {t('regionRange', { cols: region.cols, rows: region.rows })}
    </span>
  </div>
  <div class="grid-wrap">
    <div class="letters" aria-hidden="true">
      {#each letters as letter (letter)}<span>{letter}</span>{/each}
    </div>
    <div class="rows">
      <div class="numbers" aria-hidden="true">
        {#each [0, 1, 2, 3, 4] as r (r)}<span>{region.row0 + r + 1}</span>{/each}
      </div>
      <div class="grid" role="group" aria-label={t('pickCell')}>
        {#each cells as cell (cell)}
          {@const ok = allowedSet.has(cell)}
          {@const team = view.buttons[cell]}
          <button
            type="button"
            class="cell"
            class:ok
            class:target={ok && mode === 'scissors'}
            class:chosen={chosen === cell}
            disabled={!ok}
            aria-pressed={ok ? chosen === cell : undefined}
            aria-label={cellLabel(cell)}
            onclick={() => (chosen = cell)}
          >
            {#if rug.cells[cell] === null}
              <Glyph piece={{ kind: 'tassel' }} size={32} />
            {:else if team !== null && team !== undefined}
              <Glyph piece={{ kind: 'button', team }} size={36} />
            {:else}
              {coordOf(cell)}
            {/if}
          </button>
        {/each}
      </div>
    </div>
  </div>
  <div class="box">
    <span class="kicker">{t('chosenCell')}</span>
    {#if chosen !== null}
      <strong>
        {t('chosenCellText', {
          cell: coordOf(chosen),
          col: COLUMN_LETTERS.charAt(colOf(chosen)),
          row: rowOf(chosen) + 1,
        })}
      </strong>
    {:else}
      <strong>{t('pickCell')}</strong>
    {/if}
    <span>{t(mode === 'needle' ? 'needleBlocked' : 'scissorsBlocked')}</span>
  </div>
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
      {t(mode === 'needle' ? 'useNeedleAt' : 'cutAt', { cell: coordOf(cell) })}
    </button>
    <p class="note">{t('confirmNote')}</p>
  {/if}
  <button type="button" class="btn" onclick={onBack}>{t('backToRegions')}</button>
</main>

<style>
  .grid-wrap {
    display: flex;
    flex-direction: column;
    gap: 4px;
    align-self: center;
  }

  .letters {
    display: grid;
    grid-template-columns: repeat(5, 60px);
    gap: 6px;
    margin-left: 24px;
    text-align: center;
    font-size: 14px;
    font-weight: 800;
    color: #b8c4cc;
  }

  .rows {
    display: flex;
    gap: 6px;
  }

  .numbers {
    display: grid;
    grid-template-rows: repeat(5, 60px);
    gap: 6px;
    width: 18px;
    align-items: center;
    font-size: 14px;
    font-weight: 800;
    color: #b8c4cc;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(5, 60px);
    grid-template-rows: repeat(5, 60px);
    gap: 6px;
  }

  .cell {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 60px;
    height: 60px;
    padding: 0;
    border-radius: 12px;
    border: 2px dashed #5e7a90;
    background: #2a3945;
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 18px;
    cursor: not-allowed;
  }

  .cell.ok {
    border: 0;
    background: #f4ebdd;
    color: #1e2a33;
    cursor: pointer;
  }

  .cell.target {
    background: #f4ebdd;
    outline: 3px dashed #e8b04a;
    outline-offset: -3px;
  }

  .cell.chosen {
    background: #e8b04a;
    outline: 3px solid #1e2a33;
    outline-offset: -6px;
  }
</style>
