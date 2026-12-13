import { defineConfig, devices } from '@playwright/test'

// The 3D game is drawn with WebGL. Headless Chromium falls back to a software renderer
// (about 2 frames a second here), so on macOS the tests ask for the real GPU.
const GPU = process.platform === 'darwin' ? ['--use-gl=angle', '--use-angle=metal', '--enable-gpu'] : []

export default defineConfig({
  testDir: './e2e',
  timeout: 120_000,
  use: { baseURL: 'http://localhost:4173', viewport: { width: 1440, height: 900 } },
  webServer: { command: 'npx vite preview --port 4173 --strictPort', port: 4173, reuseExistingServer: true },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, launchOptions: { args: GPU } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], launchOptions: { args: GPU } } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 800 } } },
    // WebKit is omitted: Playwright's WebKit build fails to launch on macOS 14 here (Page.overrideSetting PushAPIEnabled).
  ],
})
