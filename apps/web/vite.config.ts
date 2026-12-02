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
  // Salas: /api (HTTP e WebSocket) vai para o Worker local (`pnpm --filter @five-weave/server
  // dev`, porta 8787). Em produção, o próprio Worker serve o site e a API no mesmo endereço.
  server: { proxy: { '/api': { target: 'http://localhost:8787', ws: true } } },
  preview: { proxy: { '/api': { target: 'http://localhost:8787', ws: true } } },
  build: {
    // Alvo conservador por causa dos navegadores de Smart TV (spec, seção 2). Testar em TV
    // real na Etapa 5.
    target: 'es2017',
  },
})
