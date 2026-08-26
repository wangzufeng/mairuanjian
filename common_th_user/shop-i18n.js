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
    '1个月授权': 'shop.tags.oneMonth',
    '2个月授权': 'shop.tags.twoMonths',
    '3个月授权': 'shop.tags.threeMonths',
    '4个月授权': 'shop.tags.fourMonths',
    '5个月授权': 'shop.tags.fiveMonths',
    '6个月授权': 'shop.tags.sixMonths',
    '单设备授权': 'shop.tags.oneMonth',
    '双设备授权': 'shop.tags.twoMonths',
    '3席位协作版': 'shop.tags.threeMonths',
    '4席位商业版': 'shop.tags.fourMonths',
    '5席位团队版': 'shop.tags.fiveMonths',
    '6席位企业版': 'shop.tags.sixMonths'
  }
  return map[tag] || ''
}

export function productSubtitleKey(id) {
  return `shop.subtitles.sub${id}`
}

export function productNameKey(id) {
  return `shop.productNames.p${id}`
}

export function productDescriptionKey(id) {
  return `shop.productDescriptions.p${id}`
}

/**
 * 【临时方案】全站统一的 AI 系统名称
 * 所有商品/订单标题统一展示为「设备名称（AI写作助手）」，不再按商品显示各自的系统名。
 * 恢复原始展示时，把下面 formatProductTitle 中被注释的原写法启用即可。
 */
export const AI_SYSTEM_NAME = 'AI写作助手'

// 订单历史数据可能在旧语言下已经拼接过系统名；切换语言时需要识别并替换这些旧文案。
const AI_SYSTEM_NAME_ALIASES = [
  AI_SYSTEM_NAME,
  'ผู้ช่วยเขียน AI',
  'AI-помощник для письма',
  'ជំនួយការសរសេរ AI',
  'AI Writing Assistant'
]

function replaceKnownSystemName(title, localizedSystemName) {
  return AI_SYSTEM_NAME_ALIASES.reduce((result, name) => {
    // 直接替换名称片段，兼容历史订单中的全角/半角括号和额外空格格式。
    return result.split(name).join(localizedSystemName)
  }, title)
}

/** 手机名 + 软件名：表示该软件是此手机对应的系统/应用 */
export function formatProductTitle(goodsName, softwareName) {
  const phone = (goodsName || '').trim()
  // 临时方案：统一使用固定的 AI 系统名称
  const software = AI_SYSTEM_NAME
  if (phone && software) return `${phone}（${software}）`
  return phone || software
}

/** 详情页展示专用：使用当前语言的商品名称，不改写商品原始数据。 */
export function formatLocalizedProductTitle(goodsName, localizedSoftwareName) {
  const phone = (goodsName || '').trim()
  const software = (localizedSoftwareName || '').trim()
  if (phone && software) return `${phone}（${software}）`
  return phone || software
}

/**
 * 【临时方案】订单设备名统一展示为「设备名称（AI写作助手）」
 * 若历史订单标题已拼接过系统名，只替换系统名为当前语言；其他商品括号内容原样保留。
 */
export function formatOrderGoodsName(goodsName, localizedSystemName) {
  const phone = (goodsName || '').trim()
  if (!phone) return phone

  const providedName = (localizedSystemName || '').trim()
  const software = providedName && providedName !== 'shop.aiSystemName'
    ? providedName
    : AI_SYSTEM_NAME
  const localizedTitle = replaceKnownSystemName(phone, software)
  if (localizedTitle !== phone) return localizedTitle

  // 没有已拼接的系统名时，保持原有的统一标题格式。
  if (phone.includes('(') || phone.includes('（')) return phone
  return `${phone}（${software}）`
}

/**
 * 已知的订单规格中文原文 → i18n key 映射。
 * 覆盖商品 subtitle 的历史/当前中文文案，保证订单列表按当前语言展示规格。
 */
