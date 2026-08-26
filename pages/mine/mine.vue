<template>
  <view class="page">
    <TopBanner />
    <NavBar />

    <view class="mine-inner">
      <!-- 仅在有实际下单且未过期时展示 -->
      <view v-if="hasActiveWriterLicense" class="app-entry-card" @tap="goWriterApp">
        <view class="app-entry-main">
          <view class="app-entry-icon-wrap">
            <text class="app-entry-icon-letter">FW</text>
          </view>
          <view class="app-entry-info">
            <view class="app-entry-title-row">
              <text class="app-entry-title">{{ tt('mine.writerAppTitle') }}</text>
              <view class="app-entry-tag-pill">
                <view class="app-tag-dot"></view>
                <text class="app-tag-text">{{ licenseTagText }}</text>
              </view>
            </view>
            <text class="app-entry-desc">{{ tt('mine.writerAppDesc') }}</text>
            <view class="app-entry-expire-row" v-if="writerLicenseInfo.remainingDays > 0">
              <text class="app-expire-badge">⏱️ {{ tt('mine.writerAppExpireBadge', { days: writerLicenseInfo.remainingDays, date: writerLicenseInfo.expireDateStr }) }}</text>
            </view>
          </view>
        </view>
        <view class="app-entry-action">
          <text class="app-entry-btn-text">{{ tt('mine.writerAppBtn') }}</text>
        </view>
      </view>

      <!-- ===== 未登录 ===== -->
      <view v-if="!isLoggedIn" class="guest-card">
        <view class="guest-avatar">
          <text class="guest-avatar-text">?</text>
        </view>
        <text class="guest-title">{{ tt('mine.notLoggedIn') }}</text>
        <text class="guest-desc">{{ tt('mine.notLoggedInDesc') }}</text>
        <view class="btn-primary" @tap="goLogin">
          <text class="btn-text-white">{{ tt('mine.goLogin') }} →</text>
        </view>
      </view>

      <!-- ===== 已登录 ===== -->
      <block v-else>
        <!-- 用户信息卡（暂时隐藏） -->
        <view v-if="false" class="profile-card">
          <view class="profile-head">
            <view class="avatar">
              <text class="avatar-text">{{ avatarText }}</text>
            </view>
            <view class="profile-meta">
              <text class="profile-name">{{ displayName }}</text>
              <text class="profile-sub">{{ tt('mine.userId') }}：{{ userId || '-' }}</text>
              <view class="profile-badge">
                <text class="profile-badge-text">{{ tt('mine.memberTag') }}</text>
              </view>
            </view>
          </view>

          <view class="profile-rows">
            <view class="profile-row">
              <text class="row-label">{{ tt('mine.device') }}</text>
              <text class="row-value">{{ deviceName || '-' }}</text>
            </view>
            <view class="profile-row">
              <text class="row-label">{{ tt('mine.monthlyRent') }}</text>
              <text class="row-value">{{ monthlyRent > 0 ? currencySymbol + monthlyRent : '-' }}</text>
            </view>
            <view class="profile-row">
              <text class="row-label">{{ tt('mine.currentOrder') }}</text>
              <text class="row-value row-value-sm">{{ currentOrderId || '-' }}</text>
            </view>
          </view>

          <!-- 数据概览 -->
          <view class="stat-row">
            <view class="stat-item" @tap="goOrderList">
              <text class="stat-num">{{ orderList.length }}</text>
              <text class="stat-label">{{ tt('mine.statOrders') }}</text>
            </view>
            <view class="stat-divider"></view>
            <view class="stat-item" @tap="goOrderList">
              <text class="stat-num">{{ activeOrderCount }}</text>
              <text class="stat-label">{{ tt('mine.statActive') }}</text>
            </view>
            <view class="stat-divider"></view>
            <view class="stat-item" @tap="goCart">
              <text class="stat-num">{{ cartCount }}</text>
              <text class="stat-label">{{ tt('mine.statCart') }}</text>
            </view>
          </view>
        </view>

        <!-- 快捷入口 -->
        <view class="block-head">
          <text class="block-label">QUICK ACCESS</text>
          <text class="block-title">{{ tt('mine.quickEntry') }}</text>
        </view>
        <view class="entry-grid">
          <view class="entry-item" v-for="entry in entries" :key="entry.key" @tap="handleEntry(entry.key)">
            <text class="entry-icon">{{ entry.icon }}</text>
            <view class="entry-meta">
              <text class="entry-name">{{ tt(entry.name) }}</text>
              <text class="entry-desc">{{ tt(entry.desc) }}</text>
            </view>
            <text class="entry-arrow">›</text>
          </view>
        </view>

        <!-- 我的订单 -->
        <view class="block-head">
          <text class="block-label">MY ORDERS</text>
          <view class="block-title-row">
            <text class="block-title">{{ tt('mine.recentOrders') }}</text>
            <view class="block-more" v-if="orderList.length > 0" @tap="goOrderList">
              <text class="block-more-text">{{ tt('mine.viewAll') }} ›</text>
            </view>
          </view>
        </view>

        <view v-if="loading" class="tip-box">
          <text class="tip-text">{{ tt('mine.loading') }}</text>
        </view>
        <view v-else-if="orderList.length === 0" class="tip-box">
          <text class="tip-icon">📦</text>
          <text class="tip-text">{{ tt('orderList.empty') }}</text>
        </view>
        <view v-else class="order-list">
          <view class="order-card" v-for="item in visibleOrders" :key="item.order_id" @tap="goOrderDetail(item)">
            <view class="order-card-head">
              <text class="order-no">{{ tt('orderList.orderNo') }}：{{ item.order_id }}</text>
              <text class="order-status" :class="statusClass(item)">{{ statusText(item) }}</text>
            </view>
            <view class="order-card-body">
              <view class="order-thumb">
                <text class="order-thumb-ph">{{ item.isShopOrder ? (item.icon || '📦') : '📱' }}</text>
              </view>
              <view class="order-info">
                <!-- 原写法（临时方案恢复时启用）：<text class="order-goods">{{ (item.order && item.order.goods_name) || '-' }}</text> -->
                <text class="order-goods">{{ formatOrderGoodsName((item.order && item.order.goods_name) || '', tt('shop.aiSystemName')) || '-' }}</text>
                <text class="order-spec" v-if="item.order && item.order.goods_spec">{{ localizeOrderSpec(item.order, tt) }}</text>
                <view class="order-price-row">
                  <text class="order-price">{{ currencySymbol }}{{ (item.order && item.order.order_gross_rent) || '0' }}</text>
                  <text class="order-periods">{{ stageCount(item) }}{{ tt('orderList.periods') }}</text>
                </view>
              </view>
            </view>
            <view class="order-card-foot">
              <text class="order-time">{{ (item.order && item.order.order_create_time) || '' }}</text>
              <view class="order-actions">
                <view
                  v-if="!isOrderRefunded(item)"
                  class="btn-action btn-return"
                  :class="{ 'btn-action-disabled': isOrderRefundPending(item) }"
                  @tap.stop="handleReturn(item)"
                >
                  <text class="btn-action-text btn-return-text">{{ isOrderRefundPending(item) ? tt('orderList.statusRefunding') : tt('orderList.returnGoods') }}</text>
                </view>

                <view
                  v-if="!isOrderRefunded(item) && !isOrderRefundPending(item)"
                  class="btn-action btn-confirm-receipt"
                  :class="{ 'btn-action-disabled': isOrderReceived(item) }"
                  @tap.stop="handleConfirmReceipt(item)"
                >
                  <text class="btn-action-text btn-confirm-text">
                    {{ isOrderReceived(item) ? tt('orderList.alreadyReceived') : tt('orderList.confirmReceipt') }}
                  </text>
                </view>

                <text class="order-detail" @tap.stop="goOrderDetail(item)">{{ tt('orderList.viewDetail') }} ›</text>
              </view>
            </view>
          </view>
        </view>

        <!-- 退出登录 -->
        <view class="logout-box" @tap="handleLogout">
          <text class="logout-text">{{ tt('mine.logout') }}</text>
        </view>
      </block>
    </view>

    <AppFooter />

    <ShopOrderDetailModal
      :visible="!!selectedShopOrder"
      :order-item="selectedShopOrder"
      :currency-symbol="currencySymbol"
      :status-text="selectedShopOrder ? statusText(selectedShopOrder) : ''"
      :status-class="selectedShopOrder ? statusClass(selectedShopOrder) : ''"
      @close="selectedShopOrder = null"
    />
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import TopBanner from '../../components/TopBanner.vue'
import NavBar from '../../components/NavBar.vue'
import AppFooter from '../../components/Footer.vue'
import ShopOrderDetailModal from '../../components/ShopOrderDetailModal.vue'
import { useStore } from '../../store/index.js'
import { useShopI18n, formatOrderGoodsName, localizeOrderSpec, getFlowWriteLicenseStatus, openWriterStudio } from '../../common_th_user/shop-i18n.js'
import { getLocale } from '@/i18n_th_user.js'
import utils from '@/common_th_user/api/request.js'

