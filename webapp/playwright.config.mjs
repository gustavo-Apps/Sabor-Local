// Testes E2E no navegador (Playwright). Rodam contra o app local apontando para o Supabase LOCAL.
//
//   npx supabase start            # banco com migrations e seed
//   npx playwright install chromium
//   npm run build
//   npm run test:e2e              # sobe o app (next start) sozinho se ele ainda não estiver no ar
//
// No CI o app já está no ar (next start na porta 3055) e é reaproveitado.
import { defineConfig, devices } from "@playwright/test";

const PORTA = 3055;
const BASE_URL = process.env.E2E_BASE_URL ?? `http://localhost:${PORTA}`;

export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.mjs",
  // Os cenários mexem nos mesmos dados do seed (carrinho e pedidos da mesma loja)
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: "playwright-report" }],
    ["junit", { outputFile: "relatorios/e2e.xml" }],
  ],
  use: {
    baseURL: BASE_URL,
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    // Evidências só quando algo falha
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    // Vídeo precisa do ffmpeg do Playwright: sempre no CI, localmente só com E2E_VIDEO=1
    video: process.env.CI || process.env.E2E_VIDEO ? "retain-on-failure" : "off",
  },
  projects: [
    // E2E_CANAL=msedge usa o Edge instalado na máquina em vez do Chromium baixado pelo Playwright
    { name: "celular", use: { ...devices["Pixel 7"], ...(process.env.E2E_CANAL ? { channel: process.env.E2E_CANAL } : {}) } },
  ],
  webServer: {
    // Build de produção (rode `npm run build` antes): no `next dev` a primeira visita a cada rota compila e estoura o tempo
    command: `npx next start -p ${PORTA}`,
    url: `${BASE_URL}/robots.txt`,
    reuseExistingServer: true,
    timeout: 180_000,
  },
});
