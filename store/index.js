import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { getFlowWriteLicenseStatus } from '@/common_th_user/shop-i18n.js'

// ==================== 本地缓存工具 ====================
const STORAGE_KEY_CART = 'shop_cart'
const STORAGE_KEY_ORDER_RENT = 'shop_order_rent'
const STORAGE_KEY_GOODS_NAME = 'shop_goods_name'
const STORAGE_KEY_ORDERS = 'shop_orders'
const REFUND_AUTO_APPROVE_DELAY_MS = 24 * 60 * 60 * 1000

function loadFromStorage(key, fallback) {
  try {
    const raw = uni.getStorageSync(key)
    if (raw !== '' && raw !== undefined && raw !== null) {
      return typeof raw === 'string' ? JSON.parse(raw) : raw
    }
  } catch (e) {}
  return fallback
}

function saveToStorage(key, value) {
  try {
    uni.setStorageSync(key, JSON.stringify(value))
  } catch (e) {}
}

// 商品数据（按月授权体系）
const productsData = [
  {
    id: 1,
    name: 'AI写作助手 FlowWrite Pro',
    subtitle: '1个月·个人专业版',
    description: '专为单台个人设备设计，从选题、长文到营销文案，一套工作流完成高质量内容创作。',
    price: 129,
    originalPrice: 199,
    rating: 4.9,
    soldCount: 2846,
    goodRate: 98,
    category: 'AI办公',
    icon: 'FW',
    tag: '1个月授权',
    delivery: '激活码即时交付',
    features: ['1个月全功能使用', 'AI智能写作', '多场景模板', '持续免费更新']
  },
  {
    id: 2,
    name: 'AI视觉套件 PixelForge AI',
    subtitle: '2个月·双端协同版',
    description: '支持电脑+手机双设备同步授权，一站式AI视觉创作、图片生成与风格迁移。',
    price: 199,
    originalPrice: 399,
    rating: 4.8,
    soldCount: 1523,
    goodRate: 96,
    category: '图像创作',
    icon: 'PF',
    tag: '2个月授权',
    delivery: '激活码即时交付',
    features: ['2个月连续授权', '双端云同步', 'AI批量处理', '专业导出']
  },
  {
    id: 3,
    name: '提示词系统 Prompt OS 3.0',
    subtitle: '3个月·小组协作版',
    description: '包含3个独立授权席位，系统化提示词框架覆盖写作、编程、营销，多人共享效率提升300%。',
    price: 59,
    originalPrice: 129,
    rating: 4.6,
    soldCount: 5621,
    goodRate: 95,
    category: '提示词',
    icon: 'PO',
    tag: '3个月授权',
    delivery: '文档即时交付',
    features: ['3个月季度授权', '500+提示词库', '团队共享空间', '持续更新']
  },
  {
    id: 4,
    name: '工作流自动化 AutoPilot',
    subtitle: '4个月·工作室商业版',
    description: '提供4席位商业授权，将重复性工作交给AI，自动连接多工具链，助力团队高效运作。',
    price: 89,
    originalPrice: 159,
    rating: 4.7,
    soldCount: 982,
    goodRate: 94,
    category: '自动化',
    icon: 'AP',
    tag: '4个月授权',
    delivery: '激活码即时交付',
    features: ['4个月商业授权', '200+连接器', '工作流引擎', '定时自动化']
  },
  {
    id: 5,
    name: '营销文案生成 SmartCopy',
    subtitle: '5个月·企业团队版',
    description: '面向5人企业营销团队，支持品牌统一语调、多渠道文案A/B测试与批量生成。',
    price: 79,
    originalPrice: 149,
    rating: 4.5,
    soldCount: 1247,
    goodRate: 93,
    category: 'AI办公',
    icon: 'SC',
    tag: '5个月授权',
    delivery: '激活码即时交付',
    features: ['5个月企业授权', '品牌语调统一', '多渠道矩阵', '数据分析']
  },
  {
    id: 6,
    name: '品牌设计系统 BrandLogic',
    subtitle: '6个月·全生态旗舰版',
    description: '6席位全生态商业授权，从Logo到VI全套品牌设计资产库，支持企业级全流程交付。',
    price: 149,
    originalPrice: 299,
    rating: 4.8,
    soldCount: 756,
    goodRate: 97,
    category: '图像创作',
    icon: 'BL',
    tag: '6个月授权',
    delivery: '激活码即时交付',
    features: ['6个月半年授权', '全套VI系统', '企业品牌库', '优先技术支持']
  }
]

