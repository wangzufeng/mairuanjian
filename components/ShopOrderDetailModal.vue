<template>
  <view v-if="visible" class="modal-root" @touchmove.stop.prevent>
    <view class="modal-mask" @tap="close"></view>
    <view class="modal-panel" @tap.stop>
      <view class="modal-head">
        <view class="modal-head-main">
          <view class="modal-mark">
            <text class="modal-mark-text">ORD</text>
          </view>
          <view class="modal-head-text">
            <text class="modal-title">{{ tt('orderList.detailTitle') }}</text>
            <text class="modal-order-no" @tap.stop="copyOrderNo">{{ tt('orderList.orderNo') }} {{ orderId }}</text>
          </view>
        </view>
        <view class="modal-close" @tap="close">
          <text class="modal-close-text">×</text>
        </view>
      </view>

      <view v-if="statusText" class="modal-status" :class="statusClass">
        <text class="modal-status-text">{{ statusText }}</text>
      </view>

      <scroll-view class="modal-body" scroll-y>
        <view class="meta-card">
          <view class="meta-row">
            <text class="meta-label">{{ tt('checkoutPage.email') }}</text>
            <text class="meta-value">{{ emailText }}</text>
          </view>
          <view class="meta-row">
            <text class="meta-label">{{ tt('checkoutPage.totalPay') }}</text>
            <text class="meta-value meta-price">{{ currencySymbol }}{{ totalText }}</text>
          </view>
          <view v-if="timeText" class="meta-row">
            <text class="meta-label">{{ tt('orderList.createdAt') }}</text>
            <text class="meta-value">{{ timeText }}</text>
          </view>
          <view v-if="paymentText" class="meta-row">
            <text class="meta-label">{{ tt('checkoutPage.paymentMethod') }}</text>
            <text class="meta-value">{{ paymentText }}</text>
          </view>
          <view v-if="remarkText" class="meta-row">
            <text class="meta-label">{{ tt('checkoutPage.remark') }}</text>
            <text class="meta-value">{{ remarkText }}</text>
          </view>
        </view>

        <text class="goods-title">{{ tt('checkoutPage.orderSummary') }}</text>
        <view class="goods-list">
          <view v-for="(goods, index) in goodsItems" :key="index" class="goods-item">
            <view class="goods-icon">
              <text class="goods-icon-text">{{ goods.icon }}</text>
            </view>
            <view class="goods-info">
              <text class="goods-name">{{ goods.title }}</text>
              <text v-if="goods.subtitle" class="goods-sub">{{ goods.subtitle }}</text>
            </view>
            <view class="goods-aside">
              <text class="goods-qty">×{{ goods.quantity }}</text>
              <text v-if="goods.amount" class="goods-amount">{{ currencySymbol }}{{ goods.amount }}</text>
            </view>
          </view>
        </view>
      </scroll-view>

      <view class="modal-foot">
        <view class="modal-ok" @tap="close">
          <text class="modal-ok-text">{{ tt('orderList.gotIt') }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, watch, onBeforeUnmount } from 'vue'
import { useShopI18n, formatOrderGoodsName, localizeOrderSpec } from '../common_th_user/shop-i18n.js'

const props = defineProps({
  visible: { type: Boolean, default: false },
  orderItem: { type: Object, default: null },
  currencySymbol: { type: String, default: '¥' },
  statusText: { type: String, default: '' },
  statusClass: { type: String, default: '' }
})

const emit = defineEmits(['close'])
const { tt } = useShopI18n()

const orderData = computed(() => (props.orderItem && props.orderItem.order) || {})
const orderId = computed(() => (props.orderItem && props.orderItem.order_id) || '-')
const emailText = computed(() => orderData.value.email || '-')
const totalText = computed(() => orderData.value.order_gross_rent || '0')
const timeText = computed(() => orderData.value.order_create_time || '')
const remarkText = computed(() => String(orderData.value.remark || '').trim())
const paymentText = computed(() => {
  const method = orderData.value.paymentMethod
  if (method === 'wallet') return tt('checkoutPage.payWallet')
  if (method === 'online' || method) return tt('checkoutPage.payOnline')
  return ''
})

const goodsItems = computed(() => {
  const items = orderData.value.items
  if (Array.isArray(items) && items.length) {
    return items.map((it) => {
      const quantity = Number(it.quantity || 1) || 1
      const unit = Number(it.price || 0)
      return {
        icon: it.icon || props.orderItem.icon || 'FW',
        title: formatOrderGoodsName(it.displayTitle || it.name || '', tt('shop.aiSystemName')),
        subtitle: localizeOrderSpec({ items: [it], goods_spec: it.subtitle || '' }, tt),
        quantity,
        amount: unit > 0 ? String(unit * quantity) : ''
      }
    })
  }
  const fallbackName = formatOrderGoodsName(orderData.value.goods_name || '', tt('shop.aiSystemName'))
  if (!fallbackName) return []
  return [{
    icon: (props.orderItem && props.orderItem.icon) || '📦',
    title: fallbackName,
    subtitle: localizeOrderSpec(orderData.value, tt),
    quantity: 1,
    amount: ''
  }]
})

function close() {
  emit('close')
}

function copyOrderNo() {
  const value = String(orderId.value || '')
  if (!value || value === '-') return
  uni.setClipboardData({
    data: value,
    success: () => {
      uni.showToast({ title: tt('orderList.copied'), icon: 'none' })
    }
  })
}

