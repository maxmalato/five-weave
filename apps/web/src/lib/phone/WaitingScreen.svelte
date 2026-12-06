<script lang="ts">
  import { TEAM_NAME_KEY, joinList } from '@five-weave/content'
  import type { SeatView } from '@five-weave/engine'
  import { useI18n } from '../i18n.svelte.ts'
  import { isEmbedded } from '../online/embed.ts'
  import { lastActionText, seatName } from '../labels.ts'
  import Glyph from '../pieces/Glyph.svelte'
  import { TEAM_STYLE } from '../theme.ts'
  import type { LastAction } from '../types.ts'
  import PatchCard from './PatchCard.svelte'
  import PhoneHeader from './PhoneHeader.svelte'
  import './phone.css'

  // Vez de outra pessoa (mockup Waiting): a mão fica visível, mas só se joga na própria vez.
  const { appName, view, last }: { appName: string; view: SeatView; last: LastAction | null } =
    $props()
  const i18n = useI18n()
  // modo online: o tapete está na mesma tela (não há mesa separada)
  const online = isEmbedded()
  const { t } = i18n
  const me = $derived(view.seats.find((s) => s.id === view.me))
  const current = $derived(view.seats.find((s) => s.id === view.current))
  const teams = $derived([...new Set(view.seats.map((s) => s.team))])
  const when = $derived.by(() => {
    const index = view.upcoming.indexOf(view.me)
    if (index === 0) return t(online ? 'waitNextOnline' : 'waitNext')
    if (index > 0 && index <= 3) {
      const before = view.upcoming.slice(0, index).map((id) => seatName(view.seats, id))
      return t(online ? 'waitAfterOnline' : 'waitAfter', { list: joinList(before, i18n.locale) })
    }
    return t(online ? 'waitTurnsOnline' : 'waitTurns', {
      n: index < 0 ? view.upcoming.length : index + 1,
    })
  })
</script>

<main class="phone-screen">
  <PhoneHeader {appName} team={me?.team ?? null} />
  <div class="now">
    <span class="kicker dark">{t('nowPlays')}</span>
    <h1 class="now-name">{current?.nickname ?? ''}</h1>
    {#if current !== undefined}
      <span class="now-team">
        <Glyph piece={{ kind: 'button', team: current.team }} size={24} />
        {t(TEAM_NAME_KEY[current.team])}
      </span>
    {/if}
    <span class="when">{when}</span>
  </div>
  <div>
    <span class="kicker">{t('yourHand')}</span>
    <div class="hand">
      {#each view.legal.patches as patch (patch.patchId)}
        <PatchCard {patch} counts={view.patchCounts} compact />
      {/each}
    </div>
    <p class="think">{t('thinkNote')}</p>
  </div>
  <div class="box">
    <span class="kicker">{t('lastPlay')}</span>
    <strong>
      {last === null
        ? t('noPlayYet')
        : lastActionText(last, view.seats, view.patchCounts, i18n.locale, t)}
    </strong>
  </div>
  <div>
    <span class="kicker">{t('longestTitle')}</span>
    {#each teams as team (team)}
      <div class="run" style="border-left-color: {TEAM_STYLE[team].accent};">
        <Glyph piece={{ kind: 'button', team }} size={24} />
        <span class="run-name">{t(TEAM_NAME_KEY[team])}</span>
        <span class="run-value">{t('longestShort', { n: view.longestRun[team] ?? 0 })}</span>
      </div>
    {/each}
  </div>
  <div class="spacer"></div>
  <p class="note">{t('waitNote')}</p>
</main>

<style>
  .now {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 18px;
    border-radius: 20px;
    background: #f4ebdd;
    color: #2a3945;
  }

  .kicker.dark {
    color: #4a5a66;
  }

  .now-name {
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 32px;
    line-height: 1.1;
  }

  .now-team {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 18px;
    font-weight: 800;
  }

  .when {
    font-size: 16px;
    color: #4a5a66;
  }

  .hand {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 8px;
    margin-top: 8px;
  }

  .think {
    margin: 8px 0 0;
    font-size: 15px;
    color: #dce3e8;
  }

  .run {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-top: 8px;
    padding: 10px 14px;
    border-radius: 14px;
    background: #2a3945;
    border-left: 6px solid;
  }

  .run-name {
    flex: 1;
    font-size: 17px;
  }

  .run-value {
    font-weight: 800;
    color: #e8b04a;
  }
</style>
