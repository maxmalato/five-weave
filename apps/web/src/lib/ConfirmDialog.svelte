<script lang="ts">
  /**
   * Confirmação antes de uma ação que não dá para desfazer (sair, encerrar, fechar a mesa).
   * Diálogo nativo (`<dialog>`): prende o foco, fecha com Esc e devolve o foco a quem abriu.
   * Abra com `bind:open` (true abre; fechar volta para false).
   */
  let {
    open = $bindable(false),
    title,
    text,
    confirmLabel,
    cancelLabel,
    onConfirm,
  }: {
    title: string
    text: string
    confirmLabel: string
    cancelLabel: string
    onConfirm: () => void
    open?: boolean
  } = $props()
  let dialog = $state<HTMLDialogElement | null>(null)
  const titleId = $props.id()

  $effect(() => {
    if (dialog === null) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  })
</script>

<dialog
  bind:this={dialog}
  class="confirm"
  aria-labelledby={titleId}
  onclose={() => {
    open = false
  }}
>
  <h2 id={titleId} class="confirm-title">{title}</h2>
  <p class="confirm-text">{text}</p>
  <button
    type="button"
    class="confirm-yes"
    onclick={() => {
      dialog?.close()
      onConfirm()
    }}
  >
    {confirmLabel}
  </button>
  <button
    type="button"
    class="confirm-no"
    onclick={() => {
      dialog?.close()
    }}
  >
    {cancelLabel}
  </button>
</dialog>

<style>
  .confirm {
    width: 90%;
    max-width: 440px;
    padding: 24px;
    border: 3px solid #e8b04a;
    border-radius: 20px;
    background: #2a3945;
    color: #f4ebdd;
    font-size: 18px;
  }

  .confirm::backdrop {
    background: rgba(14, 20, 25, 0.75);
  }

  .confirm-title {
    margin: 0 0 8px;
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
    font-size: 26px;
  }

  .confirm-text {
    margin: 0 0 20px;
    line-height: 1.4;
  }

  .confirm-yes,
  .confirm-no {
    display: block;
    width: 100%;
    min-height: 56px;
    border-radius: 18px;
    font-weight: 800;
    font-size: 18px;
    cursor: pointer;
  }

  .confirm-yes {
    border: 0;
    background: #d9776f;
    color: #1e2a33;
  }

  .confirm-no {
    margin-top: 12px;
    border: 2px solid #5e7280;
    background: transparent;
    color: #f4ebdd;
  }
</style>