const store = useStore()
const { tt, currentLocale } = useShopI18n()

const isLoggedIn = ref(false)
const loading = ref(false)
const orderList = ref([])
const selectedShopOrder = ref(null)
const loginPhone = ref('')
const userId = ref('')
const currentOrderId = ref('')

const cartCount = computed(() => store.cartCount)
const deviceName = computed(() => store.orderGoodsName)
const monthlyRent = computed(() => Number(store.orderRent || 0) || 0)

const currencySymbol = computed(() => {
  void currentLocale.value
  const symbols = { th: '฿', kz: '₸', ru: '₽', zh: '¥', km: '$', en: '$' }
  return symbols[getLocale()] || '฿'
})

// 手机号脱敏：138****1234；Device ID 登录显示演示账号；未绑手机显示邮箱
const displayName = computed(() => {
  const phone = loginPhone.value
  if (phone) {
    if (phone.length <= 4) return phone
    const head = phone.slice(0, 3)
    const tail = phone.slice(-4)
    return `${head}****${tail}`
  }
  const email = uni.getStorageSync('shop_user_email') || (store.shopOrders[0] && store.shopOrders[0].order && store.shopOrders[0].order.email)
  if (email) return email
  return tt('mine.demoAccount')
})

const avatarText = computed(() => {
  const phone = loginPhone.value
  if (phone) return phone.slice(-2)
  const email = uni.getStorageSync('shop_user_email') || (store.shopOrders[0] && store.shopOrders[0].order && store.shopOrders[0].order.email)
  if (email) return email.slice(0, 2).toUpperCase()
  return '★'
})

