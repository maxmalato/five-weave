<script lang="ts">
  import { messages, type Locale } from '@five-weave/content'

  // Página provisória da Etapa 0. As telas do jogo só começam na Etapa 3.
  const { locale }: { locale: Locale } = $props()
  const t = $derived(messages[locale])
</script>

<main>
  <h1>{t.appName}</h1>
  <p>{t.tagline}</p>
  <p class="note">{t.underConstruction}</p>
</main>

<style>
  /* Tokens da spec, seção 10.1. Sem `gap` em flexbox nem `inset` (navegadores de Smart TV). */
  :global(html),
  :global(body) {
    margin: 0;
    min-height: 100%;
    background: #1e2a33;
    color: #f4ebdd;
    font-family: system-ui, sans-serif;
    font-size: 18px;
    line-height: 1.5;
  }

  main {
    max-width: 40rem;
    margin: 0 auto;
    padding: 3rem 1.5rem;
  }

  h1 {
    margin: 0 0 1rem;
    font-size: 2.5rem;
    line-height: 1.2;
  }

  .note {
    color: #dce3e8;
  }
</style>
