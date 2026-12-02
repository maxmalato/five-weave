import { defineConfig } from 'vitest/config'

/** Um projeto do Vitest por pacote; os testes ficam em `test/` de cada um. */
const project = (name: string, dir: string) => ({
  extends: true as const,
  test: { name, include: [`${dir}/test/**/*.test.ts`] },
})

export default defineConfig({
  test: {
    // Os testes de propriedade jogam partidas inteiras; na CI, a máquina é mais lenta.
    testTimeout: 30_000,
    projects: [
      project('engine', 'packages/engine'),
      project('content', 'packages/content'),
      project('protocol', 'packages/protocol'),
      project('kit', 'packages/kit'),
      project('bots', 'packages/bots'),
      project('sim', 'packages/sim'),
      project('web', 'apps/web'),
      // O servidor roda no workerd, com a configuração própria (plugin da Cloudflare).
      'apps/server/vitest.config.ts',
    ],
  },
})
