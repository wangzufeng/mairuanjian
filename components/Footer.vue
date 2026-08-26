<template>
  <view class="footer">
    <view class="footer-inner">
      <!-- 顶部行：品牌与政策徽章 -->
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

      <!-- 中间分割线 -->
      <view class="footer-divider"></view>

      <!-- 企业主体与备案登记信息 -->
      <view class="footer-company-section">
        <view class="company-header-row">
          <text class="company-name-cn">三聯科技有限公司</text>
          <text class="company-name-en">SANLIAN TECHNOLOGY CO., LIMITED</text>
          <view class="company-code-badge">
            <text class="company-code-label">{{ tt('company.numberLabel') }}:</text>
            <text class="company-code-val">78738047</text>
          </view>
        </view>
        <view class="company-address-row">
          <text class="company-addr-icon">📍</text>
          <text class="company-addr-label">{{ tt('company.addressLabel') }}:</text>
          <text class="company-addr-text">807A, 8/F, TWO HARBOURFRONT 22 TAK FUNG ST HUNG HOM HONG KONG</text>
        </view>
      </view>

      <!-- 底部版权声明 -->
      <view class="footer-bottom">
        <text class="footer-copyright">© 2026 SANLIAN TECHNOLOGY CO., LIMITED (三聯科技有限公司). {{ tt('company.allRightsReserved') }}.</text>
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
  padding: 64rpx 40rpx 48rpx;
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

/* 分割线 */
.footer-divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.08);
  margin: 40rpx 0 32rpx;
}

/* 公司主体与备案信息 */
.footer-company-section {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.company-header-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16rpx;
}

.company-name-cn {
  font-size: 26rpx;
  font-weight: 700;
  color: #E0E0E0;
  letter-spacing: 0.5rpx;
}

.company-name-en {
  font-size: 24rpx;
  font-weight: 600;
  color: #AAAAAA;
  letter-spacing: 0.5rpx;
}

.company-code-badge {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  background: rgba(200, 255, 62, 0.12);
  border: 1px solid rgba(200, 255, 62, 0.3);
  padding: 4rpx 16rpx;
  border-radius: 12rpx;
}

.company-code-label {
  font-size: 20rpx;
  color: #C8FF3E;
  font-weight: 500;
}

.company-code-val {
  font-size: 22rpx;
  color: #FFFFFF;
  font-weight: 700;
  letter-spacing: 1rpx;
}

.company-address-row {
  display: flex;
  align-items: flex-start;
  gap: 10rpx;
  line-height: 1.5;
}

.company-addr-icon {
  font-size: 22rpx;
  line-height: 1.5;
}

.company-addr-label {
  font-size: 22rpx;
  color: #888888;
  flex-shrink: 0;
}

.company-addr-text {
  font-size: 22rpx;
  color: #9E9E9E;
  word-break: break-word;
}

/* 底部版权 */
.footer-bottom {
  margin-top: 28rpx;
  padding-top: 24rpx;
  border-top: 1px dashed rgba(255, 255, 255, 0.06);
}

.footer-copyright {
  font-size: 20rpx;
  color: #666666;
  line-height: 1.5;
  display: block;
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

  .footer-right {
    align-items: flex-start;
    width: 100%;
  }

  .footer-badges {
    width: 100%;
    gap: 12rpx;
  }

  .badge {
    padding: 6rpx 16rpx;
    font-size: 20rpx;
  }

  .company-header-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 10rpx;
  }

  .company-name-cn {
    font-size: 26rpx;
  }

  .company-name-en {
    font-size: 22rpx;
  }
}
</style>
