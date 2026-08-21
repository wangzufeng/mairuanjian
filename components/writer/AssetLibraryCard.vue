<template>
  <view class="asset-card">
    <view class="asset-card-head" @tap="emit('update:open', !open)">
      <view><text class="asset-card-title">{{ tt('writer.components.asset.title') }}</text><text class="asset-card-sub">{{ tt('writer.components.asset.subtitle') }}</text></view>
      <text class="brief-toggle">{{ open ? tt('writer.ui.collapse') + ' ▲' : tt('writer.ui.expand') + ' ▼' }}</text>
    </view>
    <view v-if="open" class="asset-card-body">
      <text class="asset-section-title">{{ tt('writer.components.asset.materials') }}</text>
      <view class="asset-input-row">
        <input class="asset-input" :value="materialDraft.title" :placeholder="tt('writer.components.asset.materialName')" @input="updateMaterial('title', $event)" />
        <view class="asset-type-select"><text class="asset-type-current">{{ materialTypeLabel(materialDraft.type) }}</text><view class="asset-type-options"><text v-for="type in materialTypes" :key="type" class="asset-type-option" :class="{ active: materialDraft.type === type }" @tap="updateMaterial('type', type)">{{ materialTypeLabel(type) }}</text></view></view>
      </view>
      <textarea class="asset-textarea" :value="materialDraft.content" maxlength="1200" :placeholder="tt('writer.components.asset.materialContent')" @input="updateMaterial('content', $event)" />
      <view class="asset-save-btn" @tap="emit('save-material')"><text>{{ tt('writer.components.asset.saveMaterial') }}</text></view>
      <view v-if="recallTopic && recalledMaterials.length" class="recall-panel">
        <view class="recall-panel-head"><text class="recall-panel-title">{{ tt('writer.components.asset.recall') }}</text><text class="recall-panel-note">{{ tt('writer.components.asset.recallNote') }}</text></view>
        <view v-for="recommendation in recalledMaterials" :key="recommendation.item.id" class="recall-item" @tap="emit('use-recalled-material', recommendation.item)">
          <view class="recall-item-main"><text class="recall-item-title">{{ recommendation.item.title }}</text><text class="recall-item-meta">{{ materialTypeLabel(recommendation.item.type) }} · {{ recommendation.matchedKeywords.join('、') }}</text></view>
          <text class="recall-use">{{ tt('writer.components.asset.use') }}</text>
        </view>
      </view>
      <view v-if="workspaceMaterials.length" class="asset-list">
        <view v-for="item in workspaceMaterials" :key="item.id" class="asset-item" :class="{ selected: selectedMaterialIds.includes(item.id) }" @tap="emit('toggle-material', item.id)">
          <view class="asset-item-main"><text class="asset-item-check">{{ selectedMaterialIds.includes(item.id) ? '✓' : '○' }}</text><view><text class="asset-item-title">{{ item.title }}</text><text class="asset-item-meta">{{ materialTypeLabel(item.type) }} · {{ item.content.length }} {{ tt('writer.components.asset.characters') }}</text></view></view>
          <text class="asset-delete" @tap.stop="emit('delete-material', item.id)">{{ tt('writer.components.asset.delete') }}</text>
        </view>
      </view>
      <text v-else class="asset-empty">{{ tt('writer.components.asset.noMaterials') }}</text>
      <text class="asset-section-title brand-voice-heading">{{ tt('writer.components.asset.brandVoice') }}</text>
      <input class="asset-input full" :value="brandVoiceDraft.name" :placeholder="tt('writer.components.asset.brandVoiceName')" @input="updateVoice('name', $event)" />
      <textarea class="asset-textarea" :value="brandVoiceDraft.sample" maxlength="1600" :placeholder="tt('writer.components.asset.brandVoiceSample')" @input="updateVoice('sample', $event)" />
      <view class="asset-action-row"><view class="asset-save-btn" @tap="emit('extract-brand-voice')"><text>{{ tt('writer.components.asset.extract') }}</text></view><view class="asset-secondary-btn" @tap="emit('save-brand-voice')"><text>{{ tt('writer.components.asset.saveVoice') }}</text></view></view>
      <text v-if="brandVoiceProfile" class="brand-voice-profile">{{ brandVoiceProfile }}</text>
      <view v-if="workspaceVoices.length" class="voice-list"><view v-for="voice in workspaceVoices" :key="voice.id" class="voice-item" :class="{ selected: selectedBrandVoiceId === voice.id }" @tap="emit('select-brand-voice', voice)"><view><text class="voice-item-title">{{ voice.name }}</text><text class="voice-item-meta">{{ voice.profile }}</text></view><text class="asset-delete" @tap.stop="emit('delete-brand-voice', voice.id)">{{ tt('writer.components.asset.delete') }}</text></view></view>
    </view>
  </view>
