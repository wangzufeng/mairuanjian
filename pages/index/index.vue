<template>
  <view class="page">
    <TopBanner />
    <NavBar />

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
                <view class="brand-icon"><text class="brand-letter">1</text></view>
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

    <view class="features-bar" id="process">
      <view class="features-inner">
        <view class="feature-item" v-for="feat in features" :key="feat.num">
          <text class="feature-num">{{ feat.num }}</text>
          <text class="feature-title">{{ tt(feat.title) }}</text>
          <text class="feature-desc">{{ tt(feat.desc) }}</text>
        </view>
      </view>
    </view>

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
            <text class="guarantee-icon">🔒</text>
            <text class="guarantee-title">{{ tt('shop.guarantees.safeTitle') }}</text>
            <text class="guarantee-desc">{{ tt('shop.guarantees.safeDesc') }}</text>
          </view>
          <view class="guarantee-card">
            <text class="guarantee-icon">✅</text>
            <text class="guarantee-title">{{ tt('shop.guarantees.licenseTitle') }}</text>
            <text class="guarantee-desc">{{ tt('shop.guarantees.licenseDesc') }}</text>
          </view>
          <view class="guarantee-card">
            <text class="guarantee-icon">💬</text>
            <text class="guarantee-title">{{ tt('shop.guarantees.supportTitle') }}</text>
            <text class="guarantee-desc">{{ tt('shop.guarantees.supportDesc') }}</text>
          </view>
        </view>
      </view>
    </view>

    <AppFooter />
  </view>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import TopBanner from '../../components/TopBanner.vue'
import NavBar from '../../components/NavBar.vue'
import ProductCard from '../../components/ProductCard.vue'
import AppFooter from '../../components/Footer.vue'
import { useStore } from '../../store/index.js'
import { useShopI18n, categoryCode } from '../../common_th_user/shop-i18n.js'

const store = useStore()
const { tt } = useShopI18n()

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

function scrollToAnchor(anchor) {
  if (!anchor) return
  // #ifdef H5
  const el = document.getElementById(anchor)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return
  }
  // #endif
  uni.pageScrollTo({ selector: `#${anchor}`, duration: 500 })
}

function scrollToProducts() {
  scrollToAnchor('products')
}

function scrollToProcess() {
  scrollToAnchor('process')
}

onLoad((options) => {
  const target = options?.anchor || options?.target
  if (target) {
    setTimeout(() => {
      scrollToAnchor(target)
    }, 300)
  }
})
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #F5F5F0;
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
  grid-template-columns: repeat(4, 1fr);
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
    grid-template-columns: repeat(2, 1fr);
  }
}

#products,
#process,
#service {
  scroll-margin-top: 140rpx;
}
</style>
