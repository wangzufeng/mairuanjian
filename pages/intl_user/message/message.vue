<template>
  <view class="message-page">
    <!-- 顶部导航 -->
    <view class="msg-navbar">
      <view class="msg-navbar__left" @click="goBack">
        <text class="msg-navbar__back">‹</text>
      </view>
      <view class="msg-navbar__title">{{ $thu ? $thu('message.title') : '消息' }}</view>
      <view class="msg-navbar__right"></view>
    </view>

    <!-- 快捷入口 -->
    <view class="tab-list">
      <view class="tab-item" v-for="(item, index) in computedTabList" :key="index" @click="onTabClick(item)">
        <view class="tab-icon" :style="{ background: item.color }">
          <text class="tab-icon-text">{{ item.icon }}</text>
        </view>
        <text class="tab-name">{{ item.name }}</text>
      </view>
    </view>

    <!-- 在线客服入口（暂时隐藏） -->
    <!-- <view class="service-entry" @click="goChat">
      <view class="service-left">
        <view class="service-avatar">
          <text class="service-avatar-text">客</text>
        </view>
      </view>
      <view class="service-right">
        <view class="service-right-top">
          <text class="service-name">在线客服</text>
          <view class="service-tag">官方</view>
        </view>
        <text class="service-desc">猜你所想</text>
      </view>
    </view> -->

    <!-- 商家消息列表 -->
    <view class="message-section">
      <text class="message-section-title">{{ $thu ? $thu('message.merchantMessages') : '商家消息' }}</text>
      <view v-if="messageList.length > 0" class="message-list">
        <view
          class="message-item"
          v-for="(item, index) in messageList"
          :key="item.targetId || index"
          @click="onMessageClick(item)"
        >
          <view class="message-item-avatar">
            <view class="message-avatar">
              <text class="message-avatar-text">{{ (item.showName || ($thu ? $thu('message.merchant') : '商')).slice(0, 1) }}</text>
            </view>
            <view v-if="item.unreadCount > 0" class="unread-badge">
              {{ item.unreadCount > 99 ? '99+' : item.unreadCount }}
            </view>
          </view>
          <view class="message-item-content">
            <view class="message-item-top">
              <text class="message-item-name">{{ item.showName || ($thu ? $thu('message.merchant') : '商家') }}</text>
              <text class="message-item-time">{{ formatTime(item.lastSendTime) }}</text>
            </view>
            <text class="message-item-preview">{{ item.lastContent || '' }}</text>
          </view>
        </view>
      </view>
      <view v-else class="message-empty">
        <text class="message-empty-text">{{ $thu ? $thu('message.empty') : '暂无消息' }}</text>
      </view>
    </view>
  </view>
</template>

<script>
import {
  getToken,
  getChatId,
  getUserSelf,
  getFriendList,
  friendFind,
  onlineFriendIds
} from '@/common_th_user/chat/api.js'
import {
  connect,
  close,
  onConnect,
  onChatMessage,
  onDisconnect,
  isConnected
} from '@/common_th_user/chat/socket.js'
import { MESSAGE_TYPE, MESSAGE_STATUS } from '@/common_th_user/chat/enums.js'
const chatConfig = require('@/common_th_user/chat/config.js')