// 进行中订单数：存在未结清分期即视为进行中
const activeOrderCount = computed(() =>
  orderList.value.filter(item => {
    const stages = (item.order && item.order.order_stages) || []
    return stages.length > 0 && stages.some(s => s.fq_status != 2)
  }).length
)

const visibleOrders = computed(() => orderList.value.slice(0, 3))

const writerLicenseInfo = computed(() => getFlowWriteLicenseStatus([
  ...orderList.value,
  ...((store.shopOrders && store.shopOrders) || [])
]))

const hasActiveWriterLicense = computed(() => writerLicenseInfo.value.isActive)

const licenseTagText = computed(() => {
  if (writerLicenseInfo.value.remainingDays > 0) {
    return tt('mine.writerAppTagActive', { days: writerLicenseInfo.value.remainingDays })
  }
  return tt('mine.writerAppTag')
})

const entries = [
  { key: 'orderList', icon: '📋', name: 'mine.myOrders', desc: 'mine.myOrdersDesc' },
  { key: 'cart', icon: '🛒', name: 'mine.cart', desc: 'mine.cartDesc' },
  { key: 'policy', icon: '📜', name: 'mine.policies', desc: 'mine.policiesDesc' },
  { key: 'clearCache', icon: '🗑️', name: 'mine.clearCache', desc: 'mine.clearCacheDesc' }
]

