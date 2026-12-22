import { defineConfig } from '@playwright/test'
const live = process.env.NEXUS_LIVE === '1'
export default defineConfig({
  testMatch: live ? ['briefing.spec.ts','blocs.spec.ts','release.spec.ts','guidance.spec.ts','exposure.spec.ts'] : ['briefing.spec.ts','blocs.spec.ts','exposure.spec.ts','guidance.spec.ts','release.spec.ts', 'explorer.spec.ts', 'profile.spec.ts', 'strategic.spec.ts', 'scenario.spec.ts'],
  use: { channel: process.env.NEXUS_CHROME === '1' ? 'chrome' : 'msedge' },
  webServer: live ? undefined : {
    command: process.env.NEXUS_PREVIEW
      ? 'npm exec -- vite preview --host 127.0.0.1 --port 5174 --strictPort --bypass-lock'
      : 'npm run dev -- --host 127.0.0.1 --port 5174 --strictPort',
    url: 'http://127.0.0.1:5174/Supply-Chain-Nexus/',
  },
})
