import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// GitHub Pages는 https://<user>.github.io/<repo>/ 하위 경로로 서빙되므로
// CI(GitHub Actions)에서 빌드할 때만 base를 저장소 이름으로 바꾼다.
// 로컬 `npm run dev` / `npm run preview`는 그대로 '/'를 사용한다.
const base = process.env.GITHUB_ACTIONS ? '/Skala-vue/' : '/'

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
