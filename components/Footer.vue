<template>
  <view class="footer">
    <view class="footer-inner">
      <view class="footer-row">
        <!-- 品牌信息（左） -->
        <view class="footer-brand">
          <view class="footer-logo">
            <view class="logo-icon">
              <text class="logo-letter">1</text>
            </view>
            <text class="logo-text">1243.com</text>
          </view>
          <text class="footer-slogan">{{ tt('footer.slogan') }}</text>
        </view>

        <!-- 徽章（右） -->
        <view class="footer-badges">
          <text class="badge">🔒 {{ tt('footer.safePayment') }}</text>
          <text class="badge">✅ {{ tt('footer.licensed') }}</text>
          <text class="badge">⚡ {{ tt('footer.instantDelivery') }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { useShopI18n } from '../common_th_user/shop-i18n.js'

const { tt } = useShopI18n()
</script>

<style scoped>
.footer {
  background: #1A1A1A;
  margin-top: auto;
  width: 100%;
}

.footer-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 80rpx 40rpx 60rpx;
}

.footer-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 40rpx;
}

.footer-brand {
  flex: 1;
  min-width: 0;
}

.footer-logo {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
}

.logo-icon {
  width: 56rpx;
  height: 56rpx;
  background: #FFFFFF;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 14rpx;
}

.logo-letter {
  color: #1A1A1A;
  font-size: 28rpx;
  font-weight: 800;
}

.logo-text {
  font-size: 28rpx;
  font-weight: 800;
  color: #FFFFFF;
  letter-spacing: 0;
}

.footer-slogan {
  font-size: 26rpx;
  color: #999999;
  line-height: 1.6;
}

.footer-badges {
  display: flex;
  flex-shrink: 0;
  gap: 24rpx;
  align-items: center;
}

.badge {
  font-size: 22rpx;
  color: #999999;
  white-space: nowrap;
}

@media screen and (max-width: 750px) {
  .footer-inner {
    padding: 60rpx 24rpx 40rpx;
  }

  .footer-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 32rpx;
  }

  .footer-badges {
    flex-wrap: wrap;
  }
}
</style>
