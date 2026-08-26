<template>
  <view class="order-list-page">
    <!-- 导航栏 -->
    <view class="navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="navbar-content">
        <view class="navbar-back" @click="goBack">
          <text class="navbar-back-icon">‹</text>
        </view>
        <text class="navbar-title">{{ $thu ? $thu('orderList.title') : '订单列表' }}</text>
        <view class="navbar-placeholder"></view>
      </view>
    </view>

    <!-- 列表内容 -->
    <view class="list-container" :style="{ paddingTop: (statusBarHeight + 44 + 12) + 'px' }">
      <!-- 加载中 -->
      <view v-if="loading" class="loading-wrap">
        <text class="loading-text">{{ $thu ? $thu('comText.loadText0') : '加载中...' }}</text>
      </view>

      <!-- 空状态 -->
      <view v-else-if="orderList.length === 0" class="empty-wrap">
        <text class="empty-icon">📋</text>
        <text class="empty-text">{{ $thu ? $thu('orderList.empty') : '暂无订单' }}</text>
      </view>

      <!-- 订单列表 -->
      <view v-else>
        <view
          v-for="(item, index) in orderList"
          :key="item.order_id || index"
          class="order-card"
          @click="goOrderDetail(item)"
        >
          <view class="order-card-header">
            <text class="order-id">{{ $thu ? $thu('orderList.orderNo') : '订单号' }}：{{ item.order_id }}</text>
            <text class="order-status" :class="getStatusClass(item)">{{ getStatusText(item) }}</text>
          </view>
          <view class="order-card-body">
            <image
              class="order-thumb"
              :src="item.order && item.order.goods_order_thumbnail ? 'https://zulinpw.oss-ap-southeast-1.aliyuncs.com/' + item.order.goods_order_thumbnail : '/static/aidex/images/iphone_mock.svg'"
              mode="aspectFit"
            />
            <view class="order-info">
              <!-- 原写法（临时方案恢复时启用）：<text class="order-goods-name">{{ item.order ? item.order.goods_name : '' }}</text> -->
              <text class="order-goods-name">{{ item.order ? displayGoodsName(item.order.goods_name) : '' }}</text>
              <text class="order-spec">{{ item.order ? displayGoodsSpec(item.order) : '' }}</text>
              <view class="order-price-row">
                <text class="order-price">{{ currencySymbol }}{{ item.order ? item.order.order_gross_rent : '0' }}</text>
                <text class="order-periods" v-if="item.order && item.order.order_stages">{{ item.order.order_stages.length }}{{ $thu ? $thu('orderList.periods') : '期' }}</text>
              </view>
            </view>
          </view>
          <view class="order-card-footer">
            <text class="order-time">{{ item.order ? item.order.order_create_time : '' }}</text>
            <view class="order-actions">
              <!-- 退货按钮：提交后进入审核中状态，不立即退款 -->
              <view
                v-if="!isOrderRefunded(item)"
                class="btn-action btn-return"
                :class="{ 'btn-action-disabled': isOrderRefundPending(item) }"
                @click.stop="handleReturn(item)"
              >
                <text class="btn-action-text btn-return-text">
                  {{ isOrderRefundPending(item) ? ($thu ? $thu('orderList.statusRefunding') : '审核中') : ($thu ? $thu('orderList.returnGoods') : '退货') }}
                </text>
              </view>

              <!-- 确认收货按钮 -->
              <view
                v-if="!isOrderRefunded(item) && !isOrderRefundPending(item)"
                class="btn-action btn-confirm-receipt"
                :class="{ 'btn-action-disabled': isOrderReceived(item) }"
                @click.stop="handleConfirmReceipt(item)"
              >
                <text class="btn-action-text btn-confirm-text">
                  {{ isOrderReceived(item) ? ($thu ? $thu('orderList.alreadyReceived') : '已收货') : ($thu ? $thu('orderList.confirmReceipt') : '确认收货') }}
                </text>
              </view>

              <view class="order-detail-btn" @click.stop="goOrderDetail(item)">
                <text class="order-detail-btn-text">{{ $thu ? $thu('orderList.viewDetail') : '查看详情' }}</text>
                <text class="order-detail-arrow">›</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <ShopOrderDetailModal
      :visible="!!selectedShopOrder"
      :order-item="selectedShopOrder"
      :currency-symbol="currencySymbol"
      :status-text="selectedShopOrder ? getStatusText(selectedShopOrder) : ''"
      :status-class="selectedShopOrder ? getStatusClass(selectedShopOrder) : ''"
      @close="selectedShopOrder = null"
    />
  </view>
