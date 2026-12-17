import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.js',
  use: {
    actionTimeout: 6000,
    baseURL: 'http://127.0.0.1:5173',
    channel: 'chrome',
    locale: 'ko-KR',
    viewport: { width: 1440, height: 980 },
  },
  workers: 1,
  reporter: 'list',
})
