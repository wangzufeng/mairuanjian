<template>
  <view class="page">
    <view class="checkout-header">
      <view class="back-btn" @tap="goBack">
        <text class="back-icon">←</text>
      </view>
      <text class="header-title">{{ tt('checkoutPage.title') }}</text>
      <view class="header-placeholder"></view>
    </view>

    <!-- 空购物车 -->
    <view v-if="cart.length === 0 && !isPaySuccess" class="empty-state">
      <text class="empty-icon">📦</text>
      <text class="empty-text">{{ tt('checkoutPage.emptyCart') }}</text>
      <view class="back-shop-btn" @tap="goShop">
        <text class="back-shop-text">{{ tt('cartPage.goShop') }}</text>
      </view>
    </view>

    <view v-else class="checkout-body">
      <!-- 商品清单 -->
      <view class="section">
        <text class="section-title">{{ tt('checkoutPage.orderSummary') }}</text>
        <view class="order-items">
          <view class="order-item" v-for="item in cartItems" :key="item.id">
            <view class="order-item-icon">
              <text class="icon-letter">{{ item.icon }}</text>
            </view>
            <view class="order-item-info">
              <text class="order-item-name">{{ item.displayTitle }}</text>
              <text class="order-item-sub">{{ item.displaySubtitle }} × {{ item.quantity }}</text>
            </view>
            <text class="order-item-price">{{ currencySymbol }}{{ item.price * item.quantity }}</text>
          </view>
        </view>
        <view class="order-total-row">
          <text class="order-total-label">{{ tt('checkoutPage.subtotal') }}</text>
          <text class="order-total-value">{{ currencySymbol }}{{ cartTotal }}</text>
        </view>
      </view>

      <!-- 联系信息 -->
      <view class="section">
        <text class="section-title">{{ tt('checkoutPage.contactInfo') }}</text>
        <view class="form-group">
          <text class="form-label">{{ tt('checkoutPage.email') }}</text>
          <view class="form-input-wrapper">
            <input
              class="form-input"
              type="text"
              v-model="email"
              :placeholder="tt('checkoutPage.emailPlaceholder')"
              placeholder-class="input-placeholder"
            />
          </view>
        </view>
        <view class="form-group">
          <text class="form-label">{{ tt('checkoutPage.remark') }}</text>
          <view class="form-input-wrapper">
            <input
              class="form-input"
              type="text"
              v-model="remark"
              :placeholder="tt('checkoutPage.remarkPlaceholder')"
              placeholder-class="input-placeholder"
            />
          </view>
        </view>
      </view>

      <!-- 支付方式 -->
      <view class="section">
        <text class="section-title">{{ tt('checkoutPage.paymentMethod') }}</text>
        <view class="payment-options">
          <view
            v-for="method in paymentMethods"
            :key="method.id"
            class="payment-option"
            :class="{ active: selectedPayment === method.id }"
            @tap="selectedPayment = method.id"
          >
            <text class="payment-icon">{{ method.icon }}</text>
            <text class="payment-name">{{ method.name }}</text>
            <view class="payment-radio">
              <view v-if="selectedPayment === method.id" class="radio-dot"></view>
            </view>
          </view>
        </view>
      </view>

      <!-- 数字商品须知与合规政策声明（强制勾选） -->
      <view class="section notice-section">
        <text class="notice-icon">ℹ️</text>
        <view class="notice-content">
          <text class="notice-text">{{ tt('checkoutPage.notice') }}</text>
          <view class="policy-checkbox-row" @tap="isPolicyAgreed = !isPolicyAgreed">
            <view class="checkbox-box" :class="{ checked: isPolicyAgreed }">
              <text v-if="isPolicyAgreed" class="checkbox-check">✓</text>
            </view>
            <view class="notice-links">
              <text class="policy-link-text">{{ tt('checkoutPage.agreeCheck') }}</text>
              <text class="policy-link-btn" @tap.stop="openPolicy('privacy')">《{{ tt('policies.privacyTitle') }}》</text>
              <text class="policy-link-sep">&</text>
              <text class="policy-link-btn" @tap.stop="openPolicy('refund')">《{{ tt('policies.refundTitle') }}》</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部提交 -->
    <view v-if="cart.length > 0" class="checkout-footer">
      <view class="footer-left">
        <text class="footer-label">{{ tt('checkoutPage.totalPay') }}</text>
        <text class="footer-price">{{ currencySymbol }}{{ cartTotal }}</text>
      </view>
      <view class="submit-btn" :class="{ disabled: !canSubmit }" @tap="handleSubmit">
        <text class="submit-text">{{ tt('checkoutPage.submit') }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useStore } from '../../store/index.js'
