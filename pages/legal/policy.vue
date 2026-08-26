<template>
  <view class="policy-page">
    <view class="policy-header">
      <view class="back-btn" @tap="goBack">
        <text class="back-icon">←</text>
      </view>
      <text class="header-title">{{ activeTab === 'privacy' ? tt('policies.privacyTitle') : tt('policies.refundTitle') }}</text>
      <view class="header-placeholder"></view>
    </view>

    <view class="policy-body">
      <!-- 政策分类切换 Tab -->
      <view class="tab-nav">
        <view
          class="tab-item"
          :class="{ active: activeTab === 'privacy' }"
          @tap="activeTab = 'privacy'"
        >
          <text class="tab-text">{{ tt('policies.tabPrivacy') }}</text>
        </view>
        <view
          class="tab-item"
          :class="{ active: activeTab === 'refund' }"
          @tap="activeTab = 'refund'"
        >
          <text class="tab-text">{{ tt('policies.tabRefund') }}</text>
        </view>
      </view>

      <!-- 政策主体内容卡片 -->
      <view class="policy-card">
        <view class="policy-badge-row">
          <view class="policy-badge">
            <text class="badge-dot">●</text>
            <text class="badge-text">{{ tt('policies.complianceTag') }}</text>
          </view>
          <text class="update-time">{{ tt('policies.lastUpdated') }}: 2026-08-24</text>
        </view>

        <!-- 隐私政策内容 -->
        <view v-if="activeTab === 'privacy'" class="policy-content">
          <text class="policy-main-title">{{ tt('policies.privacyHeading') }}</text>
          <text class="policy-lead">{{ tt('policies.privacyIntro') }}</text>

          <view class="section-block" v-for="(sec, idx) in privacySections" :key="'priv-' + idx">
            <text class="section-heading">{{ sec.title }}</text>
            <text class="section-para">{{ sec.content }}</text>
          </view>
        </view>

        <!-- 退换货政策内容 -->
        <view v-else class="policy-content">
          <text class="policy-main-title">{{ tt('policies.refundHeading') }}</text>
          <text class="policy-lead">{{ tt('policies.refundIntro') }}</text>

          <view class="section-block" v-for="(sec, idx) in refundSections" :key="'ref-' + idx">
            <text class="section-heading">{{ sec.title }}</text>
            <text class="section-para">{{ sec.content }}</text>
          </view>
        </view>

        <!-- 数据权利行使操作条（被遗忘权/删除权） -->
        <view v-if="activeTab === 'privacy'" class="policy-action-row">
          <view class="policy-action-card">
            <view class="action-meta">
              <text class="action-title">🗑️ {{ tt('mine.clearCache') }}</text>
              <text class="action-desc">{{ tt('mine.clearCacheDesc') }}</text>
            </view>
            <view class="action-btn" @tap="handleClearCache">
              <text class="action-btn-text">{{ tt('mine.clearCache') }}</text>
            </view>
          </view>
        </view>

        <!-- 平台运营主体与企业注册信息 -->
        <view class="policy-company-card">
          <view class="company-card-header">
            <view class="company-card-badge">🏢 {{ tt('company.entityLabel') }}</view>
            <view class="company-card-reg">
              <text class="reg-label">{{ tt('company.numberLabel') }}: </text>
              <text class="reg-val">78738047</text>
            </view>
          </view>
          <view class="company-card-body">
            <text class="company-card-name">三聯科技有限公司 (SANLIAN TECHNOLOGY CO., LIMITED)</text>
            <view class="company-card-addr">
              <text class="addr-label">📍 {{ tt('company.addressLabel') }}: </text>
              <text class="addr-text">807A, 8/F, TWO HARBOURFRONT 22 TAK FUNG ST HUNG HOM HONG KONG</text>
            </view>
          </view>
        </view>

        <!-- 法律适用与联系支持栏 -->
        <view class="policy-footer-note">
          <view class="note-icon">⚖️</view>
          <view class="note-meta">
            <text class="note-title">{{ tt('policies.legalNoticeTitle') }}</text>
            <text class="note-desc">{{ tt('policies.legalNoticeDesc') }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { t, registerLocaleChangeCallback } from '@/i18n_th_user.js'

// 政策页按登录所选语言展示对应法域文本，不被商城四语归一化改写（避免哈语读到俄法、英语读到柬埔寨法）。
const localeTick = ref(0)
registerLocaleChangeCallback(() => {
  localeTick.value += 1
})
function tt(key) {
  void localeTick.value
  return t(key)
}
const activeTab = ref('privacy')

onLoad((options) => {
  if (options && options.type && ['privacy', 'refund'].includes(options.type)) {
    activeTab.value = options.type
  }
})

function goBack() {
  const pages = getCurrentPages()
  if (pages.length > 1) {
    uni.navigateBack()
  } else {
    uni.reLaunch({ url: '/pages/cart/index' })
  }
}

const privacySections = computed(() => {
  return [
    {
      title: tt('policies.privSec1Title'),
      content: tt('policies.privSec1Content')
    },
    {
      title: tt('policies.privSec2Title'),
      content: tt('policies.privSec2Content')
    },
    {
      title: tt('policies.privSec3Title'),
      content: tt('policies.privSec3Content')
    },
    {
      title: tt('policies.privSec4Title'),
      content: tt('policies.privSec4Content')
    },
    {
      title: tt('policies.privSec5Title'),
      content: tt('policies.privSec5Content')
    },
    {
      title: tt('policies.privSec6Title'),
      content: tt('policies.privSec6Content')
    }
  ].filter(s => s.title && s.content)
})

const refundSections = computed(() => {
  return [
    {
      title: tt('policies.refSec1Title'),
      content: tt('policies.refSec1Content')
    },
    {
      title: tt('policies.refSec2Title'),
      content: tt('policies.refSec2Content')
    },
    {
      title: tt('policies.refSec3Title'),
      content: tt('policies.refSec3Content')
    },
    {
      title: tt('policies.refSec4Title'),
      content: tt('policies.refSec4Content')
    },
    {
      title: tt('policies.refSec5Title'),
      content: tt('policies.refSec5Content')
    }
  ].filter(s => s.title && s.content)
})

function handleClearCache() {
  uni.showModal({
    title: tt('mine.clearCacheConfirmTitle'),
    content: tt('mine.clearCacheConfirmContent'),
    confirmColor: '#E53935',
    success: (res) => {
      if (!res.confirm) return

      const currentLang = uni.getStorageSync('app_locale') || uni.getStorageSync('locale')

      try {
        uni.clearStorageSync()
      } catch (e) {}

      if (currentLang) {
        try {
          uni.setStorageSync('app_locale', currentLang)
          uni.setStorageSync('locale', currentLang)
        } catch (e) {}
      }

      uni.showToast({
        title: tt('mine.clearCacheSuccess'),
        icon: 'success',
        duration: 1500
      })
    }
  })
}
</script>

<style scoped>
.policy-page {
  min-height: 100vh;
  background: #F5F5F0;
  padding-bottom: 120rpx;
}

.policy-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 32rpx;
  background: #FFFFFF;
  border-bottom: 1px solid #EAEAE5;
  position: sticky;
  top: 0;
  z-index: 50;
}

