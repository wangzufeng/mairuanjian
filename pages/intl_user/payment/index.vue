<template>
  <view class="payment-page">
    <!-- H5端导航栏 -->
    <!-- #ifndef APP-PLUS -->
    <view class="custom-navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="navbar-content">
        <view class="navbar-back" @click="goBack">
          <text class="navbar-back-icon">‹</text>
        </view>
        <view class="navbar-title">
          <text>{{ $thu ? $thu('payment.title') : '支付' }}</text>
        </view>
        <view class="navbar-right-placeholder"></view>
      </view>
    </view>
    <view :style="{ height: (statusBarHeight + 44) + 'px' }"></view>
    <!-- #endif -->

    <!-- APP端用cover-view覆盖在web-view上 -->
    <!-- #ifdef APP-PLUS -->
    <cover-view class="app-navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <cover-view class="navbar-content">
        <cover-view class="navbar-back" @click="goBack">
          <cover-view class="navbar-back-icon">‹</cover-view>
        </cover-view>
        <cover-view class="navbar-title">
          <cover-view>{{ $thu ? $thu('payment.title') : '支付' }}</cover-view>
        </cover-view>
        <cover-view class="navbar-right-placeholder"></cover-view>
      </cover-view>
    </cover-view>
    <!-- #endif -->

    <web-view v-if="checkoutUrl" :src="checkoutUrl" @message="onMessage"></web-view>
    <view v-else class="loading-container">
      <text class="loading-text">{{ $thu ? $thu('comText.loadText0') : '正在加载...' }}</text>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      checkoutUrl: '',
      order_id: '',
      stages_id: '',
      payment_method: '',
      total_amount: '',
      statusBarHeight: 0,
    };
  },
  onLoad(options) {
    const sysInfo = uni.getSystemInfoSync();
    this.statusBarHeight = sysInfo.statusBarHeight || 0;
    if (options.checkoutUrl) {
      this.checkoutUrl = decodeURIComponent(options.checkoutUrl);
    }
    if (options.order_id) this.order_id = options.order_id;
    if (options.stages_id) this.stages_id = options.stages_id;
    if (options.payment_method) this.payment_method = options.payment_method;
    if (options.total_amount) this.total_amount = options.total_amount;
  },
  methods: {
    onMessage(e) {
      console.log('web-view message:', e.detail);
    },
    goBack() {
      uni.navigateBack({ delta: 1 });
    },
  },
};
</script>

<style scoped>
.payment-page {
  width: 100%;
  height: 100vh;
  position: relative;
  display: flex;
  flex-direction: column;
}

/* 自定义导航栏 */
.custom-navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: #ffffff;
  z-index: 9999;
  border-bottom: 1px solid #333;
}

/* APP端cover-view导航栏 */
.app-navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background-color: #ffffff;
  z-index: 9999;
  border-bottom-width: 1px;
  border-bottom-color: #eeeeee;
  border-bottom-style: solid;
}
.navbar-content {
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20rpx;
}
.navbar-back {
  width: 80rpx;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding-left: 8rpx;
}
.navbar-back-icon {
  font-size: 72rpx;
  color: #333;
  line-height: 1;
}
.navbar-title {
  flex: 1;
  text-align: center;
  font-size: 34rpx;
  font-weight: 600;
  color: #333;
}
.navbar-right-placeholder {
  width: 60rpx;
  border: none;
  background: transparent;
  text-decoration: none;
  outline: none;
}
.loading-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}
.loading-text {
  font-size: 28rpx;
  color: #999;
}
</style>
