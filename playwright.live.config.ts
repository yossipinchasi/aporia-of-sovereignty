import { defineConfig, devices } from '@playwright/test'
// Runs the same e2e suite against the deployed site: npx playwright test -c playwright.live.config.ts
const GPU = process.platform === 'darwin' ? ['--use-gl=angle', '--use-angle=metal', '--enable-gpu'] : []
export default defineConfig({
  testDir: 'e2e',
  timeout: 180_000,
  use: { baseURL: process.env.LIVE_URL ?? 'https://aporia-of-sovereignty.vercel.app' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 }, launchOptions: { args: GPU } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], launchOptions: { args: GPU } } },
  ],
})
