<script lang="ts">
  import type { CellIndex, RugLayout, SeatView } from '@five-weave/engine'
  import { useI18n } from '../i18n.svelte.ts'
  import Glyph from '../pieces/Glyph.svelte'
  import PhoneHeader from './PhoneHeader.svelte'
  import { REGIONS, regionCells, type Region } from './regions.ts'
  import './phone.css'

  // Agulha ou Tesoura, passo 1: escolher uma das 4 partes do tapete (mockup NeedleRegion).
  const {
    appName,
    view,
    rug,
    mode,
    allowed,
    onPick,
    onBack,
  }: {
    appName: string
    view: SeatView
    rug: RugLayout
    mode: 'needle' | 'scissors'
    allowed: readonly CellIndex[]
    onPick: (region: Region) => void
    onBack: () => void
  } = $props()
  const { t } = useI18n()
  const me = $derived(view.seats.find((s) => s.id === view.me))
  const allowedSet = $derived(new Set(allowed))
  const count = (region: Region) => regionCells(region).filter((c) => allowedSet.has(c)).length

  function color(cell: CellIndex): string {
    if (rug.cells[cell] === null) return '#8A6A2E'
    if (allowedSet.has(cell)) return mode === 'needle' ? '#F4EBDD' : '#E8B04A'
    return view.buttons[cell] === null ? '#3E505D' : '#6B7C88'
  }
</script>

<main class="phone-screen">
  <PhoneHeader {appName} team={me?.team ?? null} />
  <div class="head">
    <div class="icon"><Glyph piece={{ kind: mode }} size={44} /></div>
    <div>
      <h1>{t(mode === 'needle' ? 'needleStep1' : 'scissorsStep1')}</h1>
      <span class="sub">{t('pickRegion')}</span>
    </div>
  </div>
  <p class="intro">{t(mode === 'needle' ? 'needleIntro' : 'scissorsIntro')}</p>
  <div class="regions">
    {#each REGIONS as region (region.id)}
      {@const n = count(region)}
      <button
        type="button"
        class="region"
        disabled={n === 0}
        onclick={() => {
          onPick(region)
        }}
      >
        <span class="mini" aria-hidden="true">
          {#each regionCells(region) as cell (cell)}
            <span class="dot" style="background: {color(cell)};"></span>
          {/each}
        </span>
        <span class="name">{t(region.name)}</span>
        <span class="range">{t('regionRange', { cols: region.cols, rows: region.rows })}</span>
        <span class="count">
          {n === 0
            ? t('regionNone')
            : n === 1
              ? t(mode === 'needle' ? 'regionFreeOne' : 'regionTargetOne')
              : t(mode === 'needle' ? 'regionFree' : 'regionTargets', { n })}
        </span>
      </button>
    {/each}
  </div>
  <div class="spacer"></div>
  <button type="button" class="btn" onclick={onBack}>{t('backToPatches')}</button>
</main>

<style>
  .head {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 64px;
    height: 64px;
    border-radius: 16px;
    background: #4a3d2c;
  }

  .intro {
    margin: 0;
    font-size: 16px;
    color: #dce3e8;
  }

  .regions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }

  .region {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    min-height: 176px;
    padding: 12px;
    border-radius: 18px;
    border: 2px solid #5e7280;
    background: #2a3945;
    cursor: pointer;
  }

  .region:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .mini {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 2px;
    width: 92px;
    height: 92px;
  }

  .dot {
    border-radius: 2px;
  }

  .name {
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 18px;
    line-height: 1.1;
    text-align: center;
  }

  .range {
    font-size: 13px;
    color: #dce3e8;
  }

  .count {
    font-size: 14px;
    font-weight: 800;
    color: #e8b04a;
  }
</style>