</template>

<script setup>
import { toRefs } from 'vue'
import { useShopI18n } from '../../common_th_user/shop-i18n.js'

const { tt } = useShopI18n()

const props = defineProps({
  open: { type: Boolean, default: true }, materialTypes: { type: Array, default: () => [] }, materialDraft: { type: Object, default: () => ({}) }, workspaceMaterials: { type: Array, default: () => [] }, selectedMaterialIds: { type: Array, default: () => [] }, brandVoiceDraft: { type: Object, default: () => ({}) }, brandVoiceProfile: { type: String, default: '' }, workspaceVoices: { type: Array, default: () => [] }, selectedBrandVoiceId: { type: String, default: '' }, recallTopic: { type: String, default: '' }, recalledMaterials: { type: Array, default: () => [] }
})
const emit = defineEmits(['update:open', 'update:material-draft', 'update:brand-voice-draft', 'save-material', 'toggle-material', 'delete-material', 'use-recalled-material', 'extract-brand-voice', 'save-brand-voice', 'select-brand-voice', 'delete-brand-voice'])
function valueOf(event) { return event?.detail?.value ?? event?.target?.value ?? event }
function updateMaterial(key, event) { emit('update:material-draft', { ...props.materialDraft, [key]: valueOf(event) }) }
function updateVoice(key, event) { emit('update:brand-voice-draft', { ...props.brandVoiceDraft, [key]: valueOf(event) }) }
function materialTypeLabel(value) {
  const keys = { '品牌资料': 'brand', '产品参数': 'product', '用户画像': 'audience', '案例数据': 'case', '个人经历': 'personal', '常用金句': 'quote', '禁用词': 'banned', '参考文章': 'reference' }
  return keys[value] ? tt(`writer.options.material.${keys[value]}`) : value
}
const { open, materialTypes, materialDraft, workspaceMaterials, selectedMaterialIds, brandVoiceDraft, brandVoiceProfile, workspaceVoices, selectedBrandVoiceId, recallTopic, recalledMaterials } = toRefs(props)
</script>

