/**
 * 泰国 / 哈萨克斯坦用户端 - 客服 IM 配置
 * IM 系统域名：pay.mdm.pw
 */

let isH5 = false
// #ifdef H5
isH5 = true
// #endif

module.exports = {
  // 客服 IM WebSocket 地址
  // wsUrl: 'wss://im.d8f.com/im', // 测试环境
  wsUrl: 'wss://pay.mdm.pw/im', // 正式环境
  // 客服 IM API 地址
  // chatApiUrl: isH5 ? '/imapi' : 'https://im.d8f.com/api', // 测试环境
  chatApiUrl: isH5 ? '/imapi' : 'https://pay.mdm.pw/api', // 正式环境
  // 业务 API 地址（泰国用户端域名）
  baseUrl: 'https://xcx.tl.mdm.pw/index.php/ApiV5/',
  // OSS 图片前缀
  imgUrl: 'https://zulinpw.oss-ap-southeast-1.aliyuncs.com/'
}
