<script lang="ts">
  import { appName, type Locale } from '@five-weave/content'
  import { onDestroy } from 'svelte'
  import { I18n, provideI18n } from '../lib/i18n.svelte.ts'
  import TableEnd from '../lib/table/TableEnd.svelte'
  import TableFrame from '../lib/table/TableFrame.svelte'
  import TableGame from '../lib/table/TableGame.svelte'
  import TableLobby from '../lib/table/TableLobby.svelte'
  import ToastStack from '../lib/ToastStack.svelte'
  import OnlinePanel from './OnlinePanel.svelte'
  import PhonePanel from './PhonePanel.svelte'
  import { PRESETS, type Preset } from './presets.ts'
  import { Sandbox } from './sandbox.svelte.ts'

  /**
   * Sandbox de desenvolvimento (não é parte do produto): a mesa e os celulares lado a lado,
   * ligados ao motor em memória, sem servidor. Parâmetros no endereço:
   * #/sandbox?sizes=2-2-1&humans=2&seed=1&locale=pt-BR&preset=win&only=table|s1&delay=600
   */
  const props: { params: URLSearchParams } = $props()
  // Lido uma vez de propósito: o App recria o sandbox quando o endereço muda ({#key}).
  const initialParams = () => props.params
  const params = initialParams()

  const sizes = (params.get('sizes') ?? '1-1-1').split('-').map(Number) as [number, number, number]
  const humans = Number(params.get('humans') ?? '1')
  const seed = Number(params.get('seed') ?? '1')
  const presetParam = params.get('preset')
  const preset = PRESETS.includes(presetParam as Preset) ? (presetParam as Preset) : null
  const only = params.get('only')
  const autoplay = params.get('autoplay') === 'win'
  const i18n = provideI18n(new I18n(params.get('locale') === 'en' ? 'en' : 'pt-BR'))
  const sandbox = new Sandbox(
    { sizes, humans, seed, preset, autoplay, botDelay: Number(params.get('delay') ?? '700') },
    () => i18n.locale,
  )
  onDestroy(() => {
    sandbox.dispose()
  })

  const humanSeats = $derived(sandbox.seats.filter((s) => s.kind === 'human'))
  const tableView = $derived(sandbox.game === null ? null : sandbox.tableView())
  const origin = typeof location === 'undefined' ? 'https://example.com' : location.origin
  const joinUrl = $derived(`${origin}/#/entrar?mesa=${sandbox.roomCode}`)
  const shortUrl = $derived(`${origin.replace(/^https?:\/\//, '')}/entrar`)

  function setLocale(locale: Locale) {
    i18n.locale = locale
  }
</script>

{#snippet table()}
  <div class="table-area">
    <TableFrame>
      {#if sandbox.phase === 'lobby' || tableView === null}
        <TableLobby
          {appName}
          roomCode={sandbox.roomCode}
          {joinUrl}
          {shortUrl}
          seats={sandbox.seats}
          teams={['plum', 'ivory', 'graphite']}
          ready={sandbox.ready}
          pending={sandbox.pending}
        />
      {:else if tableView.status === 'finished'}
        <TableEnd
          view={tableView}
          rug={sandbox.rug}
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
      {:else}
        <TableGame
          view={tableView}
          rug={sandbox.rug}
          roomCode={sandbox.roomCode}
          {appName}
          last={sandbox.last}
        />
      {/if}
      <ToastStack toasts={sandbox.toasts} />
    </TableFrame>
  </div>
{/snippet}

{#if only === 'table'}
  <div class="only-table" data-testid="table">{@render table()}</div>
{:else if only !== null}
  {@const seat = sandbox.seats.find((s) => s.id === only)}
  <div class="only-phone">
    {#if seat !== undefined}
      {#if params.get('mode') === 'online'}
        <OnlinePanel {sandbox} {seat} {appName} />
      {:else}
        <PhonePanel {sandbox} {seat} {appName} />
      {/if}
    {/if}
  </div>
{:else}
  <div class="sandbox">
    <header class="controls">
      <strong>Sandbox de desenvolvimento</strong>
      <span>
        Linhas {sizes.join('-')} · {humans} pessoa(s) · semente {seed}{preset
          ? ` · cenário ${preset}`
          : ''}
      </span>
      <button
        type="button"
        onclick={() => {
          setLocale(i18n.locale === 'pt-BR' ? 'en' : 'pt-BR')
        }}
      >
        Idioma: {i18n.locale}
      </button>
      <span class="presets">
        {#each PRESETS as p (p)}
          <a href="#/sandbox?sizes={sizes.join('-')}&humans={humans}&seed={seed}&preset={p}">{p}</a>
        {/each}
      </span>
    </header>
    <section class="area" data-testid="table">
      <h2 class="visually-hidden">Mesa</h2>
      {@render table()}
    </section>
    <section class="phones">
      <h2 class="visually-hidden">Celulares</h2>
      {#each humanSeats as seat (seat.id)}
        <div class="phone-wrap" data-testid="phone-{seat.id}">
          <div class="phone-bar">
            <span>{seat.name || seat.id}</span>
            {#if sandbox.phase === 'game'}
              {#if sandbox.away.includes(seat.id)}
                <button
                  type="button"
                  onclick={() => {
                    sandbox.reconnect(seat.id)
                  }}
                >
                  Voltar
                </button>
              {:else}
                <button
                  type="button"
                  onclick={() => {
                    sandbox.disconnect(seat.id)
                  }}
                >
                  Desconectar
                </button>
              {/if}
            {/if}
          </div>
          <div class="phone-screen-box"><PhonePanel {sandbox} {seat} {appName} scroll /></div>
        </div>
      {/each}
    </section>
  </div>
{/if}

<style>
  .sandbox {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 16px;
    min-height: 100vh;
    background: #121a20;
  }

  .controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    color: #dce3e8;
  }

  .controls button,
  .phone-bar button {
    min-height: 44px;
    padding: 6px 12px;
    border-radius: 10px;
    border: 2px solid #5e7280;
    background: #2a3945;
    cursor: pointer;
  }

  .presets a {
    margin-right: 10px;
    color: #e8b04a;
  }

  .area {
    width: 100%;
    max-width: 1280px;
  }

  .table-area {
    position: relative;
    width: 100%;
    height: 0;
    padding-bottom: 56.25%;
  }

  .table-area > :global(.frame) {
    position: absolute;
    top: 0;
    left: 0;
  }

  .phones {
    display: flex;
    gap: 16px;
    overflow-x: auto;
  }

  .phone-wrap {
    flex: none;
    width: 390px;
  }

  .phone-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 6px;
    color: #dce3e8;
  }

  .phone-screen-box {
    height: 844px;
    border: 2px solid #3e505d;
    border-radius: 24px;
    overflow: hidden;
  }

  .only-table {
    width: 100vw;
    height: 100vh;
  }

  .only-table .table-area {
    height: 100vh;
    padding-bottom: 0;
  }

  .only-phone {
    width: 100%;
    min-height: 100vh;
  }
</style>
