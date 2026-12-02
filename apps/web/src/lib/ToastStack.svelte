<script lang="ts">
  import type { Toast } from './types.ts'

  // Avisos curtos (bot assumiu, pessoa voltou, saco reabastecido, mesa saiu do ar…).
  const { toasts, size = 'table' }: { toasts: readonly Toast[]; size?: 'table' | 'phone' } =
    $props()
</script>

<div class="stack {size}" role="status" aria-live="polite">
  {#each toasts as toast (toast.id)}
    <div class="toast {size}">{toast.text}</div>
  {/each}
</div>

<style>
  .stack {
    position: absolute;
    left: 50%;
    bottom: 20px;
    width: 640px;
    margin-left: -320px;
    pointer-events: none;
  }

  .stack.phone {
    position: sticky;
    top: 8px;
    bottom: auto;
    left: auto;
    z-index: 5;
    width: auto;
    height: 0;
    margin: 0 12px;
    overflow: visible;
  }

  .toast {
    margin-top: 8px;
    padding: 12px 18px;
    border-radius: 14px;
    background: #f4ebdd;
    color: #1e2a33;
    font-size: 20px;
    font-weight: 800;
    text-align: center;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35);
    animation: toast-in 0.25s ease-out both;
  }

  @keyframes toast-in {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .toast.phone {
    font-size: 16px;
  }
</style>
