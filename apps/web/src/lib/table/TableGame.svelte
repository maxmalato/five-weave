<script lang="ts">
  import { TEAM_NAME_KEY, joinList } from '@five-weave/content'
  import { coordOf, patchKind, type RugLayout, type TableView } from '@five-weave/engine'
  import { useI18n } from '../i18n.svelte.ts'
  import { lastActionText, seatName } from '../labels.ts'
  import Glyph from '../pieces/Glyph.svelte'
  import LogoMark from '../pieces/LogoMark.svelte'
  import RugBoard from '../pieces/RugBoard.svelte'
  import type { LastAction } from '../types.ts'
  import TeamCard from './TeamCard.svelte'

  // Mesa em jogo (mockup TableGame). Só desenha a TableView: nenhuma mão, nenhuma prévia.
  const {
    view,
    rug,
    roomCode,
    appName,
    last,
  }: {
    view: TableView
    rug: RugLayout
    roomCode: string
    appName: string
    last: LastAction | null
  } = $props()

  const i18n = useI18n()
  const { t } = i18n
  const teams = $derived([...new Set(view.seats.map((s) => s.team))])
  const currentSeat = $derived(view.seats.find((s) => s.id === view.current))
  const basket = $derived(view.basket.slice(-3).reverse())
  const lastCell = $derived(
    last !== null && last.kind !== 'swapped' && last.kind !== 'skipped' ? last.cell : null,
  )
  const lastTeam = $derived(
    last?.kind === 'placed' ? last.team : last?.kind === 'cut' ? last.victim : null,
  )
</script>

<main class="table">
  <h1 class="visually-hidden">{appName} · {roomCode}</h1>
  <aside class="left" aria-label={t('teamsTitle')}>
    <div class="brand">
      <span class="logo"><LogoMark size={28} /><span class="app">{appName}</span></span>
      <span class="code">{roomCode}</span>
    </div>

    <div class="now" aria-live="polite">
      <span class="kicker dark">{t('nowPlays')}</span>
      <span class="now-name">{currentSeat?.nickname ?? ''}</span>
      {#if currentSeat !== undefined}
        <span class="now-team">
          <Glyph piece={{ kind: 'button', team: currentSeat.team }} size={22} />
          <span class="after-glyph">{t(TEAM_NAME_KEY[currentSeat.team])}</span>
        </span>
      {/if}
    </div>

    <div class="kicker teams-title">{t('teamsTitle')}</div>
    {#each teams as team (team)}
      <TeamCard
        {team}
        members={joinList(
          view.seats.filter((s) => s.team === team).map((s) => s.nickname),
          i18n.locale,
        )}
        longest={view.longestRun[team] ?? 0}
      />
    {/each}
    <div class="spacer"></div>
    <p class="note">{t('secretNote')}</p>
  </aside>

  <div class="board">
    <RugBoard
      {rug}
      buttons={view.buttons}
      seams={view.seams}
      locked={view.locked}
      last={lastCell}
    />
  </div>

  <aside class="right" aria-label={t('lastPlay')}>
    <div class="card last" aria-live="polite">
      <span class="kicker mustard">{t('lastPlay')}</span>
      {#if last === null}
        <span class="last-text">{t('noPlayYet')}</span>
      {:else}
        <span class="last-text">
          {lastActionText(last, view.seats, view.patchCounts, i18n.locale, t)}
        </span>
        {#if lastTeam !== null}
          <span class="last-team">
            <Glyph piece={{ kind: 'button', team: lastTeam }} size={22} />
            <span class="after-glyph">{t(TEAM_NAME_KEY[lastTeam])}</span>
          </span>
        {/if}
        <span class="visually-hidden">{seatName(view.seats, last.seat)}</span>
      {/if}
    </div>

    <div class="card">
      <span class="kicker">{t('basketTitle')}</span>
      {#if basket.length === 0}
        <span class="sub">{t('basketEmpty')}</span>
      {:else}
        <div class="basket">
          {#each basket as patchId (patchId)}
            {@const kind = patchKind(patchId, view.patchCounts)}
            <div class="tile">
              {#if kind?.kind === 'stamp'}
                <Glyph piece={{ kind: 'stamp', stamp: kind.stamp }} size={40} />
              {:else if kind?.kind === 'needle'}
                <Glyph piece={{ kind: 'needle' }} size={40} />
              {:else}
                <Glyph piece={{ kind: 'scissors' }} size={40} />
              {/if}
            </div>
          {/each}
        </div>
      {/if}
      <span class="sub">{t('basketNote')}</span>
    </div>

    <div class="card bag">
      <span class="kicker">{t('bagTitle')}</span>
      <span class="bag-count">{t('bagCount', { n: view.bagCount })}</span>
    </div>

    <div class="card tassel">
      <Glyph piece={{ kind: 'tassel' }} size={36} />
      <span class="sub after-glyph tassel-note">{t('tasselNote')}</span>
    </div>
    {#if lastCell !== null}
      <span class="visually-hidden">{coordOf(lastCell)}</span>
    {/if}
  </aside>
</main>

<style>
  .table {
    display: flex;
    justify-content: space-between;
    width: 1280px;
    height: 720px;
    padding: 24px;
    background: #1e2a33;
  }

  .left,
  .right {
    flex: none;
    width: 260px;
    display: flex;
    flex-direction: column;
  }

  .board {
    flex: none;
    width: 672px;
    height: 672px;
  }

  .brand {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
  }

  .logo {
    display: flex;
    align-items: center;
  }

  .app {
    margin-left: 8px;
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 20px;
    white-space: nowrap;
  }

  .code {
    font-size: 15px;
    font-weight: 800;
    letter-spacing: 0.06em;
    color: #e8b04a;
  }

  .now {
    display: flex;
    flex-direction: column;
    background: #f4ebdd;
    color: #2a3945;
    border-radius: 18px;
    padding: 14px 16px;
    margin-bottom: 12px;
  }

  .now-name {
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 26px;
    line-height: 1.1;
    margin: 4px 0;
  }

  .now-team,
  .last-team {
    display: flex;
    align-items: center;
    font-size: 18px;
    font-weight: 800;
  }

  .after-glyph {
    margin-left: 8px;
  }

  .kicker {
    display: block;
    font-size: 15px;
    font-weight: 800;
    letter-spacing: 0.08em;
    color: #b8c4cc;
  }

  .kicker.dark {
    color: #4a5a66;
  }

  .kicker.mustard {
    color: #e8b04a;
  }

  .teams-title {
    margin-bottom: 10px;
  }

  .spacer {
    flex: 1;
  }

  .note {
    margin: 0;
    font-size: 15px;
    line-height: 1.35;
    color: #b8c4cc;
  }

  .card {
    background: #2a3945;
    border-radius: 18px;
    padding: 14px 16px;
    margin-bottom: 12px;
  }

  .card.last {
    border: 3px solid #e8b04a;
  }

  .last-text {
    display: block;
    margin: 6px 0;
    font-size: 20px;
    line-height: 1.25;
    font-weight: 800;
  }

  .last-team {
    font-size: 16px;
    color: #dce3e8;
  }

  .basket {
    display: flex;
    margin: 10px 0;
  }

  .tile {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 64px;
    height: 64px;
    margin-right: 10px;
    background: #2f4150;
    border: 1.5px dashed #4e6578;
    border-radius: 8px;
  }

  .sub {
    display: block;
    font-size: 16px;
    color: #dce3e8;
  }

  .bag {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
  }

  .bag-count {
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 28px;
  }

  .tassel {
    display: flex;
    align-items: center;
  }

  .tassel-note {
    margin-left: 12px;
  }
</style>
