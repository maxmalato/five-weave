<script lang="ts">
  import { TEAM_NAME_KEY, joinList } from '@five-weave/content'
  import { colOf, coordOf, rowOf, type RugLayout, type TableView } from '@five-weave/engine'
  import { useI18n } from '../i18n.svelte.ts'
  import Glyph from '../pieces/Glyph.svelte'
  import RugBoard from '../pieces/RugBoard.svelte'
  import { TEAM_STYLE } from '../theme.ts'

  // Fim da partida (mockup TableEnd): costura em destaque, classificação e revanche. Também o
  // empate (tela que faltava nos mockups).
  const {
    view,
    rug,
    onRematch,
    onSwapTeams,
    onClose,
  }: {
    view: TableView
    rug: RugLayout
    onRematch?: () => void
    onSwapTeams?: () => void
    onClose?: () => void
  } = $props()
  const i18n = useI18n()
  const { t } = i18n
  const winner = $derived(view.result?.kind === 'win' ? view.result.team : null)
  const seam = $derived(view.seams.find((s) => s.team === winner))
  const teams = $derived([...new Set(view.seats.map((s) => s.team))])
  const ranked = $derived(
    [...teams].sort((a, b) =>
      a === winner ? -1 : b === winner ? 1 : (view.longestRun[b] ?? 0) - (view.longestRun[a] ?? 0),
    ),
  )
  const summary = $derived.by(() => {
    if (winner === null || seam === undefined) return ''
    const [a = 0, b = 0] = seam.cells
    const dr = rowOf(b) - rowOf(a)
    const dc = colOf(b) - colOf(a)
    const direction =
      dr === 0 ? 'directionHorizontal' : dc === 0 ? 'directionVertical' : 'directionDiagonal'
    const names = view.seats.filter((s) => s.team === winner).map((s) => s.nickname)
    return t(names.length === 1 ? 'seamSummaryOne' : 'seamSummary', {
      names: joinList(names, i18n.locale),
      direction: t(direction),
      from: coordOf(seam.cells[0] ?? 0),
      to: coordOf(seam.cells[seam.cells.length - 1] ?? 0),
    })
  })
</script>

<main class="end">
  <section class="info" aria-live="polite">
    <span class="kicker">{t('gameOver')}</span>
    {#if winner !== null}
      <div class="headline">
        <Glyph piece={{ kind: 'button', team: winner }} size={76} />
        <h1>{t('teamWon', { team: t(TEAM_NAME_KEY[winner]) })}</h1>
      </div>
      <p class="summary">{summary}</p>
    {:else}
      <div class="headline"><h1>{t('drawTitle')}</h1></div>
      <p class="summary">{t('drawText')}</p>
    {/if}

    {#each ranked as team (team)}
      <div class="rank" style="border-left-color: {TEAM_STYLE[team].accent};">
        <Glyph piece={{ kind: 'button', team }} size={28} />
        <span class="rank-name">{t(TEAM_NAME_KEY[team])}</span>
        <span class="rank-result" class:won={team === winner}>
          {team === winner ? t('resultWon') : t('longestRun', { n: view.longestRun[team] ?? 0 })}
        </span>
      </div>
    {/each}

    <div class="actions">
      <button type="button" class="end-btn primary" onclick={() => onRematch?.()}>
        {t('rematch')}
      </button>
      <button type="button" class="end-btn secondary" onclick={() => onSwapTeams?.()}>
        {t('swapTeams')}
      </button>
      <button type="button" class="end-btn secondary" onclick={() => onClose?.()}>
        {t('closeTable')}
      </button>
    </div>
    <p class="note">{t('endNote')}</p>
  </section>
  <div class="board">
    <RugBoard {rug} buttons={view.buttons} seams={view.seams} variant="end" />
  </div>
</main>

<style>
  .end {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 1280px;
    height: 720px;
    padding: 32px 48px;
    background: #1e2a33;
  }

  .info {
    flex: 1;
    min-width: 0;
    margin-right: 36px;
  }

  .kicker {
    display: block;
    margin-bottom: 14px;
    font-size: 20px;
    font-weight: 800;
    letter-spacing: 0.1em;
    color: #e8b04a;
  }

  .headline {
    display: flex;
    align-items: center;
    margin-bottom: 12px;
  }

  h1 {
    margin: 0 0 0 18px;
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 52px;
    line-height: 1.02;
  }

  .summary {
    margin: 0 0 16px;
    font-size: 22px;
    line-height: 1.3;
    color: #dce3e8;
  }

  .rank {
    display: flex;
    align-items: center;
    margin-bottom: 10px;
    padding: 10px 18px;
    border-radius: 16px;
    background: #2a3945;
    border-left: 8px solid;
  }

  .rank-name {
    flex: 1;
    margin-left: 14px;
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 24px;
  }

  .rank-result {
    font-size: 20px;
    font-weight: 800;
    color: #dce3e8;
  }

  .rank-result.won {
    color: #e8b04a;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    margin-top: 8px;
  }

  .end-btn {
    min-height: 56px;
    margin: 0 12px 12px 0;
    padding: 8px 22px;
    border-radius: 16px;
    cursor: pointer;
  }

  .primary {
    border: 0;
    background: #e8b04a;
    color: #1e2a33;
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 22px;
    outline: 3px solid #f4ebdd;
    outline-offset: 3px;
  }

  .secondary {
    border: 2px solid #5e7280;
    background: transparent;
    font-weight: 800;
    font-size: 20px;
  }

  .note {
    margin: 0;
    font-size: 15px;
    color: #b8c4cc;
  }

  .board {
    flex: none;
    width: 600px;
    height: 600px;
  }
</style>
