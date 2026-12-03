<script lang="ts">
  import type { MessageKey } from '@five-weave/content'
  import { useI18n } from './i18n.svelte.ts'

  /**
   * "Como jogar": um botão que abre as regras em leitura fácil num diálogo nativo (`<dialog>`:
   * prende o foco, fecha com Esc e devolve o foco ao botão; funciona em navegador de TV antigo).
   * - `icon`: só "?" com borda amarela (celular);
   * - `text`: botão "Como jogar" (telas grandes);
   * - `auto`: "?" em telas estreitas e "Como jogar" nas outras.
   */
  const { mode = 'auto' }: { mode?: 'icon' | 'text' | 'auto' } = $props()
  const { t } = useI18n()
  let dialog = $state<HTMLDialogElement | null>(null)
  let heading = $state<HTMLHeadingElement | null>(null)
  const titleId = $props.id()

  const SECTIONS: readonly (readonly [MessageKey, MessageKey])[] = [
    ['howGoalTitle', 'howGoal'],
    ['howTeamsTitle', 'howTeams'],
    ['howTurnTitle', 'howTurn'],
    ['howSpecialTitle', 'howSpecial'],
    ['howDeadTitle', 'howDead'],
    ['howTasselTitle', 'howTassel'],
    ['howSecretTitle', 'howSecret'],
    ['howDrawTitle', 'howDraw'],
  ]

  // Abre no começo do texto: o foco vai para o título (não para o "Fechar", lá embaixo).
  function open() {
    if (dialog === null) return
    dialog.showModal()
    dialog.scrollTop = 0
    heading?.focus()
  }
</script>

<button
  type="button"
  class="help-btn help-{mode}"
  aria-label={t('howToPlay')}
  aria-haspopup="dialog"
  onclick={open}
>
  <span class="help-q" aria-hidden="true">?</span>
  {#if mode !== 'icon'}
    <span class="help-label" class:help-label-auto={mode === 'auto'} aria-hidden="true">
      {t('howToPlay')}
    </span>
  {/if}
</button>

<dialog bind:this={dialog} class="how" aria-labelledby={titleId}>
  <div class="how-head">
    <h2 id={titleId} class="how-title" tabindex="-1" bind:this={heading}>{t('howToPlay')}</h2>
  </div>
  {#each SECTIONS as [title, text] (title)}
    <section class="how-section">
      <h3 class="how-sub">{t(title)}</h3>
      <p class="how-text">{t(text)}</p>
    </section>
  {/each}
  <form method="dialog" class="how-foot">
    <button type="submit" class="how-close">{t('howToPlayClose')}</button>
  </form>
</dialog>

<style>
  .help-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 48px;
    min-height: 48px;
    padding: 0 16px;
    border-radius: 24px;
    border: 3px solid #e8b04a;
    background: #1e2a33;
    color: #f4ebdd;
    font-weight: 800;
    font-size: 18px;
    cursor: pointer;
  }

  .help-q {
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 24px;
    line-height: 1;
    color: #e8b04a;
  }

  .help-label {
    margin-left: 8px;
    white-space: nowrap;
  }

  /* celular: só o "?" num círculo com borda amarela */
  .help-icon {
    width: 48px;
    padding: 0;
  }

  @media (max-width: 599px) {
    .help-auto {
      width: 48px;
      padding: 0;
    }

    .help-label-auto {
      display: none;
    }
  }

  .how {
    width: 90%;
    max-width: 640px;
    max-height: 85vh;
    padding: 0;
    border: 3px solid #e8b04a;
    border-radius: 20px;
    background: #2a3945;
    color: #f4ebdd;
    font-size: 18px;
    line-height: 1.4;
  }

  .how::backdrop {
    background: rgba(14, 20, 25, 0.75);
  }

  .how-head {
    padding: 20px 24px 4px;
  }

  .how-title {
    margin: 0;
    outline: none;
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 28px;
  }

  .how-section {
    padding: 8px 24px;
  }

  .how-sub {
    margin: 0 0 2px;
    font-size: 18px;
    font-weight: 800;
    color: #e8b04a;
  }

  .how-text {
    margin: 0;
  }

  .how-foot {
    padding: 12px 24px 20px;
  }

  .how-close {
    width: 100%;
    min-height: 56px;
    border: 0;
    border-radius: 18px;
    background: #e8b04a;
    color: #1e2a33;
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 21px;
    cursor: pointer;
  }
</style>
