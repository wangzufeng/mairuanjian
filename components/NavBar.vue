<template>
  <view class="navbar">
    <view class="navbar-inner">
      <view class="left-tools">
        <!-- 汉堡菜单(移动端) -->
        <view class="menu-btn" @tap="toggleMenu">
          <view class="menu-line"></view>
          <view class="menu-line"></view>
          <view class="menu-line"></view>
        </view>

        <!-- 左侧语言选择器：俄语 / 泰语 / 中文 / 高棉语 -->
        <view class="language-picker" @tap.stop="toggleLanguageMenu">
          <text class="language-icon">文</text>
          <text class="language-current">{{ currentLanguageName }}</text>
          <text class="language-arrow">{{ showLanguageMenu ? '⌃' : '⌄' }}</text>
          <view v-if="showLanguageMenu" class="language-menu" @tap.stop>
            <text class="language-menu-title">{{ tt('nav.language') }}</text>
            <view
              v-for="code in languageCodes"
              :key="code"
              class="language-option"
              :class="{ active: currentLocale === code }"
              @tap="selectLanguage(code)"
            >
              <text class="language-option-name">{{ tt(`commonShop.languageNames.${code}`) }}</text>
              <text v-if="currentLocale === code" class="language-check">✓</text>
            </view>
          </view>
        </view>
      </view>

      <!-- Logo -->
      <view class="logo" @tap="goHome">
        <view class="logo-icon">
          <text class="logo-letter">1</text>
        </view>
        <text class="logo-text">1243.com</text>
      </view>

      <!-- 导航链接(PC端) -->
      <view class="nav-links">
        <text class="nav-link" @tap="handleNav('products')">{{ tt('nav.products') }}</text>
        <text class="nav-link" @tap="handleNav('process')">{{ tt('nav.process') }}</text>
        <text class="nav-link" @tap="handleNav('service')">{{ tt('nav.service') }}</text>
      </view>

      <!-- 购物车按钮 -->
      <view class="cart-btn" @tap="goCart">
        <text class="cart-icon">🛒</text>
        <text class="cart-label">{{ tt('nav.cart') }}</text>
        <view class="cart-badge" v-if="cartCount > 0">
          <text class="badge-text">{{ cartCount }}</text>
        </view>
      </view>

      <!-- 我的 -->
      <view class="mine-btn" @tap="goMine">
        <text class="mine-icon">👤</text>
        <text class="mine-label">{{ tt('mine.title') }}</text>
      </view>

      <!-- 退出登录 -->
      <view class="logout-btn" @tap="handleLogout">
        <text class="logout-icon">⏻</text>
      </view>
    </view>

    <!-- 移动端菜单 -->
    <view class="mobile-menu" v-if="showMenu">
      <text class="mobile-link" @tap="handleNav('products'); toggleMenu()">{{ tt('nav.products') }}</text>
      <text class="mobile-link" @tap="handleNav('process'); toggleMenu()">{{ tt('nav.process') }}</text>
      <text class="mobile-link" @tap="handleNav('service'); toggleMenu()">{{ tt('nav.service') }}</text>
      <text class="mobile-link" @tap="goMine(); toggleMenu()">{{ tt('mine.title') }}</text>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useStore } from '../store/index.js'
import { useShopI18n } from '../common_th_user/shop-i18n.js'

const store = useStore()
const cartCount = computed(() => store.cartCount)
const showMenu = ref(false)
const showLanguageMenu = ref(false)
const languageCodes = ['ru', 'th', 'zh', 'km']
const { tt, currentLocale, switchLocale } = useShopI18n()
const currentLanguageName = computed(() => tt(`commonShop.languageNames.${currentLocale.value}`))

function toggleMenu() {
  showMenu.value = !showMenu.value
}

function toggleLanguageMenu() {
  showLanguageMenu.value = !showLanguageMenu.value
}

function selectLanguage(code) {
  switchLocale(code)
  showLanguageMenu.value = false
}

function getCurrentRoute() {
  try {
    const pages = getCurrentPages()
    if (pages && pages.length > 0) {
      const current = pages[pages.length - 1]
      return current.route || (current.$page && current.$page.route) || ''
    }
  } catch (e) {}
  return ''
}