.back-btn {
  width: 68rpx;
  height: 68rpx;
  border-radius: 50%;
  background: #F0F0EA;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.back-icon {
  font-size: 32rpx;
  color: #1A1A1A;
  font-weight: bold;
}

.header-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #1A1A1A;
}

.header-placeholder {
  width: 68rpx;
}

.policy-body {
  max-width: 900px;
  margin: 0 auto;
  padding: 32rpx 24rpx;
}

.tab-nav {
  display: flex;
  background: #EAEAE4;
  border-radius: 16rpx;
  padding: 6rpx;
  margin-bottom: 28rpx;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 18rpx 0;
  border-radius: 12rpx;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab-item.active {
  background: #1A1A1A;
}

.tab-item.active .tab-text {
  color: #C8FF3E;
  font-weight: 700;
}

.tab-text {
  font-size: 26rpx;
  color: #666666;
  font-weight: 500;
}

.policy-card {
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 40rpx 36rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.04);
  border: 1px solid #EAEAE5;
}

.policy-badge-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 24rpx;
  margin-bottom: 28rpx;
  border-bottom: 1px solid #F0F0EA;
  flex-wrap: wrap;
  gap: 12rpx;
}

.policy-badge {
  display: inline-flex;
  align-items: center;
  gap: 10rpx;
  background: rgba(200, 255, 62, 0.2);
  border: 1px solid rgba(200, 255, 62, 0.6);
  padding: 6rpx 18rpx;
  border-radius: 20rpx;
}

