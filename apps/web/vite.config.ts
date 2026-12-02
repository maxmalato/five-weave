import { appName } from '@five-weave/content'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

/** Põe o `appName` no `<title>` do index.html, para o nome do jogo viver só no i18n. */
function appNameTitle(): Plugin {
  return {
    name: 'five-weave:app-name-title',
    transformIndexHtml: (html) => html.replace('%APP_NAME%', appName),
  }
}

export default defineConfig({
  plugins: [
    svelte(),
    appNameTitle(),
    // PWA: instalável, com ícones e o app guardado no aparelho. O jogo precisa de internet
    // (as salas ficam no servidor): a API nunca vem do cache. O registro é um script pequeno,
    // que não faz nada em navegadores sem service worker (Smart TV antiga).
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script',
      includeAssets: ['favicon.svg', 'favicon-32.png'],
      manifest: {
        name: appName,
        short_name: appName,
        description:
          'Jogo de alinhar 5 botões: a TV é o tapete e cada celular é a mão. Line up 5 buttons: the TV is the rug, each phone is a hand.',
        lang: 'pt-BR',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#1E2A33',
        theme_color: '#1E2A33',
        icons: [
          { src: 'logo-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'logo-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'logo-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,webmanifest}'],
        // só as fontes dos alfabetos usados (latino); as outras não são baixadas
        globIgnores: ['**/*-{cyrillic,cyrillic-ext,greek,greek-ext,hebrew,vietnamese}-*.woff2'],
        navigateFallback: 'index.html',
        // as salas nunca vêm do cache: precisam do servidor
        navigateFallbackDenylist: [/^\/api\//],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
      },
    }),
  ],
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
