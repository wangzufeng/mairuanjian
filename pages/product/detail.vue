<template>
  <view class="page">
    <TopBanner />
    <NavBar />

    <view class="detail-section">
      <view class="detail-inner">
        <!-- 面包屑 -->
        <view class="breadcrumb">
          <text class="crumb-link" @tap="goHome">{{ tt('product.home') }}</text>
          <text class="crumb-sep">></text>
          <text class="crumb-link">{{ categoryText }}</text>
          <text class="crumb-sep">></text>
          <!-- 原写法（临时方案恢复时启用）：<text class="crumb-current">{{ product?.name || tt('product.defaultName') }}</text> -->
          <text class="crumb-current">{{ displayName }}</text>
        </view>

        <!-- 双栏布局 -->
        <view class="detail-layout">
          <!-- 左侧：图片展示 -->
          <view class="detail-left">
            <view class="product-showcase">
              <view class="showcase-icon">
                <text class="showcase-letter">{{ product?.icon || 'FW' }}</text>
              </view>
            </view>
            <view class="tab-bar">
              <view class="tab-item active">
                <text class="tab-label">{{ tt('product.tabs.cover') }}</text>
              </view>
            </view>
          </view>

          <!-- 右侧：产品信息 -->
          <view class="detail-right">
            <view class="product-tags">
              <view class="tag-green" v-if="product?.tag">
                <text class="tag-green-text">{{ tagText }}</text>
              </view>
              <view class="tag-outline">
                <text class="tag-outline-text">{{ categoryText }}</text>
              </view>
            </view>

            <text class="product-subtitle">{{ subtitleText }}</text>
            <!-- 原写法（临时方案恢复时启用）：<text class="product-name">{{ product?.name || tt('product.defaultName') }}</text> -->
            <text class="product-name">{{ displayName }}</text>

            <view class="product-stats">
              <text class="stat-rating">★ {{ product?.rating || '4.9' }}</text>
              <text class="stat-divider">|</text>
              <text class="stat-sold">{{ tt('product.sold', { count: (product?.soldCount || 2846).toLocaleString() }) }}</text>
              <text class="stat-divider">|</text>
              <text class="stat-rate">{{ tt('product.goodRate', { rate: product?.goodRate || 98 }) }}</text>
            </view>

            <text class="product-desc">{{ localizedDescription }}</text>

            <!-- 价格区域 -->
            <view class="price-card">
              <text class="price-label">{{ tt('product.limitedPrice') }}</text>
              <view class="price-row">
                <text class="price-big">{{ currencySymbol }}{{ product?.price || 129 }}</text>
                <text class="price-old" v-if="product?.originalPrice">{{ currencySymbol }}{{ product.originalPrice }}</text>
                <view class="price-save" v-if="product?.originalPrice">
                  <text class="save-text">{{ tt('product.save', { amount: currencySymbol + ((product?.originalPrice || 199) - (product?.price || 129)) }) }}</text>
                </view>
              </view>
            </view>

            <!-- 版本选择 -->
            <view class="version-section">
              <text class="version-title">{{ tt('product.selectVersion') }}</text>
              <view class="version-card selected">
                <view class="version-left">
                  <text class="version-name">{{ subtitleText }}</text>
                  <text class="version-desc">{{ tagText }}</text>
                </view>
                <text class="version-price">{{ currencySymbol }}{{ product?.price || 129 }}</text>
              </view>
            </view>

            <!-- 数量选择 -->
            <view class="quantity-section">
              <text class="quantity-title">{{ tt('product.quantity') }}</text>
              <view class="quantity-control">
                <view class="qty-btn" @tap="decreaseQty">
                  <text class="qty-btn-text">−</text>
                </view>
                <text class="qty-num">{{ quantity }}</text>
                <view class="qty-btn" @tap="increaseQty">
                  <text class="qty-btn-text">+</text>
                </view>
              </view>
            </view>

            <!-- 操作按钮 -->
            <view class="action-btns" :class="{ stacked: isWriterProduct }">
              <view v-if="isWriterProduct" class="btn-try" @tap="goWriter">
                <text class="btn-try-text">{{ tt('product.tryWriter') }}</text>
              </view>
              <view class="action-btns-row">
                <view class="btn-cart" @tap="handleAddCart">
                  <text class="btn-cart-text">{{ tt('product.addCart') }}</text>
                </view>
                <view class="btn-buy" @tap="handleBuyNow">
                  <text class="btn-buy-text">{{ tt('product.buyNow', { price: currencySymbol + ((product?.price || 129) * quantity) }) }}</text>
                </view>
              </view>
            </view>

            <!-- 购买须知 -->
            <view class="notice-bar">
              <text class="notice-title">{{ tt('product.noticeTitle') }}</text>
              <text class="notice-text">{{ tt('product.noticeText') }}</text>
            </view>

            <!-- 底部保障 -->
            <view class="guarantee-bar">
              <text class="guarantee-item">● {{ tt('product.instantDelivery') }}</text>
              <text class="guarantee-divider">|</text>
              <text class="guarantee-item">{{ tt('product.licensed') }}</text>
              <text class="guarantee-divider">|</text>
              <text class="guarantee-item">{{ tt('product.support') }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <AppFooter />
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import TopBanner from '../../components/TopBanner.vue'
import NavBar from '../../components/NavBar.vue'
import AppFooter from '../../components/Footer.vue'
import { useStore } from '../../store/index.js'
import { useShopI18n, categoryLabelKey, productTagKey, productSubtitleKey, productNameKey, productDescriptionKey, formatLocalizedProductTitle, isFlowWriteProduct, isFlowWriteActive, openWriterStudio } from '../../common_th_user/shop-i18n.js'

const store = useStore()
const { tt, currentLocale } = useShopI18n()

const product = ref(null)
const quantity = ref(1)

const currencySymbol = computed(() => ({
  ru: '₽',
  th: '฿',
  zh: '¥',
  km: '$'
}[currentLocale.value] || '¥'))

const categoryText = computed(() => {
  const category = product.value && product.value.category
  return category ? tt(categoryLabelKey(category)) : tt('product.defaultCategory')
})

const localizedName = computed(() => {
  if (!product.value) return tt('product.defaultName')
  const key = productNameKey(product.value.id)
  const text = tt(key)
  return text && text !== key ? text : product.value.name
})

const localizedDescription = computed(() => {
  if (!product.value) return tt('product.defaultDescription')
  const key = productDescriptionKey(product.value.id)
  const text = tt(key)
  return text && text !== key ? text : product.value.description
})

// 仅使用本地化副本进行展示，商品原始名称仍用于下单和授权识别。
const displayName = computed(() => formatLocalizedProductTitle(store.orderGoodsName, localizedName.value))

const tagText = computed(() => {
  const tag = product.value && product.value.tag
  const key = productTagKey(tag)
  return key ? tt(key) : tag
})

const subtitleText = computed(() => {
  if (!product.value) return tt('product.defaultSubtitle')
  const key = productSubtitleKey(product.value.id)
  const text = tt(key)
  return text && text !== key ? text : product.value.subtitle
})

const isWriterProduct = computed(() => isFlowWriteProduct(product.value) && isFlowWriteActive(store.shopOrders || []))

onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const id = currentPage?.options?.id || currentPage?.query?.id || 1
  product.value = store.getProductById(Number(id))
})

