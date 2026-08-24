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

        <!-- 政策与徽章（右） -->
        <view class="footer-right">
          <view class="footer-links">
            <text class="footer-link-item" @tap="openPolicy('privacy')">{{ tt('policies.privacyTitle') }}</text>
            <text class="footer-link-dot">·</text>
            <text class="footer-link-item" @tap="openPolicy('refund')">{{ tt('policies.refundTitle') }}</text>
          </view>
          <view class="footer-badges">
            <text class="badge">🔒 {{ tt('footer.safePayment') }}</text>
            <text class="badge">✅ {{ tt('footer.licensed') }}</text>
            <text class="badge">⚡ {{ tt('footer.instantDelivery') }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { useShopI18n } from '../common_th_user/shop-i18n.js'

const { tt } = useShopI18n()

function openPolicy(type) {
  uni.navigateTo({ url: `/pages/legal/policy?type=${type}` })
}
</script>

<style scoped>
.footer {
  background: #141414;
  margin-top: auto;
  width: 100%;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.footer-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 72rpx 40rpx 56rpx;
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
  margin-bottom: 16rpx;
}

.logo-icon {
  width: 52rpx;
  height: 52rpx;
  background: #FFFFFF;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 14rpx;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
}

.logo-letter {
  color: #141414;
  font-size: 28rpx;
  font-weight: 900;
}

.logo-text {
  font-size: 30rpx;
  font-weight: 800;
  color: #FFFFFF;
  letter-spacing: -0.5rpx;
}

.footer-slogan {
  font-size: 24rpx;
  color: #888888;
  line-height: 1.6;
}

.footer-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 16rpx;
  flex-shrink: 0;
}

.footer-links {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.footer-link-item {
  font-size: 22rpx;
  color: #999999;
  cursor: pointer;
  transition: color 0.2s;
}

.footer-link-item:hover {
  color: #C8FF3E;
  text-decoration: underline;
}

.footer-link-dot {
  font-size: 20rpx;
  color: #555555;
}

.footer-badges {
  display: flex;
  flex-shrink: 0;
  gap: 16rpx;
  align-items: center;
  flex-wrap: wrap;
}

.badge {
  font-size: 22rpx;
  color: #BBBBBB;
  white-space: nowrap;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 8rpx 20rpx;
  border-radius: 20rpx;
  transition: all 0.2s ease;
}

.badge:hover {
  background: rgba(255, 255, 255, 0.12);
  color: #FFFFFF;
}

@media screen and (max-width: 750px) {
  .footer-inner {
    padding: 48rpx 24rpx 36rpx;
  }

  .footer-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 28rpx;
  }

  .footer-badges {
    width: 100%;
    gap: 12rpx;
  }

  .badge {
    padding: 6rpx 16rpx;
    font-size: 20rpx;
  }
}
</style>