.badge-dot {
  color: #1A1A1A;
  font-size: 16rpx;
}

.badge-text {
  font-size: 22rpx;
  font-weight: 700;
  color: #1A1A1A;
}

.update-time {
  font-size: 22rpx;
  color: #888888;
}

.policy-main-title {
  font-size: 38rpx;
  font-weight: 800;
  color: #1A1A1A;
  margin-bottom: 16rpx;
  display: block;
  line-height: 1.3;
}

.policy-lead {
  font-size: 26rpx;
  color: #555555;
  line-height: 1.6;
  margin-bottom: 36rpx;
  display: block;
  background: #F9F9F6;
  padding: 20rpx 24rpx;
  border-radius: 12rpx;
  border-left: 6rpx solid #1A1A1A;
}

.section-block {
  margin-bottom: 32rpx;
}

.section-heading {
  font-size: 28rpx;
  font-weight: 700;
  color: #1A1A1A;
  margin-bottom: 12rpx;
  display: block;
}

.section-para {
  font-size: 25rpx;
  color: #444444;
  line-height: 1.7;
  display: block;
  white-space: pre-line;
}

.policy-action-row {
  margin-top: 36rpx;
}

.policy-action-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  background: #FFF5F5;
  border: 1px solid #FFCDD2;
  border-radius: 16rpx;
  padding: 24rpx;
}

.action-meta {
  flex: 1;
}

.action-title {
  font-size: 26rpx;
  font-weight: 700;
  color: #C62828;
  margin-bottom: 6rpx;
  display: block;
}

.action-desc {
  font-size: 22rpx;
  color: #888888;
  line-height: 1.4;
  display: block;
}

.action-btn {
  background: #E53935;
  padding: 14rpx 28rpx;
  border-radius: 10rpx;
  cursor: pointer;
  flex-shrink: 0;
  transition: opacity 0.2s;
}

.action-btn:hover {
  opacity: 0.85;
}

.action-btn-text {
  color: #FFFFFF;
  font-size: 24rpx;
  font-weight: 600;
}

.policy-footer-note {
  margin-top: 40rpx;
  padding-top: 28rpx;
  border-top: 1px solid #F0F0EA;
  display: flex;
  align-items: flex-start;
  gap: 18rpx;
  background: #FAF8F2;
  padding: 24rpx;
  border-radius: 16rpx;
}

.note-icon {
  font-size: 36rpx;
  line-height: 1;
}

.note-meta {
  flex: 1;
}

.note-title {
  font-size: 26rpx;
  font-weight: 700;
  color: #1A1A1A;
  margin-bottom: 6rpx;
  display: block;
}

.note-desc {
  font-size: 22rpx;
  color: #666666;
  line-height: 1.5;
  display: block;
}

.policy-company-card {
  margin-top: 36rpx;
  background: #F8F9FA;
  border: 1px solid #E5E7EB;
  border-radius: 16rpx;
  padding: 24rpx 28rpx;
}

.company-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14rpx;
  flex-wrap: wrap;
  gap: 12rpx;
}

.company-card-badge {
  font-size: 22rpx;
  font-weight: 700;
  color: #1A1A1A;
  background: #EAEAEA;
  padding: 6rpx 16rpx;
  border-radius: 8rpx;
}

.company-card-reg {
  font-size: 22rpx;
}

.reg-label {
  color: #666666;
}

.reg-val {
  color: #1A1A1A;
  font-weight: 700;
  font-family: monospace;
}

.company-card-body {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.company-card-name {
  font-size: 26rpx;
  font-weight: 700;
  color: #1A1A1A;
  line-height: 1.4;
}

.company-card-addr {
  font-size: 22rpx;
  line-height: 1.5;
  color: #555555;
  word-break: break-word;
  display: flex;
  align-items: flex-start;
  gap: 8rpx;
}

.addr-label {
  color: #666666;
  font-weight: 500;
  flex-shrink: 0;
}

.addr-text {
  color: #333333;
}
</style>