function readLoginState() {
  userId.value = uni.getStorageSync('user_id') || uni.getStorageSync('shop_user_email') || ''
  currentOrderId.value = uni.getStorageSync('order_id') || (store.shopOrders[0] && store.shopOrders[0].order_id) || ''
  loginPhone.value = uni.getStorageSync('login_phone') || ''

  // 商城端始终展示个人中心与订单状态
  isLoggedIn.value = true
}

// 订单列表：加载线上租赁订单 + 本地商城订单
async function loadOrders() {
  loading.value = true
  store.autoApproveRefunds()
  let serverOrders = []
  try {
    const mdmToken = uni.getStorageSync('mdm_token') || ''
    const phone = loginPhone.value
    if (phone === '123456' || phone === '88889999') {
      serverOrders = [{
        order_id: 'DEMO123456',
        isShopOrder: false,
        order: {
          goods_name: 'iPhone 16 Pro Max',
          goods_spec: tt('shop.demoGoodsSpec'),
          order_gross_rent: '20000',
          order_create_time: '2026-08-26 10:00:00',
          order_stages: [
            { fq_status: 1, fq_money: '20000' },
            { fq_status: 1, fq_money: '20000' }
          ]
        }
      }]
    } else if (mdmToken || phone) {
      const res = await utils.request({
        url: 'order/cerificationCodeOrder',
        method: 'POST',
        data: mdmToken ? { mdm_token: mdmToken } : { phone, vali_type: 1 }
      })
      if ((res.status == '1001' || res.code == 1001) && Array.isArray(res.data)) {
        serverOrders = res.data
      }
    }
  } catch (e) {
    console.log('[mine] 获取服务端订单列表失败:', e)
  }

  let localShopOrders = (store.shopOrders && store.shopOrders.length > 0) ? store.shopOrders : []
  try {
    const raw = uni.getStorageSync('shop_orders')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        if (localShopOrders.length === 0) {
          localShopOrders = parsed
          store.shopOrders = parsed
        }
      }
    }
  } catch (e) {}

  orderList.value = [...localShopOrders, ...serverOrders]
  loading.value = false
}

onShow(() => {
  readLoginState()
  loadOrders()
})

function isOrderRefunded(item) {
  if (!item) return false
  if (item.refunded) return true
  if (item.order && (item.order.refunded || item.order.status === 'refunded')) return true
  const stages = (item.order && item.order.order_stages) || []
  return stages.some(s => s.fq_status == 4)
}

function isOrderRefundPending(item) {
  if (!item) return false
  if (item.refundStatus === 'pending') return true
  return !!(item.order && item.order.refundStatus === 'pending')
}

function isOrderReceived(item) {
  if (!item) return false
  if (item.received) return true
  if (item.order && (item.order.received || item.order.status === 'completed')) return true
  return false
}

function handleConfirmReceipt(item) {
  if (isOrderReceived(item)) {
    uni.showToast({ title: tt('orderList.alreadyReceived'), icon: 'none' })
    return
  }
  uni.showModal({
    title: tt('orderList.receiptConfirmTitle'),
    content: tt('orderList.receiptConfirmContent'),
    cancelText: tt('common.cancel'),
    confirmText: tt('common.confirm'),
    success: (res) => {
      if (res.confirm) {
        store.confirmReceipt(item.order_id)
        item.received = true
        if (item.order) {
          item.order.received = true
          item.order.status = 'completed'
        }
        uni.showToast({ title: tt('orderList.receiptSuccess'), icon: 'success' })
        loadOrders()
      }
    }
  })
}

