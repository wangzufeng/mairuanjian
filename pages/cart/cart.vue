<template>
  <view class="page">
    <view class="cart-header">
      <view class="back-btn" @tap="goBack">
        <text class="back-icon">←</text>
      </view>
      <text class="cart-title">{{ tt('nav.cart') }}</text>
      <view class="clear-btn" v-if="cart.length > 0" @tap="handleClear">
        <text class="clear-text">{{ tt('cartPage.clearAll') }}</text>
      </view>
    </view>

    <!-- 购物车为空 -->
    <view v-if="cart.length === 0" class="empty-cart">
      <text class="empty-icon">🛒</text>
      <text class="empty-text">{{ tt('cartPage.empty') }}</text>
      <view class="go-shop-btn" @tap="goShop">
        <text class="go-shop-text">{{ tt('cartPage.goShop') }}</text>
      </view>
    </view>

    <!-- 购物车商品列表 -->
    <view v-else class="cart-list">
      <view class="cart-item" v-for="item in cartItems" :key="item.id">
        <!-- 勾选框 -->
        <view class="check-box" @tap="toggleSelect(item.id)">
          <view class="check-inner" :class="{ checked: selectedIds.includes(item.id) }">
            <text v-if="selectedIds.includes(item.id)" class="check-mark">✓</text>
          </view>
        </view>

        <view class="item-icon-box">
          <text class="item-icon">{{ item.icon }}</text>
        </view>
        <view class="item-info">
          <text class="item-name">{{ item.displayTitle }}</text>
          <text class="item-subtitle">{{ item.displaySubtitle }}</text>
          <text class="item-price">{{ currencySymbol }}{{ item.price }}</text>
        </view>
        <view class="item-actions">
          <view class="qty-control">
            <view class="qty-btn" @tap="decreaseQty(item)">
              <text class="qty-btn-text">−</text>
            </view>
            <text class="qty-num">{{ item.quantity }}</text>
            <view class="qty-btn" @tap="increaseQty(item)">
              <text class="qty-btn-text">+</text>
            </view>
          </view>
          <view class="remove-btn" @tap="handleRemove(item.id)">
            <text class="remove-text">✕</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部结算栏 -->
    <view v-if="cart.length > 0" class="cart-footer">
      <view class="footer-select" @tap="toggleSelectAll">
        <view class="check-inner" :class="{ checked: isAllSelected }">
          <text v-if="isAllSelected" class="check-mark">✓</text>
        </view>
        <text class="select-all-label">{{ tt('cartPage.selectAll') }}</text>
      </view>
      <view class="footer-right">
        <view class="footer-summary">
          <text class="total-label">{{ tt('cartPage.total') }}</text>
          <text class="total-price">{{ currencySymbol }}{{ selectedTotal }}</text>
        </view>
        <view class="checkout-btn" :class="{ disabled: selectedCount === 0 }" @tap="goCheckout">
          <text class="checkout-text">{{ tt('cartPage.checkout') }}（{{ selectedCount }}）</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useStore } from '../../store/index.js'
import { useShopI18n, productNameKey, formatLocalizedProductTitle, productSubtitleKey } from '../../common_th_user/shop-i18n.js'
import { getLocale } from '@/i18n_th_user.js'

const store = useStore()
const { tt } = useShopI18n()

const cart = computed(() => store.cart)

// 选中商品 ID 列表，默认全选
const selectedIds = ref([...store.cart.map(item => item.id)])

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

// 选中相关计算
const isAllSelected = computed(() =>
  cart.value.length > 0 && cart.value.every(item => selectedIds.value.includes(item.id))
)

const selectedItems = computed(() =>
  cart.value.filter(item => selectedIds.value.includes(item.id))
)

const selectedCount = computed(() =>
  selectedItems.value.reduce((sum, item) => sum + item.quantity, 0)
)

const selectedTotal = computed(() =>
  selectedItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
)

function toggleSelect(id) {
  const idx = selectedIds.value.indexOf(id)
  if (idx > -1) {
    selectedIds.value.splice(idx, 1)
  } else {
    selectedIds.value.push(id)
  }
}

function toggleSelectAll() {
  if (isAllSelected.value) {
    selectedIds.value = []
  } else {
    selectedIds.value = cart.value.map(item => item.id)
  }
}

function decreaseQty(item) {
  store.updateCartQuantity(item.id, item.quantity - 1)
}

function increaseQty(item) {
  store.updateCartQuantity(item.id, item.quantity + 1)
}

function handleRemove(id) {
  store.removeFromCart(id)
  // 同步移除选中态
  const idx = selectedIds.value.indexOf(id)
  if (idx > -1) selectedIds.value.splice(idx, 1)
}