function increaseQty() {
  quantity.value++
}

function decreaseQty() {
  if (quantity.value > 1) quantity.value--
}

function handleAddCart() {
  if (!product.value) return
  store.addToCart(product.value, quantity.value)
  uni.showToast({ title: tt('shop.addedToCart'), icon: 'success' })
}

function handleBuyNow() {
  if (!product.value) return
  store.addToCart(product.value, quantity.value)
  try {
    uni.setStorageSync('checkout_selected_ids', JSON.stringify([product.value.id]))
  } catch (e) {}
  uni.navigateTo({ url: '/pages/checkout/checkout' })
}

function goHome() {
  uni.navigateTo({ url: '/pages/index/index' })
}

function goWriter() {
  openWriterStudio()
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #F5F5F0;
  display: flex;
  flex-direction: column;
}

.detail-section {
  padding: 40rpx 0 80rpx;
  flex: 1;
}

.detail-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 40rpx;
}

/* 面包屑 */
.breadcrumb {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 40rpx;
}

.crumb-link {
  font-size: 24rpx;
  color: #999999;
  cursor: pointer;
}

.crumb-sep {
  font-size: 24rpx;
  color: #CCCCCC;
}

.crumb-current {
  font-size: 24rpx;
  color: #1A1A1A;
  font-weight: 500;
}