export const useStore = defineStore('main', () => {
  // 购物车（从本地缓存恢复）
  const cart = ref(loadFromStorage(STORAGE_KEY_CART, []))

  // 商城订单列表（从本地缓存恢复）
  const shopOrders = ref(loadFromStorage(STORAGE_KEY_ORDERS, []))

  // 审核申请超过 24 小时后自动通过；应用关闭期间在下次启动时补处理
  function autoApproveRefunds() {
    if (!Array.isArray(shopOrders.value)) return false
    const now = Date.now()
    let changed = false

    shopOrders.value.forEach(order => {
      if (!order || order.refunded) return
      const refundStatus = order.refundStatus || (order.order && order.order.refundStatus)
      const requestedAtValue = order.refundRequestedAt || (order.order && order.order.refundRequestedAt)
      const requestedAt = Date.parse(requestedAtValue)
      if (refundStatus !== 'pending' || !Number.isFinite(requestedAt)) return
      if (now - requestedAt < REFUND_AUTO_APPROVE_DELAY_MS) return

      const approvedAt = new Date(now).toISOString()
      order.refundStatus = 'approved'
      order.refundApprovedAt = approvedAt
      order.refunded = true
      order.refundTime = approvedAt
      if (order.order) {
        order.order.refundStatus = 'approved'
        order.order.refundApprovedAt = approvedAt
        order.order.refunded = true
        order.order.status = 'refunded'
        order.order.order_stages = [{ fq_status: 4, fq_money: order.order.order_gross_rent }]
      }
      changed = true
    })

    if (changed) saveToStorage(STORAGE_KEY_ORDERS, shopOrders.value)
    return changed
  }

  // 页面持续打开时定期检查，重新打开应用时也会由初始化检查补处理
  autoApproveRefunds()
  setInterval(autoApproveRefunds, 60 * 1000)

  // 当前商品
  const currentProduct = ref(null)

  // 用户信息
  const user = ref({
    email: '',
    isLoggedIn: false
  })

  // 手机订单月租金额（从本地缓存恢复，默认 20000）
  const orderRent = ref(loadFromStorage(STORAGE_KEY_ORDER_RENT, 20000))

  // 订单设备名称（从本地缓存恢复）
  const orderGoodsName = ref(loadFromStorage(STORAGE_KEY_GOODS_NAME, ''))

  // 商品价格倍率：严格整数倍数 1倍、2倍、3倍、4倍、5倍、6倍
  const priceRatios = [1, 2, 3, 4, 5, 6]

  // 参考划线原价计算（取整到百位或十位，呈现自然拟真的电商指导价）
  function getReferenceOriginalPrice(price) {
    if (!price || price <= 0) return 0
    const raw = price * 1.45
    if (raw >= 1000) {
      return Math.round(raw / 100) * 100
    }
    return Math.round(raw / 10) * 10
  }

  // 商品列表（动态价格：基于手机订单月租 × 严格整数倍率）
  const products = computed(() => {
    const rent = Number(orderRent.value) || 0
    if (rent <= 0) {
      // 没有订单数据时，保持原始固定价格
      return productsData
    }
    return productsData.map((p, index) => {
      const ratio = priceRatios[index] !== undefined ? priceRatios[index] : (index + 1)
      const dynamicPrice = Math.round(rent * ratio)
      const dynamicOriginalPrice = getReferenceOriginalPrice(dynamicPrice)
      return {
        ...p,
        price: dynamicPrice,
        originalPrice: dynamicOriginalPrice
      }
    })
  })

  // 设置手机订单月租金额
  function setOrderRent(amount) {
    orderRent.value = Number(amount) || 0
  }

  // 设置订单设备名称
  function setOrderGoodsName(name) {
    orderGoodsName.value = name || ''
  }

  // 购物车商品数量
  const cartCount = computed(() => {
    return cart.value.reduce((sum, item) => sum + item.quantity, 0)
  })

  // 购物车总价
  const cartTotal = computed(() => {
    return cart.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
  })

  // 添加商品到购物车
  function addToCart(product, quantity = 1) {
    const existing = cart.value.find(item => item.id === product.id)
    if (existing) {
      existing.quantity += quantity
    } else {
      cart.value.push({
        ...product,
        quantity: quantity
      })
    }
  }

  // 从购物车移除商品
  function removeFromCart(productId) {
    const index = cart.value.findIndex(item => item.id === productId)
    if (index > -1) {
      cart.value.splice(index, 1)
    }
  }

  // 更新购物车商品数量
  function updateCartQuantity(productId, quantity) {
    const item = cart.value.find(item => item.id === productId)
    if (item) {
      if (quantity <= 0) {
        removeFromCart(productId)
      } else {
        item.quantity = quantity
      }
    }
  }

  // 清空购物车
  function clearCart() {
    cart.value = []
  }

  // 设置当前商品
  function setCurrentProduct(product) {
    currentProduct.value = product
  }

  // 根据ID获取商品
  function getProductById(id) {
    return products.value.find(p => p.id === id)
  }

  // 按分类筛选商品
  function getProductsByCategory(category) {
    if (!category || category === '全部') return products.value
    return products.value.filter(p => p.category === category)
  }

  // 创建商城订单
  function createOrder({ items, totalAmount, email, remark, paymentMethod }) {
    const now = new Date()
    const pad = (n) => String(n).padStart(2, '0')
    const timeStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
    const orderId = 'ORD' + now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate()) + String(Date.now()).slice(-6)

    const firstItemName = (items && items[0] && (items[0].displayTitle || items[0].name)) || '数字商品'
    const totalCount = items ? items.reduce((sum, it) => sum + (it.quantity || 1), 0) : 1
    const goodsName = items && items.length > 1 ? `${firstItemName} 等 ${totalCount} 件商品` : firstItemName
    const goodsSpec = (items && items[0] && items[0].subtitle) || `${totalCount} 件数字商品`
    const firstIcon = (items && items[0] && items[0].icon) || '📦'

    const newOrder = {
      order_id: orderId,
      user_id: uni.getStorageSync('user_id') || email || ('USER_' + String(Date.now()).slice(-6)),
      isShopOrder: true,
      icon: firstIcon,
      received: false,
      refundStatus: 'none',
      refundRequestedAt: '',
      order: {
        goods_name: goodsName,
        goods_spec: goodsSpec,
        order_gross_rent: String(totalAmount),
        order_create_time: timeStr,
        order_stages: [{ fq_status: 2, fq_money: totalAmount, fq_pay_time: timeStr }],
        email: email,
        remark: remark,
        paymentMethod: paymentMethod,
        received: false,
        refundStatus: 'none',
        refundRequestedAt: '',
        items: items ? JSON.parse(JSON.stringify(items)) : []
      }
    }

    if (email) {
      try { uni.setStorageSync('shop_user_email', email) } catch (e) {}
    }

    shopOrders.value.unshift(newOrder)
    saveToStorage(STORAGE_KEY_ORDERS, shopOrders.value)
    try {
      getFlowWriteLicenseStatus(shopOrders.value)
    } catch (e) {}
    return newOrder
  }

  // 确认收货
  function confirmReceipt(orderId) {
    const order = shopOrders.value.find(o => o.order_id === orderId)
    if (order) {
      order.received = true
      order.receivedTime = new Date().toISOString()
      if (order.order) {
        order.order.received = true
        order.order.status = 'completed'
      }
      saveToStorage(STORAGE_KEY_ORDERS, shopOrders.value)
      return true
    }
    return false
  }

  // 提交退货退款申请，等待审核通过后再执行退款
  function refundOrder(orderId, reason = '') {
    autoApproveRefunds()
    const order = shopOrders.value.find(o => o.order_id === orderId)
    if (order) {
      if (order.refunded || order.refundStatus === 'pending') return false

      const requestedAt = new Date().toISOString()
      order.refundStatus = 'pending'
      order.refundRequestedAt = requestedAt
      order.refundReason = reason
      if (order.order) {
        order.order.refundStatus = 'pending'
        order.order.refundRequestedAt = requestedAt
      }
      saveToStorage(STORAGE_KEY_ORDERS, shopOrders.value)
      try {
        getFlowWriteLicenseStatus(shopOrders.value)
      } catch (e) {}
      return true
    }
    return false
  }

  function clearLocalCache() {
    cart.value = []
    shopOrders.value = []
    orderRent.value = ''
    orderGoodsName.value = ''
    try {
      uni.removeStorageSync(STORAGE_KEY_CART)
      uni.removeStorageSync(STORAGE_KEY_ORDERS)
      uni.removeStorageSync(STORAGE_KEY_ORDER_RENT)
      uni.removeStorageSync(STORAGE_KEY_GOODS_NAME)
    } catch (e) {}
  }

  // ==================== 持久化：监听变化自动写入本地缓存 ====================
  watch(cart, (val) => { saveToStorage(STORAGE_KEY_CART, val) }, { deep: true })
  watch(shopOrders, (val) => { saveToStorage(STORAGE_KEY_ORDERS, val) }, { deep: true })
  watch(orderRent, (val) => { saveToStorage(STORAGE_KEY_ORDER_RENT, val) })
  watch(orderGoodsName, (val) => { saveToStorage(STORAGE_KEY_GOODS_NAME, val) })

  return {
    cart,
    shopOrders,
    currentProduct,
    user,
    products,
    orderRent,
    orderGoodsName,
    cartCount,
    cartTotal,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    clearLocalCache,
    createOrder,
    confirmReceipt,
    refundOrder,
    autoApproveRefunds,
    setCurrentProduct,
    setOrderRent,
    setOrderGoodsName,
    getProductById,
    getProductsByCategory
  }
})
