import { defineConfig } from '@playwright/test'
export default defineConfig({
  testMatch: ['explorer.spec.ts', 'profile.spec.ts', 'strategic.spec.ts', 'scenario.spec.ts'],
  use: { channel: 'msedge' },
  webServer: {
    command: process.env.NEXUS_PREVIEW
      ? 'npm exec -- vite preview --host 127.0.0.1 --port 5174 --strictPort --bypass-lock'
      : 'npm run dev -- --host 127.0.0.1 --port 5174 --strictPort',
    url: 'http://127.0.0.1:5174/Supply-Chain-Nexus/',
  },
})