function handleReturn(item) {
  if (isOrderRefunded(item)) {
    uni.showToast({ title: tt('orderList.statusRefunded'), icon: 'none' })
    return
  }
  if (isOrderRefundPending(item)) {
    uni.showToast({ title: tt('orderList.statusRefunding'), icon: 'none' })
    return
  }
  uni.showModal({
    title: tt('orderList.returnConfirmTitle'),
    content: tt('orderList.returnConfirmContent'),
    cancelText: tt('common.cancel'),
    confirmText: tt('common.confirm'),
    success: (res) => {
      if (res.confirm) {
        const submitted = store.refundOrder(item.order_id)
        if (!submitted) {
          uni.showToast({ title: tt('orderList.statusRefunding'), icon: 'none' })
          return
        }
        item.refundStatus = 'pending'
        item.refundRequestedAt = new Date().toISOString()
        if (item.order) {
          item.order.refundStatus = 'pending'
          item.order.refundRequestedAt = item.refundRequestedAt
        }
        uni.showToast({ title: tt('orderList.returnSuccess'), icon: 'success' })
        loadOrders()
      }
    }
  })
}

function orderState(item) {
  if (isOrderRefunded(item)) return 'refunded'
  if (isOrderRefundPending(item)) return 'refunding'
  if (isOrderReceived(item)) return 'completed'
  const stages = (item.order && item.order.order_stages) || []
  if (stages.length === 0) return ''
  if (stages.every(s => s.fq_status == 2)) return 'completed'
  if (stages.some(s => s.fq_status == 3)) return 'overdue'
  return 'active'
}

function statusText(item) {
  if (isOrderRefunded(item)) return tt('orderList.statusRefunded')
  if (isOrderRefundPending(item)) return tt('orderList.statusRefunding')
  const map = {
    completed: 'orderList.statusCompleted',
    overdue: 'orderList.statusOverdue',
    active: 'orderList.statusActive',
    refunded: 'orderList.statusRefunded'
  }
  const key = map[orderState(item)]
  return key ? tt(key) : ''
}

function statusClass(item) {
  const state = orderState(item)
  return state ? `status-${state}` : ''
}

function stageCount(item) {
  return ((item.order && item.order.order_stages) || []).length
}

// 切换当前订单上下文后进入订单主页，数字商城订单直接弹窗展示商品及交付详情
function goOrderDetail(item) {
  if (item.isShopOrder) {
    selectedShopOrder.value = item
    return
  }
  if (item.mdm_token) uni.setStorageSync('mdm_token', item.mdm_token)
  uni.setStorageSync('user_id', item.user_id)
  uni.setStorageSync('zm_user_id', item.zm_user_id)
  uni.setStorageSync('order_id', item.order_id)
  uni.setStorageSync('platform', item.platform)
  uni.navigateTo({ url: '/pages/cart/index' })
}

function goWriterApp() {
  openWriterStudio()
}

function goLogin() {
  uni.reLaunch({ url: '/pages/intl_user/logo/logo' })
}

function goOrderList() {
  uni.navigateTo({ url: '/pages/intl_user/OrderList/OrderList' })
}

function goCart() {
  uni.navigateTo({ url: '/pages/cart/cart' })
}

function handleEntry(key) {
  if (key === 'clearCache') {
    handleClearCache()
    return
  }
  const routes = {
    orderList: '/pages/intl_user/OrderList/OrderList',
    orderHome: '/pages/cart/index',
    bill: '/pages/intl_user/bill/bill',
    cart: '/pages/cart/cart',
    policy: '/pages/legal/policy'
  }
  const url = routes[key]
  if (url) uni.navigateTo({ url })
}

// 清理本地数据与缓存：行使个人信息删除权（GDPR / PIPL）
function handleClearCache() {
  uni.showModal({
    title: tt('mine.clearCacheConfirmTitle'),
    content: tt('mine.clearCacheConfirmContent'),
    cancelText: tt('common.cancel'),
    confirmText: tt('common.confirm'),
    confirmColor: '#E53935',
    success: (res) => {
      if (!res.confirm) return

      // 保留当前所选语言，避免界面语言重置导致体验割裂
      const currentLang = uni.getStorageSync('app_locale') || uni.getStorageSync('locale')

      try {
        uni.clearStorageSync()
      } catch (e) {}

      if (currentLang) {
        try {
          uni.setStorageSync('app_locale', currentLang)
          uni.setStorageSync('locale', currentLang)
        } catch (e) {}
      }

      // 重置 Pinia store 状态
      try {
        if (store.clearLocalCache) {
          store.clearLocalCache()
        } else {
          store.cart = []
          store.shopOrders = []
        }
      } catch (e) {}

      orderList.value = []
      userId.value = ''
      loginPhone.value = ''
      currentOrderId.value = ''

      uni.showToast({
        title: tt('mine.clearCacheSuccess'),
        icon: 'success',
        duration: 1500
      })

      setTimeout(() => {
        readLoginState()
        loadOrders()
      }, 1500)
    }
  })
}

