<script>
export default {
  // 租久久（海外用户端）运行时全局数据
  globalData: {
    formalUrl: '',
    platform: '',
    appMode: ''
  },

  onLaunch() {
    console.log('App Launch')
  },
  onShow() {
    console.log('App Show')
  },
  onHide() {
    console.log('App Hide')
  }
}
</script>

<style lang="scss">
@import './uni.scss';

html, body {
  max-width: 100vw;
  overflow-x: hidden;
}

page {
  background-color: #F5F5F0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  color: #1A1A1A;
  font-size: 28rpx;
  line-height: 1.6;
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  max-width: 100vw;
  overflow-x: hidden;
}

view, text, image, button, input {
  box-sizing: border-box;
}

button {
  margin: 0;
  padding: 0;
  border: none;
  background: transparent;
  font-family: inherit;
  line-height: normal;
}

button::after {
  border: none;
}

/* 全局工具类 */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 40rpx;
}

@media screen and (min-width: 1024px) {
  .container {
    padding: 0 60rpx;
  }
}

@media screen and (max-width: 750px) {
  .container {
    padding: 0 24rpx;
  }
}

/* ========== 租久久（海外用户端）公共样式 ========== */

/* 通用卡片 */
.card {
  background-color: #FFFFFF;
  border-radius: 24rpx;
  box-shadow: 0 8rpx 30rpx rgba(0, 0, 0, 0.04);
}

/* 点击按压反馈（配合 hover-class 使用） */
.tappable {
  transition: transform 0.15s ease, opacity 0.15s ease,
    background-color 0.15s ease, box-shadow 0.15s ease;
}

.hover-press {
  transform: scale(0.97);
  opacity: 0.9;
}

.hover-press-strong {
  transform: scale(0.95);
  opacity: 0.92;
}

.hover-item {
  background-color: #F2F3F7 !important;
}

.dark .hover-item {
  background-color: #2A2E36 !important;
}

/* 主题色 */
.text-expense {
  color: #FF5B5B;
}

.text-income {
  color: #22C55E;
}

/* 自定义导航栏占位（沉浸式） */
.nav-placeholder {
  width: 100%;
}

/* 布局工具类 */
.flex-row {
  display: flex;
  flex-direction: row;
  align-items: center;
}

.flex-col {
  display: flex;
  flex-direction: column;
}

.flex-center {
  display: flex;
  align-items: center;
  justify-content: center;
}

.flex-between {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}

.flex-1 {
  flex: 1;
}
</style>
