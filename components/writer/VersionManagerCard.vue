<template>
  <view class="version-manager-card">
    <view class="version-manager-head"><view><text class="version-manager-title">{{ tt('writer.components.version.title') }}</text><text class="version-manager-sub">{{ tt('writer.components.version.subtitle') }}</text></view><text v-if="currentDraftId" class="version-current-label">{{ tt('writer.components.version.current', { label: versionLabel(versionType) }) }}</text></view>
    <view class="version-type-list"><view v-for="type in versionTypeOptions" :key="type.key" class="version-type-item" :class="{ active: versionType === type.key }" @tap="emit('update:version-type', type.key)"><text class="version-type-label">{{ versionOptionLabel(type, 'label') }}</text><text class="version-type-desc">{{ versionOptionLabel(type, 'desc') }}</text></view></view>
    <view class="version-action-row"><view class="version-save-btn" :class="{ disabled: !fullTextContent }" @tap="emit('save')"><text>{{ tt('writer.components.version.save') }}</text></view><view class="version-generate-btn" @tap="emit('generate', versionType)"><text>{{ tt('writer.components.version.generate', { label: versionLabel(versionType) }) }}</text></view></view>
  </view>

  <view class="draft-card" v-if="workspaceDrafts.length > 0">
    <view class="draft-head"><text class="draft-head-title">{{ tt('writer.components.version.history', { count: workspaceDrafts.length }) }}</text><text class="draft-clear-btn" @tap="emit('clear')">{{ tt('writer.components.version.clear') }}</text></view>
    <view class="draft-list">
      <view v-for="draft in workspaceDrafts" :key="draft.id" class="draft-item" :class="{ active: currentDraftId === draft.id }" @tap="emit('load', draft)">
        <view class="draft-item-info"><text class="draft-item-title">{{ draft.title }}</text><text class="draft-item-meta">{{ tt('writer.components.version.round', { round: draft.round || 1 }) }} · {{ getRoundLabel(draft) }} · {{ versionLabel(draft.versionType) }} · {{ draft.time }} · {{ tt('writer.components.version.wordCount', { count: draft.wordCount }) }}</text><text v-if="draft.basedOnVersionId" class="draft-item-parent">{{ tt('writer.components.version.parent', { id: draft.basedOnVersionId }) }}</text><text v-if="draft.parentVersionPruned" class="draft-item-parent">{{ tt('writer.components.version.pruned') }}</text><text v-if="draft.changedBlockIds && draft.changedBlockIds.length" class="draft-item-parent">{{ tt('writer.components.version.changed', { count: draft.changedBlockIds.length }) }}</text></view>
        <view class="draft-item-actions"><text class="draft-branch-btn" @tap.stop="emit('branch', draft)">{{ tt('writer.components.version.branch') }}</text><text class="draft-compare-btn" @tap.stop="emit('compare', draft)">{{ tt('writer.components.version.compare') }}</text><text class="draft-del-btn" @tap.stop="emit('delete', draft.id)">✕</text></view>
      </view>
    </view>
  </view>

  <view class="compare-card" v-if="compareOpen && compareDraft">
    <view class="compare-head"><view><text class="compare-title">{{ tt('writer.components.version.compareTitle') }}</text><text class="compare-sub">{{ tt('writer.components.version.compareSub', { round: compareDraft.round || 1, time: compareDraft.time }) }}</text></view><text class="compare-close" @tap="emit('close-compare')">✕</text></view>
    <view class="compare-stats"><text class="compare-stat">{{ tt('writer.components.version.currentDraft', { count: currentCompareStats.length }) }}</text><text class="compare-stat">{{ tt('writer.components.version.historyDraft', { count: compareHistoryLength }) }}</text><text class="compare-stat">{{ tt('writer.components.version.added', { count: compareDiff.current.filter(item => item.kind === 'added').length }) }}</text><text class="compare-stat">{{ tt('writer.components.version.deleted', { count: compareDiff.history.filter(item => item.kind === 'deleted').length }) }}</text><text class="compare-stat">{{ tt('writer.components.version.rewritten', { count: compareDiff.current.filter(item => item.kind === 'rewritten').length }) }}</text><text class="compare-stat">{{ tt('writer.components.version.moved', { count: compareDiff.current.filter(item => item.kind === 'moved').length }) }}</text><text class="compare-stat" :class="currentCompareStats.delta >= 0 ? 'compare-up' : 'compare-down'">{{ tt('writer.components.version.delta', { value: (currentCompareStats.delta >= 0 ? '+' : '') + currentCompareStats.delta }) }}</text></view>
    <view class="compare-columns">
      <view class="compare-column"><text class="compare-column-title">{{ tt('writer.components.version.current') }}</text><text class="compare-column-meta">{{ tt('writer.components.version.paragraphs', { count: currentCompareStats.paragraphs }) }}</text><scroll-view class="compare-content" scroll-y><view v-for="(item, index) in compareDiff.current" :key="`current_diff_${index}`" class="diff-paragraph" :class="'diff-' + item.kind"><text>{{ item.text }}</text><text v-if="item.kind !== 'same'" class="diff-reason">{{ tt('writer.components.version.reason', { reason: item.reasonText }) }}</text><text v-if="item.auditIssueIds && item.auditIssueIds.length" class="diff-issue">{{ tt('writer.components.version.issues', { ids: item.auditIssueIds.join('、') }) }}</text><text v-if="item.meaningRisk" class="diff-warning">{{ item.warning }}</text></view></scroll-view></view>
      <view class="compare-column history"><text class="compare-column-title">{{ tt('writer.components.version.historyVersion') }}</text><text class="compare-column-meta">{{ tt('writer.components.version.currentDraft', { count: compareHistoryLength }) }}</text><scroll-view class="compare-content" scroll-y><view v-for="(item, index) in compareDiff.history" :key="`history_diff_${index}`" class="diff-paragraph" :class="'diff-' + item.kind"><text>{{ item.text }}</text><text v-if="item.kind !== 'same'" class="diff-reason">{{ tt('writer.components.version.reason', { reason: item.reasonText }) }}</text><text v-if="item.auditIssueIds && item.auditIssueIds.length" class="diff-issue">{{ tt('writer.components.version.issues', { ids: item.auditIssueIds.join('、') }) }}</text><text v-if="item.meaningRisk" class="diff-warning">{{ item.warning }}</text></view></scroll-view></view>
    </view>
    <view class="compare-actions"><view class="compare-restore-btn" @tap="emit('restore')"><text>{{ tt('writer.components.version.restore') }}</text></view><view class="compare-dismiss-btn" @tap="emit('close-compare')"><text>{{ tt('writer.components.version.close') }}</text></view></view>
  </view>
