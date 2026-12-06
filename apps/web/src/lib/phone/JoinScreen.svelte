<script lang="ts">
  import { useI18n } from '../i18n.svelte.ts'
  import HowToPlay from '../HowToPlay.svelte'
  import LogoMark from '../pieces/LogoMark.svelte'
  import { PLAYER_NAME_MAX as NAME_MAX, cleanPlayerName as cleanName } from '@five-weave/content'
  import './phone.css'

  // Entrar na mesa (mockup Join), com nome livre de até 10 caracteres, começando por um
  // apelido sorteado (decisão do ponto 17).
  const {
    appName,
    roomCode,
    joinedCount,
    suggestion,
    error = null,
    online = false,
    onReroll,
    onJoin,
  }: {
    appName: string
    roomCode: string
    joinedCount: number
    suggestion: string
    /** Recusa do servidor (nome repetido ou impróprio, mesa cheia...), já traduzida. */
    error?: string | null
    /** Sala do modo online (o código veio pelo convite, não de uma tela grande). */
    online?: boolean
    onReroll: () => void
    onJoin: (name: string) => void
  } = $props()
  const { t } = useI18n()
  // Começa com a sugestão sorteada; a pessoa pode editar (derivado gravável).
  let name = $derived(suggestion.slice(0, NAME_MAX))
  let touched = $state(false)
  const valid = $derived(cleanName(name) !== null)
  const inputId = $props.id()

  function submit(event: SubmitEvent) {
    event.preventDefault()
    touched = true
    const clean = cleanName(name)
    if (clean !== null) onJoin(clean)
  }
</script>

<main class="phone-screen">
  <form class="contents" onsubmit={submit}>
    <div class="brand">
      <LogoMark size={36} /><span class="app">{appName}</span>
      <span class="howto"><HowToPlay mode="icon" /></span>
    </div>
    <div class="intro">
      <h1>{online ? t('joinTitleOnline') : t('joinTitle')}</h1>
      <span class="code">{roomCode}</span>
      <span class="sub">{t(online ? 'joinCodeHintOnline' : 'joinCodeHint')}</span>
    </div>
    <div class="box">
      <label class="kicker" for={inputId}>{t('joinNameLabel')}</label>
      <input
        id={inputId}
        class="name"
        bind:value={name}
        maxlength={NAME_MAX}
        autocomplete="off"
        spellcheck="false"
        aria-describedby="{inputId}-help"
        aria-invalid={touched && !valid}
        oninput={() => (touched = true)}
      />
      <button type="button" class="btn reroll" onclick={onReroll}>↻ {t('joinReroll')}</button>
      <span id="{inputId}-help" class="help">
        {touched && !valid ? t('joinNameInvalid') : t('joinNameHelp')}
      </span>
    </div>
    {#if error !== null}
      <p class="refused" role="alert">{error}</p>
    {/if}
    <div class="hint">{online ? t('joinHandHintOnline') : t('joinHandHint')}</div>
    <div class="spacer"></div>
    <span class="found">
      ✓ {joinedCount === 0
        ? online
          ? t('joinFoundFirstOnline')
          : t('joinFoundFirst')
        : joinedCount === 1
          ? online
            ? t('joinFoundOneOnline')
            : t('joinFoundOne')
          : online
            ? t('joinFoundOnline', { n: joinedCount })
            : t('joinFound', { n: joinedCount })}
    </span>
    <button type="submit" class="btn primary" disabled={!valid}>
      {online ? t('joinButtonOnline') : t('joinButton')}
    </button>
  </form>
</main>

<style>
  .contents {
    display: contents;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .howto {
    margin-left: auto;
  }

  .app {
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 24px;
  }

  .intro {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .code {
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 38px;
    letter-spacing: 0.1em;
    color: #e8b04a;
    line-height: 1;
  }

  .name {
    min-height: 56px;
    padding: 6px 12px;
    border-radius: 14px;
    border: 2px solid #5e7280;
    background: #1e2a33;
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 30px;
  }

  .name[aria-invalid='true'] {
    border-color: #d9776f;
  }

  .reroll {
    align-self: flex-start;
    min-height: 48px;
  }

  .help {
    font-size: 15px;
    color: #dce3e8;
  }

  .hint {
    padding: 14px 16px;
    border-radius: 16px;
    background: #f4ebdd;
    color: #2a3945;
    font-size: 16px;
  }

  .refused {
    margin: 0;
    padding: 12px 16px;
    border-radius: 14px;
    background: #d9776f;
    color: #1e2a33;
    font-weight: 800;
  }

  .found {
    font-size: 15px;
    color: #b8c4cc;
  }
</style>
