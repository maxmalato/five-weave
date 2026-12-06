<script lang="ts">
  import { patchKind, type LegalPatch, type PatchCounts } from '@five-weave/engine'
  import { useI18n } from '../i18n.svelte.ts'
  import { patchLabel } from '../labels.ts'
  import Glyph from '../pieces/Glyph.svelte'

  // Retalho da mão. Sem casa: borda tracejada, opacidade menor e o texto "Sem casa livre".
  const {
    patch,
    counts,
    selected = false,
    compact = false,
    onSelect,
  }: {
    patch: LegalPatch
    counts: PatchCounts
    selected?: boolean
    compact?: boolean
    onSelect?: () => void
  } = $props()
  const i18n = useI18n()
  const { t } = i18n
  const kind = $derived(patchKind(patch.patchId, counts))
  const title = $derived(patchLabel(patch.patchId, counts, i18n.locale, t))
  const sub = $derived(
    patch.dead
      ? t('noFreeCell')
      : kind?.kind === 'needle'
        ? t('anyFreeCell')
        : kind?.kind === 'scissors'
          ? t('cutsOne')
          : patch.cells.length === 1
            ? t('cellFreeOne')
            : t('cellsFree', { n: patch.cells.length }),
  )
  const special = $derived(kind?.kind === 'needle' || kind?.kind === 'scissors')
</script>

{#snippet glyph(size: number)}
  {#if kind?.kind === 'stamp'}
    <Glyph piece={{ kind: 'stamp', stamp: kind.stamp }} {size} />
  {:else if kind?.kind === 'needle'}
    <Glyph piece={{ kind: 'needle' }} {size} />
  {:else}
    <Glyph piece={{ kind: 'scissors' }} {size} />
  {/if}
{/snippet}

{#if compact}
  <div class="mini" class:special class:dead={patch.dead} role="img" aria-label="{title}, {sub}">
    {@render glyph(44)}
  </div>
{:else}
  <button
    type="button"
    class="card"
    class:special
    class:dead={patch.dead}
    class:selected
    aria-pressed={selected}
    onclick={() => onSelect?.()}
  >
    <span class="art" class:faded={patch.dead}>{@render glyph(62)}</span>
    <span class="title">{title}</span>
    <span class="card-sub">{sub}</span>
  </button>
{/if}

<style>
  .card {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    height: 148px;
    padding: 10px 6px 8px;
    border-radius: 16px;
    border: 2px dashed #5e7a90;
    background: #2a3945;
    cursor: pointer;
  }

  .card.special {
    background: #4a3d2c;
  }

  /* sem casa livre: só o desenho fica apagado; o texto mantém o contraste (4,5:1) */
  .card.dead {
    background: #24313b;
  }

  /* classe própria: seletor descendente vira :where() no CSS do Svelte */
  .art.faded {
    opacity: 0.45;
  }

  .card.selected {
    border: 3px solid #e8b04a;
    outline: 3px solid #e8b04a;
    outline-offset: 3px;
  }

  .art {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 70px;
  }

  .title {
    font-size: 15px;
    font-weight: 800;
    line-height: 1.1;
    text-align: center;
  }

  .card-sub {
    font-size: 13px;
    line-height: 1.15;
    text-align: center;
    color: #b8c4cc;
  }

  .mini {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 72px;
    border-radius: 12px;
    border: 2px dashed #5e7a90;
    background: #2a3945;
  }

  .mini.special {
    background: #4a3d2c;
  }

  .mini.dead {
    opacity: 0.45;
  }
</style>