import { useShopI18n, productNameKey, formatLocalizedProductTitle, productSubtitleKey } from '../../common_th_user/shop-i18n.js'
import { getLocale } from '@/i18n_th_user.js'

import { onShow } from '@dcloudio/uni-app'

const store = useStore()
const { tt } = useShopI18n()

// 选中的商品 ID 列表
const selectedIds = ref([])

function syncSelectedIds() {
  try {
    const raw = uni.getStorageSync('checkout_selected_ids')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        selectedIds.value = parsed
        return
      }
    }
  } catch (e) {}
  // 默认选中购物车所有商品
  if (store.cart.length > 0) {
    selectedIds.value = store.cart.map(item => item.id)
  }
}

function getDefaultEmail() {
  // 1. 本地记录的最后一次结算邮箱
  try {
    const lastEmail = uni.getStorageSync('user_last_checkout_email')
    if (lastEmail && typeof lastEmail === 'string' && lastEmail.trim()) {
      return lastEmail.trim()
    }
  } catch (e) {}

  // 2. 通用 user_email 缓存
  try {
    const userEmail = uni.getStorageSync('user_email')
    if (userEmail && typeof userEmail === 'string' && userEmail.trim()) {
      return userEmail.trim()
    }
  } catch (e) {}

  // 3. store.userInfo 邮箱
  if (store.userInfo && store.userInfo.email) {
    return String(store.userInfo.email).trim()
  }

  // 4. 从历史订单中提取最近一次填写的邮箱
  try {
    const orders = store.shopOrders || []
    for (const ord of orders) {
      const em = ord.email || (ord.order && ord.order.email)
      if (em && typeof em === 'string' && em.trim()) {
        return em.trim()
      }
    }
  } catch (e) {}

  // 5. 从本地持久化订单提取
  try {
    const raw = uni.getStorageSync('shop_orders')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        for (const ord of parsed) {
          const em = ord.email || (ord.order && ord.order.email)
          if (em && typeof em === 'string' && em.trim()) {
            return em.trim()
          }
        }
      }
    }
  } catch (e) {}

  return ''
}

const cart = computed(() => {
  if (selectedIds.value.length === 0) return store.cart
  return store.cart.filter(item => selectedIds.value.includes(item.id))
})

const cartTotal = computed(() =>
  cart.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
)

const cartItems = computed(() =>
  cart.value.map(item => {
    const key = productSubtitleKey(item.id)
    const text = tt(key)
    const nameKey = productNameKey(item.id)
    const nameText = tt(nameKey)
    const localizedName = nameText && nameText !== nameKey ? nameText : item.name
    return {
      ...item,
      displayTitle: formatLocalizedProductTitle(store.orderGoodsName, localizedName),
      displaySubtitle: text && text !== key ? text : item.subtitle
    }
  })
)

const currencySymbol = computed(() => {
  const symbols = { th: '฿', kz: '₸', ru: '₽', zh: '¥', km: '$', en: '$' }
  return symbols[getLocale()] || '฿'
})

const email = ref(getDefaultEmail())
const remark = ref('')
const selectedPayment = ref('online')
const isPaySuccess = ref(false)

onShow(() => {
  syncSelectedIds()
  if (!email.value) {
    email.value = getDefaultEmail()
  }
})

const paymentMethods = computed(() => [
  { id: 'online', icon: '💳', name: tt('checkoutPage.payOnline') },
  { id: 'wallet', icon: '👛', name: tt('checkoutPage.payWallet') }
])

const isPolicyAgreed = ref(false)

