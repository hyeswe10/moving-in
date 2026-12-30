import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // GitHub Pages처럼 하위 주소에 올려도 파일을 찾도록 상대 경로를 쓴다
  base: './',
  plugins: [react()],
  // 잘게 나뉜 한글 폰트가 CSS에 박히지 않고, 쓰는 글자만 내려받게 한다
  build: { assetsInlineLimit: 0 },
})
