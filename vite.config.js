import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// Vercel은 도메인 루트로 서빙하므로 base는 '/'.
// GitHub Pages처럼 하위 경로(/<repo>/)로 서빙하는 호스트를 쓸 경우에만 base 변경이 필요하다.
const base = '/'

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [
    vue(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
})
