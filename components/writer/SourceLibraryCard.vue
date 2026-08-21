<template>
  <view class="source-library-card">
    <view class="source-library-head" @tap="emit('update:open', !open)"><view><text class="source-library-title">{{ tt('writer.components.source.title') }}</text><text class="source-library-sub">{{ tt('writer.components.source.subtitle') }}</text></view><text class="brief-toggle">{{ open ? tt('writer.ui.collapse') + ' ▲' : tt('writer.ui.expand') + ' ▼' }}</text></view>
    <view v-if="open" class="source-library-body">
      <view v-if="recallTopic && recalledSources.length" class="source-recall-panel">
        <view class="source-recall-head"><text class="source-recall-title">{{ tt('writer.components.source.related') }}</text><text class="source-recall-note">{{ tt('writer.components.source.relatedNote') }}</text></view>
        <view v-for="recommendation in recalledSources" :key="recommendation.item.id" class="source-recall-item" @tap="emit('use-recalled-source', recommendation.item)">
          <view class="source-recall-main"><text class="source-recall-name">{{ recommendation.item.title }}</text><text class="source-recall-meta">{{ recommendation.item.author || tt('writer.components.source.noAuthor') }} · {{ recommendation.matchedKeywords.join('、') }}</text></view>
          <text class="source-recall-use">{{ tt('writer.components.source.use') }}</text>
        </view>
      </view>
      <input class="source-input" :value="sourceDraft.title" :placeholder="tt('writer.components.source.titlePlaceholder')" @input="updateDraft('title', $event)" />
      <input class="source-input" :value="sourceDraft.url" :placeholder="tt('writer.components.source.urlPlaceholder')" @input="updateDraft('url', $event)" />
      <view class="source-input-row"><input class="source-input" :value="sourceDraft.author" :placeholder="tt('writer.components.source.authorPlaceholder')" @input="updateDraft('author', $event)" /><input class="source-input" type="date" :value="sourceDraft.publishedAt" @input="updateDraft('publishedAt', $event)" /></view>
      <textarea class="source-quote-input" :value="sourceDraft.quote" maxlength="600" :placeholder="tt('writer.components.source.quotePlaceholder')" @input="updateDraft('quote', $event)" />
      <view class="source-draft-check" @tap="updateDraft('verified', !sourceDraft.verified)"><text>{{ sourceDraft.verified ? '✓' : '○' }}</text><text>{{ tt('writer.components.source.verified') }}</text></view>
      <view class="source-save-btn" @tap="emit('save')"><text>{{ tt('writer.components.source.save') }}</text></view>
      <view v-if="sources.length" class="source-list"><view v-for="source in sources" :key="source.id" class="source-item" :class="{ selected: selectedSourceIds.includes(source.id) }" @tap="emit('toggle', source.id)"><view class="source-item-main"><text class="source-item-check">{{ selectedSourceIds.includes(source.id) ? '✓' : '○' }}</text><view class="source-item-info"><text class="source-item-title">{{ source.title }}</text><text class="source-item-meta">{{ source.author || tt('writer.components.source.noAuthor') }} · {{ source.verified ? tt('writer.components.source.verifiedState') : tt('writer.components.source.pendingState') }}</text></view></view><view class="source-item-actions"><text class="source-action" @tap.stop="emit('insert-citation', source)">{{ tt('writer.components.source.citation') }}</text><text class="source-action" @tap.stop="emit('copy-citation', source)">{{ tt('writer.components.source.copy') }}</text><text class="source-action" @tap.stop="emit('toggle-verified', source)">{{ source.verified ? tt('writer.components.source.cancelVerify') : tt('writer.components.source.verify') }}</text><text class="source-action danger" @tap.stop="emit('delete', source.id)">{{ tt('writer.components.source.delete') }}</text></view></view></view>
      <text v-else class="source-empty">{{ tt('writer.components.source.empty') }}</text>
    </view>
  </view>
</template>

<script setup>
import { toRefs } from 'vue'
import { useShopI18n } from '../../common_th_user/shop-i18n.js'

const { tt } = useShopI18n()

const props = defineProps({ open: { type: Boolean, default: true }, sourceDraft: { type: Object, default: () => ({}) }, sources: { type: Array, default: () => [] }, selectedSourceIds: { type: Array, default: () => [] }, recallTopic: { type: String, default: '' }, recalledSources: { type: Array, default: () => [] } })
const emit = defineEmits(['update:open', 'update:source-draft', 'save', 'toggle', 'insert-citation', 'copy-citation', 'toggle-verified', 'delete', 'use-recalled-source'])
function valueOf(event) { return event?.detail?.value ?? event?.target?.value ?? event }
function updateDraft(key, event) { emit('update:source-draft', { ...props.sourceDraft, [key]: valueOf(event) }) }
const { open, sourceDraft, sources, selectedSourceIds, recallTopic, recalledSources } = toRefs(props)
</script>

