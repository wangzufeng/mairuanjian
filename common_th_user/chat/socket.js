/**
 * 测试用户端 - WebSocket 封装
 * 与 vue_admin_mobile wssocket.js 协议一致：cmd 0=登录, 1=心跳, 2=强制下线, 3=私聊
 * 兼容 H5（浏览器 WebSocket）和 APP（uni.connectSocket）
 */

let socketTask = null
let isConnect = false
let reconnectTimer = null
let heartbeatTimer = null

let connectCallback = null
let messageCallback = null
let closeCallback = null

// 保存连接参数，断线重连用
let _wsUrl = ''
let _accessToken = ''

/**
 * 建立 WebSocket 连接
 */
export function connect(wsUrl, accessToken) {
  if (isConnect) return
  _wsUrl = wsUrl
  _accessToken = accessToken

  console.log('[ChatSocket] 连接 WebSocket:', wsUrl)

  // #ifdef H5
  try {
    socketTask = new WebSocket(wsUrl)
    socketTask.onopen = onOpen
    socketTask.onmessage = onMessage
    socketTask.onclose = onClose
    socketTask.onerror = onError
  } catch (e) {
    console.log('[ChatSocket] H5 WebSocket 创建失败:', e)
    scheduleReconnect()
  }
  // #endif

  // #ifdef APP-PLUS
  socketTask = uni.connectSocket({
    url: wsUrl,
    complete: () => {}
  })
  socketTask.onOpen(onOpen)
  socketTask.onMessage((e) => onMessage(e))
  socketTask.onClose(onClose)
  socketTask.onError(onError)
  // #endif
}

function onOpen() {
  console.log('[ChatSocket] 连接成功，发送登录')
  isConnect = true
  // 从缓存读取 config_data 中的 phone，拼接到登录命令中
  let phone = ''
  try {
    const configData = uni.getStorageSync('config_data')
    if (configData && configData.phone) phone = configData.phone
  } catch(e) {}
  const loginCmd = JSON.stringify({
    cmd: 0,
    data: { accessToken: _accessToken, phone: phone }
  })
  sendRaw(loginCmd)
}

function onMessage(e) {
  try {
    const data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data
    if (data.cmd === 0) {
      // 登录成功
      console.log('[ChatSocket] 登录成功')
      startHeartbeat()
      connectCallback && connectCallback()
    } else if (data.cmd === 1) {
      // 心跳响应
      resetHeartbeat()
    } else {
      // 业务消息
      messageCallback && messageCallback(data.cmd, data.data)
    }
  } catch (err) {
    console.log('[ChatSocket] 消息解析失败:', err)
  }
}

function onClose(e) {
  console.log('[ChatSocket] 连接关闭', e)
  isConnect = false
  stopHeartbeat()
  closeCallback && closeCallback(e)
}

function onError(e) {
  console.log('[ChatSocket] 连接错误:', e)
  isConnect = false
  scheduleReconnect()
}

function sendRaw(msg) {
  // #ifdef H5
  if (socketTask && socketTask.readyState === WebSocket.OPEN) {
    socketTask.send(msg)
  }
  // #endif

  // #ifdef APP-PLUS
  if (socketTask) {
    socketTask.send({ data: msg })
  }
  // #endif
}

/** 发送消息（对外） */
export function sendMessage(data) {
  sendRaw(JSON.stringify(data))
}

/** 心跳 */
function startHeartbeat() {
  stopHeartbeat()
  heartbeatTimer = setTimeout(() => {
    if (isConnect) {
      sendRaw(JSON.stringify({ cmd: 1, data: {} }))
    }
  }, 5000)
}

function resetHeartbeat() {
  stopHeartbeat()
  heartbeatTimer = setTimeout(() => {
    startHeartbeat()
  }, 5000)
}

function stopHeartbeat() {
  if (heartbeatTimer) {
    clearTimeout(heartbeatTimer)
    heartbeatTimer = null
  }
}

/** 重连 */
function scheduleReconnect() {
  if (isConnect) return
  if (reconnectTimer) clearTimeout(reconnectTimer)
  reconnectTimer = setTimeout(() => {
    if (!isConnect && _wsUrl && _accessToken) {
      console.log('[ChatSocket] 尝试重连...')
      connect(_wsUrl, _accessToken)
    }
  }, 15000)
}

export function reconnect(wsUrl, accessToken) {
  _wsUrl = wsUrl || _wsUrl
  _accessToken = accessToken || _accessToken
  if (isConnect) return
  scheduleReconnect()
}

/** 关闭连接 */
export function close(code) {
  stopHeartbeat()
  if (reconnectTimer) {
    clearTimeout(reconnectTimer)
    reconnectTimer = null
  }
  isConnect = false
  // #ifdef H5
  if (socketTask && socketTask.readyState !== WebSocket.CLOSED) {
    socketTask.close(code || 3000)
  }
  // #endif
  // #ifdef APP-PLUS
  if (socketTask) {
    socketTask.close({ code: code || 3000 })
  }
  // #endif
  socketTask = null
}

/** 回调注册 */
export function onConnect(cb) { connectCallback = cb }
export function onChatMessage(cb) { messageCallback = cb }
export function onDisconnect(cb) { closeCallback = cb }

/** 连接状态 */
export function isConnected() { return isConnect }
