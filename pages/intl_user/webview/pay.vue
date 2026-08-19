<template>
  <view class="pay-webview">
    <web-view v-if="payUrl" :src="payUrl"></web-view>
    <view v-else class="loading">
      <text>加载中...</text>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      payUrl: ''
    }
  },
  onLoad(options) {
    if (options.url) {
      this.payUrl = decodeURIComponent(options.url)
    }
  }
}
</script>

<style scoped>
.pay-webview {
  width: 100%;
  height: 100vh;
}
.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
  font-size: 28rpx;
  color: #999;
}
</style>