<style scoped>
.asset-card { margin-top: 24rpx; padding: 26rpx 28rpx; background: #FFFFFF; border-radius: 18rpx; border: 1px solid #E4EBDD; box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);  box-sizing: border-box; width: 100%; max-width: 100%; }
.asset-card-head { display: flex; align-items: center; justify-content: space-between; cursor: pointer; }
.asset-card-title, .asset-section-title { display: block; color: #1A1A1A; font-size: 26rpx; font-weight: 800; }
.asset-card-sub { display: block; margin-top: 5rpx; color: #999999; font-size: 19rpx; }
.brief-toggle { flex-shrink: 0; color: #6A7D61; font-size: 20rpx; }
.asset-card-body { margin-top: 20rpx; }
.asset-section-title { margin: 16rpx 0 10rpx; font-size: 22rpx; }
.asset-input-row, .asset-action-row { display: flex; gap: 10rpx; align-items: stretch; }
.asset-input, .asset-textarea { box-sizing: border-box; background: #FAFBF8; border: 1px solid #DFE8D8; border-radius: 8rpx; color: #333333; font-size: 20rpx; }
.asset-input { flex: 1; min-width: 0; height: 58rpx; padding: 0 12rpx; }
.asset-input.full { width: 100%; margin-bottom: 10rpx; }
.asset-type-select { position: relative; width: 150rpx; flex-shrink: 0; padding: 16rpx 10rpx; box-sizing: border-box; border: 1px solid #DFE8D8; border-radius: 8rpx; background: #FAFBF8; }
.asset-type-current { color: #5A788B; font-size: 19rpx; white-space: nowrap; }
.asset-type-options { display: flex; flex-wrap: wrap; gap: 6rpx; margin-top: 8rpx; }
.asset-type-option { padding: 4rpx 7rpx; border-radius: 5rpx; background: #FFFFFF; color: #888888; font-size: 17rpx; }
.asset-type-option.active { background: #1A1A1A; color: #C8FF3E; }
.asset-textarea { width: 100%; height: 120rpx; margin-top: 10rpx; padding: 12rpx; line-height: 1.5; }
.asset-save-btn, .asset-secondary-btn { display: inline-flex; align-items: center; justify-content: center; margin-top: 10rpx; padding: 9rpx 14rpx; border-radius: 8rpx; cursor: pointer; }
.recall-panel { margin-top: 12rpx; padding: 12rpx; border: 1px solid #DCE9C9; border-radius: 9rpx; background: #F8FBEF; }
.recall-panel-head { display: flex; align-items: center; justify-content: space-between; gap: 8rpx; }
.recall-panel-title { color: #5E7E00; font-size: 19rpx; font-weight: 800; }
.recall-panel-note { color: #8A9780; font-size: 17rpx; }
.recall-item { display: flex; align-items: center; justify-content: space-between; gap: 10rpx; margin-top: 8rpx; padding: 9rpx 10rpx; border-radius: 7rpx; background: #FFFFFF; }
.recall-item-main { min-width: 0; }
.recall-item-title { display: block; color: #46523E; font-size: 19rpx; font-weight: 700; }
.recall-item-meta { display: block; margin-top: 3rpx; color: #8A9780; font-size: 16rpx; }
.recall-use { flex-shrink: 0; color: #5E7E00; font-size: 18rpx; font-weight: 700; }
.asset-save-btn { background: #1A1A1A; }
.asset-save-btn text { color: #C8FF3E; font-size: 20rpx; font-weight: 700; }
.asset-secondary-btn { background: #EEF5E7; }
.asset-secondary-btn text { color: #5A788B; font-size: 20rpx; font-weight: 700; }
.asset-list, .voice-list { margin-top: 12rpx; }
.asset-item, .voice-item { display: flex; align-items: center; justify-content: space-between; gap: 10rpx; padding: 10rpx 12rpx; margin-top: 7rpx; border: 1px solid #ECEFE8; border-radius: 8rpx; background: #FBFCFA; }
.asset-item.selected, .voice-item.selected { border-color: #A8CB6A; background: #F3F9E9; }
.asset-item-main { display: flex; align-items: center; gap: 8rpx; min-width: 0; }
.asset-item-check { color: #5A788B; font-size: 22rpx; font-weight: 800; }
.asset-item-title, .voice-item-title { display: block; color: #444444; font-size: 20rpx; font-weight: 700; }
.asset-item-meta, .voice-item-meta { display: block; margin-top: 3rpx; color: #999999; font-size: 17rpx; }
.asset-delete { color: #B77979; font-size: 18rpx; cursor: pointer; }
.asset-empty { display: block; margin-top: 10rpx; color: #AAAAAA; font-size: 19rpx; }
.brand-voice-heading { margin-top: 24rpx; }
.brand-voice-profile { display: block; margin-top: 10rpx; padding: 10rpx 12rpx; border-left: 3rpx solid #C8FF3E; background: #FAFCF3; color: #68804B; font-size: 19rpx; line-height: 1.5; }
@media screen and (max-width: 750px) {
  .asset-card { padding: 20rpx; border-radius: 14rpx; }
  .asset-input-row { flex-direction: column; gap: 8rpx; }
  .asset-type-select { width: 100%; }
  .asset-action-row { flex-wrap: wrap; }
}
</style>