/* 双栏布局 */
.detail-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 80rpx;
  align-items: flex-start;
}

/* 左侧展示区 */
.detail-left {
  position: sticky;
  top: 160rpx;
}

.product-showcase {
  background: #F2F2ED;
  border-radius: 20px;
  padding: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 520rpx;
  margin-bottom: 16rpx;
}

.showcase-icon {
  width: 200rpx;
  height: 200rpx;
  background: #1A1A1A;
  border-radius: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.showcase-letter {
  color: #FFFFFF;
  font-size: 64rpx;
  font-weight: 800;
  letter-spacing: 4rpx;
}

.tab-bar {
  display: flex;
  gap: 16rpx;
}

.tab-item {
  flex: 1;
  padding: 20rpx;
  background: #FFFFFF;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #C8FF3E;
}

.tab-label {
  font-size: 24rpx;
  color: #1A1A1A;
  font-weight: 600;
}

/* 右侧产品详情 */
.detail-right {
  display: flex;
  flex-direction: column;
}

.product-tags {
  display: flex;
  gap: 12rpx;
  margin-bottom: 16rpx;
}

.tag-green {
  background: rgba(200, 255, 62, 0.3);
  padding: 6rpx 18rpx;
  border-radius: 6px;
}

.tag-green-text {
  font-size: 22rpx;
  color: #1A1A1A;
  font-weight: 600;
}

.tag-outline {
  border: 1px solid #E8E8E8;
  padding: 6rpx 18rpx;
  border-radius: 6px;
}

.tag-outline-text {
  font-size: 22rpx;
  color: #666666;
}

.product-subtitle {
  font-size: 26rpx;
  color: #999999;
  display: block;
  margin-bottom: 8rpx;
}

.product-name {
  font-size: 52rpx;
  font-weight: 800;
  color: #1A1A1A;
  display: block;
  margin-bottom: 16rpx;
}

.product-stats {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 24rpx;
}

.stat-rating {
  font-size: 26rpx;
  color: #FFB800;
  font-weight: 600;
}

.stat-divider {
  font-size: 24rpx;
  color: #E8E8E8;
}

.stat-sold, .stat-rate {
  font-size: 24rpx;
  color: #666666;
}

.product-desc {
  font-size: 28rpx;
  color: #666666;
  line-height: 1.8;
  display: block;
  margin-bottom: 32rpx;
}

/* 价格区域 */
.price-card {
  background: #F5F5F0;
  border-radius: 16px;
  padding: 32rpx;
  margin-bottom: 32rpx;
}

.price-label {
  font-size: 24rpx;
  color: #999999;
  display: block;
  margin-bottom: 8rpx;
}

.price-row {
  display: flex;
  align-items: baseline;
  gap: 16rpx;
}

.price-big {
  font-size: 56rpx;
  font-weight: 900;
  color: #1A1A1A;
}

.price-old {
  font-size: 28rpx;
  color: #999999;
  text-decoration: line-through;
}

.price-save {
  background: rgba(200, 255, 62, 0.4);
  padding: 4rpx 14rpx;
  border-radius: 6px;
}

.save-text {
  font-size: 22rpx;
  color: #1A1A1A;
  font-weight: 600;
}

/* 版本选择 */
.version-section {
  margin-bottom: 28rpx;
}

.version-title {
  font-size: 26rpx;
  font-weight: 600;
  color: #1A1A1A;
  display: block;
  margin-bottom: 16rpx;
}

.version-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 28rpx;
  border: 2px solid #E8E8E8;
  border-radius: 12px;
  cursor: pointer;
  transition: border-color 0.2s;
}

