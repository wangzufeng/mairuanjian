<template>
  <view class="result_page">
    <view class="result_icon">
      <text v-if="isSuccess" class="icon_success">✓</text>
      <text v-else class="icon_fail">✕</text>
    </view>
    <view class="result_text">
      <text v-if="isSuccess">{{ $thu ? $thu('payment.success') : '支付成功' }}</text>
      <text v-else>{{ $thu ? $thu('payment.fail') : '支付失败' }}</text>
    </view>
    <view class="result_btn" @click="goBack">
      {{ $thu ? $thu('payment.backToOrder') : '返回订单' }}
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      isSuccess: true,
      billType: 1
    }
  },
  onLoad(options) {
    if (options.status === "fail") {
      this.isSuccess = false;
    }
    // #ifdef H5
    const params = this.getAllParams();
    this.billType = params.billType || 1;
    // #endif
  },
  methods: {
    goBack() {
      if (this.billType == 1) {
        // 订单详情页已由 pages/cart/index 顶替
        uni.redirectTo({ url: "/pages/cart/index?from_payment=true" });
      } else {
        uni.redirectTo({ url: "/pages/intl_user/logo/logo?from_payment=true&logoType=2" });
      }
    },
    getAllParams() {
      // #ifdef H5
      const url = window.location.href;
      const allParams = {};
      const paramMatches = url.match(/(?:[?&]|#.*?[?&])([^=&#]+)=([^&#]*)/g);
      if (paramMatches) {
        paramMatches.forEach(match => {
          const cleanMatch = match.replace(/^([^?&]*[?&])/, '');
          const [key, value] = cleanMatch.split('=');
          if (key && value !== undefined) {
            allParams[decodeURIComponent(key)] = decodeURIComponent(value);
          }
        });
      }
      return allParams;
      // #endif
      // #ifndef H5
      return {};
      // #endif
    }
  }
}
</script>

<style scoped>
.result_page { display: flex; flex-direction: column; align-items: center; justify-content: center; padding-top: 200rpx; }
.result_icon { width: 160rpx; height: 160rpx; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-bottom: 40rpx; }
.icon_success { width: 160rpx; height: 160rpx; line-height: 160rpx; text-align: center; border-radius: 50%; background-color: #52c41a; color: white; font-size: 80rpx; }
.icon_fail { width: 160rpx; height: 160rpx; line-height: 160rpx; text-align: center; border-radius: 50%; background-color: #ff4d4f; color: white; font-size: 80rpx; }
.result_text { font-size: 36rpx; color: #333; margin-bottom: 60rpx; }
.result_btn { padding: 24rpx 80rpx; background-color: #007aff; color: white; border-radius: 40rpx; font-size: 32rpx; }
</style>