<style scoped>
.source-library-card { margin-bottom: 24rpx; padding: 24rpx 26rpx; background: #FFFFFF; border-radius: 16rpx; box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);  box-sizing: border-box; width: 100%; max-width: 100%; }
.source-library-head { display: flex; align-items: center; justify-content: space-between; gap: 16rpx; cursor: pointer; }
.source-library-title { display: block; color: #1A1A1A; font-size: 25rpx; font-weight: 800; }
.source-library-sub { display: block; margin-top: 6rpx; color: #8B938B; font-size: 19rpx; line-height: 1.45; }
.brief-toggle { flex-shrink: 0; color: #6A7D61; font-size: 20rpx; }
.source-library-body { margin-top: 18rpx; padding-top: 18rpx; border-top: 2rpx solid #F0F0EC; }
.source-recall-panel { margin-bottom: 14rpx; padding: 12rpx; border: 1px solid #DCE9C9; border-radius: 9rpx; background: #F8FBEF; }
.source-recall-head { display: flex; align-items: center; justify-content: space-between; gap: 8rpx; }
.source-recall-title { color: #5E7E00; font-size: 19rpx; font-weight: 800; }
.source-recall-note { color: #8A9780; font-size: 17rpx; }
.source-recall-item { display: flex; align-items: center; justify-content: space-between; gap: 10rpx; margin-top: 8rpx; padding: 9rpx 10rpx; border-radius: 7rpx; background: #FFFFFF; }
.source-recall-main { min-width: 0; }
.source-recall-name { display: block; color: #46523E; font-size: 19rpx; font-weight: 700; }
.source-recall-meta { display: block; margin-top: 3rpx; color: #8A9780; font-size: 16rpx; }
.source-recall-use { flex-shrink: 0; color: #5E7E00; font-size: 18rpx; font-weight: 700; }
.source-input, .source-quote-input { box-sizing: border-box; width: 100%; border: 2rpx solid #E6E8DF; border-radius: 9rpx; background: #FAFAF7; color: #333333; font-size: 20rpx; }
.source-input { height: 58rpx; padding: 0 12rpx; margin-bottom: 9rpx; }
.source-input-row { display: flex; align-items: center; gap: 10rpx; margin-top: 14rpx; }
.source-input-row .source-input { flex: 1; margin-bottom: 0; }
.source-quote-input { min-height: 100rpx; padding: 12rpx; line-height: 1.5; }
.source-draft-check { display: flex; align-items: center; gap: 8rpx; margin-top: 10rpx; color: #6C7C67; font-size: 19rpx; }
.source-save-btn { margin-top: 12rpx; padding: 12rpx 16rpx; border-radius: 9rpx; background: #1A1A1A; color: #C8FF3E; text-align: center; font-size: 20rpx; font-weight: 700; }
.source-list { display: flex; flex-direction: column; gap: 9rpx; margin-top: 12rpx; }
.source-item { display: flex; align-items: center; justify-content: space-between; gap: 12rpx; padding: 12rpx; border-radius: 9rpx; background: #FAFAF7; }
.source-item.selected { background: #F2F8DE; }
.source-item-main { display: flex; align-items: center; gap: 8rpx; flex: 1; min-width: 0; }
.source-item-check { color: #648000; font-size: 20rpx; font-weight: 800; }
.source-item-info { min-width: 0; }
.source-item-title { display: block; color: #3A443A; font-size: 20rpx; font-weight: 700; }
.source-item-meta { display: block; margin-top: 5rpx; color: #969E96; font-size: 18rpx; line-height: 1.4; }
.source-item-actions { display: flex; flex-wrap: wrap; gap: 10rpx; }
.source-action { flex-shrink: 0; color: #5E7E00; font-size: 18rpx; font-weight: 700; }
.source-action.danger { color: #B45C5C; }
.source-empty { display: block; margin-top: 12rpx; color: #A0A8A0; font-size: 19rpx; }
@media screen and (max-width: 750px) {
  .source-library-card { padding: 20rpx; border-radius: 14rpx; }
  .source-input-row { align-items: stretch; flex-direction: column; }
}
</style>