export default {
  data() {
    return {
      tabList: [],
      messageList: [],
      socketToken: '',
      myInfo: null,
      connected: false
    }
  },
  computed: {
    computedTabList() {
      return [
        { name: this.$thu ? this.$thu('message.tabSelected') : '严选专场', icon: '⚡', color: '#4cd964', url: '' },
        { name: this.$thu ? this.$thu('message.tabOrders') : '租货订单', icon: '📋', color: '#ff3b30', url: '/pages/intl_user/OrderList/OrderList' },
        { name: this.$thu ? this.$thu('message.tabFaq') : '常见问题', icon: '❓', color: '#007aff', url: '' },
        { name: this.$thu ? this.$thu('message.tabFeedback') : '投诉反馈', icon: '😊', color: '#ff9500', url: '' }
      ]
    }
  },
  onLoad() {
    this.initMessage()
  },
  onShow() {
    // onShow 不重复初始化，避免接口重复请求
    // 只有 WebSocket 断开且列表为空时才重连
  },
  onUnload() {
    close(3000)
  },
  methods: {
    goBack() {
      uni.navigateBack({ delta: 1 })
    },

    /** 初始化消息页面 */
    async initMessage() {
      // 防止重复初始化
      if (this._initRunning) return
      this._initRunning = true

      const userId = uni.getStorageSync('user_id')
      if (!userId) {
        this._initRunning = false
        return
      }

      try {
        // 0. 获取客服对话人 ID
        const chatIdRes = await getChatId({ zm_user_id: userId })
        console.log('[Message] getChatId 返回:', JSON.stringify(chatIdRes))
        let chatFriendId = null
        if (chatIdRes && (chatIdRes.status == 1001 || chatIdRes.code == 1001) && chatIdRes.data) {
          chatFriendId = chatIdRes.data.chatId || chatIdRes.data.chat_id || chatIdRes.data.friendId || chatIdRes.data.friend_id || chatIdRes.data
        }

        // 1. 获取 IM token
        const tokenRes = await getToken({ userId })
        if (tokenRes && tokenRes.status == 1001 && tokenRes.data) {
          this.socketToken = tokenRes.data
          uni.setStorageSync('chatTokenData', { token: tokenRes.data, time: new Date().toISOString() })
        } else {
          return
        }

        // 2. 获取当前用户信息
        const selfRes = await getUserSelf()
        if (selfRes && selfRes.status == 1001 && selfRes.data) {
          this.myInfo = selfRes.data
        }

        // 3. 获取好友列表（客服列表）
        const friendRes = await getFriendList()
        if (friendRes && friendRes.status == 1001 && friendRes.data) {
          const friends = friendRes.data || []
          this.messageList = friends.map(f => ({
            targetId: f.id,
            showName: f.nickName || '客服',
            headImage: f.headImage || '',
            lastContent: '',
            lastSendTime: Date.now(),
            unreadCount: 0
          }))

          // 拿到好友列表后批量查询在线状态（对齐截图 onlineFriendIds 接口）
          const ids = friends.map(f => f.id).filter(Boolean)
          if (ids.length > 0) {
            try {
              const onlineRes = await onlineFriendIds(ids)
              console.log('[Message] onlineFriendIds 返回:', JSON.stringify(onlineRes))
            } catch (err) {
              console.warn('[Message] onlineFriendIds 请求失败:', err)
            }
          }
        }

        // 如果好友列表为空但有 chatFriendId，手动添加
        if (this.messageList.length === 0 && chatFriendId) {
          this.messageList = [{
            targetId: chatFriendId,
            showName: '客服',
            headImage: '',
            lastContent: '',
            lastSendTime: Date.now(),
            unreadCount: 0
          }]
        }

        // 4. 连接 WebSocket 接收实时消息
        if (this.socketToken) {
          this.connectWebSocket()
        }
      } catch (e) {
        console.error('[Message] 初始化失败:', e)
      } finally {
        this._initRunning = false
      }
    },

    /** 连接 WebSocket 接收实时消息 */
    connectWebSocket() {
      connect(chatConfig.wsUrl, this.socketToken)

      onConnect(() => {
        this.connected = true
      })

      onChatMessage((cmd, msgData) => {
        if (cmd === 3) {
          // 收到私聊消息，更新消息列表
          this.handleNewMessage(msgData)
        }
      })

      onDisconnect(() => {
        this.connected = false
      })
    },

    /** 处理新消息 */
    handleNewMessage(msg) {
      if (!msg) return
      if (msg.type === MESSAGE_TYPE.LOADING || msg.type === MESSAGE_TYPE.READED || msg.type === MESSAGE_TYPE.RECEIPT) return

      const myId = this.myInfo && this.myInfo.id
      const senderId = msg.selfSend ? msg.recvId : msg.sendId
      const senderName = msg.sendNickName || '商家'

      // 更新消息列表
      let found = false
      this.messageList = this.messageList.map(item => {
        if (String(item.targetId) === String(senderId)) {
          found = true
          return {
            ...item,
            lastContent: this.getPreviewContent(msg),
            lastSendTime: msg.sendTime || Date.now(),
            unreadCount: (item.unreadCount || 0) + (msg.sendId != myId ? 1 : 0)
          }
        }
        return item
      })

      if (!found && msg.sendId != myId) {
        this.messageList.unshift({
          targetId: senderId,
          showName: senderName,
          lastContent: this.getPreviewContent(msg),
          lastSendTime: msg.sendTime || Date.now(),
          unreadCount: 1
        })
      }
    },

    /** 获取消息预览文本 */
    getPreviewContent(msg) {
      if (msg.type === MESSAGE_TYPE.TEXT) return msg.content || ''
      if (msg.type === MESSAGE_TYPE.IMAGE) return '[图片]'
      if (msg.type === MESSAGE_TYPE.FILE) return '[文件]'
      if (msg.type === MESSAGE_TYPE.AUDIO) return '[语音]'
      if (msg.type === MESSAGE_TYPE.ORDER) return '[订单信息]'
      return ''
    },

    /** 点击在线客服 */
    goChat() {
      const orderId = uni.getStorageSync('order_id') || ''
      const userId = uni.getStorageSync('user_id') || ''
      uni.navigateTo({
        url: `/pages/intl_user/chat/chat?order_id=${orderId}&zm_user_id=${userId}`
      })
    },

    /** 点击消息列表项 */
    onMessageClick(item) {
      const orderId = uni.getStorageSync('order_id') || ''
      const userId = uni.getStorageSync('user_id') || ''
      uni.navigateTo({
        url: `/pages/intl_user/chat/chat?order_id=${orderId}&zm_user_id=${userId}&target_id=${item.targetId}`
      })
    },

    /** 点击快捷入口 */
    onTabClick(item) {
      if (item.url) {
        uni.navigateTo({ url: item.url })
      }
    },

    /** 格式化时间 */
    formatTime(ts) {
      if (!ts) return ''
      const d = new Date(Number(ts))
      const now = new Date()
      const pad = n => String(n).padStart(2, '0')
      const time = pad(d.getHours()) + ':' + pad(d.getMinutes())
      if (d.toDateString() === now.toDateString()) return time
      return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + time
    }
  }
}
</script>

