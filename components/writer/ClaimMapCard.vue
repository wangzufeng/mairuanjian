<template>
  <view class="claim-map-card">
    <view class="claim-map-head" @tap="emit('update:open', !open)">
      <view>
        <text class="claim-map-title">{{ tt('writer.components.claim.title') }}</text>
        <text class="claim-map-sub">{{ tt('writer.components.claim.subtitle') }}</text>
      </view>
      <text class="claim-map-toggle">{{ open ? tt('writer.components.claim.collapse') : tt('writer.components.claim.expand') }}</text>
    </view>

    <view v-if="open" class="claim-map-body">
      <view class="claim-section">
        <view class="claim-section-head"><text class="claim-section-title">{{ tt('writer.components.claim.pending') }}</text><text class="claim-section-count">{{ tt('writer.components.claim.count', { count: claims.length }) }}</text></view>
        <text v-if="!claims.length" class="claim-empty">{{ tt('writer.components.claim.empty') }}</text>
        <view v-for="mapping in claimMappings" :key="mapping.claim.id" class="claim-item">
          <view class="claim-item-head">
            <text class="claim-kind">{{ kindLabel(mapping.claim.kind) }}</text>
            <text class="claim-status" :class="statusClass(mapping)">{{ statusLabel(mapping) }}</text>
          </view>
          <text class="claim-text">{{ mapping.claim.text }}</text>
          <text class="claim-matched">{{ tt('writer.components.claim.matched', { text: mapping.claim.matchedText }) }}</text>
          <view v-if="mapping.candidates.length" class="candidate-list">
            <view v-for="candidate in mapping.candidates" :key="candidate.item.id" class="candidate-item" :class="{ linked: isSourceLinked(mapping, candidate.item.id) }">
              <view class="candidate-main">
                <text class="candidate-title">{{ candidate.item.title }}</text>
                <text class="candidate-meta">{{ tt('writer.components.claim.related', { keywords: candidate.matchedKeywords.join('、'), score: candidate.score }) }}</text>
              </view>
              <view class="candidate-action" @tap.stop="emit('confirm-source', { claimId: mapping.claim.id, sourceId: candidate.item.id })">
                <text>{{ isSourceLinked(mapping, candidate.item.id) ? tt('writer.components.claim.linked') : tt('writer.components.claim.confirmLink') }}</text>
              </view>
            </view>
          </view>
          <text v-else class="candidate-empty">{{ tt('writer.components.claim.noSources') }}</text>
          <text class="claim-disclaimer">{{ tt('writer.components.claim.disclaimer') }}</text>
          <view v-if="statusLabel(mapping) !== tt('writer.components.claim.noSourceStatus')" class="mark-no-source" @tap.stop="emit('mark-no-source', mapping.claim.id)">{{ tt('writer.components.claim.markNoSource') }}</view>
        </view>
      </view>

      <view class="claim-section block-source-section">
        <view class="claim-section-head"><text class="claim-section-title">{{ tt('writer.components.claim.sourceSection') }}</text><text class="claim-section-count">{{ tt('writer.components.claim.manualMap') }}</text></view>
        <text v-if="!articleBlocks.length" class="claim-empty">{{ tt('writer.components.claim.afterDraft') }}</text>
        <view v-for="block in articleBlocks" :key="block.id" class="block-source-item">
          <text class="block-source-text">{{ block.text }}</text>
          <view v-if="sources.length" class="block-source-options">
            <view v-for="source in sources" :key="source.id" class="block-source-option" :class="{ selected: isBlockSourceLinked(block.id, source.id) }" @tap.stop="emit('toggle-block-source', { blockId: block.id, sourceId: source.id })">
              <text class="block-source-check">{{ isBlockSourceLinked(block.id, source.id) ? '✓' : '○' }}</text>
              <text>{{ source.title }}</text>
            </view>
          </view>
          <text v-else class="candidate-empty">{{ tt('writer.components.claim.sourceEmpty') }}</text>
        </view>
      </view>

      <view class="claim-section citation-section">
        <view class="claim-section-head"><text class="claim-section-title">{{ tt('writer.components.claim.citationList') }}</text><text class="claim-section-count">{{ tt('writer.components.claim.citationCount', { count: citationEntries.length }) }}</text></view>
        <text v-if="!citationEntries.length" class="claim-empty">{{ tt('writer.components.claim.citationEmpty') }}</text>
        <view v-for="(entry, index) in citationEntries" :key="entry.source.id" class="citation-item">
          <text class="citation-index">{{ index + 1 }}.</text>
          <view class="citation-main"><text class="citation-text">{{ entry.citation }}</text><text v-if="entry.relationText" class="citation-relation">{{ entry.relationText }}</text></view>
        </view>
        <view v-if="citationEntries.length" class="citation-actions">
          <view class="citation-btn" @tap="emit('copy-citations', 'text')"><text>{{ tt('writer.components.claim.copyText') }}</text></view>
          <view class="citation-btn secondary" @tap="emit('copy-citations', 'markdown')"><text>{{ tt('writer.components.claim.copyMarkdown') }}</text></view>
        </view>
      </view>

      <view class="claim-refresh" @tap="emit('refresh')"><text>{{ tt('writer.components.claim.refresh') }}</text></view>
    </view>
  </view>
