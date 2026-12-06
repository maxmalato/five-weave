<script lang="ts">
  import type { Action, CellIndex, RugLayout, SeatView } from '@five-weave/engine'
  import { useI18n } from '../i18n.svelte.ts'
  import PhoneGame from '../phone/PhoneGame.svelte'
  import RugBoard from '../pieces/RugBoard.svelte'
  import type { LastAction } from '../types.ts'
  import { setEmbedded } from './embed.ts'
  import OnlineHeader from './OnlineHeader.svelte'

  /**
   * Modo online: cada aparelho é a própria mesa. O tapete (público) e a mão da pessoa (só dela)
   * na mesma tela. Em tela estreita, um embaixo do outro; em tela larga, lado a lado. As casas do
   * retalho escolhido aparecem marcadas (1 e 2) só neste aparelho.
   */
  const {
    appName,
    roomCode,
    view,
    rug,
    last,
    isHost,
    soundOn,
    onToggleSound,
    onAction,
    onRematch,
    onSwapTeams,
    onClose,
  }: {
    appName: string
    roomCode: string
    view: SeatView
    rug: RugLayout
    last: LastAction | null
    isHost: boolean
    soundOn: boolean
    onToggleSound: () => void
    onAction: (action: Action) => void
    onRematch: () => void
    onSwapTeams: () => void
    onClose: () => void
  } = $props()
  setEmbedded()
  const { t } = useI18n()
  const team = $derived(view.seats.find((s) => s.id === view.me)?.team ?? null)
  let preview = $state<readonly CellIndex[]>([])
  const marks = $derived(
    preview.length > 0 && preview.length <= 2
      ? Object.fromEntries(preview.map((cell, i) => [cell, String(i + 1)]))
      : {},
  )
  const lastCell = $derived(
    last !== null && (last.kind === 'placed' || last.kind === 'cut') ? last.cell : null,
  )
</script>

<div class="online">
  <OnlineHeader {appName} {roomCode} {team} {soundOn} {onToggleSound} />
  <div class="online-body">
    <section class="board-wrap" aria-label={t('onlineBoard')}>
      <div class="board-box">
        <div class="board-inner">
          <RugBoard
            {rug}
            buttons={view.buttons}
            seams={view.seams}
            locked={view.locked}
            last={lastCell}
            {marks}
            variant={view.status === 'finished' ? 'end' : 'table'}
          />
        </div>
      </div>
    </section>
    <div class="panel">
      <PhoneGame
        {appName}
        {view}
        {rug}
        {last}
        {isHost}
        {onAction}
        {onRematch}
        {onSwapTeams}
        {onClose}
        onPreview={(cells: readonly CellIndex[]) => {
          preview = cells
        }}
      />
    </div>
  </div>
</div>

<style>
  .online {
    min-height: 100vh;
    background: #1e2a33;
    color: #f4ebdd;
  }

  .board-wrap {
    padding: 4px 12px 0;
  }

  /* quadrado sem aspect-ratio (navegadores de TV antigos) */
  .board-box {
    position: relative;
    width: 100%;
    max-width: 640px;
    margin: 0 auto;
    padding-top: 100%;
  }

  .board-inner {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
  }

  /* telas largas (tablet deitado, notebook, TV): tapete à esquerda, mão à direita */
  @media (min-width: 900px) and (orientation: landscape) {
    /* a página rola inteira (sem painel rolável à parte) e o tapete fica parado no alto */
    .online-body {
      display: flex;
      align-items: flex-start;
    }

    .board-wrap {
      position: sticky;
      top: 0;
      flex: 1;
      min-width: 0;
      padding: 8px 16px 16px;
    }

    .board-box {
      width: calc(100vh - 100px);
      max-width: 100%;
      padding-top: 0;
      height: calc(100vh - 100px);
    }

    .panel {
      flex: none;
      width: 420px;
      min-height: calc(100vh - 72px);
      border-left: 2px solid #2a3945;
    }
  }

  @media (min-width: 1600px) and (orientation: landscape) {
    .panel {
      width: 520px;
    }
  }
</style>
