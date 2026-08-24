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
            <view v-if="hasActiveWriterLicense" class="btn-writer" @tap="goWriter">
              <text class="btn-text-writer">{{ tt('shop.tryWriter') }}</text>
            </view>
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

    <view v-if="hasActiveWriterLicense" class="writer-strip" @tap="goWriter">
      <view class="writer-strip-inner">
        <view class="writer-strip-main">
          <view class="writer-strip-icon">
            <text class="writer-strip-letter">FW</text>
          </view>
          <view class="writer-strip-info">
            <view class="writer-strip-title-row">
              <text class="writer-strip-title">{{ tt('shop.writerStripTitle') }}</text>
              <view class="writer-strip-tag">
                <text class="writer-strip-tag-text">{{ tt('shop.writerStripTag') }}</text>
              </view>
            </view>
            <text class="writer-strip-desc">{{ tt('shop.writerStripDesc') }}</text>
          </view>
        </view>
        <view class="writer-strip-action">
          <text class="writer-strip-btn">{{ tt('shop.writerStripBtn') }}</text>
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
import { useShopI18n, categoryCode, isFlowWriteActive, openWriterStudio } from '../../common_th_user/shop-i18n.js'

const store = useStore()
const { tt } = useShopI18n()

const hasActiveWriterLicense = computed(() => isFlowWriteActive(store.shopOrders || []))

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
  { num: '03', title: 'shop.features.licenseTitle', desc: 'shop.features.licenseDesc' }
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

function goWriter() {
  openWriterStudio()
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
  padding: 88rpx 0 68rpx;
  position: relative;
  overflow: hidden;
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
  display: inline-flex;
  align-items: center;
  background: rgba(26, 26, 26, 0.05);
  border: 1px solid rgba(26, 26, 26, 0.1);
  padding: 8rpx 24rpx;
  border-radius: 30rpx;
  margin-bottom: 32rpx;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.02);
}

.badge-text {
  font-size: 24rpx;
  color: #333333;
  font-weight: 600;
  letter-spacing: 0.5rpx;
}

.hero-title {
  font-size: 72rpx;
  font-weight: 900;
  color: #1A1A1A;
  line-height: 1.18;
  display: block;
  margin-bottom: 28rpx;
  white-space: pre-wrap;
  letter-spacing: -1.5rpx;
}

.hero-subtitle {
  font-size: 30rpx;
  color: #555555;
  line-height: 1.7;
  display: block;
  margin-bottom: 44rpx;
  max-width: 580rpx;
}

.hero-actions {
  display: flex;
  gap: 24rpx;
  margin-bottom: 48rpx;
  flex-wrap: wrap;
}

.btn-primary {
  background: #1A1A1A;
  padding: 24rpx 48rpx;
  border-radius: 14px;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.12);
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
  background: #2B2B2B;
}

.btn-writer {
  background: #C8FF3E;
  padding: 24rpx 48rpx;
  border-radius: 14px;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(200, 255, 62, 0.35);
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-writer:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(200, 255, 62, 0.45);
  background: #D4FF66;
}

.btn-text-writer {
  color: #1A1A1A;
  font-size: 28rpx;
  font-weight: 800;
  white-space: nowrap;
}

.btn-text-white {
  color: #FFFFFF;
  font-size: 28rpx;
  font-weight: 700;
  white-space: nowrap;
}