// 退出登录：清除登录凭证（保留语言/国家偏好），回登录页
function handleLogout() {
  uni.showModal({
    title: tt('nav.logoutTitle'),
    content: tt('nav.logoutConfirm'),
    cancelText: tt('common.cancel'),
    confirmText: tt('common.confirm'),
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
.page {
  min-height: 100vh;
  background: #F5F5F0;
  display: flex;
  flex-direction: column;
}

.mine-inner {
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  padding: 40rpx 32rpx 60rpx;
  flex: 1;
  box-sizing: border-box;
}

/* ===== 未登录 ===== */
.guest-card {
  background: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 20px;
  padding: 80rpx 40rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.guest-avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  background: #F5F5F0;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 28rpx;
}

.guest-avatar-text {
  font-size: 48rpx;
  color: #999999;
  font-weight: 700;
}

.guest-title {
  font-size: 34rpx;
  font-weight: 700;
  color: #1A1A1A;
  margin-bottom: 12rpx;
}

.guest-desc {
  font-size: 26rpx;
  color: #999999;
  margin-bottom: 40rpx;
  text-align: center;
}

.btn-primary {
  background: #1A1A1A;
  padding: 22rpx 56rpx;
  border-radius: 12px;
  cursor: pointer;
}

.btn-text-white {
  color: #FFFFFF;
  font-size: 28rpx;
  font-weight: 600;
}

/* ===== 用户信息卡 ===== */
.profile-card {
  background: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 20px;
  padding: 36rpx;
}

.profile-head {
  display: flex;
  align-items: center;
  padding-bottom: 28rpx;
  border-bottom: 1px solid #F0F0F0;
}

.avatar {
  width: 112rpx;
  height: 112rpx;
  border-radius: 50%;
  background: #1A1A1A;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 24rpx;
  flex-shrink: 0;
}

.avatar-text {
  color: #C8FF3E;
  font-size: 36rpx;
  font-weight: 800;
}

.profile-meta {
  flex: 1;
  min-width: 0;
}

.profile-name {
  display: block;
  font-size: 34rpx;
  font-weight: 700;
  color: #1A1A1A;
  margin-bottom: 8rpx;
}

.profile-sub {
  display: block;
  font-size: 24rpx;
  color: #999999;
  margin-bottom: 12rpx;
}

.profile-badge {
  display: inline-flex;
  align-self: flex-start;
  background: #F5F5F0;
  border: 1px solid #E8E8E8;
  border-radius: 8px;
  padding: 4rpx 16rpx;
}

.profile-badge-text {
  font-size: 22rpx;
  color: #666666;
}

.profile-rows {
  padding: 20rpx 0 8rpx;
}

.profile-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14rpx 0;
}

.row-label {
  font-size: 26rpx;
  color: #999999;
}

.row-value {
  font-size: 26rpx;
  color: #1A1A1A;
  font-weight: 600;
  max-width: 60%;
  text-align: right;
}

.row-value-sm {
  font-size: 23rpx;
  font-weight: 500;
  word-break: break-all;
}

/* 数据概览 */
.stat-row {
  display: flex;
  align-items: center;
  margin-top: 20rpx;
  padding-top: 24rpx;
  border-top: 1px solid #F0F0F0;
}

.stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
}

.stat-num {
  font-size: 40rpx;
  font-weight: 800;
  color: #1A1A1A;
}

.stat-label {
  font-size: 23rpx;
  color: #999999;
  margin-top: 6rpx;
}

.stat-divider {
  width: 1px;
  height: 48rpx;
  background: #E8E8E8;
}

/* ===== 区块标题 ===== */
.block-head {
  margin: 48rpx 0 20rpx;
}

.block-label {
  display: block;
  font-size: 22rpx;
  color: #999999;
  letter-spacing: 2rpx;
  margin-bottom: 8rpx;
}

.block-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.block-title {
  font-size: 34rpx;
  font-weight: 700;
  color: #1A1A1A;
}

.block-more {
  cursor: pointer;
}

.block-more-text {
  font-size: 25rpx;
  color: #666666;
}

/* ===== 快捷入口 ===== */
.entry-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.entry-item {
  width: calc(50% - 10rpx);
  box-sizing: border-box;
  display: flex;
  align-items: center;
  background: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 16px;
  padding: 24rpx;
  cursor: pointer;
}

.entry-icon {
  font-size: 34rpx;
  margin-right: 16rpx;
  flex-shrink: 0;
}

.entry-meta {
  flex: 1;
  min-width: 0;
}

.entry-name {
  display: block;
  font-size: 27rpx;
  font-weight: 600;
  color: #1A1A1A;
}

.entry-desc {
  display: block;
  font-size: 22rpx;
  color: #999999;
  margin-top: 4rpx;
}

.entry-arrow {
  font-size: 32rpx;
  color: #CCCCCC;
  flex-shrink: 0;
}

/* ===== 提示 / 空态 ===== */
.tip-box {
  background: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 16px;
  padding: 80rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
}

.tip-icon {
  font-size: 64rpx;
}

.tip-text {
  font-size: 27rpx;
  color: #999999;
}

/* ===== 订单卡片 ===== */
.order-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.order-card {
  background: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 16px;
  padding: 28rpx;
  cursor: pointer;
}

.order-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 18rpx;
  border-bottom: 1px solid #F0F0F0;
}