</template>

<script setup>
import { toRefs } from 'vue'
import { useShopI18n } from '../../common_th_user/shop-i18n.js'

const { tt } = useShopI18n()

const props = defineProps({
  open: { type: Boolean, default: true },
  claims: { type: Array, default: () => [] },
  claimMappings: { type: Array, default: () => [] },
  articleBlocks: { type: Array, default: () => [] },
  sources: { type: Array, default: () => [] },
  blockSourceMap: { type: Object, default: () => ({}) },
  citationEntries: { type: Array, default: () => [] },
  exportFormat: { type: String, default: 'text' }
})
const emit = defineEmits(['update:open', 'confirm-source', 'mark-no-source', 'toggle-block-source', 'copy-citations', 'refresh'])
const { open, claims, claimMappings, articleBlocks, sources, blockSourceMap, citationEntries, exportFormat } = toRefs(props)

function isSourceLinked(mapping, sourceId) {
  return (mapping.linkedSourceIds || []).includes(sourceId)
}

function isBlockSourceLinked(blockId, sourceId) {
  return (blockSourceMap.value[blockId] || []).includes(sourceId)
}

function kindLabel(kind) {
  if (kind === 'number') return tt('writer.components.claim.number')
  if (kind === 'conclusion') return tt('writer.components.claim.conclusion')
  if (kind === 'organization') return tt('writer.components.claim.organization')
  return tt('writer.components.claim.general')
}

function statusLabel(mapping) {
  if (mapping.status === 'no-source') return tt('writer.components.claim.noSourceStatus')
  if ((mapping.linkedSourceIds || []).length) return tt('writer.components.claim.linkedStatus')
  return tt('writer.components.claim.pendingStatus')
}

function statusClass(mapping) {
  if (mapping.status === 'no-source') return 'status-muted'
  if ((mapping.linkedSourceIds || []).length) return 'status-linked'
  return 'status-pending'
}
</script>

