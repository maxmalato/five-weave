import { defineConfig, devices } from '@playwright/test'

const isCI = process.env['CI'] !== undefined
// Opcional: caminho de um Chromium já instalado (útil em ambientes sem `playwright install`).
const executablePath = process.env['PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH']
const chromium = {
  ...devices['Desktop Chrome'],
  ...(executablePath === undefined ? {} : { launchOptions: { executablePath } }),
}

/**
 * Três projetos:
 * - `smoke`: o build de produção servido pelo Worker local (sem o sandbox);
 * - `online`: salas de verdade (mesa e celulares em navegadores separados) no Worker local;
 * - `sandbox`: os fluxos do jogo no sandbox de desenvolvimento (servidor do Vite).
 *
 * O Worker local (`wrangler dev`) serve o site (apps/web/dist) e a API no mesmo endereço, como
 * em produção, com prazos curtos: o bot assume 1,5 s depois de a pessoa cair na vez dela.
 */
const WORKER = 'http://127.0.0.1:8788'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { trace: 'off' },
  projects: [
    {
      name: 'smoke',
      testMatch: '**/smoke.e2e.ts',
      use: { ...chromium, baseURL: WORKER },
    },
    {
      name: 'online',
      testMatch: '**/online.e2e.ts',
      use: { ...chromium, baseURL: WORKER },
    },
    {
      name: 'sandbox',
      testMatch: '**/sandbox.e2e.ts',
      use: { ...chromium, baseURL: 'http://localhost:5173' },
    },
  ],
  webServer: [
    {
      command:
        'pnpm build && pnpm --filter @five-weave/server exec wrangler dev --port 8788 ' +
        '--ip 127.0.0.1 --var TAKEOVER_MS:1500 --var BOT_STEP_MS:60 --persist-to .wrangler/e2e',
      url: `${WORKER}/api/health`,
      reuseExistingServer: !isCI,
      env: { WRANGLER_SEND_METRICS: 'false' },
      timeout: 180_000,
    },
    {
      command: 'pnpm exec vite --port 5173 --strictPort',
      url: 'http://localhost:5173',
      reuseExistingServer: !isCI,
      timeout: 120_000,
    },
  ],
})
