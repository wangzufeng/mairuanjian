import { computed, ref } from 'vue'
import {
  t,
  getLocale,
  setLocale,
  registerLocaleChangeCallback
} from '@/i18n_th_user.js'

// 商城页面只开放这四种语言；登录页的国家/语言逻辑保持独立。
export const SHOP_LOCALES = ['ru', 'th', 'zh', 'km']

export function useShopI18n() {
  // 商城只显示四种目标语言；若登录页留下 en/kz 等旧语言状态，进入商城时归一化。
  const initialLocale = getLocale()
  if (!SHOP_LOCALES.includes(initialLocale)) {
    setLocale(initialLocale === 'en' ? 'km' : 'ru')
  }

  const localeTick = ref(0)
  const currentLocale = computed(() => {
    void localeTick.value
    return getLocale()
  })

  registerLocaleChangeCallback(() => {
    localeTick.value += 1
  })

  function tt(key, params) {
    void localeTick.value
    return t(key, params)
  }

  function switchLocale(locale) {
    if (SHOP_LOCALES.includes(locale)) setLocale(locale)
  }

  return {
    tt,
    currentLocale,
    switchLocale,
    supportedLocales: SHOP_LOCALES
  }
}

export function categoryCode(category) {
  const map = {
    '全部': 'all',
    'AI办公': 'office',
    '图像创作': 'image',
    '提示词': 'prompt',
    '自动化': 'automation'
  }
  return map[category] || category
}

export function categoryLabelKey(category) {
  return `shop.categories.${categoryCode(category)}`
}

export function productTagKey(tag) {
  const map = {
    '本周热卖': 'shop.tags.weeklyHot',
    '编辑精选': 'shop.tags.editorPick',
    '销量第一': 'shop.tags.bestSeller',
    '效率之选': 'shop.tags.efficiencyPick',
    '上新优惠': 'shop.tags.newOffer',
    '最新授权': 'shop.tags.latestLicense',
    '单设备授权': 'shop.tags.singleDevice',
    '双设备授权': 'shop.tags.dualDevice',
    '3席位协作版': 'shop.tags.threeSeats',
    '4席位商业版': 'shop.tags.fourSeats',
    '5席位团队版': 'shop.tags.fiveSeats',
    '6席位企业版': 'shop.tags.sixSeats'
  }
  return map[tag] || ''
}

export function productSubtitleKey(id) {
  return `shop.subtitles.sub${id}`
}

/**
 * 【临时方案】全站统一的 AI 系统名称
 * 所有商品/订单标题统一展示为「设备名称（AI写作助手）」，不再按商品显示各自的系统名。
 * 恢复原始展示时，把下面 formatProductTitle 中被注释的原写法启用即可。
 */
export const AI_SYSTEM_NAME = 'AI写作助手'

/** 手机名 + 软件名：表示该软件是此手机对应的系统/应用 */
export function formatProductTitle(goodsName, softwareName) {
  const phone = (goodsName || '').trim()
  // 原写法（按商品显示各自的系统名，临时方案恢复时启用）：
  // const software = (softwareName || '').trim()
  // if (phone && software) return `${phone} (${software})`
  // return phone || software

  // 临时方案：统一使用固定的 AI 系统名称
  const software = AI_SYSTEM_NAME
  if (phone && software) return `${phone}（${software}）`
  return phone || software
}

/**
 * 【临时方案】订单设备名统一展示为「设备名称（AI写作助手）」
 * 若原始名称已包含括号（说明已拼接过系统名，如商城订单的 displayTitle），则原样返回，避免重复拼接。
 */
export function formatOrderGoodsName(goodsName) {
  const phone = (goodsName || '').trim()
  if (!phone) return phone
  if (phone.includes('(') || phone.includes('（')) return phone
  return `${phone}（${AI_SYSTEM_NAME}）`
}

export function isFlowWriteProduct(product) {
  if (!product) return false
  if (Number(product.id) === 1) return true
  return /flowwrite|写作助手/i.test(String(product.name || ''))
}

export function hasFlowWriteLicense(orders = []) {
  return (orders || []).some((item) => {
    if (!item) return false
    if (item.refunded || (item.order && (item.order.refunded || item.order.status === 'refunded'))) return false
    const name = String((item.order && item.order.goods_name) || '')
    const items = (item.order && item.order.items) || []
    if (/flowwrite|写作助手/i.test(name)) return true
    return items.some((it) => (
      Number(it.id) === 1 || /flowwrite|写作助手/i.test(String(it.name || it.displayTitle || ''))
    ))
  })
}

export function openWriterStudio() {
  try {
    const pages = getCurrentPages()
    const current = pages && pages.length ? pages[pages.length - 1] : null
    const route = (current && (current.route || (current.$page && current.$page.route))) || ''
    if (String(route).includes('pages/app/writer')) return
  } catch (e) {}
  uni.navigateTo({ url: '/pages/app/writer' })
}