function scrollToAnchor(anchor) {
  if (!anchor) return
  // #ifdef H5
  const el = document.getElementById(anchor)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return
  }
  // #endif
  uni.pageScrollTo({
    selector: `#${anchor}`,
    duration: 300
  })
}

function handleNav(anchor) {
  const route = getCurrentRoute()
  if (route.includes('pages/index/index')) {
    scrollToAnchor(anchor)
  } else {
    uni.reLaunch({
      url: `/pages/index/index?anchor=${anchor}`
    })
  }
}

function goHome() {
  const route = getCurrentRoute()
  if (route.includes('pages/index/index')) {
    // #ifdef H5
    window.scrollTo({ top: 0, behavior: 'smooth' })
    // #endif
    uni.pageScrollTo({ scrollTop: 0, duration: 300 })
  } else {
    uni.reLaunch({ url: '/pages/index/index' })
  }
}

function goCart() {
  const route = getCurrentRoute()
  if (route.includes('pages/cart/cart')) return
  uni.navigateTo({ url: '/pages/cart/cart' })
}

function goMine() {
  const route = getCurrentRoute()
  if (route.includes('pages/mine/mine')) return
  uni.navigateTo({ url: '/pages/mine/mine' })
}

function handleLogout() {
  uni.showModal({
    title: tt('nav.logoutTitle'),
    content: tt('nav.logoutConfirm'),
    success: (res) => {
      if (!res.confirm) return
      const keys = ['mdm_token', 'user_id', 'zm_user_id', 'order_id', 'platform', 'login_app_mode']
      keys.forEach(k => { try { uni.removeStorageSync(k) } catch (e) {} })
      uni.reLaunch({ url: '/pages/intl_user/logo/logo' })
    }
  })
}
</script>

<style scoped>
.navbar {
  width: 100%;
  background: #F5F5F0;
  position: sticky;
  top: 0;
  z-index: 999;
  border-bottom: 1px solid #E8E8E8;
}

.navbar-inner {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 40rpx;
  height: 120rpx;
  gap: 28rpx;
}

.left-tools {
  display: flex;
  align-items: center;
  gap: 24rpx;
  flex: 0 0 auto;
}

/* 汉堡菜单 */
.menu-btn {
  display: none;
  flex-direction: column;
  justify-content: space-between;
  width: 48rpx;
  height: 36rpx;
  cursor: pointer;
}

.menu-line {
  width: 100%;
  height: 3px;
  background: #1A1A1A;
  border-radius: 2px;
}

/* 语言选择器 */
.language-picker {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8rpx;
  min-width: 132rpx;
  padding: 12rpx 16rpx;
  background: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 10px;
  cursor: pointer;
}

.language-icon {
  font-size: 24rpx;
  color: #1A1A1A;
  font-weight: 700;
}

.language-current {
  flex: 1;
  font-size: 23rpx;
  color: #1A1A1A;
  font-weight: 600;
  white-space: nowrap;
}

.language-arrow {
  font-size: 24rpx;
  color: #666666;
}

.language-menu {
  position: absolute;
  top: calc(100% + 12rpx);
  left: 0;
  width: 220rpx;
  padding: 16rpx;
  background: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  z-index: 1001;
}

.language-menu-title {
  display: block;
  padding: 8rpx 12rpx 14rpx;
  color: #999999;
  font-size: 22rpx;
}

.language-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 12rpx;
  border-radius: 8px;
}

.language-option.active {
  background: #F5F5F0;
}

.language-option-name {
  font-size: 25rpx;
  color: #1A1A1A;
}

.language-check {
  color: #1A1A1A;
  font-weight: 700;
}

/* Logo */
.logo {
  display: flex;
  align-items: center;
  cursor: pointer;
  flex: 0 0 auto;
}

.logo-icon {
  width: 64rpx;
  height: 64rpx;
  background: #1A1A1A;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16rpx;
}

.logo-letter {
  color: #FFFFFF;
  font-size: 32rpx;
  font-weight: 800;
}

.logo-text {
  font-size: 32rpx;
  font-weight: 800;
  color: #1A1A1A;
  letter-spacing: 0;
}

/* 导航链接 */
.nav-links {
  display: flex;
  align-items: center;
  gap: 60rpx;
  flex: 1;
  justify-content: center;
}

.nav-link {
  font-size: 28rpx;
  color: #666666;
  cursor: pointer;
  transition: color 0.2s;
  position: relative;
  white-space: nowrap;
}

