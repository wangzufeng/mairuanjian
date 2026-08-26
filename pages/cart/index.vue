<template>
  <view class="page" v-if="pageReady">
    <TopBanner />
    <NavBar />

    <!-- ===== 我的租赁订单（登录后落地内容，已按需隐藏） ===== -->
    <view v-if="false" class="order-section">
      <view class="order-inner">
        <!-- 平台公告 -->
        <view v-if="noticeText && !noticeClosed" class="order-notice">
          <text class="order-notice-text">{{ noticeText }}</text>
          <text class="order-notice-close" @tap="noticeClosed = true">✕</text>
        </view>

        <view class="order-head">
          <view class="order-head-left">
            <text class="section-label">{{ tt('order.title') }}</text>
            <text class="section-title">{{ tt('order.title') }}</text>
          </view>
          <view class="order-logout" @tap="handleLogout">
            <text class="order-logout-text">{{ tt('order.logout') }}</text>
          </view>
        </view>

        <view class="order-grid">
          <!-- 商品 + 当期账单 -->
          <view class="order-card">
            <view class="goods-row">
              <view class="goods-thumb">
                <image
                  v-if="goodsThumbUrl"
                  :src="goodsThumbUrl"
                  mode="aspectFit"
                  class="goods-thumb-img"
                />
                <text v-else class="goods-thumb-ph">📱</text>
              </view>
              <view class="goods-meta">
                <view class="goods-tag-row">
                  <text class="goods-tag">{{ tt('order.goodsTag') }}</text>
                </view>
                <!-- 原写法（临时方案恢复时启用）：<text class="goods-name">{{ orderInfo.goods_name }}</text> -->
                <text class="goods-name">{{ formatOrderGoodsName(orderInfo.goods_name, tt('shop.aiSystemName')) }}</text>
                <text class="goods-line">{{ tt('order.spec') }}：{{ orderInfo.goods_spec || tt('order.specDefault') }}</text>
                <text class="goods-line">{{ tt('order.installment') }}：{{ currencySymbol }}{{ orderInfo.order_gross_rent }}/{{ tt('order.month') }}</text>
              </view>
            </view>

            <view class="stage-box">
              <view class="stage-head">
                <text class="stage-title">{{ tt('order.installmentAmount') }}</text>
                <view class="stage-more" @tap="goBill">
                  <text class="stage-more-text">{{ tt('order.viewMore') }} ›</text>
                </view>
              </view>
              <view class="info-row">
                <text class="info-label">{{ tt('order.repaymentDate') }}</text>
                <text class="info-value">{{ targetStage.repayment_time || '-' }}</text>
              </view>
              <view class="info-row">
                <text class="info-label">{{ tt('order.applyInstallment') }}</text>
                <text class="info-value">
                  {{ currencySymbol }}{{ targetStage.pay_amount || targetStage.monthly_rent || '0' }}
                  <text v-if="stageServiceFee > 0" class="info-fee">（{{ tt('order.payServiceFee', { fee: currencySymbol + stageServiceFee }) }}）</text>
                </text>
              </view>
              <view class="info-row">
                <text class="info-label">{{ tt('order.status') }}</text>
                <text class="info-value info-pending">{{ tt('order.pending') }}</text>
              </view>
            </view>

            <view class="order-actions">
              <view class="btn-primary" @tap="goRepay">
                <text class="btn-text-white">{{ tt('order.applyInstallment') }} →</text>
              </view>
              <view class="btn-outline" @tap="goBill">
                <text class="btn-text-black">{{ tt('bill.title') }}</text>
              </view>
              <view class="btn-outline" @tap="goMessage">
                <text class="btn-text-black">{{ tt('order.contactService') }}</text>
              </view>
            </view>
          </view>

          <!-- 订单信息 -->
          <view class="order-card">
            <text class="stage-title">{{ tt('order.title') }}</text>
            <view class="info-row">
              <text class="info-label">{{ tt('order.orderNumber') }}</text>
              <text class="info-value info-value-sm">{{ orderInfo.order_id }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">{{ tt('order.name') }}</text>
              <text class="info-value">{{ currencySymbol }}{{ orderInfo.order_gross_rent }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">{{ tt('order.orderStartTime') }}</text>
              <text class="info-value">{{ orderInfo.order_create_time1 }}</text>
            </view>
            <view class="info-row" v-if="orderInfo.address">
              <text class="info-label">{{ tt('order.shippingAddress') }}</text>
              <text class="info-value info-value-wrap">{{ orderInfo.address }}</text>
            </view>
            <view class="info-row" v-if="orderInfo.shop_address">
              <text class="info-label">{{ tt('order.storeAddress') }}</text>
              <text class="info-value info-value-wrap">{{ orderInfo.shop_address }}</text>
            </view>
            <view class="order-service" v-if="!isCnMode">
              <text class="order-service-line">{{ tt('order.servicePhone') }}</text>
              <text class="order-service-line">{{ tt('order.serviceHours') }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- Hero 区域 -->
    <view class="hero-section">
      <view class="hero-inner">
        <view class="hero-left">
          <view class="hero-badge">
            <text class="badge-text">{{ tt('shop.heroBadge') }}</text>
          </view>
          <text class="hero-title">{{ tt('shop.heroTitle') }}</text>
          <text class="hero-subtitle">{{ tt('shop.heroSubtitle') }}</text>
          <view class="hero-actions">
            <view class="btn-primary" @tap="scrollToProducts">
              <text class="btn-text-white">{{ tt('shop.explore') }}</text>
            </view>
            <view class="btn-outline" @tap="scrollToProcess">
              <text class="btn-text-black">{{ tt('shop.howToBuy') }}</text>
            </view>
          </view>
          <view class="social-proof">
            <view class="avatar-group">
              <view class="avatar" v-for="i in 4" :key="i">
                <text class="avatar-text">{{ ['😊','🎨','💼','🚀'][i-1] }}</text>
              </view>
            </view>
            <view class="proof-text">
              <text class="proof-count">{{ tt('shop.users') }}</text>
              <text class="proof-rating">{{ tt('shop.rating') }}</text>
            </view>
          </view>
        </view>

        <view class="hero-right">
          <view class="hero-card">
            <view class="hero-card-dark">
              <view class="card-brand">
                <view class="brand-icon">
                  <text class="brand-letter">1</text>
                </view>
                <text class="brand-text">1243.com</text>
              </view>
              <text class="card-slogan">{{ tt('shop.cardSlogan') }}</text>
              <view class="card-grid">
                <view class="grid-item" v-for="i in 6" :key="i"></view>
              </view>
            </view>
            <view class="hero-float-tag">
              <text class="float-name">Prompt OS 3.0</text>
              <text class="float-price">{{ tt('shop.heroPrice') }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 特性栏 -->
    <view class="features-bar" id="process">
      <view class="features-inner">
        <view class="feature-item" v-for="feat in features" :key="feat.num">
          <text class="feature-num">{{ feat.num }}</text>
          <text class="feature-title">{{ tt(feat.title) }}</text>
          <text class="feature-desc">{{ tt(feat.desc) }}</text>
        </view>
      </view>
    </view>

    <!-- 精选商品区域 -->
    <view class="products-section" id="products">
      <view class="section-inner">
        <view class="section-header">
          <view class="section-left">
            <text class="section-label">{{ tt('shop.sectionLabel') }}</text>
            <text class="section-title">{{ tt('shop.sectionTitle') }}</text>
          </view>
          <view class="section-right">
            <text class="section-desc">{{ tt('shop.sectionDesc') }}</text>
          </view>
        </view>

        <!-- 分类标签和搜索 -->
        <view class="filter-bar">
          <view class="category-tags">
            <view
              v-for="cat in categories"
              :key="cat.value"
              class="cat-tag"
              :class="{ active: activeCategory === cat.value }"
              @tap="activeCategory = cat.value"
            >
              <text class="cat-text">{{ cat.label }}</text>
            </view>
          </view>
          <view class="search-box">
            <text class="search-icon">🔍</text>
            <input class="search-input" :placeholder="tt('shop.searchPlaceholder')" v-model="searchText" />
          </view>
        </view>

        <!-- 商品网格 -->
        <view class="products-grid">
          <ProductCard
            v-for="product in filteredProducts"
            :key="product.id"
            :product="product"
            @addCart="handleAddCart"
          />
        </view>
      </view>
    </view>

    <!-- 服务保障 -->
    <view class="service-section" id="service">
      <view class="section-inner">
        <text class="section-label">{{ tt('shop.serviceLabel') }}</text>
        <text class="section-title">{{ tt('shop.serviceTitle') }}</text>
        <view class="guarantee-grid">
          <view class="guarantee-card">
            <text class="guarantee-icon">⚡</text>
            <text class="guarantee-title">{{ tt('shop.guarantees.instantTitle') }}</text>
            <text class="guarantee-desc">{{ tt('shop.guarantees.instantDesc') }}</text>
          </view>
          <view class="guarantee-card">
            <text class="guarantee-icon">🛡️</text>
            <text class="guarantee-title">{{ tt('shop.guarantees.safeTitle') }}</text>
            <text class="guarantee-desc">{{ tt('shop.guarantees.safeDesc') }}</text>
          </view>
          <view class="guarantee-card">
            <text class="guarantee-icon">✅</text>
            <text class="guarantee-title">{{ tt('shop.guarantees.licenseTitle') }}</text>
            <text class="guarantee-desc">{{ tt('shop.guarantees.licenseDesc') }}</text>
          </view>
        </view>
      </view>
    </view>

    <AppFooter />
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import TopBanner from '../../components/TopBanner.vue'
import NavBar from '../../components/NavBar.vue'
import ProductCard from '../../components/ProductCard.vue'
import AppFooter from '../../components/Footer.vue'
import { useStore } from '../../store/index.js'
import utils from '@/common_th_user/api/request.js'
import { categoryCode, formatOrderGoodsName } from '../../common_th_user/shop-i18n.js'
import { t as thu, getLocale, registerLocaleChangeCallback } from '@/i18n_th_user.js'

const store = useStore()

/* ==================== 登录后订单区（顶替原订单详情页） ==================== */

// 语言切换后触发重渲染：tt() 内部读取该 ref，使模板文案随语言更新
const localeTick = ref(0)
registerLocaleChangeCallback(() => { localeTick.value++ })
function tt(key, params) {
  void localeTick.value
  return thu(key, params)
}

const pageReady = ref(false)
const orderInfo = ref(null)
const targetStage = ref({})
const noticeText = ref('')
const noticeClosed = ref(false)
const isCnMode = ref(false)

const OSS_PREFIX = 'https://zulinpw.oss-ap-southeast-1.aliyuncs.com/'

const currencySymbol = computed(() => {
  void localeTick.value
  const symbols = { th: '฿', kz: '₸', ru: '₽', zh: '¥', km: '$', en: '$' }
  return symbols[getLocale()] || '฿'
})

const goodsThumbUrl = computed(() => {
  const thumb = orderInfo.value && orderInfo.value.goods_order_thumbnail
  return thumb ? OSS_PREFIX + thumb : ''
})

const stageServiceFee = computed(() => Number(targetStage.value.bill_service_fee || 0) || 0)

// 登录态：zm_user_id(user_id) + order_id，缺任一项视为未登录，回登录页
function ensureLogin() {
  const userId = uni.getStorageSync('user_id')
  const orderId = uni.getStorageSync('order_id')
  if (!userId || !orderId) {
    uni.reLaunch({ url: '/pages/intl_user/logo/logo' })
    return false
  }
  return true
}

// 拉取订单数据，字段兼容 order.vue 的处理逻辑（stages / order_stages / stagePayPlanList）
async function loadOrder() {
  try {
    const currentPhone = uni.getStorageSync('login_phone')
    const currentOrderId = uni.getStorageSync('order_id')
    const currentUserId = uni.getStorageSync('user_id')

    const isTestAccount = currentPhone === '123456' || currentOrderId === 'DEMO123456' || currentUserId === '123456' ||
      currentPhone === '88889999' || currentOrderId === 'DEMO88889999' || currentUserId === '88889999'

    if (isTestAccount) {
      const mockRd = {
        order_id: currentOrderId || 'DEMO123456',
        goods_name: 'iPhone 16 Pro Max',
        goods_spec: tt('shop.demoGoodsSpec'),
        order_gross_rent: '20000',
        order_create_time1: '2026-08-26 10:00:00',
        stages: [
          { id: 1, repayment_time: '2026-09-26', monthly_rent: '20000', bill_service_fee: 0, fq_status: 1 },
          { id: 2, repayment_time: '2026-10-26', monthly_rent: '20000', bill_service_fee: 0, fq_status: 1 },
          { id: 3, repayment_time: '2026-11-26', monthly_rent: '20000', bill_service_fee: 0, fq_status: 1 }
        ]
      }
      orderInfo.value = mockRd
      store.setOrderRent(20000)
      store.setOrderGoodsName(mockRd.goods_name)
      targetStage.value = mockRd.stages[0]
      return
    }

    const res = await utils.request({
      url: 'order/order',
      method: 'POST',
      data: {
        order_id: uni.getStorageSync('order_id'),
        zm_user_id: uni.getStorageSync('user_id'),
        sign: 'clzj'
      },
      loading: false
    })
    if (!(res && (res.code == 1001 || res.status == 1001) && res.data && res.data.returnData)) return
    const rd = res.data.returnData

    if ((!rd.stages || rd.stages.length === 0) && rd.order_stages && rd.order_stages.length > 0) {
      rd.stages = rd.order_stages
    }
    if ((!rd.stages || rd.stages.length === 0) && rd.stagePayPlanList && rd.stagePayPlanList.length > 0) {
      const planList = rd.stagePayPlanList[0].stagePayPlanInfoList || []
      rd.stages = planList.map((p, i) => ({
        id: p.planPayNo || (i + 1),
        repayment_time: p.planPayTime ? p.planPayTime.split(' ')[0] : '',
        monthly_rent: p.planPayPrice || '0',
        bill_service_fee: p.planServiceFee || p.serviceFee || p.service_fee || 0,
        fq_status: 1
      }))
    }
    if (rd.stages && rd.stages.length > 0) {
      rd.stages.forEach(s => {
        if (!s.bill_service_fee) {
          s.bill_service_fee = s.service_fee || s.stage_service_fee || s.serviceFee || s.handlingFee || 0
        }
      })
    }

    orderInfo.value = rd
    // 将手机订单月租金额写入 store，驱动软件商品动态定价
    store.setOrderRent(rd.order_gross_rent)
    // 将设备名称写入 store，供商品卡片使用
    store.setOrderGoodsName(rd.goods_name)
    // 当期账单 = 第一条未结清（fq_status != 2）的分期
    targetStage.value = (rd.stages || []).find(s => s.fq_status != 2) || {}
  } catch (e) {
    console.log('[cart] loadOrder 失败:', e)
  }
}

async function loadNotice() {
  try {
    const res = await utils.request({
      url: 'api/platformNoticeList',
      method: 'POST',
      data: {},
      loading: false
    })
    if (res && String(res.status) === '1001' && res.data && Array.isArray(res.data.list) && res.data.list.length > 0) {
      noticeText.value = res.data.list
        .map(item => item.title + (item.content ? '：' + item.content : ''))
        .join('　　')
    }
  } catch (e) {}
}

onShow(() => {
  isCnMode.value = uni.getStorageSync('app_mode') === 'cn'
  if (!ensureLogin()) return
  pageReady.value = true
  loadOrder()
  loadNotice()
})

// 还款：支付流程（还款方式/支付渠道/收银台）仍由订单详情页承载
function goRepay() {
  uni.navigateTo({ url: '/pages/intl_user/order/order' })
}
function goBill() {
  uni.navigateTo({ url: '/pages/intl_user/bill/bill' })
}
function goMessage() {
  uni.navigateTo({ url: '/pages/intl_user/message/message' })
}

// 退出登录：清除登录凭证（保留语言/国家偏好），回登录页
function handleLogout() {
  uni.showModal({
    title: tt('order.logout'),
    content: tt('order.logoutConfirm'),
    confirmText: tt('order.logout'),
    cancelText: tt('order.cancel'),
    success: (res) => {
      if (!res.confirm) return
      const keys = ['mdm_token', 'user_id', 'zm_user_id', 'order_id', 'platform', 'login_app_mode']
      keys.forEach(k => { try { uni.removeStorageSync(k) } catch (e) {} })
      uni.reLaunch({ url: '/pages/intl_user/logo/logo' })
    }
  })
}

const searchText = ref('')
const activeCategory = ref('all')
const categoryKeys = [
  { value: 'all', key: 'shop.categories.all' },
  { value: 'office', key: 'shop.categories.office' },
  { value: 'image', key: 'shop.categories.image' },
  { value: 'prompt', key: 'shop.categories.prompt' },
  { value: 'automation', key: 'shop.categories.automation' }
]
const categories = computed(() => categoryKeys.map(item => ({ ...item, label: tt(item.key) })))

const features = [
  { num: '01', title: 'shop.features.instantTitle', desc: 'shop.features.instantDesc' },
  { num: '02', title: 'shop.features.safeTitle', desc: 'shop.features.safeDesc' },
  { num: '03', title: 'shop.features.supportTitle', desc: 'shop.features.supportDesc' },
  { num: '04', title: 'shop.features.licenseTitle', desc: 'shop.features.licenseDesc' }
]

const filteredProducts = computed(() => {
  let list = store.products
  if (activeCategory.value !== 'all') {
    list = list.filter(p => categoryCode(p.category) === activeCategory.value)
  }
  if (searchText.value) {
    const keyword = searchText.value.toLowerCase()
    list = list.filter(p =>
      p.name.toLowerCase().includes(keyword) ||
      p.subtitle.toLowerCase().includes(keyword) ||
      p.description.toLowerCase().includes(keyword)
    )
  }
  return list
})

function handleAddCart(product) {
  store.addToCart(product)
  uni.showToast({ title: tt('shop.addedToCart'), icon: 'success' })
}

function scrollToProducts() {
  uni.pageScrollTo({ selector: '#products', duration: 500 })
}

function scrollToProcess() {
  uni.pageScrollTo({ selector: '#process', duration: 500 })
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #F5F5F0;
}

/* ===== 我的租赁订单 ===== */
.order-section {
  padding: 48rpx 0 16rpx;
}

.order-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 40rpx;
}

.order-notice {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  background: #FFFBE0;
  border: 1px solid #F0E6A8;
  border-radius: 12px;
  padding: 16rpx 24rpx;
  margin-bottom: 24rpx;
}

.order-notice-text {
  flex: 1;
  font-size: 24rpx;
  color: #7A6A20;
  line-height: 1.5;
}

.order-notice-close {
  font-size: 24rpx;
  color: #999999;
  padding: 0 8rpx;
  cursor: pointer;
}

.order-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24rpx;
  margin-bottom: 32rpx;
}

.order-head-left {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.order-logout {
  background: #FFFFFF;
  border: 2px solid #E8E8E8;
  border-radius: 12px;
  padding: 16rpx 32rpx;
  cursor: pointer;
  transition: border-color 0.2s;
}

.order-logout:hover {
  border-color: #1A1A1A;
}

.order-logout-text {
  font-size: 26rpx;
  font-weight: 600;
  color: #1A1A1A;
  white-space: nowrap;
}

.order-grid {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 32rpx;
  align-items: start;
}

.order-card {
  background: #FFFFFF;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  padding: 36rpx;
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

/* 商品行 */
.goods-row {
  display: flex;
  gap: 24rpx;
  align-items: flex-start;
}

.goods-thumb {
  width: 140rpx;
  height: 140rpx;
  border-radius: 12px;
  background: #F5F5F0;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 140rpx;
  overflow: hidden;
}

.goods-thumb-img {
  width: 100%;
  height: 100%;
}

.goods-thumb-ph {
  font-size: 48rpx;
}

.goods-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.goods-tag-row {
  display: flex;
  align-items: center;
}

.goods-tag {
  font-size: 20rpx;
  font-weight: 600;
  color: #1A1A1A;
  background: #C8FF3E;
  border-radius: 6px;
  padding: 4rpx 12rpx;
  display: inline-block;
}

.goods-name {
  font-size: 32rpx;
  font-weight: 700;
  color: #1A1A1A;
  display: block;
  word-break: break-word;
  white-space: normal;
  line-height: 1.4;
}

.goods-line {
  font-size: 24rpx;
  color: #666666;
}

/* 当期账单 */
.stage-box {
  background: #F5F5F0;
  border-radius: 12px;
  padding: 28rpx;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.stage-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8rpx;
}

.stage-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #1A1A1A;
}

.stage-more {
  cursor: pointer;
}

.stage-more-text {
  font-size: 24rpx;
  color: #666666;
}

.info-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24rpx;
  padding: 12rpx 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  font-size: 24rpx;
  color: #999999;
  flex: 0 0 auto;
}

.info-value {
  font-size: 26rpx;
  color: #1A1A1A;
  font-weight: 600;
  text-align: right;
}

.info-value-sm {
  font-size: 22rpx;
  font-weight: 500;
}

.info-value-wrap {
  flex: 1;
  text-align: right;
  font-weight: 500;
  line-height: 1.5;
}

.info-fee {
  font-size: 22rpx;
  color: #999999;
  font-weight: 500;
}

.info-pending {
  color: #FF5B5B;
}

/* 操作按钮 */
.order-actions {
  display: flex;
  gap: 16rpx;
  flex-wrap: wrap;
}

.order-service {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  padding-top: 16rpx;
  border-top: 1px solid #E8E8E8;
}

.order-service-line {
  font-size: 22rpx;
  color: #999999;
  line-height: 1.6;
}

/* ===== Hero ===== */
.hero-section {
  padding: 80rpx 0 60rpx;
}

.hero-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 40rpx;
  display: flex;
  align-items: center;
  gap: 80rpx;
}

.hero-left {
  flex: 1;
}

.hero-badge {
  display: inline-block;
  margin-bottom: 32rpx;
}

.badge-text {
  font-size: 24rpx;
  color: #666666;
  font-weight: 500;
}

.hero-title {
  font-size: 72rpx;
  font-weight: 900;
  color: #1A1A1A;
  line-height: 1.2;
  display: block;
  margin-bottom: 28rpx;
  white-space: pre-wrap;
}

.hero-subtitle {
  font-size: 30rpx;
  color: #666666;
  line-height: 1.7;
  display: block;
  margin-bottom: 40rpx;
  max-width: 560rpx;
}

.hero-actions {
  display: flex;
  gap: 24rpx;
  margin-bottom: 48rpx;
}

.btn-primary {
  background: #1A1A1A;
  padding: 24rpx 48rpx;
  border-radius: 12px;
  cursor: pointer;
  transition: opacity 0.2s;
}

.btn-primary:hover {
  opacity: 0.85;
}

.btn-text-white {
  color: #FFFFFF;
  font-size: 28rpx;
  font-weight: 600;
  white-space: nowrap;
}

.btn-outline {
  background: #FFFFFF;
  border: 2px solid #E8E8E8;
  padding: 24rpx 48rpx;
  border-radius: 12px;
  cursor: pointer;
  transition: border-color 0.2s;
}

.btn-outline:hover {
  border-color: #1A1A1A;
}

.btn-text-black {
  color: #1A1A1A;
  font-size: 28rpx;
  font-weight: 600;
  white-space: nowrap;
}

/* 社会证明 */
.social-proof {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.avatar-group {
  display: flex;
}

.avatar {
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  background: #E8E8E8;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: -12rpx;
  border: 3rpx solid #FFFFFF;
}

.avatar:first-child {
  margin-left: 0;
}

.avatar-text {
  font-size: 24rpx;
}

.proof-text {
  display: flex;
  flex-direction: column;
}

.proof-count {
  font-size: 24rpx;
  color: #1A1A1A;
  font-weight: 600;
}

.proof-rating {
  font-size: 22rpx;
  color: #666666;
}

/* Hero右侧卡片 */
.hero-right {
  flex: 0 0 420rpx;
}

.hero-card {
  position: relative;
}

.hero-card-dark {
  background: #2A2A2A;
  border-radius: 20px;
  padding: 48rpx;
  min-height: 480rpx;
  position: relative;
  overflow: hidden;
}

.card-brand {
  display: flex;
  align-items: center;
  margin-bottom: 32rpx;
}

.brand-icon {
  width: 48rpx;
  height: 48rpx;
  background: #FFFFFF;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12rpx;
}

.brand-letter {
  font-size: 24rpx;
  font-weight: 800;
  color: #1A1A1A;
}

.brand-text {
  font-size: 24rpx;
  color: #FFFFFF;
  font-weight: 700;
}

.card-slogan {
  font-size: 32rpx;
  font-weight: 800;
  color: #FFFFFF;
  line-height: 1.3;
  margin-bottom: 40rpx;
  white-space: pre-wrap;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12rpx;
}

.grid-item {
  width: 100%;
  aspect-ratio: 1;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
}

.hero-float-tag {
  position: absolute;
  bottom: -20rpx;
  left: -20rpx;
  background: #FFFFFF;
  padding: 16rpx 28rpx;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.float-name {
  font-size: 24rpx;
  font-weight: 600;
  color: #1A1A1A;
}

.float-price {
  font-size: 24rpx;
  color: #666666;
  font-weight: 700;
}

/* ===== 特性栏 ===== */
.features-bar {
  background: #EDEDE8;
  padding: 48rpx 0;
}

.features-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 40rpx;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 40rpx;
}

.feature-item {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.feature-num {
  font-size: 22rpx;
  color: #999999;
  font-weight: 600;
}

.feature-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #1A1A1A;
}

.feature-desc {
  font-size: 24rpx;
  color: #666666;
}

/* ===== 商品区域 ===== */
.products-section {
  padding: 100rpx 0;
}

.section-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 40rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 48rpx;
}

.section-left {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.section-label {
  font-size: 22rpx;
  color: #999999;
  font-weight: 600;
  letter-spacing: 2rpx;
}

.section-title {
  font-size: 48rpx;
  font-weight: 800;
  color: #1A1A1A;
}

.section-right {
  max-width: 360rpx;
}

.section-desc {
  font-size: 26rpx;
  color: #666666;
  line-height: 1.6;
}

/* 筛选栏 */
.filter-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 40rpx;
  gap: 24rpx;
  flex-wrap: wrap;
}

.category-tags {
  display: flex;
  gap: 16rpx;
  flex-wrap: wrap;
}

.cat-tag {
  padding: 14rpx 32rpx;
  border-radius: 10px;
  background: #FFFFFF;
  border: 1px solid #E8E8E8;
  cursor: pointer;
  transition: all 0.2s;
}

.cat-tag.active {
  background: #1A1A1A;
  border-color: #1A1A1A;
}

.cat-tag.active .cat-text {
  color: #FFFFFF;
}

.cat-text {
  font-size: 26rpx;
  color: #666666;
  white-space: nowrap;
}

.search-box {
  display: flex;
  align-items: center;
  background: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 8px;
  padding: 14rpx 24rpx;
  gap: 12rpx;
  min-width: 320rpx;
}

.search-icon {
  font-size: 26rpx;
}

.search-input {
  flex: 1;
  font-size: 26rpx;
  color: #1A1A1A;
  background: transparent;
}

/* 商品网格 */
.products-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 32rpx;
}