const canSubmit = computed(() => {
  return cart.value.length > 0 && email.value.trim().length > 0 && isPolicyAgreed.value
})

function goBack() {
  uni.navigateBack()
}

function goShop() {
  uni.reLaunch({ url: '/pages/cart/index' })
}

function openPolicy(type) {
  uni.navigateTo({ url: `/pages/legal/policy?type=${type}` })
}

function handleSubmit() {
  if (!email.value.trim()) {
    uni.showToast({ title: tt('checkoutPage.emailRequired'), icon: 'none' })
    return
  }

  if (!isPolicyAgreed.value) {
    uni.showToast({ title: tt('checkoutPage.policyMustAgree'), icon: 'none' })
    return
  }

  // 持久化保存用户当前输入的邮箱作为下次默认值
  try {
    uni.setStorageSync('user_last_checkout_email', email.value.trim())
  } catch (e) {}

  // 模拟提交：实际接入支付时替换
  uni.showModal({
    title: tt('checkoutPage.confirmTitle'),
    content: tt('checkoutPage.confirmContent'),
    success: (res) => {
      if (res.confirm) {
        isPaySuccess.value = true
        // 创建并保存订单
        store.createOrder({
          items: cartItems.value,
          totalAmount: cartTotal.value,
          email: email.value.trim(),
          remark: remark.value.trim(),
          paymentMethod: selectedPayment.value
        })

        // 只清除已结算的选中商品
        selectedIds.value.forEach(id => store.removeFromCart(id))
        try { uni.removeStorageSync('checkout_selected_ids') } catch (e) {}
        uni.showToast({ title: tt('checkoutPage.success'), icon: 'success' })
        setTimeout(() => {
          uni.reLaunch({ url: '/pages/mine/mine' })
        }, 500)
      }
    }
  })
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #F5F5F0;
  padding-bottom: 180rpx;
}

.checkout-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 32rpx;
  background: #FFFFFF;
  border-bottom: 1px solid #E8E8E8;
  position: sticky;
  top: 0;
  z-index: 100;
}

.back-btn {
  padding: 12rpx 16rpx;
  cursor: pointer;
}

.back-icon {
  font-size: 36rpx;
  color: #1A1A1A;
}

.header-title {
  font-size: 34rpx;
  font-weight: 700;
  color: #1A1A1A;
}

.header-placeholder {
  width: 64rpx;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 200rpx;
  gap: 24rpx;
}

.empty-icon {
  font-size: 96rpx;
}

.empty-text {
  font-size: 30rpx;
  color: #999999;
}

.back-shop-btn {
  margin-top: 32rpx;
  background: #1A1A1A;
  padding: 20rpx 48rpx;
  border-radius: 12px;
  cursor: pointer;
}

.back-shop-text {
  color: #FFFFFF;
  font-size: 28rpx;
  font-weight: 600;
}

/* 主体 */
.checkout-body {
  padding: 24rpx 32rpx;
}

.section {
  background: #FFFFFF;
  border-radius: 16px;
  padding: 32rpx;
  margin-bottom: 24rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #1A1A1A;
  display: block;
  margin-bottom: 24rpx;
}

/* 商品清单 */
.order-items {
  margin-bottom: 20rpx;
}

.order-item {
  display: flex;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 1px solid #F0F0F0;
  gap: 16rpx;
}

.order-item:last-child {
  border-bottom: none;
}

.order-item-icon {
  width: 72rpx;
  height: 72rpx;
  background: #1A1A1A;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.icon-letter {
  color: #FFFFFF;
  font-size: 28rpx;
  font-weight: 800;
}

.order-item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.order-item-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #1A1A1A;
  line-height: 1.4;
  word-break: break-word;
}

.order-item-sub {
  font-size: 24rpx;
  color: #666666;
}

.order-item-price {
  font-size: 28rpx;
  font-weight: 700;
  color: #1A1A1A;
}

.order-total-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 20rpx;
  border-top: 1px solid #F0F0F0;
}

.order-total-label {
  font-size: 28rpx;
  color: #666666;
}

.order-total-value {
  font-size: 36rpx;
  font-weight: 800;
  color: #1A1A1A;
}

