<script lang="ts">
  import { TEAM_NAME_KEY } from '@five-weave/content'
  import type { SeatView } from '@five-weave/engine'
  import { useI18n } from '../i18n.svelte.ts'
  import Glyph from '../pieces/Glyph.svelte'
  import PhoneHeader from './PhoneHeader.svelte'
  import './phone.css'

  // Fim da partida no celular: resultado e, para o anfitrião, revanche ou encerrar.
  const {
    appName,
    view,
    isHost,
    onRematch,
    onSwapTeams,
    onClose,
  }: {
    appName: string
    view: SeatView
    isHost: boolean
    onRematch: () => void
    onSwapTeams: () => void
    onClose: () => void
  } = $props()
  const { t } = useI18n()
  const me = $derived(view.seats.find((s) => s.id === view.me))
  const winner = $derived(view.result?.kind === 'win' ? view.result.team : null)
</script>

<main class="phone-screen">
  <PhoneHeader {appName} team={me?.team ?? null} />
  <span class="kicker">{t('gameOver')}</span>
  <div class="result" aria-live="polite">
    {#if winner !== null}
      <Glyph piece={{ kind: 'button', team: winner }} size={72} />
      <h1>
        {winner === me?.team ? t('endYouWon') : t('endTeamWon', { team: t(TEAM_NAME_KEY[winner]) })}
      </h1>
    {:else}
      <h1>{t('endDraw')}</h1>
    {/if}
  </div>
  <div class="spacer"></div>
  {#if isHost}
    <button type="button" class="btn primary" onclick={onRematch}>{t('rematch')}</button>
    <button type="button" class="btn" onclick={onSwapTeams}>{t('swapTeams')}</button>
    <button type="button" class="btn" onclick={onClose}>{t('closeTable')}</button>
  {:else}
    <p class="note">{t('endWaitHost')}</p>
  {/if}
</main>

<style>
  .result {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
    padding: 24px;
    border-radius: 20px;
    background: #2a3945;
    text-align: center;
  }
</style>