const ORDER_SPEC_KEY_MAP = {
  '1个月·个人专业版': 'shop.subtitles.sub1',
  '2个月·双端协同版': 'shop.subtitles.sub2',
  '3个月·小组协作版': 'shop.subtitles.sub3',
  '4个月·工作室商业版': 'shop.subtitles.sub4',
  '5个月·企业团队版': 'shop.subtitles.sub5',
  '6个月·全生态旗舰版': 'shop.subtitles.sub6'
}

/**
 * 本地化订单规格文案。
 * 优先按订单 items[0].id 取当前语言的商品规格；
 * 再按已知中文原文映射；最后兜底返回原始文案。
 * @param {object} order - 订单对象（order 字段，含 goods_spec、items）
 * @param {(key:string)=>string} translate - 翻译函数（tt / t）
 */
export function localizeOrderSpec(order, translate) {
  if (!order) return ''
  const spec = (order.goods_spec || '').trim()
  const tr = typeof translate === 'function' ? translate : ((k) => k)

  // 1) 按商品 id 反查当前语言规格（最准确）
  const firstItem = Array.isArray(order.items) && order.items.length ? order.items[0] : null
  const id = firstItem && Number(firstItem.id)
  if (id >= 1 && id <= 6) {
    const key = `shop.subtitles.sub${id}`
    const text = tr(key)
    if (text && text !== key) return text
  }

  if (!spec) return spec

  // 2) 按已知中文原文映射
  const mappedKey = ORDER_SPEC_KEY_MAP[spec]
  if (mappedKey) {
    const text = tr(mappedKey)
    if (text && text !== mappedKey) return text
  }

  // 3) 兜底返回原始规格
  return spec
}

export function isFlowWriteProduct(product) {
  if (!product) return false
  if (Number(product.id) >= 1 && Number(product.id) <= 6) return true
  return /flowwrite|写作助手/i.test(String(product.name || ''))
}

export const FLOWWRITE_LICENSE_EXPIRE_KEY = 'flowwrite_license_expire_at'

export function parseOrderTime(timeStr) {
  if (!timeStr) return Date.now()
  if (typeof timeStr === 'number') return timeStr
  let time = new Date(timeStr).getTime()
  if (!isNaN(time)) return time
  const safeStr = String(timeStr).replace(/-/g, '/')
  time = new Date(safeStr).getTime()
  return isNaN(time) ? Date.now() : time
}

/**
 * 计算订单列表中 FlowWrite 授权状态及基于缓存的有效期
 * @param {Array} orders - 订单列表
 * @param {number} defaultDurationDays - 每单/每期默认授权天数（默认 30 天，即 1 个月）
 */
