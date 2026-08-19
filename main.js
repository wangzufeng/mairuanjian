import { createSSRApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
// 租久久（海外用户端）独立 i18n，通过 $thu 在页面内调用
import { t as thuTranslate } from './i18n_th_user.js'

export function createApp() {
  const app = createSSRApp(App)
  const pinia = createPinia()
  app.use(pinia)
  app.config.globalProperties.$thu = thuTranslate
  return { app }
}
