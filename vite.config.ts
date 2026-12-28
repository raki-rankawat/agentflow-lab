import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss(), {
    name: 'lab-license',
    generateBundle() {
      this.emitFile({ type:'asset', fileName:'LICENSE.txt', source:readFileSync('LICENSE','utf8') })
    },
  }],
  build: { license: { fileName: 'third-party.md' } },
  server: {
    fs: {
      deny: [
        // Vite 8.4.6 defaults. Recheck when upgrading Vite.
        '.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}',
        '.npmrc', '.yarnrc.yml', '**/.git/**',
        '**/local-data/**', '**/*agent-trace*.json', '**/exports/**',
      ],
    },
  },
})
