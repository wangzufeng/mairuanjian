<template>
  <view class="prompt-card">
    <view class="prompt-head" @tap="emit('update:open', !open)"><view class="prompt-head-left"><text class="prompt-title">{{ tt('writer.components.prompt.title') }}</text><text class="prompt-sub">{{ tt('writer.components.prompt.subtitle', { count: prompts.length }) }}</text></view><text class="prompt-toggle">{{ open ? tt('writer.components.prompt.collapse') : tt('writer.components.prompt.expand') }}</text></view>
    <view v-if="open">
      <view class="prompt-cats"><view v-for="category in categories" :key="category.key" class="prompt-cat" :class="{ active: selectedCategory === category.key }" @tap="emit('update:category', category.key)"><text class="prompt-cat-icon">{{ category.icon }}</text><text class="prompt-cat-text">{{ getLocalText(category) }}</text></view></view>
      <view class="prompt-list"><view v-for="(prompt, index) in prompts" :key="index" class="prompt-item"><view class="prompt-item-head"><text class="prompt-item-title">{{ prompt.title }}</text></view><text class="prompt-item-desc">{{ prompt.desc }}</text><text class="prompt-item-text">{{ prompt.prompt }}</text><view class="prompt-item-actions"><view class="prompt-btn prompt-btn-primary" @tap.stop="emit('copy', prompt)"><text class="prompt-btn-text">{{ tt('writer.components.prompt.copy') }}</text></view><view class="prompt-btn" @tap.stop="emit('use-topic', prompt)"><text class="prompt-btn-text">{{ tt('writer.components.prompt.use') }}</text></view></view></view></view>
    </view>
  </view>
</template>

<script setup>
import { toRefs } from 'vue'
import { useShopI18n } from '../../common_th_user/shop-i18n.js'

const { tt } = useShopI18n()

const props = defineProps({
  open: { type: Boolean, default: true },
  selectedCategory: { type: String, default: 'writing' },
  categories: { type: Array, default: () => [] },
  prompts: { type: Array, default: () => [] },
  locale: { type: String, default: 'zh' }
})
const emit = defineEmits(['update:open', 'update:category', 'copy', 'use-topic'])
function getLocalText(item) { return item[props.locale] || item.zh || item.en }
const { open, selectedCategory, categories, prompts } = toRefs(props)
</script>

<style scoped>
.prompt-card { margin-top: 24rpx; padding: 28rpx; background: #FFFFFF; border-radius: 16rpx; box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);  box-sizing: border-box; width: 100%; max-width: 100%; }
.prompt-head { display: flex; align-items: center; justify-content: space-between; cursor: pointer; }
.prompt-head-left { display: flex; flex-direction: column; }
.prompt-title { font-size: 28rpx; font-weight: 800; color: #1A1A1A; }
.prompt-sub { font-size: 22rpx; color: #999999; margin-top: 6rpx; }
.prompt-toggle { font-size: 22rpx; color: #5A788B; font-weight: 600; }
.prompt-cats { display: flex; flex-wrap: wrap; gap: 12rpx; margin: 24rpx 0 20rpx; }
.prompt-cat { display: flex; align-items: center; gap: 6rpx; padding: 10rpx 18rpx; border-radius: 100rpx; background: #F5F5F0; border: 2rpx solid transparent; cursor: pointer; }
.prompt-cat.active { background: #1A1A1A; border-color: #1A1A1A; }
.prompt-cat-icon { font-size: 22rpx; }
.prompt-cat-text { font-size: 22rpx; color: #666666; font-weight: 600; }
.prompt-cat.active .prompt-cat-text { color: #C8FF3E; }
.prompt-list { display: flex; flex-direction: column; gap: 18rpx; }
.prompt-item { background: #FAFAF7; border-radius: 14rpx; padding: 22rpx; border-left: 6rpx solid #C8FF3E; }
.prompt-item-title { font-size: 26rpx; font-weight: 800; color: #1A1A1A; }
.prompt-item-desc { display: block; font-size: 22rpx; color: #888888; margin-top: 8rpx; line-height: 1.5; }
.prompt-item-text { display: block; font-size: 22rpx; color: #555555; margin-top: 14rpx; line-height: 1.7; background: #FFFFFF; border-radius: 10rpx; padding: 16rpx; white-space: pre-wrap; word-break: break-word; }
.prompt-item-actions { display: flex; gap: 12rpx; margin-top: 16rpx; }
.prompt-btn { padding: 10rpx 20rpx; border-radius: 10rpx; background: #FFFFFF; border: 2rpx solid #E5E5E0; cursor: pointer; }
.prompt-btn-primary { background: #1A1A1A; border-color: #1A1A1A; }
.prompt-btn-text { font-size: 22rpx; color: #666666; font-weight: 600; }
.prompt-btn-primary .prompt-btn-text { color: #C8FF3E; }
@media screen and (max-width: 750px) {
  .prompt-card { padding: 20rpx; border-radius: 14rpx; }
  .prompt-cats { display: flex; flex-wrap: nowrap; overflow-x: auto; -webkit-overflow-scrolling: touch; scrollbar-width: none; gap: 10rpx; margin: 16rpx 0 16rpx; }
  .prompt-cats::-webkit-scrollbar { display: none; }
  .prompt-cat { flex-shrink: 0; padding: 8rpx 14rpx; }
  .prompt-item { padding: 18rpx; }
  .prompt-item-actions { flex-wrap: wrap; gap: 8rpx; }
}
</style>
