import { defineConfig } from 'vite'
import path from 'path'

// uniapp Vue3 H5 dev server 的 alias 配置
// 项目源码平铺在工程根目录，因此 '@' 指向根目录而非 src/
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.')
    }
  }
})
