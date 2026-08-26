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
import { useShopI18n, productTagKey, productSubtitleKey, productNameKey, formatLocalizedProductTitle } from '../common_th_user/shop-i18n.js'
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

const localizedName = computed(() => {
  const key = productNameKey(props.product.id)
  const text = tt(key)
  return text && text !== key ? text : props.product.name
})

// 仅使用本地化副本进行展示，商品原始名称仍用于下单和授权识别。
const displayTitle = computed(() =>
  formatLocalizedProductTitle(store.orderGoodsName, localizedName.value)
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
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid #EAEAE6;
  box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.05), 0 2px 6px -1px rgba(0, 0, 0, 0.02);
  cursor: pointer;
  transition: all 0.28s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  flex-direction: column;
}

.product-card:hover {
  transform: translateY(-6rpx);
  border-color: rgba(26, 26, 26, 0.2);
  box-shadow: 0 16px 36px -6px rgba(0, 0, 0, 0.1), 0 6px 14px -2px rgba(0, 0, 0, 0.04);
}

.card-top {
  background: linear-gradient(180deg, #F5F5F0 0%, #EDEDE8 100%);
  padding: 44rpx 32rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  min-height: 260rpx;
  border-bottom: 1px solid rgba(0, 0, 0, 0.03);
}

.card-number {
  position: absolute;
  top: 20rpx;
  left: 24rpx;
}

.number-text {
  font-size: 22rpx;
  color: #AAAAAA;
  font-weight: 700;
  letter-spacing: 1rpx;
}

.card-icon {
  width: 120rpx;
  height: 120rpx;
  background: linear-gradient(135deg, #2B2B2B 0%, #141414 100%);
  border-radius: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.18), inset 0 1px 1px rgba(255, 255, 255, 0.15);
  transition: transform 0.25s ease;
}

.product-card:hover .card-icon {
  transform: scale(1.06);
}

.icon-text {
  color: #FFFFFF;
  font-size: 38rpx;
  font-weight: 900;
  letter-spacing: 2rpx;
}

.card-bottom {
  padding: 28rpx 32rpx 32rpx;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.card-tag {
  align-self: flex-start;
  background: rgba(200, 255, 62, 0.35);
  border: 1px solid rgba(184, 240, 48, 0.6);
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  margin-bottom: 14rpx;
}

.tag-text {
  font-size: 20rpx;
  color: #1A1A1A;
  font-weight: 700;
  letter-spacing: 0.5rpx;
}

.card-name {
  font-size: 30rpx;
  font-weight: 800;
  color: #1A1A1A;
  display: block;
  margin-bottom: 8rpx;
  line-height: 1.35;
  word-break: break-word;
}

.card-desc {
  font-size: 24rpx;
  color: #666666;
  display: block;
  margin-bottom: 14rpx;
  line-height: 1.45;
  flex: 1;
}

.card-rating {
  display: flex;
  align-items: center;
  margin-bottom: 8rpx;
}

.rating-star {
  font-size: 24rpx;
  color: #FFB800;
  margin-right: 8rpx;
}

.rating-text {
  font-size: 23rpx;
  color: #777777;
  font-weight: 500;
}

.card-delivery {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
}

.delivery-dot {
  width: 12rpx;
  height: 12rpx;
  background: #22C55E;
  border-radius: 50%;
  margin-right: 10rpx;
  box-shadow: 0 0 6px rgba(34, 197, 94, 0.4);
}

.delivery-text {
  font-size: 22rpx;
  color: #888888;
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 20rpx;
  border-top: 1px solid #F0F0EE;
  gap: 16rpx;
}

.card-price {
  display: flex;
  align-items: baseline;
  gap: 10rpx;
  flex-wrap: wrap;
}

.price-current {
  font-size: 36rpx;
  font-weight: 900;
  color: #1A1A1A;
  letter-spacing: -0.5rpx;
}

.price-original {
  font-size: 23rpx;
  color: #AAAAAA;
  text-decoration: line-through;
}

.add-cart-btn {
  background: #1A1A1A;
  padding: 14rpx 28rpx;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
  flex-shrink: 0;
}

.add-cart-btn:hover {
  background: #333333;
  transform: scale(1.03);
  box-shadow: 0 6px 14px rgba(0, 0, 0, 0.15);
}

.add-cart-text {
  font-size: 22rpx;
  font-weight: 700;
  color: #FFFFFF;
  white-space: nowrap;
}

@media screen and (max-width: 750px) {
  .product-card {
    border-radius: 16px;
  }

  .card-top {
    padding: 32rpx 24rpx;
    min-height: 200rpx;
  }

  .card-icon {
    width: 96rpx;
    height: 96rpx;
    border-radius: 22rpx;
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
    padding-top: 16rpx;
  }

  .add-cart-btn {
    padding: 12rpx 24rpx;
  }
}
</style>