.order-no {
  font-size: 23rpx;
  color: #999999;
}

.order-status {
  font-size: 23rpx;
  font-weight: 600;
  padding: 4rpx 16rpx;
  border-radius: 8px;
}

.status-active {
  color: #1A1A1A;
  background: #C8FF3E;
}

.status-completed {
  color: #52823A;
  background: #F1F7E8;
}

.status-overdue {
  color: #C0392B;
  background: #FBECEA;
}

.order-card-body {
  display: flex;
  align-items: center;
  padding: 22rpx 0;
}

.order-thumb {
  width: 104rpx;
  height: 104rpx;
  border-radius: 12px;
  background: #F5F5F0;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20rpx;
  flex-shrink: 0;
}

.order-thumb-ph {
  font-size: 40rpx;
}

.order-info {
  flex: 1;
  min-width: 0;
}

.order-goods {
  display: block;
  font-size: 28rpx;
  font-weight: 600;
  color: #1A1A1A;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.order-spec {
  display: block;
  font-size: 23rpx;
  color: #999999;
  margin-top: 6rpx;
}

.order-price-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: 12rpx;
}

.order-price {
  font-size: 30rpx;
  font-weight: 700;
  color: #1A1A1A;
}

.order-periods {
  font-size: 22rpx;
  color: #666666;
  background: #F5F5F0;
  padding: 2rpx 12rpx;
  border-radius: 6px;
}

.order-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 18rpx;
  border-top: 1px solid #F0F0F0;
}

.order-time {
  font-size: 23rpx;
  color: #999999;
}

