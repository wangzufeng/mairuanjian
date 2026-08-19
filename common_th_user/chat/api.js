/**
 * 测试用户端二 - 客服聊天 API 接口
 * 对齐 bfzj 项目的 IM 接口（RESTful 风格，域名 im.d8f.com/api）
 */
const chatConfig = require('./config.js')

/**
 * IM 接口请求（chatAjaxUrl 域名，需要带 accessToken header）
 */
function chatRequest(options = {}) {
  const token = uni.getStorageSync('chatTokenData')
  const accessToken = (token && token.token) || ''
  return new Promise((resolve, reject) => {
    uni.request({
      url: chatConfig.chatApiUrl + options.url,
      method: options.method || 'POST',
      header: {
        'content-type': 'application/json',
        'Accesstoken': accessToken,
        ...(options.header || {})
      },
      data: options.data || {},
      success: (res) => {
        const data = res.data
        // 401 token 过期
        if (data && data.status == 401) {
          reject({ status: 401, msg: 'token过期' })
          return
        }
        resolve(data)
      },
      fail: (err) => reject(err)
    })
  })
}

/**
 * 业务接口请求（baseUrl 域名）
 */
function bizRequest(options = {}) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: chatConfig.baseUrl + options.url,
      method: options.method || 'POST',
      header: {
        'content-type': 'application/json',
        'platform': uni.getStorageSync('platform') || '1',
        ...(options.header || {})
      },
      data: options.data || {},
      success: (res) => resolve(res.data),
      fail: (err) => reject(err)
    })
  })
}

/** 获取 IM token（对齐 bfzj: POST /token） */
export function getToken(data) {
  // 从 config_data 读取 im_user_id_suffix，拼接到 userId 上
  let suffix = ''
  try {
    const configData = uni.getStorageSync('config_data')
    if (configData && configData.im_user_id_suffix) suffix = configData.im_user_id_suffix
  } catch(e) {}
  return chatRequest({
    url: '/token',
    method: 'POST',
    data: {
      userId: String(data.userId || '') + suffix,
      type: data.type || 1,
      terminalType: data.terminalType || 0
    }
  })
}

/** 获取客服对话人 ID（业务接口：api/getChatId） */
export function getChatId(data) {
  return bizRequest({
    url: 'api/getChatId',
    method: 'POST',
    data
  })
}

/** 获取当前用户信息（对齐 bfzj: GET /user/self） */
export function getUserSelf() {
  return chatRequest({ url: '/user/self', method: 'GET' })
}

/** 获取好友列表（对齐 bfzj: GET /friend/list） */
export function getFriendList() {
  return chatRequest({ url: '/friend/list', method: 'GET' })
}

/** 查找好友信息（对齐 bfzj: GET /friend/find/{id}） */
export function friendFind(id) {
  return chatRequest({ url: '/friend/find/' + id, method: 'GET' })
}

/** 发送私聊消息（对齐 bfzj: POST /message/private/send） */
export function privateSend(data) {
  return chatRequest({
    url: '/message/private/send',
    method: 'POST',
    data: {
      recvId: data.recvId,
      content: data.content,
      type: data.type || 0
    }
  })
}

/** 查询聊天历史（对齐 bfzj: GET /message/private/history） */
export function getHistory(data) {
  return chatRequest({
    url: '/message/private/history',
    method: 'GET',
    data: {
      friendId: data.friendId,
      page: data.page || 1,
      size: data.size || 20,
      order: data.order || 1
    }
  })
}

/** 消息已读上报（对齐 bfzj: PUT /message/private/readed?friendId=xxx） */
export function readed(friendId) {
  return chatRequest({
    url: '/message/private/readed?friendId=' + friendId,
    method: 'PUT'
  })
}

/** 撤回消息（对齐 bfzj: DELETE /message/private/recall/{id}） */
export function recallMessage(id) {
  return chatRequest({
    url: '/message/private/recall/' + id,
    method: 'DELETE'
  })
}

/** 拉取离线消息（对齐 bfzj: GET /message/private/pullOfflineMessage?minId=xxx） */
export function pullOfflineMessage(minId) {
  return chatRequest({
    url: '/message/private/pullOfflineMessage?minId=' + (minId || 0),
    method: 'GET'
  })
}

/** 获取用户在线状态（对齐 bfzj: GET /user/terminal/online?userIds=xxx,yyy） */
export function getOnlineStatus(userIds) {
  // userIds 支持数组或单个值，后端要求逗号分隔字符串
  const ids = Array.isArray(userIds) ? userIds.join(',') : String(userIds || '')
  return chatRequest({
    url: '/user/terminal/online?userIds=' + ids,
    method: 'GET'
  })
}

/**
 * 批量查询好友在线状态（对齐截图接口：onlineFriendIds）
 * 进入聊天/消息页时，拿到好友列表后立即调用，用于显示在线状态
 */
export function onlineFriendIds(friendIds) {
  const ids = Array.isArray(friendIds) ? friendIds.join(',') : String(friendIds || '')
  return chatRequest({
    url: '/user/terminal/online?userIds=' + ids,
    method: 'GET'
  })
}

/** 获取自动回复列表（对齐 bfzj: GET /message/reply/list） */
export function getReplyList() {
  return chatRequest({ url: '/message/reply/list', method: 'GET' })
}

/** 处理特殊消息-订单信息等（业务接口） */
export function handleMessage(data) {
  return bizRequest({
    url: 'chat/handleMessage',
    method: 'POST',
    data
  })
}
