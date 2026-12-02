<script lang="ts">
  import { joinList } from '@five-weave/content'
  import { coordOf, patchKind, type PatchId, type SeatView } from '@five-weave/engine'
  import { useI18n } from '../i18n.svelte.ts'
  import { patchLabel, seatName } from '../labels.ts'
  import PatchCard from './PatchCard.svelte'
  import PhoneHeader from './PhoneHeader.svelte'
  import './phone.css'

  // Minha vez: escolher um retalho (mockup Hand). A mão pode ter de 3 a 14 retalhos.
  const {
    appName,
    view,
    selected,
    onSelect,
    onPlay,
    onSwap,
  }: {
    appName: string
    view: SeatView
    selected: PatchId | null
    onSelect: (patchId: PatchId) => void
    onPlay: () => void
    onSwap: () => void
  } = $props()
  const i18n = useI18n()
  const { t } = i18n
  const me = $derived(view.seats.find((s) => s.id === view.me))
  const chosen = $derived(view.legal.patches.find((p) => p.patchId === selected))
  const kind = $derived(chosen === undefined ? null : patchKind(chosen.patchId, view.patchCounts))
  const label = $derived(
    chosen === undefined ? '' : patchLabel(chosen.patchId, view.patchCounts, i18n.locale, t),
  )
  const playText = $derived(
    chosen === undefined
      ? t('pickFirst')
      : kind?.kind === 'stamp'
        ? t('playPatch', { patch: label })
        : t('usePatch', { patch: label }),
  )
  const canSwapChosen = $derived(view.legal.canSwap && chosen?.dead === true)
</script>

<main class="phone-screen">
  <PhoneHeader {appName} team={me?.team ?? null} />
  <div>
    <h1>{t('yourTurn', { name: seatName(view.seats, view.me) })}</h1>
    <span class="sub">{t('pickPatch')}</span>
  </div>
  <div class="hand" role="group" aria-label={t('yourHand')}>
    {#each view.legal.patches as patch (patch.patchId)}
      <PatchCard
        {patch}
        counts={view.patchCounts}
        selected={patch.patchId === selected}
        onSelect={() => {
          onSelect(patch.patchId)
        }}
      />
    {/each}
  </div>
  {#if chosen !== undefined}
    <div class="box" aria-live="polite">
      <span class="kicker">{t('chosen')}</span>
      <strong>{label}</strong>
      <span>
        {#if chosen.dead}{t('chosenDead')}
        {:else if kind?.kind === 'needle'}{t('chosenNeedle')}
        {:else if kind?.kind === 'scissors'}{t('chosenScissors')}
        {:else}{t('chosenCells', { cells: joinList(chosen.cells.map(coordOf), i18n.locale) })}{/if}
      </span>
    </div>
  {/if}
  <div class="spacer"></div>
  <button
    type="button"
    class="btn primary"
    disabled={chosen === undefined || chosen.dead}
    onclick={onPlay}
  >
    {playText}
  </button>
  {#if view.legal.canSwap}
    <button type="button" class="btn" disabled={!canSwapChosen} onclick={onSwap}>
      {t('swapButton')}
    </button>
  {:else if view.swapped}
    <p class="note">{t('swapUsed')}</p>
  {/if}
</main>

<style>
  /*
   * Os retalhos ocupam a largura toda, em colunas iguais: 3 por linha num celular de 375 px,
   * 2 nos menores, mais em tablet. Sem sobra de espaço só de um lado.
   */
  .hand {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
    gap: 10px;
  }
</style>