.btn-outline {
  background: #FFFFFF;
  border: 2px solid #E4E4E0;
  padding: 24rpx 48rpx;
  border-radius: 14px;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-outline:hover {
  border-color: #1A1A1A;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.06);
}

.btn-text-black {
  color: #1A1A1A;
  font-size: 28rpx;
  font-weight: 700;
  white-space: nowrap;
}

.writer-strip {
  padding: 0 40rpx 8rpx;
}

.writer-strip-inner {
  max-width: 1200px;
  margin: 0 auto;
  background: linear-gradient(135deg, #1A1A1A 0%, #2A2A2A 100%);
  border-radius: 20px;
  padding: 32rpx 40rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  cursor: pointer;
  box-shadow: 0 12px 32px -8px rgba(0, 0, 0, 0.28);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.writer-strip:hover .writer-strip-inner {
  transform: translateY(-2px);
  box-shadow: 0 16px 36px -8px rgba(0, 0, 0, 0.34);
}

.writer-strip-main {
  display: flex;
  align-items: center;
  gap: 24rpx;
  min-width: 0;
  flex: 1;
}

.writer-strip-icon {
  width: 72rpx;
  height: 72rpx;
  border-radius: 16rpx;
  background: #C8FF3E;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.writer-strip-letter {
  color: #1A1A1A;
  font-size: 28rpx;
  font-weight: 900;
}

.writer-strip-info {
  min-width: 0;
}

.writer-strip-title-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  flex-wrap: wrap;
  margin-bottom: 6rpx;
}

.writer-strip-title {
  font-size: 30rpx;
  font-weight: 800;
  color: #FFFFFF;
}

.writer-strip-tag {
  background: rgba(200, 255, 62, 0.16);
  border: 1px solid rgba(200, 255, 62, 0.4);
  border-radius: 20rpx;
  padding: 4rpx 14rpx;
}

.writer-strip-tag-text {
  font-size: 20rpx;
  font-weight: 700;
  color: #C8FF3E;
}

.writer-strip-desc {
  font-size: 22rpx;
  color: #AAAAAA;
  line-height: 1.45;
  display: block;
}

.writer-strip-action {
  background: #C8FF3E;
  border-radius: 12px;
  padding: 16rpx 28rpx;
  flex-shrink: 0;
}

.writer-strip-btn {
  font-size: 24rpx;
  font-weight: 800;
  color: #1A1A1A;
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
  background: #EAEAE6;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: -14rpx;
  border: 3rpx solid #FFFFFF;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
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
  font-weight: 700;
}

.proof-rating {
  font-size: 22rpx;
  color: #666666;
}

/* Hero右侧卡片 */
.hero-right {
  flex: 0 0 440rpx;
}

.hero-card {
  position: relative;
}

.hero-card-dark {
  background: radial-gradient(circle at 80% 20%, #363636 0%, #181818 70%);
  border-radius: 24px;
  padding: 48rpx;
  min-height: 480rpx;
  position: relative;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 20px 48px -10px rgba(0, 0, 0, 0.3), 0 4px 12px rgba(0, 0, 0, 0.08);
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
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 14rpx;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
}

.brand-letter {
  font-size: 24rpx;
  font-weight: 900;
  color: #1A1A1A;
}

.brand-text {
  font-size: 26rpx;
  color: #FFFFFF;
  font-weight: 800;
  letter-spacing: -0.5rpx;
}

.card-slogan {
  font-size: 32rpx;
  font-weight: 800;
  color: #FFFFFF;
  line-height: 1.35;
  margin-bottom: 40rpx;
  white-space: pre-wrap;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14rpx;
}

.grid-item {
  width: 100%;
  aspect-ratio: 1;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 10px;
  transition: all 0.25s ease;
}

.grid-item:hover {
  background: rgba(200, 255, 62, 0.2);
  border-color: rgba(200, 255, 62, 0.4);
}

.hero-float-tag {
  position: absolute;
  bottom: -20rpx;
  left: -20rpx;
  background: rgba(255, 255, 255, 0.96);
  /* #ifdef H5 */
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  /* #endif */
  padding: 16rpx 28rpx;
  border-radius: 16px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.12), 0 2px 6px rgba(0, 0, 0, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.8);
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.float-name {
  font-size: 24rpx;
  font-weight: 700;
  color: #1A1A1A;
}

.float-price {
  font-size: 24rpx;
  color: #22C55E;
  font-weight: 800;
}

/* ===== 特性栏 ===== */
.features-bar {
  background: #EDEDE8;
  padding: 56rpx 0;
  border-top: 1px solid rgba(0, 0, 0, 0.04);
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
}

.features-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 40rpx;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 40rpx;
}

.feature-item {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
  padding: 24rpx 28rpx;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.8);
  transition: all 0.25s ease;
}

.feature-item:hover {
  background: #FFFFFF;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.04);
}

.feature-num {
  font-size: 22rpx;
  color: #888888;
  font-weight: 800;
  letter-spacing: 1rpx;
}

.feature-title {
  font-size: 30rpx;
  font-weight: 800;
  color: #1A1A1A;
}

.feature-desc {
  font-size: 24rpx;
  color: #666666;
  line-height: 1.5;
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
  color: #888888;
  font-weight: 700;
  letter-spacing: 2rpx;
}

.section-title {
  font-size: 48rpx;
  font-weight: 900;
  color: #1A1A1A;
  letter-spacing: -1rpx;
}

.section-right {
  max-width: 380rpx;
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
  margin-bottom: 44rpx;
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
  border-radius: 12px;
  background: #FFFFFF;
  border: 1px solid #E4E4E0;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.02);
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.cat-tag:hover {
  border-color: #1A1A1A;
}

.cat-tag.active {
  background: #1A1A1A;
  border-color: #1A1A1A;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.cat-tag.active .cat-text {
  color: #FFFFFF;
  font-weight: 700;
}

.cat-text {
  font-size: 26rpx;
  color: #555555;
  font-weight: 500;
  white-space: nowrap;
}

.search-box {
  display: flex;
  align-items: center;
  background: #FFFFFF;
  border: 1px solid #E4E4E0;
  border-radius: 12px;
  padding: 14rpx 24rpx;
  gap: 12rpx;
  min-width: 320rpx;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.02);
  transition: all 0.2s ease;
}

.search-box:focus-within {
  border-color: #1A1A1A;
  box-shadow: 0 0 0 3px rgba(26, 26, 26, 0.08);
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
  padding: 88rpx 0;
  background: #FFFFFF;
  border-top: 1px solid rgba(0, 0, 0, 0.05);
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
  padding: 36rpx;
  background: #F8F8F5;
  border: 1px solid #EDEDE8;
  border-radius: 20px;
  transition: all 0.25s ease;
}

.guarantee-card:hover {
  background: #F0F0EA;
  transform: translateY(-4rpx);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.05);
}

.guarantee-icon {
  font-size: 44rpx;
  margin-bottom: 8rpx;
}

.guarantee-title {
  font-size: 30rpx;
  font-weight: 800;
  color: #1A1A1A;
}

.guarantee-desc {
  font-size: 24rpx;
  color: #666666;
  line-height: 1.55;
}

/* ===== 响应式 ===== */
@media screen and (max-width: 750px) {
  .hero-section {
    padding: 48rpx 0 40rpx;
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
    border-radius: 20px;
  }

  .hero-actions {
    flex-direction: column;
  }

  .btn-primary, .btn-outline, .btn-writer {
    text-align: center;
    width: 100%;
  }

  .writer-strip {
    padding: 0 24rpx 8rpx;
  }

  .writer-strip-inner {
    flex-direction: column;
    align-items: flex-start;
    padding: 28rpx 24rpx;
  }

  .writer-strip-action {
    width: 100%;
    text-align: center;
  }

  .features-inner {
    grid-template-columns: repeat(2, 1fr);
    padding: 0 24rpx;
    gap: 24rpx;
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
    grid-template-columns: 1fr;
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
    grid-template-columns: repeat(3, 1fr);
  }

  .products-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .guarantee-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

#products,
#process,
#service {
  scroll-margin-top: 140rpx;
}
</style>