/* 表单 */
.form-group {
  margin-bottom: 20rpx;
}

.form-group:last-child {
  margin-bottom: 0;
}

.form-label {
  font-size: 26rpx;
  color: #666666;
  display: block;
  margin-bottom: 12rpx;
}

.form-input-wrapper {
  display: flex;
  align-items: center;
  width: 100%;
  height: 88rpx;
  background: #F5F5F0;
  border-radius: 10px;
  padding: 0 24rpx;
  border: 1px solid #E8E8E8;
  box-sizing: border-box;
}

.form-input {
  flex: 1;
  width: 100%;
  height: 100%;
  font-size: 28rpx;
  color: #1A1A1A;
  background: transparent;
}

.input-placeholder {
  color: #999999;
  font-size: 28rpx;
}

/* 支付方式 */
.payment-options {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.payment-option {
  display: flex;
  align-items: center;
  padding: 24rpx;
  background: #F5F5F0;
  border-radius: 12px;
  border: 2px solid transparent;
  cursor: pointer;
  transition: border-color 0.2s;
  gap: 16rpx;
}

.payment-option.active {
  border-color: #1A1A1A;
  background: #FFFFFF;
}

.payment-icon {
  font-size: 32rpx;
}

.payment-name {
  flex: 1;
  font-size: 28rpx;
  font-weight: 600;
  color: #1A1A1A;
}

.payment-radio {
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  border: 2px solid #CCCCCC;
  display: flex;
  align-items: center;
  justify-content: center;
}

.payment-option.active .payment-radio {
  border-color: #1A1A1A;
}

.radio-dot {
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
  background: #1A1A1A;
}

/* 须知 */
.notice-section {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 12rpx;
  background: #FFFBE6;
  border: 1px solid #F0E6A8;
}

.notice-icon {
  font-size: 28rpx;
  flex-shrink: 0;
  margin-top: 2rpx;
}

.notice-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.notice-text {
  font-size: 24rpx;
  color: #7A6A20;
  line-height: 1.6;
}

.policy-checkbox-row {
  display: flex;
  align-items: flex-start;
  gap: 16rpx;
  margin-top: 8rpx;
  cursor: pointer;
  padding: 8rpx 0;
}

.checkbox-box {
  width: 32rpx;
  height: 32rpx;
  border: 2px solid #8C7B25;
  border-radius: 6rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #FFFFFF;
  flex-shrink: 0;
  margin-top: 4rpx;
  transition: all 0.2s;
}

.checkbox-box.checked {
  background: #1A1A1A;
  border-color: #1A1A1A;
}

.checkbox-check {
  color: #FFFFFF;
  font-size: 22rpx;
  font-weight: 900;
  line-height: 1;
}

.notice-links {
  flex: 1;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6rpx;
  font-size: 22rpx;
  line-height: 1.5;
}

.policy-link-text {
  color: #8C7B25;
}

.policy-link-sep {
  color: #8C7B25;
  margin: 0 4rpx;
}

.policy-link-btn {
  color: #1A1A1A;
  font-weight: 700;
  text-decoration: underline;
  cursor: pointer;
}

/* 底部 */
.checkout-footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #FFFFFF;
  border-top: 1px solid #E8E8E8;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 32rpx;
  z-index: 100;
}

.footer-left {
  display: flex;
  align-items: baseline;
  gap: 12rpx;
}

.footer-label {
  font-size: 26rpx;
  color: #666666;
}

.footer-price {
  font-size: 40rpx;
  font-weight: 800;
  color: #1A1A1A;
}

.submit-btn {
  background: #1A1A1A;
  padding: 20rpx 56rpx;
  border-radius: 12px;
  cursor: pointer;
  transition: opacity 0.2s;
}

.submit-btn:hover {
  opacity: 0.85;
}

.submit-btn.disabled {
  background: #CCCCCC;
  cursor: not-allowed;
}

.submit-text {
  color: #FFFFFF;
  font-size: 28rpx;
  font-weight: 600;
}

@media screen and (max-width: 750px) {
  .checkout-body {
    padding: 16rpx 24rpx;
  }

  .section {
    padding: 24rpx;
  }
}
</style>