</template>

<script>
import utils from '@/common_th_user/api/request.js'
import { useStore } from '@/store/index.js'
import { getLocale, registerLocaleChangeCallback, t } from '@/i18n_th_user.js'
import { formatOrderGoodsName, localizeOrderSpec } from '@/common_th_user/shop-i18n.js'
import ShopOrderDetailModal from '@/components/ShopOrderDetailModal.vue'

export default {
  components: { ShopOrderDetailModal },
  data() {
    return {
      statusBarHeight: uni.getSystemInfoSync().statusBarHeight || 0,
      orderList: [],
      loading: true,
      shopStore: null,
      selectedShopOrder: null
    }
  },
  computed: {
    currencySymbol() {
      const symbols = { th: '฿', kz: '₸', ru: '₽', km: '$', en: '$' }
      return symbols[getLocale()] || '฿'
    }
  },
  created() {
    this.shopStore = useStore()
    registerLocaleChangeCallback(() => { this.$forceUpdate() })
  },
  onShow() {
    this.getOrderList()
  },
  methods: {
    // 按当前语言展示订单设备名；历史标题中的旧语言系统名会被替换
    displayGoodsName(name) {
      return formatOrderGoodsName(name, t('shop.aiSystemName'))
    },
    // 按当前语言展示订单规格
    displayGoodsSpec(order) {
      return localizeOrderSpec(order, t)
    },
    goBack() {
      uni.navigateBack({ delta: 1 })
    },
    async getOrderList() {
      this.loading = true
      let serverOrders = []
      try {
        const phone = uni.getStorageSync('login_phone') || ''
        const mdmToken = uni.getStorageSync('mdm_token') || ''
        if (mdmToken || phone) {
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
        console.error('[OrderList] 获取订单列表失败:', e)
      }

      let localOrders = this.shopStore ? this.shopStore.shopOrders : []
      if (this.shopStore && typeof this.shopStore.autoApproveRefunds === 'function') {
        this.shopStore.autoApproveRefunds()
      }
      if (!Array.isArray(localOrders) || localOrders.length === 0) {
        localOrders = []
        try {
          const raw = uni.getStorageSync('shop_orders')
          if (raw) localOrders = JSON.parse(raw)
        } catch (e) {}
      }

      this.orderList = [...localOrders, ...serverOrders]
      this.loading = false
    },
    goOrderDetail(item) {
      if (item.isShopOrder) {
        this.selectedShopOrder = item
        return
      }
      if (item.mdm_token) uni.setStorageSync('mdm_token', item.mdm_token)
      uni.setStorageSync('user_id', item.user_id)
      uni.setStorageSync('zm_user_id', item.zm_user_id)
      uni.setStorageSync('order_id', item.order_id)
      uni.setStorageSync('platform', item.platform)
      // 订单详情页已由 pages/cart/index 顶替
      uni.navigateTo({ url: '/pages/cart/index' })
    },
    isOrderRefunded(item) {
      if (!item) return false
      if (item.refunded) return true
      if (item.order && (item.order.refunded || item.order.status === 'refunded')) return true
      const stages = (item.order && item.order.order_stages) || []
      return stages.some(s => s.fq_status == 4)
    },
    isOrderRefundPending(item) {
      if (!item) return false
      if (item.refundStatus === 'pending') return true
      return !!(item.order && item.order.refundStatus === 'pending')
    },
    isOrderReceived(item) {
      if (!item) return false
      if (item.received) return true
      if (item.order && (item.order.received || item.order.status === 'completed')) return true
      return false
    },
    handleConfirmReceipt(item) {
      if (this.isOrderReceived(item)) {
        uni.showToast({ title: this.$thu ? this.$thu('orderList.alreadyReceived') : '已收货', icon: 'none' })
        return
      }
      uni.showModal({
        title: this.$thu ? this.$thu('orderList.receiptConfirmTitle') : '确认收货',
        content: this.$thu ? this.$thu('orderList.receiptConfirmContent') : '确认已收到该商品并完成交付吗？',
        confirmText: this.$thu ? this.$thu('order.confirm') : '确定',
        cancelText: this.$thu ? this.$thu('order.cancel') : '取消',
        success: (res) => {
          if (res.confirm) {
            item.received = true
            if (item.order) {
              item.order.received = true
              item.order.status = 'completed'
            }
            try {
              const raw = uni.getStorageSync('shop_orders')
              if (raw) {
                const list = JSON.parse(raw)
                const target = list.find(o => o.order_id === item.order_id)
                if (target) {
                  target.received = true
                  if (target.order) {
                    target.order.received = true
                    target.order.status = 'completed'
                  }
                  uni.setStorageSync('shop_orders', JSON.stringify(list))
                }
              }
            } catch (e) {}

            uni.showToast({
              title: this.$thu ? this.$thu('orderList.receiptSuccess') : '已确认收货',
              icon: 'success'
            })
            this.getOrderList()
          }
        }
      })
    },
    handleReturn(item) {
      if (this.isOrderRefunded(item)) {
        uni.showToast({ title: this.$thu ? this.$thu('orderList.statusRefunded') : '已退货', icon: 'none' })
        return
      }
      if (this.isOrderRefundPending(item)) {
        uni.showToast({ title: this.$thu ? this.$thu('orderList.statusRefunding') : '审核中', icon: 'none' })
        return
      }
      uni.showModal({
        title: this.$thu ? this.$thu('orderList.returnConfirmTitle') : '申请退货',
        content: this.$thu ? this.$thu('orderList.returnConfirmContent') : '确定要对该订单申请退货退款吗？提交后将由平台审核。',
        confirmText: this.$thu ? this.$thu('order.confirm') : '确定',
        cancelText: this.$thu ? this.$thu('order.cancel') : '取消',
        success: (res) => {
          if (res.confirm) {
            const submitted = item.isShopOrder && this.shopStore
              ? this.shopStore.refundOrder(item.order_id)
              : true
            if (!submitted) {
              uni.showToast({ title: this.$thu ? this.$thu('orderList.statusRefunded') : '已退货', icon: 'none' })
              return
            }
            const requestedAt = item.refundRequestedAt || new Date().toISOString()
            item.refundStatus = 'pending'
            item.refundRequestedAt = requestedAt
            if (item.order) {
              item.order.refundStatus = 'pending'
              item.order.refundRequestedAt = requestedAt
            }
            try {
              const raw = uni.getStorageSync('shop_orders')
              if (raw) {
                const list = JSON.parse(raw)
                const target = list.find(o => o.order_id === item.order_id)
                if (target) {
                  target.refundStatus = 'pending'
                  target.refundRequestedAt = requestedAt
                  if (target.order) {
                    target.order.refundStatus = 'pending'
                    target.order.refundRequestedAt = requestedAt
                  }
                  uni.setStorageSync('shop_orders', JSON.stringify(list))
                }
              }
            } catch (e) {}

            uni.showToast({
              title: this.$thu ? this.$thu('orderList.returnSuccess') : '退货申请已提交，等待审核',
              icon: 'success'
            })
            this.getOrderList()
          }
        }
      })
    },
    getStatusText(item) {
      if (!item.order) return ''
      if (this.isOrderRefunded(item)) {
        return this.$thu ? this.$thu('orderList.statusRefunded') : '已退货'
      }
      if (this.isOrderRefundPending(item)) {
        return this.$thu ? this.$thu('orderList.statusRefunding') : '审核中'
      }
      if (this.isOrderReceived(item)) {
        return this.$thu ? this.$thu('orderList.statusCompleted') : '已完成'
      }
      const stages = item.order.order_stages || []
      const allPaid = stages.length > 0 && stages.every(s => s.fq_status == 2)
      const hasOverdue = stages.some(s => s.fq_status == 3)
      if (allPaid) return this.$thu ? this.$thu('orderList.statusCompleted') : '已完成'
      if (hasOverdue) return this.$thu ? this.$thu('orderList.statusOverdue') : '有逾期'
      return this.$thu ? this.$thu('orderList.statusActive') : '进行中'
    },
    getStatusClass(item) {
      if (!item.order) return ''
      if (this.isOrderRefunded(item)) return 'status-refunded'
      if (this.isOrderRefundPending(item)) return 'status-refunding'
      if (this.isOrderReceived(item)) return 'status-completed'
      const stages = item.order.order_stages || []
      const allPaid = stages.length > 0 && stages.every(s => s.fq_status == 2)
      const hasOverdue = stages.some(s => s.fq_status == 3)
      if (allPaid) return 'status-completed'
      if (hasOverdue) return 'status-overdue'
      return 'status-active'
    }
  }
}
</script>

<style scoped>
.order-list-page { min-height: 100vh; background: #f2f4f7; }

/* 导航栏 */
.navbar { position: fixed; top: 0; left: 0; right: 0; background: #fff; z-index: 999; border-bottom: 1rpx solid #eee; }
.navbar-content { height: 44px; display: flex; align-items: center; justify-content: space-between; padding: 0 20rpx; }
.navbar-back { width: 60rpx; height: 44px; display: flex; align-items: center; }
.navbar-back-icon { font-size: 52rpx; color: #333; }
.navbar-title { font-size: 34rpx; font-weight: 600; color: #333; }
.navbar-placeholder { width: 60rpx; }

/* 内容区 */
.list-container { padding: 0 24rpx 24rpx; }

/* 加载和空状态 */
.loading-wrap, .empty-wrap { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 160rpx 0; }
.loading-text { font-size: 28rpx; color: #999; }
.empty-icon { font-size: 80rpx; margin-bottom: 24rpx; }
.empty-text { font-size: 30rpx; color: #999; }

/* 订单卡片 */
.order-card { background: #fff; border-radius: 20rpx; padding: 28rpx; margin-bottom: 20rpx; box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.04); }
.order-card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20rpx; padding-bottom: 16rpx; border-bottom: 1rpx solid #f0f0f0; }
.order-id { font-size: 24rpx; color: #999; }
.order-status { font-size: 24rpx; font-weight: 500; padding: 4rpx 16rpx; border-radius: 8rpx; }
.status-active { color: #4D7CFE; background: #EEF3FF; }
.status-completed { color: #52c41a; background: #f6ffed; }
.status-overdue { color: #e74c3c; background: #fff2f0; }
.status-refunding { color: #d48806; background: #fffbe6; }

.order-card-body { display: flex; align-items: center; margin-bottom: 20rpx; }
.order-thumb { width: 120rpx; height: 120rpx; border-radius: 12rpx; background: #f8f8f8; margin-right: 20rpx; flex-shrink: 0; }
.order-info { flex: 1; min-width: 0; }
.order-goods-name { font-size: 28rpx; color: #333; font-weight: 500; margin-bottom: 8rpx; display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.order-spec { font-size: 24rpx; color: #999; margin-bottom: 12rpx; display: block; }
.order-price-row { display: flex; align-items: center; gap: 16rpx; }
.order-price { font-size: 30rpx; color: #4D7CFE; font-weight: 600; }
.order-periods { font-size: 22rpx; color: #999; background: #f5f5f5; padding: 4rpx 12rpx; border-radius: 6rpx; }

.order-card-footer { display: flex; justify-content: space-between; align-items: center; padding-top: 16rpx; border-top: 1rpx solid #f0f0f0; }
.order-time { font-size: 24rpx; color: #999; }
.order-actions { display: flex; align-items: center; gap: 16rpx; }
.btn-action { padding: 8rpx 20rpx; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.btn-return { background: #fff0f0; border: 1rpx solid #ffd1d1; }
.btn-return-text { color: #e74c3c; font-size: 24rpx; font-weight: 500; }
.btn-confirm-receipt { background: #1a1a1a; border: 1rpx solid #1a1a1a; }
.btn-confirm-text { color: #ffffff; font-size: 24rpx; font-weight: 600; }
.btn-action-disabled { background: #f0f0f0; border-color: #e0e0e0; cursor: default; }
.btn-action-disabled .btn-confirm-text { color: #999999; }
.btn-action-disabled .btn-return-text { color: #999999; }
.status-refunded { color: #999999; background: #f0f0f0; }
.order-detail-btn { display: flex; align-items: center; cursor: pointer; margin-left: 8rpx; }
.order-detail-btn-text { font-size: 26rpx; color: #4D7CFE; }
.order-detail-arrow { font-size: 32rpx; color: #4D7CFE; margin-left: 4rpx; }
</style>