</template>

<script setup>
import { toRefs } from 'vue'
import { useShopI18n } from '../../common_th_user/shop-i18n.js'

const { tt } = useShopI18n()

const props = defineProps({ currentDraftId: { type: String, default: '' }, versionType: { type: String, default: 'original' }, versionTypeOptions: { type: Array, default: () => [] }, fullTextContent: { type: String, default: '' }, workspaceDrafts: { type: Array, default: () => [] }, compareOpen: { type: Boolean, default: false }, compareDraft: { type: Object, default: null }, compareHistoryLength: { type: Number, default: 0 }, currentCompareStats: { type: Object, default: () => ({ length: 0, paragraphs: 0, delta: 0 }) }, compareDiff: { type: Object, default: () => ({ current: [], history: [] }) } })
const emit = defineEmits(['update:version-type', 'save', 'generate', 'clear', 'load', 'branch', 'compare', 'delete', 'close-compare', 'restore'])
function versionLabel(key) { return tt(`writer.components.version.types.${key || 'original'}.label`) }
function versionOptionLabel(option, field) { return tt(`writer.components.version.types.${option.key}.${field}`) }
function getRoundLabel(draft) {
  if (!draft) return tt('writer.components.version.initial')
  const round = draft.round || 1
  const localized = tt(`writer.components.version.rounds.${round}`)
  if (localized && !localized.startsWith('writer.')) return localized
  const roundMap = {
    '初稿': '1',
    '结构优化': '2',
    '观点增强': '3',
    '语言润色': '4',
    '平台适配': '5',
    '发布检查': '6'
  }
  if (draft.roundLabel && roundMap[draft.roundLabel]) {
    const locFromLabel = tt(`writer.components.version.rounds.${roundMap[draft.roundLabel]}`)
    if (locFromLabel && !locFromLabel.startsWith('writer.')) return locFromLabel
  }
  return draft.roundLabel || tt('writer.components.version.initial')
}
const { currentDraftId, versionType, versionTypeOptions, fullTextContent, workspaceDrafts, compareOpen, compareDraft, compareHistoryLength, currentCompareStats, compareDiff } = toRefs(props)
</script>

