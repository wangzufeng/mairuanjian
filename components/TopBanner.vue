<template>
  <view class="top-banner">
    <text class="banner-text">{{ tt('shop.banner') }}</text>
  </view>
</template>

<script setup>
import { useShopI18n } from '../common_th_user/shop-i18n.js'

const { tt } = useShopI18n()
</script>

<style scoped>
.top-banner {
  width: 100%;
  max-width: 100vw;
  box-sizing: border-box;
  background: linear-gradient(135deg, #C8FF3E, #B8F030);
  padding: 16rpx 20rpx;
  text-align: center;
  overflow: hidden;
}

.banner-text {
  font-size: 24rpx;
  color: #1A1A1A;
  font-weight: 500;
  letter-spacing: 1rpx;
  word-break: break-word;
  display: block;
}

@media screen and (max-width: 750px) {
  .banner-text {
    font-size: 22rpx;
  }
}
</style>
