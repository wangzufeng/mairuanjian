import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'
import path from 'path'

// uniapp Vue3 H5：必须挂上 uni()，否则 Vite 会把 .vue 当 JS 解析
// 项目源码平铺在工程根目录，因此 '@' 指向根目录而非 src/
export default defineConfig({
  plugins: [uni()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.')
    }
  }
})
