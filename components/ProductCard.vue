<template>
  <view class="product-card" @tap="goDetail">
    <!-- 上半部分：展示区域 -->
    <view class="card-top">
      <view class="card-number">
        <text class="number-text">0{{ product.id }}</text>
      </view>
      <view class="card-icon">
        <text class="icon-text">{{ product.icon }}</text>
      </view>
    </view>

    <!-- 下半部分：信息区域 -->
    <view class="card-bottom">
      <view class="card-tag" v-if="product.tag">
        <text class="tag-text">{{ tagText }}</text>
      </view>
      <text class="card-name">{{ displayTitle }}</text>
      <text class="card-desc">{{ subtitleText }}</text>
      <view class="card-rating">
        <text class="rating-star">★</text>
        <text class="rating-text">{{ product.rating }} · {{ tt('shop.sold', { count: product.soldCount.toLocaleString() }) }}</text>
      </view>
      <view class="card-delivery">
        <view class="delivery-dot"></view>
        <text class="delivery-text">{{ tt('shop.delivery') }}</text>
      </view>
      <view class="card-footer">
        <view class="card-price">
          <text class="price-current">{{ currencySymbol }}{{ product.price }}</text>
          <text class="price-original" v-if="product.originalPrice">{{ currencySymbol }}{{ product.originalPrice }}</text>
        </view>
        <view class="add-cart-btn" @tap.stop="handleAddCart">
          <text class="add-cart-text">{{ tt('shop.addCart') }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useShopI18n, productTagKey, productSubtitleKey, formatProductTitle } from '../common_th_user/shop-i18n.js'
import { useStore } from '../store/index.js'

const props = defineProps({
  product: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['addCart'])
const store = useStore()
const { tt, currentLocale } = useShopI18n()

const displayTitle = computed(() =>
  formatProductTitle(store.orderGoodsName, props.product.name)
)

const currencySymbol = computed(() => ({
  ru: '₽',
  th: '฿',
  zh: '¥',
  km: '$'
}[currentLocale.value] || '¥'))

const tagText = computed(() => {
  const key = productTagKey(props.product.tag)
  return key ? tt(key) : props.product.tag
})

const subtitleText = computed(() => {
  const key = productSubtitleKey(props.product.id)
  const text = tt(key)
  return text && text !== key ? text : props.product.subtitle
})

function goDetail() {
  uni.navigateTo({
    url: `/pages/product/detail?id=${props.product.id}`
  })
}

function handleAddCart() {
  emit('addCart', props.product)
}
</script>

<style scoped>
.product-card {
  background: #FFFFFF;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.card-top {
  background: #F2F2ED;
  padding: 48rpx 32rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  min-height: 280rpx;
}

.card-number {
  position: absolute;
  top: 20rpx;
  left: 20rpx;
}

.number-text {
  font-size: 24rpx;
  color: #999999;
  font-weight: 600;
}

.card-icon {
  width: 120rpx;
  height: 120rpx;
  background: #1A1A1A;
  border-radius: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-text {
  color: #FFFFFF;
  font-size: 36rpx;
  font-weight: 800;
  letter-spacing: 2rpx;
}

.card-bottom {
  padding: 28rpx 32rpx 32rpx;
}

.card-tag {
  display: inline-block;
  background: rgba(200, 255, 62, 0.3);
  padding: 4rpx 16rpx;
  border-radius: 6px;
  margin-bottom: 12rpx;
}

.tag-text {
  font-size: 22rpx;
  color: #1A1A1A;
  font-weight: 600;
}

.card-name {
  font-size: 28rpx;
  font-weight: 700;
  color: #1A1A1A;
  display: block;
  margin-bottom: 8rpx;
  line-height: 1.4;
  word-break: break-word;
}

.card-desc {
  font-size: 24rpx;
  color: #666666;
  display: block;
  margin-bottom: 12rpx;
  line-height: 1.4;
}

.card-rating {
  display: flex;
  align-items: center;
  margin-bottom: 8rpx;
}

.rating-star {
  font-size: 26rpx;
  color: #FFB800;
  margin-right: 8rpx;
}

.rating-text {
  font-size: 24rpx;
  color: #666666;
}

.card-delivery {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
}

.delivery-dot {
  width: 12rpx;
  height: 12rpx;
  background: #C8FF3E;
  border-radius: 50%;
  margin-right: 10rpx;
}

.delivery-text {
  font-size: 22rpx;
  color: #999999;
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 20rpx;
  border-top: 1px solid #F0F0F0;
}

.card-price {
  display: flex;
  align-items: baseline;
  gap: 10rpx;
}

.price-current {
  font-size: 36rpx;
  font-weight: 800;
  color: #1A1A1A;
}

.price-original {
  font-size: 24rpx;
  color: #999999;
  text-decoration: line-through;
}

.add-cart-btn {
  background: #1A1A1A;
  padding: 12rpx 24rpx;
  border-radius: 10px;
  cursor: pointer;
  transition: opacity 0.2s;
}

.add-cart-btn:hover {
  opacity: 0.85;
}

.add-cart-text {
  font-size: 22rpx;
  color: #FFFFFF;
  white-space: nowrap;
}

@media screen and (max-width: 750px) {
  .card-top {
    padding: 36rpx 24rpx;
    min-height: 220rpx;
  }

  .card-icon {
    width: 100rpx;
    height: 100rpx;
  }

  .icon-text {
    font-size: 30rpx;
  }

  .card-bottom {
    padding: 20rpx 24rpx 24rpx;
  }

  .card-name {
    font-size: 28rpx;
  }

  .card-footer {
    flex-direction: column;
    align-items: flex-start;
    gap: 16rpx;
  }

  .add-cart-btn {
    width: 100%;
    text-align: center;
  }
}
</style>
