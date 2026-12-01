<script lang="ts">
  import { patchKind, type PatchId, type SeatView } from '@five-weave/engine'
  import { useI18n } from '../i18n.svelte.ts'
  import Glyph from '../pieces/Glyph.svelte'
  import PhoneHeader from './PhoneHeader.svelte'
  import './phone.css'

  // Trocar o retalho sem casa (tela que faltava): confirmação antes de mostrar ao cesto.
  const {
    appName,
    view,
    patchId,
    patchName,
    onConfirm,
    onBack,
  }: {
    appName: string
    view: SeatView
    patchId: PatchId
    patchName: string
    onConfirm: () => void
    onBack: () => void
  } = $props()
  const { t } = useI18n()
  const me = $derived(view.seats.find((s) => s.id === view.me))
  const kind = $derived(patchKind(patchId, view.patchCounts))
</script>

<main class="phone-screen">
  <PhoneHeader {appName} team={me?.team ?? null} />
  <h1>{t('swapTitle')}</h1>
  <div class="art">
    {#if kind?.kind === 'stamp'}
      <Glyph piece={{ kind: 'stamp', stamp: kind.stamp }} size={96} />
    {:else if kind?.kind === 'needle'}
      <Glyph piece={{ kind: 'needle' }} size={96} />
    {:else}
      <Glyph piece={{ kind: 'scissors' }} size={96} />
    {/if}
    <strong>{patchName}</strong>
  </div>
  <p class="text">{t('swapText', { patch: patchName })}</p>
  <div class="spacer"></div>
  <button type="button" class="btn primary" onclick={onConfirm}>
    {t('swapConfirm', { patch: patchName })}
  </button>
  <button type="button" class="btn" onclick={onBack}>{t('back')}</button>
</main>

<style>
  .art {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 18px;
    border: 2px dashed #5e7a90;
    border-radius: 18px;
    background: #2a3945;
    font-size: 20px;
  }

  .text {
    margin: 0;
    font-size: 17px;
    color: #dce3e8;
  }
</style>
