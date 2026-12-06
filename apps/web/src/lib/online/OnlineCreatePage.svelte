<script lang="ts">
  import { untrack } from 'svelte'
  import { useI18n } from '../i18n.svelte.ts'
  import { createRoom } from '../net/api.ts'
  import '../phone/phone.css'

  /**
   * "Criar sala online": cria a sala sem mesa e leva quem criou para a tela de entrar, onde
   * escolhe o nome e entra como anfitrião. Daí em diante, é como qualquer pessoa da sala.
   */
  const { t } = useI18n()
  let failed = $state(false)

  async function create() {
    failed = false
    try {
      const { code } = await createRoom('online')
      location.replace(`#/entrar?mesa=${encodeURIComponent(code)}`)
    } catch {
      failed = true
    }
  }

  $effect(() => {
    untrack(() => {
      void create()
    })
  })
</script>

<main class="phone-screen create" aria-busy={!failed}>
  {#if failed}
    <h1>{t('onlineFailed')}</h1>
    <button
      type="button"
      class="btn primary"
      onclick={() => {
        void create()
      }}
    >
      {t('tryAgain')}
    </button>
    <a class="btn" href="#/">{t('backHome')}</a>
  {:else}
    <h1>{t('onlineOpening')}</h1>
  {/if}
</main>

<style>
  .create {
    max-width: 520px;
    margin: 0 auto;
    justify-content: center;
    min-height: 100vh;
  }
</style>
