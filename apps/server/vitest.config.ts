import { cloudflareTest } from '@cloudflare/vitest-plugin'
import { defineConfig } from 'vitest/config'

// Os testes do servidor rodam dentro do runtime dos Workers (workerd), com os bindings do
// wrangler.jsonc. Prazos curtos para o bot assumir e jogar.
export default defineConfig({
  plugins: [
    cloudflareTest({
      wrangler: { configPath: `${import.meta.dirname}/wrangler.jsonc` },
      miniflare: { bindings: { TAKEOVER_MS: '300', BOT_STEP_MS: '10' } },
    }),
  ],
  test: {
    name: 'server',
    root: import.meta.dirname,
    include: ['test/**/*.test.ts'],
    // partidas inteiras por WebSocket; na CI, a máquina é mais lenta
    testTimeout: 60_000,
  },
})
