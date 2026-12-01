import { appName } from '@five-weave/content'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig, type Plugin } from 'vite'

/** Põe o `appName` no `<title>` do index.html, para o nome provisório viver só no i18n. */
function appNameTitle(): Plugin {
  return {
    name: 'five-weave:app-name-title',
    transformIndexHtml: (html) => html.replace('%APP_NAME%', appName),
  }
}

export default defineConfig({
  plugins: [svelte(), appNameTitle()],
  build: {
    // Alvo conservador por causa dos navegadores de Smart TV (spec, seção 2). Testar em TV
    // real na Etapa 5.
    target: 'es2017',
  },
})
