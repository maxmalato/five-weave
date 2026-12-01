<script lang="ts">
  import { appName, type Locale } from '@five-weave/content'
  import type { Component } from 'svelte'
  import Home from './lib/Home.svelte'
  import { I18n, provideI18n } from './lib/i18n.svelte.ts'

  // Rotas por hash. O sandbox só existe em desenvolvimento (import dinâmico eliminado no build).
  const props: { locale: Locale } = $props()
  // O idioma inicial vem do aparelho; depois, a troca é feita no próprio I18n.
  const initialLocale = () => props.locale
  const i18n = provideI18n(new I18n(initialLocale()))
  let hash = $state(typeof location === 'undefined' ? '' : location.hash)
  let Sandbox = $state<Component<{ params: URLSearchParams }> | null>(null)

  $effect(() => {
    const update = () => (hash = location.hash)
    window.addEventListener('hashchange', update)
    return () => {
      window.removeEventListener('hashchange', update)
    }
  })

  const route = $derived(hash.replace(/^#/, '').split('?')[0] ?? '')
  const params = $derived(new URLSearchParams(hash.split('?')[1] ?? ''))

  $effect(() => {
    if (import.meta.env.DEV && route === '/sandbox' && Sandbox === null) {
      void import('./sandbox/Sandbox.svelte').then((module) => {
        Sandbox = module.default
      })
    }
  })

  $effect(() => {
    document.documentElement.lang = i18n.locale
    document.title = appName
  })
</script>

{#if import.meta.env.DEV && route === '/sandbox'}
  {#if Sandbox !== null}
    {#key hash}
      <Sandbox {params} />
    {/key}
  {/if}
{:else}
  <Home
    {appName}
    screen={typeof window === 'undefined' ? { width: 0, height: 0 } : window.screen}
    onCreate={() => {
      if (import.meta.env.DEV) location.hash = '#/sandbox?humans=1'
    }}
    onJoin={() => {
      if (import.meta.env.DEV) location.hash = '#/sandbox?humans=2'
    }}
  />
{/if}
