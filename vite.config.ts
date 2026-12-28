import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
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
