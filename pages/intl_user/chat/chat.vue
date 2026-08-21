<template>
  <view class="chat-page">
    <!-- 顶部导航栏 -->
    <view class="chat-navbar">
      <view class="chat-navbar__left" @click="goBack">
        <text class="chat-navbar__back">‹</text>
      </view>
      <view class="chat-navbar__title">{{ navTitle }}</view>
      <view class="chat-navbar__right"></view>
    </view>

    <!-- 消息列表区域 -->
    <scroll-view
      scroll-y
      class="chat-msg-area"
      :scroll-top="scrollTop"
      :scroll-into-view="scrollIntoView"
      :scroll-with-animation="false"
      :show-scrollbar="false"
      @scrolltoupper="onScrollTop"
    >
      <view class="chat-msg-inner">
        <view v-if="historyLoaded" class="chat-tip-text">无更多数据</view>
        <view v-if="loadingHistory" class="chat-tip-text">加载中...</view>

        <view
          v-for="(msg, idx) in messages"
          :key="msg.id || msg.tmpId || idx"
          :id="'msg-' + (msg.id || idx)"
          class="chat-msg-item"
        >
          <!-- 时间提示 -->
          <view v-if="msg.type === MESSAGE_TYPE.TIP_TIME" class="chat-time-tip">
            <text>{{ formatTime(msg.sendTime) }}</text>
          </view>
          <!-- 撤回/系统提示 -->
          <view v-else-if="msg.type === MESSAGE_TYPE.RECALL || msg.type === MESSAGE_TYPE.TIP_TEXT" class="chat-sys-tip">
            <text>{{ msg.content }}</text>
          </view>
          <!-- 普通消息 -->
          <view v-else class="chat-bubble-row" :class="{ 'is-mine': msg.selfSend }">
            <view class="chat-avatar">
              <text class="chat-avatar__text">{{ msg.selfSend ? myInitial : serviceInitial }}</text>
            </view>
            <view class="chat-bubble-col">
              <text v-if="!msg.selfSend && navTitle" class="chat-sender-name">{{ navTitle }}</text>
              <view class="chat-bubble" :class="{ 'chat-bubble--mine': msg.selfSend }" @longpress="onMsgLongPress(msg)">
                <!-- 文本 -->
                <text v-if="msg.type === MESSAGE_TYPE.TEXT || msg.type === MESSAGE_TYPE.COMMON_PROBLEMS" class="chat-bubble__text">{{ msg.content }}</text>
                <!-- 图片 -->
                <view v-else-if="msg.type === MESSAGE_TYPE.IMAGE" class="chat-bubble__img-wrap">
                  <image class="chat-bubble__img" :src="msg.content" mode="widthFix" @click="previewImage(msg.content)" />
                </view>
                <!-- 订单 -->
                <view v-else-if="msg.type === MESSAGE_TYPE.ORDER && msg.orderInfo" class="chat-order-card">
                  <text class="chat-order-title">我要咨询这笔订单</text>
                  <!-- 原写法（临时方案恢复时启用）：<text class="chat-order-name">{{ msg.orderInfo.goods_name }}</text> -->
                  <text class="chat-order-name">{{ displayGoodsName(msg.orderInfo.goods_name) }}</text>
                  <text class="chat-order-id">订单号：{{ msg.orderInfo.order_id }}</text>
                </view>
                <!-- 其他 -->
                <text v-else class="chat-bubble__text">[暂不支持该消息类型]</text>
              </view>
              <!-- 已读/未读（暂时隐藏，后续会用到） -->
              <!-- <text v-if="msg.selfSend && msg.status !== MESSAGE_STATUS.READED" class="chat-unread-flag">未读</text> -->
            </view>
          </view>
        </view>
        <view id="msg-bottom" style="height: 2rpx;"></view>
      </view>
    </scroll-view>

    <!-- 底部输入区 -->
    <view class="chat-input-bar">
      <view class="chat-input-bar__field">
        <input
          v-model="draft"
          class="chat-input"
          placeholder="请输入"
          confirm-type="send"
          :adjust-position="true"
          @confirm="onSend"
        />
      </view>
      <view v-if="!draftTrim" class="chat-input-bar__plus" @click="chooseImage">
        <text class="chat-input-bar__plus-icon">+</text>
      </view>
      <view v-else class="chat-input-bar__send" @click="onSend">
        <text class="chat-send-text">发送</text>
      </view>
    </view>
    <view class="chat-safe-bottom"></view>
  </view>
