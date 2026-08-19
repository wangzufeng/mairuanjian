import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

// ==================== 本地缓存工具 ====================
const STORAGE_KEY_CART = 'shop_cart'
const STORAGE_KEY_ORDER_RENT = 'shop_order_rent'
const STORAGE_KEY_GOODS_NAME = 'shop_goods_name'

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

// 商品数据
const productsData = [
  {
    id: 1,
    name: 'AI写作助手 FlowWrite Pro',
    subtitle: '终身版·即买即用',
    description: '从选题、长文到营销文案，一套工作流完成高质量内容创作。专为中文用户与真实工作场景设计，开箱即可使用。',
    price: 129,
    originalPrice: 199,
    rating: 4.9,
    soldCount: 2846,
    goodRate: 98,
    category: 'AI办公',
    icon: 'FW',
    tag: '本周热卖',
    delivery: '激活码即时交付',
    features: ['AI智能写作', '多场景模板', '中文优化', '终身更新']
  },
  {
    id: 2,
    name: 'AI视觉套件 PixelForge AI',
    subtitle: '1年授权·创作无限',
    description: '一站式AI视觉创作工具，支持图片生成、编辑、风格迁移，让你的创意瞬间变为现实。',
    price: 199,
    originalPrice: 399,
    rating: 4.8,
    soldCount: 1523,
    goodRate: 96,
    category: '图像创作',
    icon: 'PF',
    tag: '编辑精选',
    delivery: '激活码即时交付',
    features: ['AI图片生成', '风格迁移', '批量处理', '专业导出']
  },
  {
    id: 3,
    name: '提示词系统 Prompt OS 3.0',
    subtitle: '永久更新·效率翻倍',
    description: '系统化的提示词框架，覆盖写作、编程、营销等场景，让你的AI对话效率提升300%。',
    price: 59,
    originalPrice: 129,
    rating: 4.6,
    soldCount: 5621,
    goodRate: 95,
    category: '提示词',
    icon: 'PO',
    tag: '销量第一',
    delivery: '文档即时交付',
    features: ['500+提示词', '场景化模板', '持续更新', '社区支持']
  },
  {
    id: 4,
    name: '工作流自动化 AutoPilot',
    subtitle: '1年授权·解放双手',
    description: '将重复性工作交给AI，自动连接你的工具链，构建智能工作流，解放你的时间。',
    price: 89,
    originalPrice: 159,
    rating: 4.7,
    soldCount: 982,
    goodRate: 94,
    category: '自动化',
    icon: 'AP',
    tag: '效率之选',
    delivery: '激活码即时交付',
    features: ['工作流引擎', '200+连接器', '可视化编排', '定时任务']
  },
  {
    id: 5,
    name: '营销文案生成 SmartCopy',
    subtitle: '终身版·一键生成',
    description: '一键生成高转化营销文案，支持广告、社交媒体、邮件营销等多种场景。',
    price: 79,
    originalPrice: 149,
    rating: 4.5,
    soldCount: 1247,
    goodRate: 93,
    category: 'AI办公',
    icon: 'SC',
    tag: '上新优惠',
    delivery: '激活码即时交付',
    features: ['多场景模板', 'A/B测试', '品牌语调', '数据分析']
  },
  {
    id: 6,
    name: '品牌设计系统 BrandLogic',
    subtitle: '终身授权·专业品牌',
    description: '从Logo到VI系统，AI辅助完成全套品牌设计，快速建立专业品牌形象。',
    price: 149,
    originalPrice: 299,
    rating: 4.8,
    soldCount: 756,
    goodRate: 97,
    category: '图像创作',
    icon: 'BL',
    tag: '最新授权',
    delivery: '激活码即时交付',
    features: ['Logo生成', 'VI系统', '品牌指南', '终身授权']
  }
]

export const useStore = defineStore('main', () => {
  // 购物车（从本地缓存恢复）
  const cart = ref(loadFromStorage(STORAGE_KEY_CART, []))

  // 当前商品
  const currentProduct = ref(null)

  // 用户信息
  const user = ref({
    email: '',
    isLoggedIn: false
  })

  // 手机订单月租金额（从本地缓存恢复）
  const orderRent = ref(loadFromStorage(STORAGE_KEY_ORDER_RENT, 0))

  // 订单设备名称（从本地缓存恢复）
  const orderGoodsName = ref(loadFromStorage(STORAGE_KEY_GOODS_NAME, ''))

  // 商品价格倍率：一半、1倍、2倍、3倍、4倍、5倍
  const priceRatios = [0.5, 1, 2, 3, 4, 5]

  // 商品列表（动态价格：基于手机订单月租 × 倍率）
  const products = computed(() => {
    const rent = Number(orderRent.value) || 0
    if (rent <= 0) {
      // 没有订单数据时，保持原始固定价格
      return productsData
    }
    return productsData.map((p, index) => {
      const ratio = priceRatios[index] !== undefined ? priceRatios[index] : (index + 1)
      const dynamicPrice = Math.round(rent * ratio)
      // 原价按 1.5 倍动态价展示
      const dynamicOriginalPrice = Math.round(dynamicPrice * 1.5)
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

  // ==================== 持久化：监听变化自动写入本地缓存 ====================
  watch(cart, (val) => { saveToStorage(STORAGE_KEY_CART, val) }, { deep: true })
  watch(orderRent, (val) => { saveToStorage(STORAGE_KEY_ORDER_RENT, val) })
  watch(orderGoodsName, (val) => { saveToStorage(STORAGE_KEY_GOODS_NAME, val) })

  return {
    cart,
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
    setCurrentProduct,
    setOrderRent,
    setOrderGoodsName,
    getProductById,
    getProductsByCategory
  }
})
