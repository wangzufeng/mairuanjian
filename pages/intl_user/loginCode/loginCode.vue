<template>
  <view class="page">
    <view class="page-bg"></view>

    <!-- 顶部导航 -->
    <view class="nav-bar">
      <view class="nav-back" @click="goBack">
        <text class="nav-back-icon">‹</text>
      </view>
      <text class="nav-title">{{ $thu ? $thu('logo.getLoginCode') : '获取登录码' }}</text>
      <view class="nav-right"></view>
    </view>

    <!-- 表单区域 -->
    <view class="form-card">
      <view class="form-title">{{ $thu ? $thu('logo.getLoginCode') : '获取登录码' }}</view>
      <view class="form-desc">{{ $thu ? $thu('logo.enterSerialToGetCode') : '请输入设备序列号获取登录码' }}</view>

      <view class="form-item">
        <view class="form-label">{{ $thu ? $thu('logo.serialNumber') : '设备序列号' }}</view>
        <view class="form-input-wrapper">
          <input
            class="form-input"
            v-model="serialNumber"
            :placeholder="$thu ? $thu('logo.enterSerialNumber') : '请输入设备序列号'"
            placeholder-class="input-placeholder"
            maxlength="50"
          />
        </view>
      </view>

      <!-- 提交按钮 -->
      <view class="submit-btn-wrap">
        <button class="submit-btn" :class="{ disabled: !serialNumber.trim() }" @click="handleSubmit">
          {{ $thu ? $thu('logo.getLoginCode') : '获取登录码' }}
        </button>
      </view>

      <!-- 结果展示 -->
      <view v-if="resultMsg" class="result-area">
        <view class="result-box" :class="{ 'result-success': isSuccess, 'result-fail': !isSuccess }">
          <text class="result-icon">{{ isSuccess ? '✓' : '✕' }}</text>
          <text class="result-text">{{ resultMsg }}</text>
        </view>
        <!-- 成功时显示详情 -->
        <view v-if="isSuccess && resultData && resultData.results" class="result-detail">
          <view v-for="(item, idx) in resultData.results" :key="idx" class="result-item">
            <text class="result-item-label">{{ $thu ? $thu('logo.orderNo') : '订单号' }}：</text>
            <text class="result-item-value">{{ item.order_id }}</text>
            <text class="result-item-status" :class="{ 'status-ok': item.code == '1001' }">
              {{ item.code == '1001' ? ($thu ? $thu('logo.success') : '成功') : (item.msg || ($thu ? $thu('logo.failed') : '失败')) }}
            </text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import utils from '@/common_th_user/api/request.js'

export default {
  data() {
    return {
      serialNumber: '',
      resultMsg: '',
      resultData: null,
      isSuccess: false,
      loading: false
    }
  },
  methods: {
    goBack() {
      uni.navigateBack({ delta: 1 })
    },
    async handleSubmit() {
      const sn = this.serialNumber.trim()
      if (!sn || this.loading) return

      this.loading = true
      this.resultMsg = ''
      this.resultData = null
      uni.showLoading({ title: this.$thu ? this.$thu('common.loading') : '请求中...' })

      try {
        const res = await utils.request({
          url: 'order/setWallpaperUserBySerial',
          method: 'POST',
          data: { serial_number: sn }
        })
        uni.hideLoading()
        this.loading = false

        if (res && (res.code == '1001' || res.status == '1001')) {
          this.isSuccess = true
          this.resultMsg = res.msg || res.message || (this.$thu ? this.$thu('logo.sendSuccess') : '下发成功')
          this.resultData = res.data || null
        } else {
          this.isSuccess = false
          this.resultMsg = res.msg || res.message || (this.$thu ? this.$thu('logo.requestFailed') : '请求失败')
          this.resultData = null
        }
      } catch (e) {
        uni.hideLoading()
        this.loading = false
        this.isSuccess = false
        this.resultMsg = this.$thu ? this.$thu('logo.networkError') : '网络请求失败，请重试'
        this.resultData = null
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: #f7f7f7;
  position: relative;
}
.page-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 400rpx;
  background: linear-gradient(180deg, #e8f0fe 0%, #f7f7f7 100%);
  z-index: 0;
}

/* 导航栏 */
.nav-bar {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  height: 88rpx;
  padding: 0 24rpx;
  padding-top: env(safe-area-inset-top);
  box-sizing: content-box;
}
.nav-back { width: 60rpx; }
.nav-back-icon { font-size: 56rpx; color: #333; line-height: 1; }
.nav-title { flex: 1; text-align: center; font-size: 34rpx; font-weight: 600; color: #333; }
.nav-right { width: 60rpx; }

/* 表单卡片 */
.form-card {
  position: relative;
  z-index: 2;
  margin: 40rpx 40rpx 0;
  padding: 48rpx 40rpx;
  background: #fff;
  border-radius: 24rpx;
  box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.06);
}
.form-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 12rpx;
}
.form-desc {
  font-size: 26rpx;
  color: #999;
  margin-bottom: 48rpx;
}

/* 表单项 */
.form-item { margin-bottom: 40rpx; }
.form-label { font-size: 28rpx; color: #333; margin-bottom: 16rpx; font-weight: 500; }
.form-input-wrapper {
  display: flex;
  align-items: center;
  height: 96rpx;
  background: #f5f7fa;
  border-radius: 16rpx;
  padding: 0 24rpx;
  border: 2rpx solid #ebeef5;
}
.form-input { flex: 1; font-size: 30rpx; color: #333; }
.input-placeholder { color: #c0c4cc; }

/* 提交按钮 */
.submit-btn-wrap { margin-top: 48rpx; }
.submit-btn {
  width: 100%;
  height: 92rpx;
  line-height: 92rpx;
  background: #4D7CFE;
  color: #fff;
  font-size: 34rpx;
  font-weight: 500;
  border-radius: 48rpx;
  border: none;
  text-align: center;
}
.submit-btn::after { border: none; }
.submit-btn.disabled { background: #a0bfff; opacity: 0.6; }

/* 结果展示 */
.result-area { margin-top: 40rpx; }
.result-box {
  display: flex;
  align-items: center;
  padding: 24rpx 28rpx;
  border-radius: 16rpx;
  gap: 16rpx;
}
.result-success { background: #f0f9eb; border: 1rpx solid #e1f3d8; }
.result-fail { background: #fef0f0; border: 1rpx solid #fde2e2; }
.result-icon { font-size: 36rpx; }
.result-success .result-icon { color: #67c23a; }
.result-fail .result-icon { color: #f56c6c; }
.result-text { font-size: 28rpx; color: #333; flex: 1; }

.result-detail { margin-top: 20rpx; }
.result-item {
  display: flex;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
  font-size: 26rpx;
}
.result-item:last-child { border-bottom: none; }
.result-item-label { color: #999; flex-shrink: 0; }
.result-item-value { color: #333; flex: 1; margin-right: 16rpx; }
.result-item-status { flex-shrink: 0; font-size: 24rpx; color: #f56c6c; }
.result-item-status.status-ok { color: #67c23a; }
</style>