<style scoped>
.message-page {
  min-height: 100vh;
  background: #f5f5f5;
}

/* 导航栏 */
.msg-navbar {
  display: flex;
  align-items: center;
  height: 88rpx;
  padding: 0 24rpx;
  padding-top: env(safe-area-inset-top);
  background: #fff;
  border-bottom: 1rpx solid #eee;
  box-sizing: content-box;
}
.msg-navbar__left { width: 60rpx; }
.msg-navbar__back { font-size: 56rpx; color: #333; line-height: 1; }
.msg-navbar__title { flex: 1; text-align: center; font-size: 34rpx; font-weight: 600; color: #333; }
.msg-navbar__right { width: 60rpx; }

/* 快捷入口 */
.tab-list {
  display: flex;
  align-items: center;
  justify-content: space-around;
  background: #fff;
  padding: 36rpx 24rpx;
}
.tab-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
}
.tab-icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.tab-icon-text { font-size: 36rpx; }
.tab-name { font-size: 22rpx; color: #333; }

/* 在线客服入口 */
.service-entry {
  display: flex;
  align-items: center;
  background: #fff;
  padding: 28rpx 30rpx;
  margin-top: 20rpx;
}
.service-left { margin-right: 20rpx; }
.service-avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background: #4cd964;
  display: flex;
  align-items: center;
  justify-content: center;
}
.service-avatar-text { font-size: 32rpx; color: #fff; font-weight: 600; }
.service-right { display: flex; flex-direction: column; gap: 8rpx; }
.service-right-top { display: flex; align-items: center; gap: 16rpx; }
.service-name { font-size: 30rpx; font-weight: 600; color: #333; }
.service-tag {
  background: #fe170d;
  color: #fff;
  padding: 4rpx 12rpx;
  font-size: 20rpx;
  border-radius: 4rpx;
}
.service-desc { font-size: 26rpx; color: #898989; }

/* 商家消息 */
.message-section { margin-top: 20rpx; background: #fff; }
.message-section-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #333;
  padding: 24rpx 30rpx 12rpx;
}
.message-list { padding-bottom: 20rpx; }
.message-item {
  display: flex;
  align-items: center;
  padding: 20rpx 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}
.message-item:last-child { border-bottom: none; }
.message-item-avatar { position: relative; margin-right: 20rpx; }
.message-avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background: #4cd964;
  display: flex;
  align-items: center;
  justify-content: center;
}
.message-avatar-text { font-size: 28rpx; color: #fff; font-weight: 600; }
.unread-badge {
  position: absolute;
  top: -6rpx;
  right: -6rpx;
  min-width: 32rpx;
  height: 32rpx;
  line-height: 32rpx;
  text-align: center;
  padding: 0 8rpx;
  font-size: 20rpx;
  color: #fff;
  background: #f56c6c;
  border-radius: 16rpx;
}
.message-item-content { flex: 1; min-width: 0; }
.message-item-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8rpx; }
.message-item-name { font-size: 28rpx; font-weight: 500; color: #333; }
.message-item-time { font-size: 22rpx; color: #999; }
.message-item-preview { font-size: 26rpx; color: #999; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.message-empty { padding: 80rpx 0; text-align: center; }
.message-empty-text { font-size: 28rpx; color: #999; }
</style>

