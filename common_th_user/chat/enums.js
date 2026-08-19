/**
 * 消息类型与状态枚举（与 vue_admin_mobile 一致）
 */

export const MESSAGE_TYPE = {
  TEXT: 0,
  IMAGE: 1,
  FILE: 2,
  AUDIO: 3,
  VIDEO: 4,
  RECALL: 10,
  READED: 11,
  RECEIPT: 12,
  TIP_TEXT: 20,
  TIP_TIME: 21,
  LOADING: 30,
  ORDER: 50,
  ACT_RT_VOICE: 100,
  ACT_RT_VIDEO: 101
}

export const MESSAGE_STATUS = {
  UNSEND: 0,
  SENDED: 1,
  RECALL: 2,
  READED: 3
}

/** 判断是否为普通消息类型（文本/图片/文件/语音/视频） */
export function isNormalType(type) {
  return [
    MESSAGE_TYPE.TEXT,
    MESSAGE_TYPE.IMAGE,
    MESSAGE_TYPE.FILE,
    MESSAGE_TYPE.AUDIO,
    MESSAGE_TYPE.VIDEO
  ].includes(Number(type))
}