</template>

<script>
import {
  getToken,
  getChatId,
  getUserSelf,
  getFriendList,
  friendFind,
  privateSend,
  getHistory,
  readed,
  recallMessage,
  pullOfflineMessage,
  handleMessage,
  onlineFriendIds,
  getReplyList
} from '@/common_th_user/chat/api.js'
import {
  connect,
  close,
  onConnect,
  onChatMessage,
  onDisconnect,
  reconnect,
  isConnected
} from '@/common_th_user/chat/socket.js'
import { MESSAGE_TYPE, MESSAGE_STATUS } from '@/common_th_user/chat/enums.js'
const chatConfig = require('@/common_th_user/chat/config.js')

export default {
  data() {
    return {
      MESSAGE_TYPE,
      MESSAGE_STATUS,
      navTitle: '',
      draft: '',
      messages: [],
      scrollTop: 0,
      scrollIntoView: '',
      // 我的信息
      myInfo: null,
      myInitial: '我',
      // 对方信息
      friendId: null,
      serviceInitial: '客',
      // IM 系统中的用户 ID
      imUserId: null,
      // WebSocket token
      socketToken: '',
      connected: false,
      // 历史消息分页
      historyPage: 1,
      historySize: 20,
      loadingHistory: false,
      historyLoaded: false,
      // 发送锁
      sending: false,
      // 订单
      orderId: ''
    }
  },
  computed: {
    draftTrim() { return (this.draft || '').trim() }
  },
  onLoad(options) {
    this.orderId = options.order_id || uni.getStorageSync('order_id') || ''
    this.friendId = options.target_id || null
    this.initChat()
  },
  onUnload() {
    close(3000)
  },
  methods: {
    // 【临时方案】订单设备名统一展示为「设备名称（AI写作助手）」；已含括号则不重复拼接
    displayGoodsName(name) {
      const phone = (name || '').trim()
      if (!phone) return phone
      if (phone.includes('(') || phone.includes('（')) return phone
      return `${phone}（AI写作助手）`
    },
    goBack() { uni.navigateBack({ delta: 1 }) },

    /** 初始化：对齐 bfzj 流程 getChatId → token → self → list → onlineUserIds → history → replyList */
    async initChat() {
      // 防止重复初始化（H5 热重载或页面栈导致多次触发）
      if (this._initChatRunning) return
      this._initChatRunning = true

      const zmUserId = uni.getStorageSync('user_id')
      if (!zmUserId) {
        this._initChatRunning = false
        uni.showToast({ title: '请先登录', icon: 'none' })
        setTimeout(() => uni.navigateBack(), 1500)
        return
      }

      uni.showLoading({ title: '连接中...' })

      try {
        // 1. 获取客服对话人 ID（后端会自动建立好友关系）
        const chatIdRes = await getChatId({ zm_user_id: zmUserId })
        console.log('[Chat] getChatId 返回:', JSON.stringify(chatIdRes))
        if (chatIdRes && (chatIdRes.status == 1001 || chatIdRes.code == 1001) && chatIdRes.data) {
          const d = chatIdRes.data
          if (!this.friendId) {
            this.friendId = d.chatId || d.chat_id || d.friendId || d.friend_id || d.id || null
          }
        }

        // 2. 获取 IM token（有缓存则跳过）
        let cachedToken = uni.getStorageSync('chatTokenData')
        if (cachedToken && cachedToken.token) {
          this.socketToken = cachedToken.token
        } else {
          const tokenRes = await getToken({ userId: zmUserId })
          console.log('[Chat] getToken 返回:', JSON.stringify(tokenRes))
          if (tokenRes && tokenRes.status == 1001 && tokenRes.data && !Array.isArray(tokenRes.data)) {
            this.socketToken = typeof tokenRes.data === 'string' ? tokenRes.data : tokenRes.data.token || tokenRes.data
            uni.setStorageSync('chatTokenData', { token: this.socketToken, time: new Date().toISOString() })
          } else {
            uni.hideLoading()
            uni.showToast({ title: '获取客服连接失败', icon: 'none' })
            return
          }
        }

        // 3. 获取当前用户信息
        const selfRes = await getUserSelf()
        console.log('[Chat] getUserSelf 返回:', JSON.stringify(selfRes))
        if (selfRes && selfRes.status == 1001 && selfRes.data) {
          this.myInfo = selfRes.data
          this.myInitial = (selfRes.data.nickName || '我').slice(0, 1)
          uni.setStorageSync('userInfoChat', JSON.stringify(selfRes.data))
        }

        // 4. 加载好友列表
        await this.loadFriends()

        // 5. 连接 WebSocket
        this.connectWebSocket()

        // 6. 拉取聊天历史
        if (this.friendId) {
          await this.loadHistory(true)
        }

        // 7. 获取自动回复列表（对齐 bfzj: message/reply/list）
        try {
          const replyRes = await getReplyList()
          console.log('[Chat] getReplyList 返回:', JSON.stringify(replyRes))
        } catch(e) {}

        // 8. 上报已读
        this.reportReaded()
      } catch (e) {
        console.error('[Chat] 初始化失败:', e)
        uni.showToast({ title: '连接客服失败', icon: 'none' })
      } finally {
        uni.hideLoading()
        this._initChatRunning = false
      }
    },

    /** 连接 WebSocket */
    connectWebSocket() {
      connect(chatConfig.wsUrl, this.socketToken)

      onConnect(() => {
        this.connected = true
        // 拉取离线消息
        pullOfflineMessage(0).catch(() => {})
      })

      onChatMessage((cmd, msgData) => {
        if (cmd === 2) {
          // 强制下线
          close(3000)
        } else if (cmd === 3) {
          // 私聊消息
          this.handleIncomingMessage(msgData)
        }
      })

      onDisconnect((e) => {
        this.connected = false
        if (e && e.code === 3000) return
        // 重新获取 token 并重连（使用 IM userId）
        const tokenUserId = this.imUserId || uni.getStorageSync('user_id')
        if (tokenUserId) {
          getToken({ userId: tokenUserId }).then((res) => {
            if (res && res.status == 1001 && res.data && !Array.isArray(res.data)) {
              const newToken = typeof res.data === 'string' ? res.data : res.data.token || res.data
              this.socketToken = newToken
              uni.setStorageSync('chatTokenData', { token: newToken, time: new Date().toISOString() })
              reconnect(chatConfig.wsUrl, newToken)
            }
          }).catch(() => {})
        }
      })
    },

    /** 加载好友列表 */
    async loadFriends() {
      try {
        const res = await getFriendList()
        console.log('[Chat] getFriendList 返回:', JSON.stringify(res))
        if (res && res.status == 1001 && res.data && res.data.length > 0) {
          const friends = res.data
          // 如果没有指定 friendId，默认取第一个好友（客服）
          if (!this.friendId) {
            this.friendId = friends[0].id
          }
          const target = friends.find(f => String(f.id) === String(this.friendId)) || friends[0]
          this.navTitle = target.nickName || '客服'
          this.serviceInitial = (target.nickName || '客').slice(0, 1)
          console.log('[Chat] friendId 已设置:', this.friendId)

          // 拿到好友列表后批量查询在线状态（对齐截图 onlineFriendIds 接口）
          const ids = friends.map(f => f.id).filter(Boolean)
          if (ids.length > 0) {
            try {
              const onlineRes = await onlineFriendIds(ids)
              console.log('[Chat] onlineFriendIds 返回:', JSON.stringify(onlineRes))
            } catch (err) {
              console.warn('[Chat] onlineFriendIds 请求失败:', err)
            }
          }
        } else {
          console.warn('[Chat] 好友列表为空或请求失败')
        }
      } catch (e) {
        console.error('[Chat] 加载好友失败:', e)
      }
    },

    /** 处理收到的私聊消息 */
    handleIncomingMessage(msg) {
      if (!msg) return
      if (msg.type === MESSAGE_TYPE.LOADING) return
      if (msg.type === MESSAGE_TYPE.READED) return
      if (msg.type === MESSAGE_TYPE.RECEIPT) return

      const myId = this.myInfo ? this.myInfo.id : null
      // 后端已返回 selfSend 字段，仅在未返回时才自行判断
      if (msg.selfSend === undefined || msg.selfSend === null) {
        msg.selfSend = myId && String(msg.sendId) === String(myId)
      }

      // 图片消息处理
      if (msg.type === MESSAGE_TYPE.IMAGE) {
        msg.content = this.resolveImgUrl(msg.content)
      }

      // 订单消息处理
      if (msg.type === MESSAGE_TYPE.ORDER) {
        try {
          const arr = JSON.parse(msg.content)
          if (arr && arr.order_id) {
            msg.orderInfo = arr
          }
        } catch (e) {}
      }

      // 只显示当前会话的消息
      const msgFriendId = msg.selfSend ? msg.recvId : msg.sendId
      if (String(msgFriendId) !== String(this.friendId)) return

      // 去重
      if (msg.id) {
        const exist = this.messages.find(m => m.id && String(m.id) === String(msg.id))
        if (exist) { Object.assign(exist, msg); return }
      }

      this.insertTimeTip(msg.sendTime)
      this.messages.push(msg)
      this.$nextTick(() => this.scrollToBottom())

      // 上报已读
      if (!msg.selfSend) {
        this.reportReaded()
      }
    },

    /** 加载聊天历史 */
    async loadHistory(isFirst) {
      if (this.loadingHistory || this.historyLoaded || !this.friendId) return
      this.loadingHistory = true
      try {
        const res = await getHistory({
          friendId: this.friendId,
          page: this.historyPage,
          size: this.historySize,
          order: 1
        })
        if (res && res.status == 1001) {
          const list = res.data || []
          if (list.length < this.historySize) {
            this.historyLoaded = true
          }
          if (list.length > 0) {
            const myId = this.myInfo ? this.myInfo.id : null
            list.forEach(m => {
              // 后端已返回 selfSend 字段，仅在未返回时才自行判断
              if (m.selfSend === undefined || m.selfSend === null) {
                m.selfSend = myId && String(m.sendId) === String(myId)
              }
              if (m.type === MESSAGE_TYPE.IMAGE) {
                m.content = this.resolveImgUrl(m.content)
              }
              if (m.type === MESSAGE_TYPE.ORDER) {
                try {
                  const arr = JSON.parse(m.content)
                  if (arr && arr.order_id) m.orderInfo = arr
                } catch (e) {}
              }
            })
            // 按时间排序
            list.sort((a, b) => a.sendTime - b.sendTime)
            this.messages = [...list, ...this.messages]
            this.historyPage++
          }
          if (isFirst) {
            this.$nextTick(() => this.scrollToBottom())
          }
        }
      } catch (e) {
        console.error('[Chat] 加载历史失败:', e)
      } finally {
        this.loadingHistory = false
      }
    },

    /** 发送文本消息 */
    async onSend() {
      const text = this.draftTrim
      if (!text) return
      if (this.sending) return
      if (!this.friendId) {
        console.error('[Chat] 发送失败: friendId 为空')
        uni.showToast({ title: '客服未连接，请返回重试', icon: 'none' })
        return
      }
      this.sending = true

      // 本地先插入
      const tmpId = String(Date.now()) + String(Math.floor(Math.random() * 1000))
      const localMsg = {
        tmpId,
        content: text,
        type: MESSAGE_TYPE.TEXT,
        sendTime: Date.now(),
        sendId: this.myInfo ? this.myInfo.id : null,
        selfSend: true,
        status: MESSAGE_STATUS.UNSEND
      }
      this.insertTimeTip(localMsg.sendTime)
      this.messages.push(localMsg)
      this.draft = ''
      this.$nextTick(() => this.scrollToBottom())

      try {
        const res = await privateSend({
          recvId: this.friendId,
          content: text,
          type: 0
        })
        if (res && res.status == 1001) {
          localMsg.id = res.data
          localMsg.status = MESSAGE_STATUS.SENDED
        }
      } catch (e) {
        console.error('[Chat] 发送失败:', e)
        uni.showToast({ title: '发送失败', icon: 'none' })
      } finally {
        this.sending = false
        // 发送消息后不需要上报已读（自己发的消息不需要标记已读）
        // reportReaded 只在收到对方消息时触发
      }
    },

    /** 选择图片并发送 */
    chooseImage() {
      uni.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => {
          const path = res.tempFilePaths && res.tempFilePaths[0]
          if (path) this.uploadAndSend(path)
        }
      })
    },

    /** 上传图片并发送 */
    uploadAndSend(filePath) {
      const zmUserId = uni.getStorageSync('user_id')
      uni.showLoading({ title: '上传中' })
      uni.uploadFile({
        url: chatConfig.baseUrl + 'api/UploadFile',
        filePath,
        name: 'file',
        formData: { zm_user_id: zmUserId, is_complete: '1' },
        success: (uploadRes) => {
          uni.hideLoading()
          try {
            const d = typeof uploadRes.data === 'string' ? JSON.parse(uploadRes.data) : uploadRes.data
            if (d.code == 1001 && d.data && d.data.file_name) {
              let fileUrl = d.data.file_name
              // 如果已经是完整 URL 则不拼前缀
              if (!fileUrl.startsWith('http')) {
                fileUrl = chatConfig.imgUrl + fileUrl
              }
              const imgUrlWithProcess = fileUrl + '?x-oss-process=image/resize,w_500'
              // 发送图片消息
              const tmpId = String(Date.now())
              const localMsg = {
                tmpId,
                content: imgUrlWithProcess,
                type: MESSAGE_TYPE.IMAGE,
                sendTime: Date.now(),
                sendId: this.myInfo ? this.myInfo.id : null,
                selfSend: true,
                status: MESSAGE_STATUS.UNSEND
              }
              this.messages.push(localMsg)
              this.$nextTick(() => this.scrollToBottom())

              privateSend({
                recvId: this.friendId,
                content: JSON.stringify(imgUrlWithProcess),
                type: 1
              }).then((res) => {
                if (res && res.status == 1001) {
                  localMsg.id = res.data
                  localMsg.status = MESSAGE_STATUS.SENDED
                }
              }).catch(() => {})
            }
          } catch (e) {}
        },
        fail: () => {
          uni.hideLoading()
          uni.showToast({ title: '上传失败', icon: 'none' })
        }
      })
    },

    /** 长按消息 - 撤回 */
    onMsgLongPress(msg) {
      if (!msg.selfSend || !msg.id) return
      const now = Date.now()
      if (now - msg.sendTime > 5 * 60 * 1000) return // 超过5分钟不能撤回
      uni.showActionSheet({
        itemList: ['撤回'],
        success: (res) => {
          if (res.tapIndex === 0) {
            recallMessage(msg.id).then((r) => {
              if (r && r.status == 1001) {
                msg.type = MESSAGE_TYPE.RECALL
                msg.content = '你撤回了一条消息'
                uni.showToast({ title: '已撤回', icon: 'none' })
              }
            }).catch(() => {})
          }
        }
      })
    },

    /** 上报已读 */
    reportReaded() {
      if (!this.friendId) return
      readed(this.friendId).catch(() => {})
    },

    /** 插入时间提示 */
    insertTimeTip(sendTime) {
      if (!sendTime) return
      const last = this.messages.length > 0 ? this.messages[this.messages.length - 1] : null
      const lastTime = last ? (last.sendTime || 0) : 0
      if (!lastTime || sendTime - lastTime > 600000) {
        this.messages.push({ type: MESSAGE_TYPE.TIP_TIME, sendTime })
      }
    },

    scrollToBottom() {
      this.scrollIntoView = ''
      this.$nextTick(() => { this.scrollIntoView = 'msg-bottom' })
    },

    onScrollTop() {
      if (!this.historyLoaded && !this.loadingHistory) {
        this.loadHistory(false)
      }
    },

    /** 解析图片 URL */
    resolveImgUrl(content) {
      if (!content) return ''
      try {
        const p = JSON.parse(content)
        const url = typeof p === 'string' ? p : (p.originUrl || p.thumbUrl || p.url || p.file_name || '')
        if (!url) return ''
        if (url.startsWith('http') || url.startsWith('data:')) return url
        return chatConfig.imgUrl + url
      } catch (e) {
        const u = String(content)
        if (u.startsWith('http') || u.startsWith('data:')) return u
        return chatConfig.imgUrl + u
      }
    },

    previewImage(url) {
      if (url) uni.previewImage({ urls: [url] })
    },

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
.chat-page { display: flex; flex-direction: column; height: 100vh; background: #f2f3f5; }
.chat-navbar { flex-shrink: 0; display: flex; align-items: center; height: 88rpx; padding: 0 24rpx; padding-top: env(safe-area-inset-top); background: #fff; border-bottom: 1rpx solid #eee; box-sizing: content-box; }
.chat-navbar__left { width: 60rpx; }
.chat-navbar__back { font-size: 56rpx; color: #333; line-height: 1; }
.chat-navbar__title { flex: 1; text-align: center; font-size: 34rpx; font-weight: 600; color: #333; }
.chat-navbar__right { width: 60rpx; }

.chat-msg-area { flex: 1; min-height: 0; padding: 16rpx 24rpx; }
.chat-msg-inner { min-height: 100%; display: flex; flex-direction: column; justify-content: flex-end; }
.chat-tip-text { text-align: center; padding: 20rpx; font-size: 24rpx; color: #999; }
.chat-time-tip { text-align: center; padding: 16rpx 0; font-size: 22rpx; color: #999; }
.chat-sys-tip { text-align: center; padding: 12rpx; font-size: 24rpx; color: #999; }

.chat-bubble-row { display: flex; align-items: flex-start; margin-bottom: 24rpx; }
.chat-bubble-row.is-mine { flex-direction: row-reverse; }
.chat-avatar { width: 72rpx; height: 72rpx; border-radius: 12rpx; background: #4cd964; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.chat-bubble-row.is-mine .chat-avatar { background: #67c23a; }
.chat-avatar__text { font-size: 28rpx; color: #fff; font-weight: 600; }

.chat-bubble-col { max-width: 65%; margin: 0 16rpx; }
.chat-sender-name { font-size: 22rpx; color: #999; margin-bottom: 6rpx; display: block; }
.chat-bubble { padding: 20rpx 24rpx; background: #fff; border-radius: 16rpx; border-top-left-radius: 4rpx; box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.05); word-break: break-all; }
.chat-bubble--mine { background: #4cd964; border-radius: 16rpx; border-top-right-radius: 4rpx; }
.chat-bubble__text { font-size: 28rpx; color: #333; line-height: 1.6; }
.chat-bubble--mine .chat-bubble__text { color: #fff; }
.chat-bubble__img-wrap { position: relative; }
.chat-bubble__img { max-width: 400rpx; border-radius: 8rpx; }
.chat-unread-flag { font-size: 20rpx; color: #999; margin-top: 6rpx; display: block; }
.chat-bubble-row.is-mine .chat-unread-flag { text-align: right; }

.chat-order-card { padding: 12rpx 0; }
.chat-order-title { font-size: 24rpx; color: #666; display: block; margin-bottom: 8rpx; }
.chat-order-name { font-size: 26rpx; color: #333; display: block; margin-bottom: 4rpx; }
.chat-order-id { font-size: 22rpx; color: #999; display: block; }

.chat-input-bar { flex-shrink: 0; display: flex; align-items: center; padding: 16rpx 20rpx; background: #fff; border-top: 1rpx solid #eee; gap: 16rpx; }
.chat-input-bar__field { flex: 1; min-width: 0; background: #f5f6f7; border-radius: 36rpx; padding: 0 24rpx; height: 72rpx; display: flex; align-items: center; }
.chat-input { width: 100%; font-size: 28rpx; color: #333; }
.chat-input-bar__plus { width: 64rpx; height: 64rpx; border-radius: 50%; background: #f5f6f7; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.chat-input-bar__plus-icon { font-size: 40rpx; color: #666; line-height: 1; }
.chat-input-bar__send { flex-shrink: 0; padding: 0 24rpx; height: 64rpx; line-height: 64rpx; background: #4cd964; border-radius: 32rpx; }
.chat-send-text { font-size: 28rpx; color: #fff; font-weight: 500; }
.chat-safe-bottom { flex-shrink: 0; height: env(safe-area-inset-bottom); background: #fff; }
</style>
