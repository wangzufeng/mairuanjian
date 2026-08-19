<template>
  <view class="chatbot-wrapper">
    <!-- 聊天窗口 -->
    <view class="chat-window" v-if="showChat">
      <view class="chat-header">
        <text class="chat-title">{{ tt('chat.title') }}</text>
        <text class="chat-close" @tap="toggleChat">✕</text>
      </view>
      <view class="chat-body">
        <view class="chat-message bot-msg">
          <text class="msg-text">{{ tt('chat.message1') }}</text>
        </view>
        <view class="chat-message bot-msg">
          <text class="msg-text">{{ tt('chat.message2') }}</text>
        </view>
      </view>
      <view class="chat-input-area">
        <input class="chat-input" :placeholder="tt('chat.placeholder')" v-model="inputText" @confirm="sendMessage" />
        <view class="send-btn" @tap="sendMessage">
          <text class="send-icon">→</text>
        </view>
      </view>
    </view>

    <!-- 浮标按钮 -->
    <view class="chat-fab" @tap="toggleChat">
      <view class="fab-bot">
        <text class="bot-face">🤖</text>
      </view>
      <view class="fab-badge" v-if="!showChat">
        <text class="badge-num">1</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { useShopI18n } from '../common_th_user/shop-i18n.js'

const { tt } = useShopI18n()
const showChat = ref(false)
const inputText = ref('')

function toggleChat() {
  showChat.value = !showChat.value
}

function sendMessage() {
  if (!inputText.value.trim()) return
  inputText.value = ''
}
</script>

<style scoped>
.chatbot-wrapper {
  position: fixed;
  bottom: 40rpx;
  right: 40rpx;
  z-index: 9999;
}

.chat-fab {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background: #4A90D9;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(74, 144, 217, 0.4);
  position: relative;
  transition: transform 0.2s;
}

.chat-fab:hover {
  transform: scale(1.08);
}

.fab-bot {
  width: 80rpx;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bot-face {
  font-size: 48rpx;
}

.fab-badge {
  position: absolute;
  top: -4rpx;
  right: -4rpx;
  background: #FF4444;
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.badge-num {
  font-size: 20rpx;
  color: #FFFFFF;
  font-weight: 700;
}

.chat-window {
  position: absolute;
  bottom: 120rpx;
  right: 0;
  width: 560rpx;
  height: 680rpx;
  background: #FFFFFF;
  border-radius: 20px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 32rpx;
  background: #4A90D9;
  color: #FFFFFF;
}

.chat-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #FFFFFF;
}

.chat-close {
  font-size: 28rpx;
  cursor: pointer;
  color: #FFFFFF;
  padding: 4rpx 12rpx;
}

.chat-body {
  flex: 1;
  padding: 24rpx;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.chat-message {
  max-width: 80%;
}

.bot-msg {
  align-self: flex-start;
}

.msg-text {
  font-size: 26rpx;
  color: #1A1A1A;
  background: #F5F5F0;
  padding: 16rpx 24rpx;
  border-radius: 16px 16px 16px 4px;
  line-height: 1.6;
}

.chat-input-area {
  display: flex;
  align-items: center;
  padding: 20rpx;
  border-top: 1px solid #E8E8E8;
  gap: 12rpx;
}

.chat-input {
  flex: 1;
  height: 72rpx;
  background: #F5F5F0;
  border-radius: 12px;
  padding: 0 24rpx;
  font-size: 26rpx;
  color: #1A1A1A;
}

.send-btn {
  width: 72rpx;
  height: 72rpx;
  background: #4A90D9;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.send-icon {
  color: #FFFFFF;
  font-size: 32rpx;
  font-weight: 700;
}

@media screen and (max-width: 750px) {
  .chatbot-wrapper {
    bottom: 24rpx;
    right: 24rpx;
  }

  .chat-fab {
    width: 88rpx;
    height: 88rpx;
  }

  .chat-window {
    width: calc(100vw - 48rpx);
    right: -24rpx;
    height: 600rpx;
  }
}
</style>
