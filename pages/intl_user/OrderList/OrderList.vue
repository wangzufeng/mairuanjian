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
              <text class="order-goods-name">{{ item.order ? item.order.goods_name : '' }}</text>
              <text class="order-spec">{{ item.order ? item.order.goods_spec : '' }}</text>
              <view class="order-price-row">
                <text class="order-price">{{ currencySymbol }}{{ item.order ? item.order.order_gross_rent : '0' }}</text>
                <text class="order-periods" v-if="item.order && item.order.order_stages">{{ item.order.order_stages.length }}{{ $thu ? $thu('orderList.periods') : '期' }}</text>
              </view>
            </view>
          </view>
          <view class="order-card-footer">
            <text class="order-time">{{ item.order ? item.order.order_create_time : '' }}</text>
            <view class="order-detail-btn">
              <text class="order-detail-btn-text">{{ $thu ? $thu('orderList.viewDetail') : '查看详情' }}</text>
              <text class="order-detail-arrow">›</text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import utils from '@/common_th_user/api/request.js'
import { getLocale, registerLocaleChangeCallback } from '@/i18n_th_user.js'

export default {
  data() {
    return {
      statusBarHeight: uni.getSystemInfoSync().statusBarHeight || 0,
      orderList: [],
      loading: true
    }
  },
  computed: {
    currencySymbol() {
      const symbols = { th: '฿', kz: '₸', ru: '₽', km: '$', en: '$' }
      return symbols[getLocale()] || '฿'
    }
  },
  created() {
    registerLocaleChangeCallback(() => { this.$forceUpdate() })
  },
  onShow() {
    this.getOrderList()
  },
  methods: {
    goBack() {
      uni.navigateBack({ delta: 1 })
    },
    async getOrderList() {
      this.loading = true
      try {
        const userId = uni.getStorageSync('user_id')
        const phone = uni.getStorageSync('login_phone') || ''
        const mdmToken = uni.getStorageSync('mdm_token') || ''
        const res = await utils.request({
          url: 'order/cerificationCodeOrder',
          method: 'POST',
          data: mdmToken ? { mdm_token: mdmToken } : { phone, vali_type: 1 }
        })
        if ((res.status == '1001' || res.code == 1001) && Array.isArray(res.data)) {
          this.orderList = res.data
        } else {
          this.orderList = []
        }
      } catch (e) {
        console.error('[OrderList] 获取订单列表失败:', e)
        this.orderList = []
      } finally {
        this.loading = false
      }
    },
    goOrderDetail(item) {
      if (item.mdm_token) uni.setStorageSync('mdm_token', item.mdm_token)
      uni.setStorageSync('user_id', item.user_id)
      uni.setStorageSync('zm_user_id', item.zm_user_id)
      uni.setStorageSync('order_id', item.order_id)
      uni.setStorageSync('platform', item.platform)
      // 订单详情页已由 pages/cart/index 顶替
      uni.navigateTo({ url: '/pages/cart/index' })
    },
    getStatusText(item) {
      if (!item.order) return ''
      const stages = item.order.order_stages || []
      const allPaid = stages.length > 0 && stages.every(s => s.fq_status == 2)
      const hasOverdue = stages.some(s => s.fq_status == 3)
      if (allPaid) return this.$thu ? this.$thu('orderList.statusCompleted') : '已完成'
      if (hasOverdue) return this.$thu ? this.$thu('orderList.statusOverdue') : '有逾期'
      return this.$thu ? this.$thu('orderList.statusActive') : '进行中'
    },
    getStatusClass(item) {
      if (!item.order) return ''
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
.order-detail-btn { display: flex; align-items: center; }
.order-detail-btn-text { font-size: 26rpx; color: #4D7CFE; }
.order-detail-arrow { font-size: 32rpx; color: #4D7CFE; margin-left: 4rpx; }
</style>
