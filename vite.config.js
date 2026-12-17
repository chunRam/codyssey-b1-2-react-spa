import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode, command, isPreview }) => {
  if (command === 'build' && mode !== 'demo' && !isPreview) {
    const env = loadEnv(mode, process.cwd())
    const missing = ['API_KEY', 'PROJECT_ID', 'AUTH_DOMAIN', 'APP_ID'].filter(
      (key) => !env['VITE_FIREBASE_' + key]?.trim(),
    )
    if (missing.length || env.VITE_FIREBASE_PROJECT_ID.startsWith('demo-'))
      throw new Error(
        '운영 Firebase 설정을 확인하세요. 로컬 검증에는 npm run build:demo 를 사용하세요.',
      )
  }
  return {
    server: {
      fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.local/**', '**/*.log'] },
    },
    plugins: [react()],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('/node_modules/@firebase/')) return 'firebase'
            if (id.includes('/node_modules/react-dom/')) return 'react'
          },
        },
      },
    },
  }
})
