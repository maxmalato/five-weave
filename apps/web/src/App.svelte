<script lang="ts">
  import { appName, type Locale } from '@five-weave/content'
  import { normalizeRoomCode } from '@five-weave/kit'
  import type { Component } from 'svelte'
  import Home from './lib/Home.svelte'
  import { I18n, provideI18n } from './lib/i18n.svelte.ts'

  // Rotas por hash: #/mesa (tela da mesa), #/entrar?mesa=CÓDIGO (jogador) e o início. O
  // endereço curto /entrar (digitado no celular) também abre a tela de entrar. O sandbox só
  // existe em desenvolvimento (import dinâmico eliminado no build).
  const props: { locale: Locale } = $props()
  // O idioma inicial vem do aparelho; depois, a troca é feita no próprio I18n.
  const initialLocale = () => props.locale
  const i18n = provideI18n(new I18n(initialLocale()))
  let hash = $state(typeof location === 'undefined' ? '' : location.hash)
  let Sandbox = $state<Component<{ params: URLSearchParams }> | null>(null)
  // Mesa e celular em pedaços separados: o celular não baixa o código da mesa (e vice-versa).
  let TablePage = $state<Component<{ appName: string }> | null>(null)
  let PhonePage = $state<Component<{ appName: string; code: string }> | null>(null)
  let OnlineCreatePage = $state<Component | null>(null)

  $effect(() => {
    const update = () => (hash = location.hash)
    window.addEventListener('hashchange', update)
    return () => {
      window.removeEventListener('hashchange', update)
    }
  })

  const shortPath =
    typeof location !== 'undefined' && location.pathname.replace(/\/$/, '') === '/entrar'
  const route = $derived(
    hash.length > 1 ? (hash.replace(/^#/, '').split('?')[0] ?? '') : shortPath ? '/entrar' : '',
  )
  const params = $derived(
    new URLSearchParams(hash.length > 1 ? (hash.split('?')[1] ?? '') : location.search),
  )
  const joinCode = $derived(
    route === '/entrar' ? normalizeRoomCode(params.get('mesa') ?? '') : null,
  )

  $effect(() => {
    if (route === '/mesa' && TablePage === null) {
      void import('./lib/TablePage.svelte').then((module) => {
        TablePage = module.default
      })
    }
    if (route === '/online' && OnlineCreatePage === null) {
      void import('./lib/online/OnlineCreatePage.svelte').then((module) => {
        OnlineCreatePage = module.default
      })
    }
    if (joinCode !== null && PhonePage === null) {
      void import('./lib/PhonePage.svelte').then((module) => {
        PhonePage = module.default
      })
    }
  })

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
{:else if route === '/online'}
  {#if OnlineCreatePage !== null}<OnlineCreatePage />{/if}
{:else if route === '/mesa'}
  {#if TablePage !== null}<TablePage {appName} />{/if}
{:else if joinCode !== null}
  {#if PhonePage !== null}
    {#key joinCode}
      <PhonePage {appName} code={joinCode} />
    {/key}
  {/if}
{:else}
  <Home
    {appName}
    screen={typeof window === 'undefined' ? { width: 0, height: 0 } : window.screen}
    onCreate={() => {
      location.hash = '#/mesa'
    }}
    onCreateOnline={() => {
      location.hash = '#/online'
    }}
    onJoin={(code: string) => {
      location.hash = `#/entrar?mesa=${code}`
    }}
  />
{/if}
