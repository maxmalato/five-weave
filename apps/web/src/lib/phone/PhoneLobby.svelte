<script lang="ts">
  import { TEAM_NAME_KEY } from '@five-weave/content'
  import type { SeatId, TeamId } from '@five-weave/engine'
  import { useI18n } from '../i18n.svelte.ts'
  import { isEmbedded } from '../online/embed.ts'
  import Glyph from '../pieces/Glyph.svelte'
  import type { LobbySeat } from '../types.ts'
  import PhoneHeader from './PhoneHeader.svelte'
  import './phone.css'

  // Lobby no celular (tela que faltava): a pessoa vê a própria linha; o anfitrião monta as
  // linhas, adiciona ou tira bots e começa a partida.
  const {
    appName,
    me,
    seats,
    teams,
    ready,
    pending = 0,
    onMove,
    onAddBot,
    onRemoveBot,
    onRename,
    onStart,
  }: {
    appName: string
    me: LobbySeat
    seats: readonly LobbySeat[]
    teams: readonly TeamId[]
    ready: boolean
    pending?: number
    onMove: (seat: SeatId, team: TeamId) => void
    onAddBot: (team: TeamId) => void
    onRemoveBot: (seat: SeatId) => void
    /** Anfitrião troca um nome impróprio por um apelido sorteado (regras, seção 13). */
    onRename?: (seat: SeatId) => void
    onStart: () => void
  } = $props()
  const { t } = useI18n()
  const online = isEmbedded()
  const next = (team: TeamId) => teams[(teams.indexOf(team) + 1) % teams.length] ?? team
</script>

<main class="phone-screen">
  <PhoneHeader {appName} team={me.team} />
  <h1>{me.name}</h1>
  <span class="sub">
    {ready
      ? t(online ? 'lobbyReadyOnline' : 'lobbyReady', {
          name: seats.find((s) => s.host)?.name ?? '',
        })
      : pending > 0
        ? pending === 1
          ? t('lobbyWaitingOne')
          : t('lobbyWaiting', { n: pending })
        : t(online ? 'lobbyNeedTeamsOnline' : 'lobbyNeedTeams')}
  </span>
  {#each teams as team (team)}
    <section class="box">
      <span class="team">
        <Glyph piece={{ kind: 'button', team }} size={22} />{t(TEAM_NAME_KEY[team])}
      </span>
      {#each seats.filter((s) => s.team === team && s.joined) as seat (seat.id)}
        <div class="seat">
          <span class="seat-name">
            {seat.name}{seat.kind === 'bot' ? ` · ${t('lobbyBot')}` : ''}{seat.away === true
              ? ` · ${t('lobbyAway')}`
              : ''}
          </span>
          {#if me.host}
            <button
              type="button"
              class="btn small"
              aria-label={t('lobbyMove', {
                name: seat.name,
                team: t(TEAM_NAME_KEY[next(seat.team)]),
              })}
              onclick={() => {
                onMove(seat.id, next(seat.team))
              }}
            >
              ⇄
            </button>
            {#if onRename !== undefined && seat.kind === 'human' && seat.id !== me.id}
              <button
                type="button"
                class="btn small"
                aria-label={t('lobbyRename', { name: seat.name })}
                onclick={() => {
                  onRename(seat.id)
                }}
              >
                ✎
              </button>
            {/if}
            {#if seat.kind === 'bot' || seat.away === true}
              <button
                type="button"
                class="btn small"
                aria-label={t('lobbyRemove', { name: seat.name })}
                onclick={() => {
                  onRemoveBot(seat.id)
                }}
              >
                −
              </button>
            {/if}
          {/if}
        </div>
      {/each}
      {#if me.host}
        <button
          type="button"
          class="btn"
          onclick={() => {
            onAddBot(team)
          }}
        >
          + {t('lobbyAddBot')}
        </button>
      {/if}
    </section>
  {/each}
  <div class="spacer"></div>
  {#if me.host}
    <button type="button" class="btn primary" disabled={!ready} onclick={onStart}>
      {t('lobbyStart')}
    </button>
  {/if}
</main>

<style>
  .team {
    display: flex;
    align-items: center;
    gap: 8px;
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 20px;
  }

  .seat {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 48px;
  }

  .seat-name {
    flex: 1;
    font-size: 17px;
  }

  .btn.small {
    min-width: 48px;
    min-height: 48px;
    padding: 0;
  }
</style>
