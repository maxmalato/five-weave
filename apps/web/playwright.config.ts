import { defineConfig, devices } from '@playwright/test'

const isCI = process.env['CI'] !== undefined
// Opcional: caminho de um Chromium já instalado (útil em ambientes sem `playwright install`).
const executablePath = process.env['PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH']
const chromium = {
  ...devices['Desktop Chrome'],
  ...(executablePath === undefined ? {} : { launchOptions: { executablePath } }),
}

/**
 * Dois projetos:
 * - `smoke`: o build de produção (vite preview), sem o sandbox;
 * - `sandbox`: os fluxos do jogo no sandbox de desenvolvimento (servidor do Vite), que só
 *   existe em desenvolvimento.
 */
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
      use: { ...chromium, baseURL: 'http://localhost:4173' },
    },
    {
      name: 'sandbox',
      testMatch: '**/sandbox.e2e.ts',
      use: { ...chromium, baseURL: 'http://localhost:5173' },
    },
  ],
  webServer: [
    {
      command: 'pnpm build && pnpm preview --port 4173 --strictPort',
      url: 'http://localhost:4173',
      reuseExistingServer: !isCI,
      timeout: 120_000,
    },
    {
      command: 'pnpm exec vite --port 5173 --strictPort',
      url: 'http://localhost:5173',
      reuseExistingServer: !isCI,
      timeout: 120_000,
    },
  ],
})