.order-actions {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.btn-action {
  padding: 8rpx 20rpx;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.2s;
}

.btn-return {
  background: #FFF0F0;
  border: 1px solid #FFD1D1;
}

.btn-return:hover {
  background: #FFE4E4;
}

.btn-return-text {
  color: #E74C3C;
  font-size: 24rpx;
  font-weight: 500;
}

.btn-confirm-receipt {
  background: #1A1A1A;
  border: 1px solid #1A1A1A;
}

.btn-confirm-receipt:hover {
  opacity: 0.85;
}

.btn-confirm-text {
  color: #FFFFFF;
  font-size: 24rpx;
  font-weight: 600;
}

.btn-action-disabled {
  background: #F0F0F0;
  border-color: #E0E0E0;
  cursor: default;
}

.btn-action-disabled .btn-confirm-text {
  color: #999999;
}

.btn-action-disabled .btn-return-text {
  color: #999999;
}

.status-refunded {
  color: #999999;
  background: #F0F0F0;
}

.status-refunding {
  color: #D48806;
  background: #FFFBE6;
}

.order-detail {
  font-size: 25rpx;
  color: #1A1A1A;
  font-weight: 600;
  cursor: pointer;
}

/* ===== 已授权数字应用卡片 (FlowWrite Pro) ===== */
.app-entry-card {
  margin: 0 0 36rpx;
  background: linear-gradient(135deg, #1A1A1A 0%, #2A2A2A 100%);
  border-radius: 20px;
  padding: 36rpx 40rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  box-shadow: 0 8px 28rpx rgba(0, 0, 0, 0.12);
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.app-entry-card:hover {
  transform: translateY(-2rpx);
  box-shadow: 0 12rpx 36rpx rgba(0, 0, 0, 0.18);
}

.app-entry-main {
  display: flex;
  align-items: center;
  gap: 24rpx;
  flex: 1;
  min-width: 0;
}

.app-entry-icon-wrap {
  width: 80rpx;
  height: 80rpx;
  border-radius: 16rpx;
  background: #C8FF3E;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 4rpx 16rpx rgba(200, 255, 62, 0.3);
}

.app-entry-icon-letter {
  color: #1A1A1A;
  font-size: 36rpx;
  font-weight: 900;
}

.app-entry-info {
  flex: 1;
  min-width: 0;
}

.app-entry-title-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 8rpx;
  flex-wrap: wrap;
}

.app-entry-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #FFFFFF;
}

.app-entry-tag-pill {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  background: rgba(200, 255, 62, 0.15);
  border: 1px solid rgba(200, 255, 62, 0.4);
  border-radius: 20rpx;
  padding: 4rpx 16rpx;
}

.app-tag-dot {
  width: 10rpx;
  height: 10rpx;
  border-radius: 50%;
  background: #C8FF3E;
}

.app-tag-text {
  font-size: 20rpx;
  font-weight: 600;
  color: #C8FF3E;
}

.app-entry-tag-pill.is-open {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.28);
}

.app-entry-tag-pill.is-open .app-tag-dot {
  background: #FFFFFF;
}

.app-entry-tag-pill.is-open .app-tag-text {
  color: #EEEEEE;
}

.app-entry-desc {
  font-size: 22rpx;
  color: #AAAAAA;
  line-height: 1.4;
  display: block;
}

.app-entry-expire-row {
  margin-top: 10rpx;
  display: flex;
  align-items: center;
}

.app-expire-badge {
  font-size: 22rpx;
  color: #C8FF3E;
  background: rgba(200, 255, 62, 0.12);
  padding: 4rpx 14rpx;
  border-radius: 10rpx;
  font-weight: 500;
  display: inline-block;
}

.app-entry-action {
  background: #C8FF3E;
  border-radius: 12px;
  padding: 16rpx 28rpx;
  flex-shrink: 0;
  transition: opacity 0.2s;
}

.app-entry-card:hover .app-entry-action {
  opacity: 0.9;
}

.app-entry-btn-text {
  font-size: 24rpx;
  font-weight: 700;
  color: #1A1A1A;
  white-space: nowrap;
}

/* ===== 退出登录 ===== */
.logout-box {
  margin-top: 36rpx;
  background: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 16px;
  padding: 28rpx 0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.logout-text {
  font-size: 28rpx;
  color: #C0392B;
  font-weight: 600;
}

/* ===== 响应式 ===== */
@media screen and (max-width: 750px) {
  .mine-inner {
    padding: 28rpx 24rpx 48rpx;
  }

  .entry-item {
    width: 100%;
  }

  .app-entry-card {
    flex-direction: column;
    align-items: flex-start;
    padding: 28rpx 24rpx;
  }

  .app-entry-action {
    width: 100%;
    text-align: center;
  }
}
</style>