export function getFlowWriteLicenseStatus(orders = [], defaultDurationDays = 30) {
  let maxExpireTime = 0
  let hasValidOrder = false

  let localShopOrders = []
  try {
    const raw = uni.getStorageSync('shop_orders')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) localShopOrders = parsed
    }
  } catch (e) {}

  const mergedList = [...(Array.isArray(orders) ? orders : []), ...localShopOrders]
  // 去重订单 ID
  const seenIds = new Set()
  const list = mergedList.filter(item => {
    if (!item) return false
    const id = item.order_id || (item.order && item.order.order_id)
    if (id) {
      if (seenIds.has(id)) return false
      seenIds.add(id)
    }
    return true
  })

  const validOrderRecords = []

  for (const item of list) {
    if (!item) continue
    // 如果订单已退款或退款处理中，不计入有效授权
    if (item.refunded || item.refundStatus === 'pending') continue
    if (item.order && (item.order.refunded || item.order.status === 'refunded' || item.order.refundStatus === 'pending')) continue

    const name = String((item.order && item.order.goods_name) || item.goods_name || '')
    const items = (item.order && item.order.items) || item.items || []

    // 判断是否包含 FlowWrite / AI 写作助手
    const isMatched = /flowwrite|写作助手/i.test(name) || items.some((it) => (
      (Number(it.id) >= 1 && Number(it.id) <= 6) || /flowwrite|写作助手/i.test(String(it.name || it.displayTitle || ''))
    ))

    if (isMatched) {
      hasValidOrder = true
      // 计算该订单中购买的授权总月数
      let orderMonths = 0
      if (items.length > 0) {
        for (const it of items) {
          if ((Number(it.id) >= 1 && Number(it.id) <= 6) || /flowwrite|写作助手/i.test(String(it.name || it.displayTitle || ''))) {
            const baseMonths = (Number(it.id) >= 1 && Number(it.id) <= 6) ? Number(it.id) : 1
            const qty = Number(it.quantity) || 1
            orderMonths += baseMonths * qty
          }
        }
      } else if (item.order && Array.isArray(item.order.order_stages) && item.order.order_stages.length > 0) {
        orderMonths = item.order.order_stages.length
      } else {
        orderMonths = 1
      }

      if (orderMonths <= 0) orderMonths = 1

      const orderCreateTime = (item.order && item.order.order_create_time) || item.order_create_time || item.createdAt
      const createTimeMs = parseOrderTime(orderCreateTime)
      const durationMs = orderMonths * defaultDurationDays * 24 * 60 * 60 * 1000

      validOrderRecords.push({
        createTime: createTimeMs,
        durationMs,
        months: orderMonths
      })
    }
  }

  // 按创建时间升序排序，实现多订单续费时长顺延叠加
  validOrderRecords.sort((a, b) => a.createTime - b.createTime)

  let cumulativeExpireTime = 0
  for (const record of validOrderRecords) {
    if (cumulativeExpireTime > record.createTime) {
      // 若上个订单未到期，在此基础上顺延累加
      cumulativeExpireTime += record.durationMs
    } else {
      // 首次下单或已过期后再次下单，从订单创建时间起算
      cumulativeExpireTime = record.createTime + record.durationMs
    }
  }

  // 结合前端缓存
  let cachedExpireTime = 0
  try {
    const rawCache = uni.getStorageSync(FLOWWRITE_LICENSE_EXPIRE_KEY)
    if (rawCache) {
      cachedExpireTime = Number(rawCache) || 0
    }
  } catch (e) {}

  const now = Date.now()
  let effectiveExpireTime = cumulativeExpireTime > 0 ? cumulativeExpireTime : cachedExpireTime

  // 如果无有效订单（例如订单已全部退款或清空），缓存也应失效
  if (!hasValidOrder && cachedExpireTime > 0) {
    try {
      uni.removeStorageSync(FLOWWRITE_LICENSE_EXPIRE_KEY)
    } catch (e) {}
    effectiveExpireTime = 0
  }

  const isActive = hasValidOrder && effectiveExpireTime > now

  if (isActive && cumulativeExpireTime > 0) {
    try {
      uni.setStorageSync(FLOWWRITE_LICENSE_EXPIRE_KEY, cumulativeExpireTime)
    } catch (e) {}
  }

  const remainingMs = effectiveExpireTime - now
  const remainingDays = isActive ? Math.max(1, Math.ceil(remainingMs / (24 * 60 * 60 * 1000))) : 0

  let expireDateStr = ''
  if (effectiveExpireTime > 0) {
    const d = new Date(effectiveExpireTime)
    const pad = (n) => String(n).padStart(2, '0')
    expireDateStr = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  return {
    hasLicense: hasValidOrder,
    isActive,
    isExpired: hasValidOrder && !isActive,
    expireTime: effectiveExpireTime,
    expireDateStr,
    remainingDays
  }
}

export function isFlowWriteActive(orders = []) {
  return getFlowWriteLicenseStatus(orders).isActive
}

export function hasFlowWriteLicense(orders = []) {
  return isFlowWriteActive(orders)
}

export function openWriterStudio(options = {}) {
  const { checkLicense = false, orders = [] } = options
  if (checkLicense && !isFlowWriteActive(orders)) {
    uni.showToast({
      title: '使用权限已到期或尚未开通',
      icon: 'none'
    })
    return
  }
  try {
    const pages = getCurrentPages()
    const current = pages && pages.length ? pages[pages.length - 1] : null
    const route = (current && (current.route || (current.$page && current.$page.route))) || ''
    if (String(route).includes('pages/app/writer')) return
  } catch (e) {}
  uni.navigateTo({ url: '/pages/app/writer' })
}

