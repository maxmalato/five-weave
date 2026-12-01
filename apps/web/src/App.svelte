<script lang="ts">
  import { appName, type Locale } from '@five-weave/content'
  import Home from './lib/Home.svelte'
  import { I18n, provideI18n } from './lib/i18n.svelte.ts'

  // Tela inicial. Mesa e celular ligados ao servidor chegam na Etapa 4.
  const props: { locale: Locale } = $props()
  // O idioma inicial vem do aparelho; depois, a troca é feita no próprio I18n.
  const initialLocale = () => props.locale
  const i18n = provideI18n(new I18n(initialLocale()))

  $effect(() => {
    document.documentElement.lang = i18n.locale
    document.title = appName
  })
</script>

<Home
  {appName}
  screen={typeof window === 'undefined' ? { width: 0, height: 0 } : window.screen}
  onCreate={() => undefined}
  onJoin={() => undefined}
/>