<style scoped>
.claim-map-card { margin-bottom: 24rpx; padding: 24rpx 26rpx; background: #FFFFFF; border-radius: 16rpx; box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);  box-sizing: border-box; width: 100%; max-width: 100%; }
.claim-map-head { display: flex; align-items: center; justify-content: space-between; gap: 16rpx; cursor: pointer; }
.claim-map-title { display: block; color: #1A1A1A; font-size: 25rpx; font-weight: 800; }
.claim-map-sub { display: block; margin-top: 6rpx; color: #8B938B; font-size: 19rpx; line-height: 1.45; }
.claim-map-toggle { flex-shrink: 0; color: #6A7D61; font-size: 20rpx; }
.claim-map-body { margin-top: 18rpx; padding-top: 18rpx; border-top: 2rpx solid #F0F0EC; }
.claim-section { padding-bottom: 18rpx; }
.claim-section + .claim-section { padding-top: 18rpx; border-top: 1px solid #EEF0EA; }
.claim-section-head { display: flex; align-items: center; justify-content: space-between; gap: 10rpx; }
.claim-section-title { color: #3A443A; font-size: 21rpx; font-weight: 800; }
.claim-section-count { color: #9AA39A; font-size: 17rpx; }
.claim-empty, .candidate-empty { display: block; margin-top: 10rpx; color: #A0A8A0; font-size: 18rpx; line-height: 1.5; }
.claim-item { margin-top: 10rpx; padding: 12rpx; border: 1px solid #E7EDE0; border-radius: 10rpx; background: #FBFCF8; }
.claim-item-head { display: flex; align-items: center; justify-content: space-between; gap: 8rpx; }
.claim-kind { color: #5E7E00; font-size: 17rpx; font-weight: 700; }
.claim-status { padding: 3rpx 8rpx; border-radius: 10rpx; font-size: 16rpx; }
.status-pending { color: #946B00; background: #FFF5D8; }
.status-linked { color: #477D46; background: #EAF7E8; }
.status-muted { color: #8A8F8A; background: #EFF1EE; }
.claim-text { display: block; margin-top: 8rpx; color: #414941; font-size: 19rpx; line-height: 1.55; }
.claim-matched, .claim-disclaimer { display: block; margin-top: 6rpx; color: #8E998B; font-size: 16rpx; }
.claim-disclaimer { color: #A4784C; }
.candidate-list { margin-top: 9rpx; }
.candidate-item { display: flex; align-items: center; justify-content: space-between; gap: 10rpx; margin-top: 7rpx; padding: 9rpx 10rpx; border-radius: 8rpx; background: #FFFFFF; border: 1px solid #E9ECE5; }
.candidate-item.linked { border-color: #A8CB6A; background: #F3F9E9; }
.candidate-main { min-width: 0; }
.candidate-title { display: block; color: #46523E; font-size: 18rpx; font-weight: 700; }
.candidate-meta { display: block; margin-top: 3rpx; color: #8A9780; font-size: 16rpx; }
.candidate-action, .mark-no-source { flex-shrink: 0; color: #5E7E00; font-size: 17rpx; font-weight: 700; }
.mark-no-source { display: inline-block; margin-top: 9rpx; color: #A16F55; }
.block-source-item { margin-top: 10rpx; padding: 10rpx; border: 1px solid #EEF0EA; border-radius: 9rpx; background: #FCFDFB; }
.block-source-text { display: block; color: #4B544B; font-size: 18rpx; line-height: 1.5; }
.block-source-options { display: flex; flex-wrap: wrap; gap: 7rpx; margin-top: 8rpx; }
.block-source-option { display: inline-flex; align-items: center; gap: 4rpx; padding: 5rpx 8rpx; border-radius: 7rpx; background: #F0F2ED; color: #788278; font-size: 16rpx; }
.block-source-option.selected { background: #EAF5D7; color: #5E7E00; }
.block-source-check { font-weight: 800; }
.citation-item { display: flex; gap: 8rpx; margin-top: 8rpx; padding: 8rpx 10rpx; border-radius: 8rpx; background: #FAFAF7; }
.citation-index { color: #698000; font-size: 18rpx; font-weight: 700; }
.citation-main { min-width: 0; }
.citation-text, .citation-relation { display: block; color: #4B544B; font-size: 17rpx; line-height: 1.5; }
.citation-relation { margin-top: 3rpx; color: #929B91; font-size: 16rpx; }
.citation-actions { display: flex; gap: 10rpx; margin-top: 12rpx; }
.citation-btn { padding: 8rpx 12rpx; border-radius: 8rpx; background: #1A1A1A; color: #C8FF3E; font-size: 17rpx; font-weight: 700; }
.citation-btn.secondary { background: #EEF5E7; color: #5E7E00; }
.claim-refresh { margin-top: 4rpx; padding: 9rpx; border-radius: 8rpx; background: #F4F6F1; color: #6A7D61; text-align: center; font-size: 17rpx; }
@media screen and (max-width: 750px) {
  .claim-map-card { padding: 20rpx; border-radius: 14rpx; }
  .citation-actions { flex-wrap: wrap; }
}
</style>