watch(() => props.visible, (open) => {
  // #ifdef H5
  try {
    document.body.style.overflow = open ? 'hidden' : ''
  } catch (e) {}
  // #endif
})

onBeforeUnmount(() => {
  // #ifdef H5
  try {
    document.body.style.overflow = ''
  } catch (e) {}
  // #endif
})
</script>

<style scoped>
.modal-root {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 2400;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40rpx 32rpx;
  box-sizing: border-box;
}

.modal-mask {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  background: rgba(20, 20, 20, 0.52);
  /* #ifdef H5 */
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  /* #endif */
}

.modal-panel {
  position: relative;
  width: 100%;
  max-width: 680rpx;
  max-height: 82vh;
  background: #FFFFFF;
  border-radius: 24px;
  box-shadow: 0 24px 48px -12px rgba(0, 0, 0, 0.28);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: modalIn 0.22s ease;
}

/* #ifdef H5 */
@media screen and (min-width: 751px) {
  .modal-panel {
    max-width: 520px;
  }
}
/* #endif */

@keyframes modalIn {
  from {
    opacity: 0;
    transform: translateY(16rpx) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.modal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 32rpx 32rpx 8rpx;
  gap: 16rpx;
}

.modal-head-main {
  display: flex;
  align-items: center;
  gap: 18rpx;
  min-width: 0;
}

.modal-mark {
  width: 72rpx;
  height: 72rpx;
  border-radius: 16rpx;
  background: #1A1A1A;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.modal-mark-text {
  color: #C8FF3E;
  font-size: 20rpx;
  font-weight: 900;
  letter-spacing: 0.5rpx;
}

.modal-head-text {
  min-width: 0;
}

.modal-title {
  display: block;
  font-size: 32rpx;
  font-weight: 800;
  color: #1A1A1A;
  letter-spacing: -0.4rpx;
}

.modal-order-no {
  display: block;
  margin-top: 6rpx;
  font-size: 22rpx;
  color: #888888;
  word-break: break-all;
}

.modal-close {
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  background: #F5F5F0;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
}

.modal-close-text {
  font-size: 36rpx;
  line-height: 1;
  color: #666666;
}

.modal-status {
  align-self: flex-start;
  margin: 8rpx 32rpx 0;
  padding: 6rpx 16rpx;
  border-radius: 8px;
}

.modal-status-text {
  font-size: 22rpx;
  font-weight: 700;
}

.status-active {
  background: #C8FF3E;
}
.status-active .modal-status-text { color: #1A1A1A; }

.status-completed {
  background: #F1F7E8;
}
.status-completed .modal-status-text { color: #52823A; }

.status-overdue {
  background: #FBECEA;
}
.status-overdue .modal-status-text { color: #C0392B; }

.status-refunded {
  background: #F0F0F0;
}
.status-refunded .modal-status-text { color: #999999; }

.status-refunding {
  background: #FFFBE6;
}
.status-refunding .modal-status-text { color: #D48806; }

.modal-body {
  max-height: 52vh;
  padding: 20rpx 32rpx 8rpx;
  box-sizing: border-box;
}

.meta-card {
  background: #F8F8F5;
  border: 1px solid #EDEDE8;
  border-radius: 16px;
  padding: 8rpx 24rpx;
  margin-bottom: 28rpx;
}

.meta-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24rpx;
  padding: 18rpx 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
}

.meta-row:last-child {
  border-bottom: none;
}

.meta-label {
  font-size: 24rpx;
  color: #888888;
  flex-shrink: 0;
}

.meta-value {
  font-size: 24rpx;
  color: #1A1A1A;
  font-weight: 600;
  text-align: right;
  word-break: break-all;
}

.meta-price {
  font-size: 30rpx;
  font-weight: 800;
}

.goods-title {
  display: block;
  font-size: 26rpx;
  font-weight: 800;
  color: #1A1A1A;
  margin-bottom: 12rpx;
}

.goods-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.goods-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 16rpx;
  background: #FFFFFF;
  border: 1px solid #EAEAE6;
  border-radius: 14px;
}

.goods-icon {
  width: 64rpx;
  height: 64rpx;
  border-radius: 12px;
  background: #1A1A1A;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.goods-icon-text {
  color: #C8FF3E;
  font-size: 22rpx;
  font-weight: 800;
}

.goods-info {
  flex: 1;
  min-width: 0;
}

.goods-name {
  display: block;
  font-size: 24rpx;
  font-weight: 700;
  color: #1A1A1A;
  line-height: 1.4;
}

.goods-sub {
  display: block;
  margin-top: 4rpx;
  font-size: 20rpx;
  color: #999999;
}

.goods-aside {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4rpx;
  flex-shrink: 0;
}

.goods-qty {
  font-size: 22rpx;
  color: #666666;
  font-weight: 600;
}

.goods-amount {
  font-size: 24rpx;
  font-weight: 800;
  color: #1A1A1A;
}

.modal-foot {
  padding: 16rpx 32rpx 28rpx;
}

.modal-ok {
  background: #C8FF3E;
  border-radius: 14px;
  padding: 22rpx 0;
  text-align: center;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(200, 255, 62, 0.28);
}

.modal-ok:hover {
  background: #D4FF66;
}

.modal-ok-text {
  font-size: 28rpx;
  font-weight: 800;
  color: #1A1A1A;
}
</style>