function handleClear() {
  uni.showModal({
    title: tt('cartPage.clearConfirmTitle'),
    content: tt('cartPage.clearConfirmContent'),
    confirmText: tt('order.confirm'),
    cancelText: tt('order.cancel'),
    success: (res) => {
      if (res.confirm) {
        store.clearCart()
        selectedIds.value = []
      }
    }
  })
}

function goBack() {
  uni.navigateBack()
}

function goShop() {
  uni.navigateBack()
}

function goCheckout() {
  if (selectedCount.value === 0) return
  // 将选中的商品 ID 写入临时缓存，checkout 页据此读取
  try {
    uni.setStorageSync('checkout_selected_ids', JSON.stringify(selectedIds.value))
  } catch (e) {}
  uni.navigateTo({ url: '/pages/checkout/checkout' })
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #F5F5F0;
  padding-bottom: 160rpx;
}

.cart-header {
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

.cart-title {
  font-size: 34rpx;
  font-weight: 700;
  color: #1A1A1A;
}

.clear-btn {
  padding: 12rpx 16rpx;
  cursor: pointer;
}

.clear-text {
  font-size: 26rpx;
  color: #999999;
}

/* 空购物车 */
.empty-cart {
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

.go-shop-btn {
  margin-top: 32rpx;
  background: #1A1A1A;
  padding: 20rpx 48rpx;
  border-radius: 12px;
  cursor: pointer;
}

.go-shop-text {
  color: #FFFFFF;
  font-size: 28rpx;
  font-weight: 600;
}

/* 购物车列表 */
.cart-list {
  padding: 24rpx 32rpx;
}

.cart-item {
  display: flex;
  align-items: center;
  background: #FFFFFF;
  border-radius: 16px;
  padding: 28rpx 24rpx;
  margin-bottom: 20rpx;
  gap: 16rpx;
}

/* 勾选框 */
.check-box {
  flex-shrink: 0;
  padding: 8rpx;
  cursor: pointer;
}

.check-inner {
  width: 44rpx;
  height: 44rpx;
  border-radius: 50%;
  border: 2px solid #D0D0D0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
}

.check-inner.checked {
  background: #1A1A1A;
  border-color: #1A1A1A;
}

.check-mark {
  color: #FFFFFF;
  font-size: 24rpx;
  font-weight: 700;
}

.item-icon-box {
  width: 96rpx;
  height: 96rpx;
  background: #1A1A1A;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.item-icon {
  color: #FFFFFF;
  font-size: 32rpx;
  font-weight: 800;
}

.item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  min-width: 0;
}

.item-name {
  font-size: 28rpx;
  font-weight: 700;
  color: #1A1A1A;
  line-height: 1.4;
  word-break: break-word;
}

.item-subtitle {
  font-size: 24rpx;
  color: #666666;
}

.item-price {
  font-size: 30rpx;
  font-weight: 800;
  color: #1A1A1A;
  margin-top: 4rpx;
}

.item-actions {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 16rpx;
}

.qty-control {
  display: flex;
  align-items: center;
  gap: 16rpx;
  background: #F5F5F0;
  border-radius: 10px;
  padding: 8rpx 12rpx;
}

.qty-btn {
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #FFFFFF;
  border-radius: 8px;
  cursor: pointer;
}

.qty-btn-text {
  font-size: 28rpx;
  font-weight: 700;
  color: #1A1A1A;
}

.qty-num {
  font-size: 28rpx;
  font-weight: 600;
  color: #1A1A1A;
  min-width: 40rpx;
  text-align: center;
}

.remove-btn {
  padding: 8rpx;
  cursor: pointer;
}

.remove-text {
  font-size: 28rpx;
  color: #CC0000;
}

/* 底部结算 */
.cart-footer {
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

.footer-select {
  display: flex;
  align-items: center;
  gap: 12rpx;
  cursor: pointer;
}

.select-all-label {
  font-size: 26rpx;
  color: #1A1A1A;
}

.footer-right {
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.footer-summary {
  display: flex;
  align-items: baseline;
  gap: 8rpx;
}

.total-label {
  font-size: 26rpx;
  color: #666666;
}

.total-price {
  font-size: 38rpx;
  font-weight: 800;
  color: #1A1A1A;
}

.checkout-btn {
  background: #1A1A1A;
  padding: 20rpx 40rpx;
  border-radius: 12px;
  cursor: pointer;
  transition: opacity 0.2s;
}

.checkout-btn.disabled {
  opacity: 0.35;
  pointer-events: none;
}

.checkout-text {
  color: #FFFFFF;
  font-size: 28rpx;
  font-weight: 600;
}
</style>