.nav-link:hover {
  color: #1A1A1A;
}

/* 购物车按钮 */
.cart-btn {
  display: flex;
  align-items: center;
  background: #1A1A1A;
  color: #FFFFFF;
  padding: 16rpx 32rpx;
  border-radius: 12px;
  cursor: pointer;
  position: relative;
  transition: opacity 0.2s;
  flex: 0 0 auto;
}

.cart-btn:hover {
  opacity: 0.85;
}

.cart-icon {
  font-size: 28rpx;
  margin-right: 8rpx;
}

.cart-label {
  font-size: 26rpx;
  color: #FFFFFF;
  white-space: nowrap;
}

.cart-badge {
  position: absolute;
  top: -12rpx;
  right: -12rpx;
  background: #C8FF3E;
  color: #1A1A1A;
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.badge-text {
  font-size: 22rpx;
  font-weight: 700;
  color: #1A1A1A;
}

/* 移动端菜单 */
.mobile-menu {
  display: none;
  flex-direction: column;
  padding: 20rpx 40rpx 30rpx;
  background: #FFFFFF;
  border-top: 1px solid #E8E8E8;
}

.mobile-link {
  padding: 24rpx 0;
  font-size: 30rpx;
  color: #1A1A1A;
  border-bottom: 1px solid #F0F0F0;
}

/* 响应式 */
@media screen and (max-width: 750px) {
  .navbar {
    width: 100%;
    max-width: 100vw;
    box-sizing: border-box;
  }

  .navbar-inner {
    padding: 16rpx 20rpx;
    height: 100rpx;
    gap: 8rpx;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
  }

  .left-tools {
    gap: 8rpx;
    flex-shrink: 1;
    min-width: 0;
  }

  .menu-btn {
    display: flex;
    flex-shrink: 0;
    width: 40rpx;
  }

  .language-picker {
    min-width: 0;
    max-width: 150rpx;
    padding: 8rpx 10rpx;
    box-sizing: border-box;
    flex-shrink: 1;
  }

  .language-current {
    font-size: 20rpx;
    max-width: 80rpx;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .language-menu {
    left: 0;
  }

  .nav-links {
    display: none;
  }

  .mobile-menu {
    display: flex;
  }

  .logo {
    flex-shrink: 1;
    min-width: 0;
  }

  .logo-icon {
    width: 48rpx;
    height: 48rpx;
    margin-right: 8rpx;
    flex-shrink: 0;
  }

  .logo-text {
    font-size: 26rpx;
    white-space: nowrap;
  }

  .cart-btn {
    padding: 10rpx 16rpx;
    flex-shrink: 0;
  }

  .cart-label {
    display: none;
  }

  .cart-icon {
    margin-right: 0;
  }

  /* 窄屏只留图标，避免导航栏挤压 */
  .mine-btn {
    padding: 10rpx 14rpx;
    flex-shrink: 0;
  }

  .mine-label {
    display: none;
  }

  .mine-icon {
    margin-right: 0;
  }

  .logout-btn {
    width: 48rpx;
    height: 48rpx;
    flex-shrink: 0;
  }
}

@media screen and (min-width: 751px) and (max-width: 1024px) {
  .nav-links {
    gap: 40rpx;
  }

  .language-picker {
    min-width: 112rpx;
  }
}

/* 我的按钮 */
.mine-btn {
  display: flex;
  align-items: center;
  background: #FFFFFF;
  border: 1px solid #E8E8E8;
  padding: 14rpx 24rpx;
  border-radius: 12px;
  cursor: pointer;
  flex: 0 0 auto;
  transition: background 0.2s;
}

.mine-btn:hover {
  background: #F5F5F0;
}

.mine-icon {
  font-size: 26rpx;
  margin-right: 8rpx;
}

.mine-label {
  font-size: 26rpx;
  color: #1A1A1A;
  white-space: nowrap;
}

/* 退出登录按钮 */
.logout-btn {
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #F0F0F0;
  border-radius: 50%;
  cursor: pointer;
  transition: background 0.2s;
  flex-shrink: 0;
}

.logout-btn:hover {
  background: #E0E0E0;
}

.logout-icon {
  font-size: 26rpx;
  color: #666666;
}
</style>