.version-card.selected {
  border-color: #C8FF3E;
  background: rgba(200, 255, 62, 0.05);
}

.version-left {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.version-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #1A1A1A;
}

.version-desc {
  font-size: 24rpx;
  color: #999999;
}

.version-price {
  font-size: 32rpx;
  font-weight: 700;
  color: #1A1A1A;
}

/* 数量选择 */
.quantity-section {
  margin-bottom: 32rpx;
}

.quantity-title {
  font-size: 26rpx;
  font-weight: 600;
  color: #1A1A1A;
  display: block;
  margin-bottom: 16rpx;
}

.quantity-control {
  display: inline-flex;
  align-items: center;
  border: 1px solid #E8E8E8;
  border-radius: 10px;
  overflow: hidden;
}

.qty-btn {
  width: 72rpx;
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #F5F5F0;
  cursor: pointer;
}

.qty-btn-text {
  font-size: 32rpx;
  color: #1A1A1A;
  font-weight: 600;
}

.qty-num {
  width: 80rpx;
  text-align: center;
  font-size: 30rpx;
  font-weight: 600;
  color: #1A1A1A;
}

/* 操作按钮 */
.action-btns {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-bottom: 28rpx;
}

.action-btns-row {
  display: flex;
  gap: 20rpx;
}

.btn-try {
  width: 100%;
  padding: 28rpx;
  background: #C8FF3E;
  border-radius: 12px;
  text-align: center;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(200, 255, 62, 0.28);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.btn-try:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(200, 255, 62, 0.4);
}

.btn-try-text {
  font-size: 28rpx;
  font-weight: 800;
  color: #1A1A1A;
}

.btn-cart {
  flex: 1;
  padding: 28rpx;
  border: 2px solid #1A1A1A;
  border-radius: 12px;
  text-align: center;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-cart:hover {
  background: #F5F5F0;
}

.btn-cart-text {
  font-size: 28rpx;
  font-weight: 600;
  color: #1A1A1A;
}

.btn-buy {
  flex: 2;
  padding: 28rpx;
  background: #1A1A1A;
  border-radius: 12px;
  text-align: center;
  cursor: pointer;
  transition: opacity 0.2s;
}

.btn-buy:hover {
  opacity: 0.85;
}

.btn-buy-text {
  font-size: 28rpx;
  font-weight: 600;
  color: #FFFFFF;
}

/* 购买须知 */
.notice-bar {
  background: rgba(200, 255, 62, 0.15);
  border-radius: 12px;
  padding: 24rpx;
  margin-bottom: 20rpx;
}

.notice-title {
  font-size: 24rpx;
  font-weight: 600;
  color: #1A1A1A;
  display: block;
  margin-bottom: 6rpx;
}

.notice-text {
  font-size: 22rpx;
  color: #666666;
  line-height: 1.5;
}

/* 保障 */
.guarantee-bar {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.guarantee-item {
  font-size: 24rpx;
  color: #666666;
}

.guarantee-divider {
  font-size: 24rpx;
  color: #E8E8E8;
}

/* 响应式 */
@media screen and (max-width: 750px) {
  .detail-inner {
    padding: 0 24rpx;
  }

  .detail-layout {
    grid-template-columns: 1fr;
    gap: 40rpx;
  }

  .detail-left {
    position: static;
  }

  .product-showcase {
    padding: 60rpx;
    min-height: 400rpx;
  }

  .showcase-icon {
    width: 160rpx;
    height: 160rpx;
  }

  .showcase-letter {
    font-size: 48rpx;
  }

  .product-name {
    font-size: 40rpx;
  }

  .action-btns,
  .action-btns-row {
    flex-direction: column;
  }

  .price-big {
    font-size: 44rpx;
  }
}
</style>