<style scoped>
.version-manager-card, .draft-card, .compare-card { background: #FFFFFF; border-radius: 20px; padding: 26rpx 28rpx; box-shadow: 0 2px 16px rgba(0, 0, 0, 0.04); }
.version-manager-card { border: 1px solid #EAEAE5;  box-sizing: border-box; width: 100%; max-width: 100%; }
.version-manager-head, .draft-head, .compare-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16rpx; }
.version-manager-title, .compare-title { display: block; color: #1A1A1A; font-size: 26rpx; font-weight: 800; }
.version-manager-sub, .compare-sub, .compare-column-meta { display: block; margin-top: 6rpx; color: #999999; font-size: 19rpx; }
.version-current-label { flex-shrink: 0; padding: 6rpx 12rpx; border-radius: 100rpx; background: #F0F7D8; color: #5E7E00; font-size: 19rpx; font-weight: 700; }
.version-type-list { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10rpx; margin-top: 20rpx; }
.version-type-item { display: flex; flex-direction: column; padding: 14rpx; border: 2rpx solid #E8E8E2; border-radius: 10rpx; background: #FAFAF7; }
.version-type-item.active { border-color: #9DBD2B; background: #F5F9E7; }
.version-type-label { color: #333333; font-size: 22rpx; font-weight: 700; }
.version-type-desc { margin-top: 5rpx; color: #999999; font-size: 19rpx; line-height: 1.4; }
.version-action-row, .compare-actions { display: flex; gap: 10rpx; margin-top: 18rpx; }
.version-save-btn, .version-generate-btn { flex: 1; padding: 15rpx 8rpx; border-radius: 10rpx; text-align: center; font-size: 21rpx; font-weight: 700; }
.version-save-btn { background: #1A1A1A; color: #C8FF3E; } .version-save-btn.disabled { opacity: .45; } .version-generate-btn { background: #F0F7D8; color: #5E7E00; }
.draft-card, .compare-card { margin-top: 20rpx; } .draft-head { align-items: center; margin-bottom: 16rpx; }
.draft-head-title { font-size: 24rpx; font-weight: 700; color: #333333; } .draft-clear-btn { font-size: 20rpx; color: #AAAAAA; cursor: pointer; }
.draft-list { display: flex; flex-direction: column; gap: 10rpx; max-height: 400rpx; overflow-y: auto; }
.draft-item { display: flex; align-items: center; justify-content: space-between; background: #F9F9F7; border-radius: 10px; padding: 12rpx 16rpx; cursor: pointer; border: 1px solid transparent; }
.draft-item.active { border-color: #1A1A1A; background: #FFFFFF; } .draft-item-info { flex: 1; min-width: 0; } .draft-item-title { font-size: 22rpx; font-weight: 600; color: #222222; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .draft-item-meta, .draft-item-parent { display: block; font-size: 18rpx; color: #999999; line-height: 1.4; } .draft-item-parent { color: #80926A; }
.draft-item-actions { display: flex; align-items: center; gap: 6rpx; } .draft-branch-btn, .draft-compare-btn { padding: 4rpx 8rpx; border-radius: 6rpx; color: #5A788B; font-size: 18rpx; font-weight: 700; } .draft-branch-btn { background: #F0F7D8; color: #5E7E00; } .draft-compare-btn { background: #EEF5E7; } .draft-del-btn { font-size: 20rpx; color: #CCCCCC; padding: 0 8rpx; }
.compare-card { border: 1px solid #E2E8DD; } .compare-head { margin-bottom: 0; } .compare-close { color: #AAAAAA; font-size: 22rpx; } .compare-stats { display: flex; flex-wrap: wrap; gap: 8rpx; margin-top: 18rpx; } .compare-stat { padding: 7rpx 10rpx; border-radius: 8rpx; background: #F5F5F0; color: #666666; font-size: 19rpx; } .compare-up { color: #2E8B57; } .compare-down { color: #C0392B; }
.compare-columns { display: grid; grid-template-columns: 1fr 1fr; gap: 12rpx; margin-top: 16rpx; } .compare-column { min-width: 0; padding: 14rpx; border-radius: 10rpx; background: #F8FBF5; } .compare-column.history { background: #FAFAF8; } .compare-column-title { display: block; color: #333333; font-size: 21rpx; font-weight: 800; } .compare-content { height: 300rpx; margin-top: 12rpx; padding: 12rpx; box-sizing: border-box; border-radius: 8rpx; background: #FFFFFF; color: #555555; font-size: 20rpx; line-height: 1.6; } .diff-paragraph { display: block; margin-bottom: 12rpx; padding: 8rpx; border-radius: 6rpx; } .diff-added { background: #EAF7D6; color: #446600; } .diff-deleted { background: #FCE5E5; color: #9A3C3C; text-decoration: line-through; } .diff-rewritten { background: #FFF4D6; color: #805D00; }
.diff-reason, .diff-issue, .diff-warning { display: block; margin-top: 6rpx; font-size: 16rpx; line-height: 1.45; text-decoration: none; } .diff-reason { color: #6B765F; } .diff-issue { color: #92734B; } .diff-warning { color: #B64D45; font-weight: 700; } .diff-moved { background: #E9F1FF; color: #385A8A; }
.compare-restore-btn, .compare-dismiss-btn { padding: 10rpx 14rpx; border-radius: 8rpx; cursor: pointer; } .compare-restore-btn { background: #1A1A1A; } .compare-restore-btn text { color: #C8FF3E; font-size: 20rpx; font-weight: 700; } .compare-dismiss-btn { background: #F5F5F0; } .compare-dismiss-btn text { color: #5A788B; font-size: 20rpx; font-weight: 700; }
@media screen and (max-width: 750px) {
  .version-manager-card, .draft-card, .compare-card { padding: 20rpx; border-radius: 14rpx; }
  .version-type-list { grid-template-columns: 1fr; }
  .version-action-row, .compare-actions { flex-direction: column; }
  .compare-columns { grid-template-columns: 1fr; }
  .draft-item { align-items: flex-start; }
  .draft-item-actions { flex-wrap: wrap; justify-content: flex-end; }
}
</style>