/* ===== 服务保障 ===== */
.service-section {
  padding: 80rpx 0;
  background: #FFFFFF;
}

.service-section .section-label {
  display: block;
  margin-bottom: 12rpx;
}

.service-section .section-title {
  display: block;
  margin-bottom: 48rpx;
}

.guarantee-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 32rpx;
}

.guarantee-card {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  padding: 32rpx;
  background: #F5F5F0;
  border-radius: 16px;
}

.guarantee-icon {
  font-size: 40rpx;
  margin-bottom: 8rpx;
}

.guarantee-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #1A1A1A;
}

.guarantee-desc {
  font-size: 24rpx;
  color: #666666;
  line-height: 1.5;
}

/* ===== 响应式 ===== */
@media screen and (max-width: 750px) {
  .order-inner {
    padding: 0 24rpx;
  }

  .order-grid {
    grid-template-columns: 1fr;
    gap: 24rpx;
  }

  .order-head {
    flex-direction: column;
    align-items: flex-start;
    gap: 16rpx;
  }

  .order-actions .btn-primary,
  .order-actions .btn-outline {
    flex: 1;
    width: auto;
    text-align: center;
    padding: 20rpx 24rpx;
  }

  .hero-inner {
    flex-direction: column;
    padding: 0 24rpx;
    gap: 48rpx;
  }

  .hero-title {
    font-size: 52rpx;
  }

  .hero-subtitle {
    font-size: 28rpx;
    max-width: 100%;
  }

  .hero-right {
    flex: none;
    width: 100%;
  }

  .hero-card-dark {
    min-height: 360rpx;
    padding: 32rpx;
  }

  .hero-actions {
    flex-direction: column;
  }

  .btn-primary, .btn-outline {
    text-align: center;
    width: 100%;
  }

  .features-inner {
    grid-template-columns: repeat(2, 1fr);
    padding: 0 24rpx;
    gap: 32rpx;
  }

  .section-inner {
    padding: 0 24rpx;
  }

  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16rpx;
  }

  .section-title {
    font-size: 40rpx;
  }

  .products-grid {
    grid-template-columns: 1fr;
    gap: 24rpx;
  }

  .filter-bar {
    flex-direction: column;
    align-items: flex-start;
  }

  .search-box {
    width: 100%;
    min-width: auto;
  }

  .guarantee-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 20rpx;
  }
}

@media screen and (min-width: 751px) and (max-width: 1024px) {
  .hero-right {
    flex: 0 0 320rpx;
  }

  .hero-title {
    font-size: 56rpx;
  }

  .features-inner {
    grid-template-columns: repeat(4, 1fr);
  }

  .products-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .guarantee-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>
