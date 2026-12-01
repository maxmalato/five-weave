<script lang="ts">
  import type { Action, SeatId, TeamId } from '@five-weave/engine'
  import JoinScreen from '../lib/phone/JoinScreen.svelte'
  import PhoneGame from '../lib/phone/PhoneGame.svelte'
  import PhoneLobby from '../lib/phone/PhoneLobby.svelte'
  import ToastStack from '../lib/ToastStack.svelte'
  import type { LobbySeat } from '../lib/types.ts'
  import type { Sandbox } from './sandbox.svelte.ts'

  // Um celular do sandbox: recebe só a visão do próprio assento.
  const {
    sandbox,
    seat,
    appName,
    scroll = false,
  }: { sandbox: Sandbox; seat: LobbySeat; appName: string; scroll?: boolean } = $props()
  const teams = ['plum', 'ivory', 'graphite'] as const
  const view = $derived(sandbox.game === null ? null : sandbox.seatView(seat.id))
  const onAction = (action: Action) => {
    sandbox.act(seat.id, action)
  }
</script>

<div class="phone" class:scroll data-seat={seat.id}>
  <ToastStack toasts={sandbox.toasts} size="phone" />
  {#if !seat.joined}
    <JoinScreen
      {appName}
      roomCode={sandbox.roomCode}
      joinedCount={sandbox.seats.filter((s) => s.joined && s.kind === 'human').length}
      suggestion={sandbox.suggestions[seat.id] ?? ''}
      onReroll={() => {
        sandbox.reroll(seat.id)
      }}
      onJoin={(name: string) => {
        sandbox.join(seat.id, name)
      }}
    />
  {:else if sandbox.phase === 'lobby' || view === null}
    <PhoneLobby
      {appName}
      me={seat}
      seats={sandbox.seats}
      {teams}
      ready={sandbox.ready}
      pending={sandbox.pending}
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
    <PhoneGame
      {appName}
      {view}
      rug={sandbox.rug}
      last={sandbox.last}
      isHost={seat.host}
      {onAction}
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
</div>

<style>
  .phone {
    position: relative;
    width: 100%;
    min-height: 100%;
    background: #1e2a33;
  }

  /* Só no sandbox lado a lado: cada celular rola por dentro do seu quadro. */
  .phone.scroll {
    height: 100%;
    overflow-y: auto;
  }
</style>
