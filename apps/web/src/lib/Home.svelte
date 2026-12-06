<script lang="ts">
  import { ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH, canShowTable } from '@five-weave/kit'
  import { useI18n } from './i18n.svelte.ts'
  import HowToPlay from './HowToPlay.svelte'
  import LogoMark from './pieces/LogoMark.svelte'
  import './phone/phone.css'

  // Tela inicial (que faltava nos mockups): criar mesa (só em tela grande) ou entrar com o
  // código de 6 caracteres. A ligação com o servidor chega na Etapa 4.
  const {
    appName,
    screen,
    onCreate,
    onCreateOnline,
    onJoin,
  }: {
    appName: string
    screen: { width: number; height: number }
    onCreate: () => void
    /** Modo online: cada pessoa joga no próprio aparelho (qualquer tamanho de tela). */
    onCreateOnline?: () => void
    onJoin: (code: string) => void
  } = $props()
  const { t } = useI18n()
  const big = $derived(canShowTable(screen))
  let code = $state('')
  let touched = $state(false)
  const clean = $derived(code.trim().toUpperCase())
  const codePattern = new RegExp(`^[${ROOM_CODE_ALPHABET}]{${String(ROOM_CODE_LENGTH)}}$`)
  const valid = $derived(codePattern.test(clean))
  const inputId = $props.id()

  function submit(event: SubmitEvent) {
    event.preventDefault()
    touched = true
    if (valid) onJoin(clean)
  }
</script>

<main class="phone-screen home">
  <div class="brand">
    <LogoMark size={56} />
    <h1 class="title">{appName}</h1>
    <span class="howto"><HowToPlay mode="auto" /></span>
  </div>
  <p class="sub">{t('tagline')}</p>

  {#if onCreateOnline !== undefined}
    <section class="box home-box">
      <button type="button" class="btn primary" onclick={onCreateOnline}>{t('homeOnline')}</button>
      <span>{t('homeOnlineHint')}</span>
    </section>
  {/if}

  {#if big}
    <section class="box home-box">
      <button type="button" class="btn primary" onclick={onCreate}>{t('homeCreate')}</button>
      <span>{t('homeCreateHint')}</span>
    </section>
  {:else}
    <p class="box home-box notice" role="note">{t('homeTableUnavailable')}</p>
  {/if}

  <form class="box home-box" onsubmit={submit}>
    <h2>{t('homeJoin')}</h2>
    <label for={inputId}>{t('homeCodeLabel')}</label>
    <input
      id={inputId}
      class="code"
      bind:value={code}
      maxlength={ROOM_CODE_LENGTH}
      autocomplete="off"
      autocapitalize="characters"
      spellcheck="false"
      aria-describedby="{inputId}-help"
      aria-invalid={touched && !valid}
    />
    <span id="{inputId}-help" class="help">
      {touched && !valid ? t('homeCodeInvalid') : t('homeJoinHint')}
    </span>
    <button type="submit" class="btn primary">{t('joinButton')}</button>
  </form>
</main>

<style>
  .home {
    max-width: 560px;
    margin: 0 auto;
  }

  /* mais respiro entre textos, campo e botões (o botão principal tem contorno por fora) */
  .box.home-box {
    gap: 12px;
    padding: 20px 18px;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .howto {
    margin-left: auto;
  }

  .title {
    font-size: 34px;
    white-space: nowrap;
  }

  @media (max-width: 400px) {
    .title {
      font-size: 28px;
    }
  }

  h2 {
    margin: 0 0 4px;
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 22px;
  }

  .notice {
    margin: 0;
    background: #f4ebdd;
    color: #2a3945;
  }

  .code {
    min-height: 56px;
    padding: 6px 12px;
    border-radius: 14px;
    border: 2px solid #5e7280;
    background: #1e2a33;
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 32px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  .code[aria-invalid='true'] {
    border-color: #d9776f;
  }

  .help {
    font-size: 15px;
    color: #dce3e8;
  }
</style>
