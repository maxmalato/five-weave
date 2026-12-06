<script lang="ts">
  import type { Action, SeatId, TeamId } from '@five-weave/engine'
  import OnlineGame from '../lib/online/OnlineGame.svelte'
  import OnlineLobby from '../lib/online/OnlineLobby.svelte'
  import type { LobbySeat } from '../lib/types.ts'
  import type { Sandbox } from './sandbox.svelte.ts'

  // Um aparelho no modo online, no sandbox: tapete + mão do próprio assento.
  const { sandbox, seat, appName }: { sandbox: Sandbox; seat: LobbySeat; appName: string } =
    $props()
  let soundOn = $state(true)
  const view = $derived(sandbox.game === null ? null : sandbox.seatView(seat.id))
  const joinUrl = $derived(
    `${typeof location === 'undefined' ? 'https://example.com' : location.origin}/#/entrar?mesa=${sandbox.roomCode}`,
  )
</script>

{#if sandbox.phase === 'lobby' || view === null}
  <OnlineLobby
    {appName}
    roomCode={sandbox.roomCode}
    {joinUrl}
    me={seat}
    seats={sandbox.seats.filter((s) => s.joined)}
    ready={sandbox.ready}
    {soundOn}
    onToggleSound={() => (soundOn = !soundOn)}
    onMove={(id: SeatId, team: TeamId) => {
      sandbox.move(id, team)
    }}
    onAddBot={(team: TeamId) => {
      sandbox.addBot(team)
    }}
    onRemoveBot={(id: SeatId) => {
      sandbox.removeBot(id)
    }}
    onStart={() => {
      sandbox.start()
    }}
  />
{:else}
  <OnlineGame
    {appName}
    roomCode={sandbox.roomCode}
    {view}
    rug={sandbox.rug}
    last={sandbox.last}
    isHost={seat.host}
    {soundOn}
    onToggleSound={() => (soundOn = !soundOn)}
    onAction={(action: Action) => {
      sandbox.act(seat.id, action)
    }}
    onRematch={() => {
      sandbox.rematch()
    }}
    onSwapTeams={() => {
      sandbox.rematch(true)
    }}
    onClose={() => {
      sandbox.close()
    }}
  />
{/if}
