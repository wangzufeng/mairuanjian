<template>
  <view v-if="fullTextContent || issues.length > 0 || handledIssueIds.length > 0" class="audit-center-card">
    <view class="audit-center-head" @tap="emit('update:expanded', !expanded)">
      <view class="audit-center-heading">
        <text class="audit-center-title">{{ tt('writer.components.audit.title') }}</text>
        <text class="audit-center-subtitle">{{ tt('writer.components.audit.subtitle') }}</text>
      </view>
      <view class="audit-center-head-meta">
        <text class="audit-center-count">{{ tt('writer.components.audit.count', { visible: visibleIssues.length, handled: handledIssueIds.length }) }}</text>
        <text class="audit-center-toggle">{{ expanded ? tt('writer.components.audit.collapse') : tt('writer.components.audit.expand') }}</text>
      </view>
    </view>

    <view v-if="expanded" class="audit-center-body">
      <view class="audit-center-notice">
        <text class="audit-notice-text">{{ tt('writer.components.audit.notice') }}</text>
      </view>

      <view class="audit-center-actions">
        <view class="audit-action-btn" :class="{ disabled: !canUndo }" @tap.stop="canUndo && emit('undo')">
          <text class="audit-action-text">{{ tt('writer.components.audit.undo', { count: undoCount ? `（${undoCount}）` : '' }) }}</text>
        </view>
        <view class="audit-action-btn" :class="{ disabled: !canRestore }" @tap.stop="canRestore && emit('restore-all')">
          <text class="audit-action-text">{{ tt('writer.components.audit.restore') }}</text>
        </view>
        <view class="audit-action-btn audit-action-primary" :class="{ disabled: !hasHighSuggestions || isEditMode }" @tap.stop="hasHighSuggestions && !isEditMode && emit('accept-all-high')">
          <text class="audit-action-text">{{ tt('writer.components.audit.acceptAll') }}</text>
        </view>
      </view>

      <view v-if="isEditMode" class="audit-edit-warning">
        <text class="audit-edit-warning-text">{{ tt('writer.components.audit.editWarning') }}</text>
      </view>

      <view v-if="visibleIssues.length === 0" class="audit-empty-state">
        <text class="audit-empty-title">{{ tt('writer.components.audit.emptyTitle') }}</text>
        <text class="audit-empty-desc">{{ tt('writer.components.audit.emptyDesc') }}</text>
      </view>

      <view v-for="group in issueGroups" :key="group.key" class="audit-group">
        <view class="audit-group-head">
          <text class="audit-group-title">{{ group.label }}</text>
          <text class="audit-group-count">{{ tt('writer.components.audit.items', { count: group.items.length }) }}</text>
        </view>
        <view v-for="issue in group.items" :key="issue.id" class="audit-issue">
          <view class="audit-issue-head">
            <view class="audit-issue-title-wrap">
              <text class="audit-severity" :class="'severity-' + issue.severity">{{ severityLabel(issue.severity) }}</text>
              <text class="audit-issue-title">{{ issue.title }}</text>
            </view>
            <text class="audit-basis">{{ basisLabel(issue.basis) }}</text>
          </view>
          <text class="audit-issue-detail">{{ issue.detail }}</text>
          <text v-if="issue.matchedText" class="audit-matched-text">{{ tt('writer.components.audit.matched', { text: issue.matchedText }) }}</text>

          <view v-if="previewIssueId === issue.id" class="audit-preview">
            <view class="audit-preview-column">
              <text class="audit-preview-label">{{ tt('writer.components.audit.current') }}</text>
              <text class="audit-preview-content">{{ originalText(issue) || tt('writer.components.audit.fullIssue') }}</text>
            </view>
            <view class="audit-preview-column audit-preview-suggestion">
              <text class="audit-preview-label">{{ tt('writer.components.audit.suggestion') }}</text>
              <text class="audit-preview-content">{{ issue.suggestion || tt('writer.components.audit.noSuggestion') }}</text>
            </view>
          </view>

          <view class="audit-issue-actions">
            <view class="audit-issue-btn" @tap.stop="togglePreview(issue)">
              <text class="audit-issue-btn-text">{{ previewIssueId === issue.id ? tt('writer.components.audit.collapsePreview') : tt('writer.components.audit.preview') }}</text>
            </view>
            <view class="audit-issue-btn" :class="{ disabled: !canAccept(issue) }" @tap.stop="canAccept(issue) && emit('accept', issue)">
              <text class="audit-issue-btn-text">{{ tt('writer.components.audit.accept') }}</text>
            </view>
            <view class="audit-issue-btn" @tap.stop="emit('ignore', issue)">
              <text class="audit-issue-btn-text">{{ tt('writer.components.audit.ignore') }}</text>
            </view>
            <view class="audit-issue-btn" :class="{ disabled: !issue.blockId }" @tap.stop="issue.blockId && emit('locate', issue.blockId, issue)">
              <text class="audit-issue-btn-text">{{ tt('writer.components.audit.locate') }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useShopI18n } from '../../common_th_user/shop-i18n.js'

const { tt } = useShopI18n()

const props = defineProps({
  issues: { type: Array, default: () => [] },
  articleBlocks: { type: Array, default: () => [] },
  fullTextContent: { type: String, default: '' },
  activeBlockId: { type: String, default: '' },
  isEditMode: { type: Boolean, default: false },
  expanded: { type: Boolean, default: true },
  ignoredIssueIds: { type: Array, default: () => [] },
  acceptedIssueIds: { type: Array, default: () => [] },
  canUndo: { type: Boolean, default: false },
  canRestore: { type: Boolean, default: false },
  undoCount: { type: Number, default: 0 }
})

const emit = defineEmits(['update:expanded', 'accept', 'ignore', 'locate', 'undo', 'restore-all', 'accept-all-high'])
const previewIssueId = ref('')

const handledIssueIds = computed(() => Array.from(new Set([
  ...props.ignoredIssueIds,
  ...props.acceptedIssueIds
])))

const visibleIssues = computed(() => {
  const handled = new Set(handledIssueIds.value)
  return props.issues.filter(issue => issue && !handled.has(issue.id))
})

const issueGroups = computed(() => {
  const groups = [
    { key: 'high', label: tt('writer.components.audit.high'), items: [] },
    { key: 'medium', label: tt('writer.components.audit.medium'), items: [] },
    { key: 'low', label: tt('writer.components.audit.low'), items: [] }
  ]
  visibleIssues.value.forEach(issue => {
    const group = groups.find(item => item.key === issue.severity) || groups[2]
    group.items.push(issue)
  })
  return groups.filter(group => group.items.length > 0)
})

const hasHighSuggestions = computed(() => visibleIssues.value.some(issue => issue.severity === 'high' && canAccept(issue)))

function severityLabel(severity) {
  return severity === 'high' ? tt('writer.components.audit.highLabel') : (severity === 'low' ? tt('writer.components.audit.lowLabel') : tt('writer.components.audit.mediumLabel'))
}

function basisLabel(basis) {
  return basis === 'model' ? tt('writer.components.audit.model') : tt('writer.components.audit.local')
}

function originalText(issue) {
  if (issue.blockId) {
    const block = props.articleBlocks.find(item => item && item.id === issue.blockId)
    return block ? block.text : issue.matchedText
  }
  return props.fullTextContent
}

function canAccept(issue) {
  return Boolean(issue && issue.suggestion && !props.isEditMode && (issue.blockId || props.fullTextContent))
}

function togglePreview(issue) {
  previewIssueId.value = previewIssueId.value === issue.id ? '' : issue.id
}
</script>

<style scoped>
.audit-center-card { margin-bottom: 24rpx; padding: 26rpx 28rpx; background: #FFFFFF; border-radius: 16rpx; box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);  box-sizing: border-box; width: 100%; max-width: 100%; }
.audit-center-head { display: flex; align-items: center; justify-content: space-between; gap: 18rpx; cursor: pointer; }
.audit-center-heading { min-width: 0; }
.audit-center-title { display: block; color: #1A1A1A; font-size: 27rpx; font-weight: 800; }
.audit-center-subtitle { display: block; margin-top: 8rpx; color: #999999; font-size: 21rpx; line-height: 1.45; }
.audit-center-head-meta { display: flex; align-items: center; flex-shrink: 0; gap: 14rpx; }
.audit-center-count, .audit-center-toggle { color: #687A00; font-size: 20rpx; }
.audit-center-toggle { color: #666666; }
.audit-center-body { margin-top: 24rpx; padding-top: 22rpx; border-top: 2rpx solid #F0F0EC; }
.audit-center-notice, .audit-edit-warning { padding: 16rpx 18rpx; border-radius: 10rpx; background: #F7F8F2; }
.audit-notice-text, .audit-edit-warning-text { color: #68703F; font-size: 20rpx; line-height: 1.55; }
.audit-edit-warning { margin-top: 16rpx; background: #FFF8E8; }
.audit-edit-warning-text { color: #936200; }
.audit-center-actions { display: flex; flex-wrap: wrap; gap: 10rpx; margin: 18rpx 0 22rpx; }
.audit-action-btn, .audit-issue-btn { padding: 11rpx 16rpx; border: 2rpx solid #E1E4D6; border-radius: 9rpx; background: #FFFFFF; }
.audit-action-primary { border-color: #B8D64A; background: #F3F9D8; }
.audit-action-btn.disabled, .audit-issue-btn.disabled { opacity: .45; }
.audit-action-text, .audit-issue-btn-text { color: #536E00; font-size: 20rpx; font-weight: 700; }
.audit-issue-btn-text { color: #5D6A4A; font-weight: 600; }
.audit-empty-state { padding: 30rpx 16rpx; text-align: center; }
.audit-empty-title, .audit-empty-desc { display: block; }
.audit-empty-title { color: #526600; font-size: 23rpx; font-weight: 700; }
.audit-empty-desc { margin-top: 8rpx; color: #999999; font-size: 20rpx; }
.audit-group { margin-top: 22rpx; }
.audit-group-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10rpx; }
.audit-group-title { color: #333333; font-size: 23rpx; font-weight: 800; }
.audit-group-count { color: #999999; font-size: 20rpx; }
.audit-issue { margin-top: 10rpx; padding: 18rpx; border: 2rpx solid #ECEDE6; border-radius: 12rpx; background: #FCFCF9; }
.audit-issue-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12rpx; }
.audit-issue-title-wrap { display: flex; align-items: flex-start; min-width: 0; gap: 8rpx; }
.audit-severity { flex-shrink: 0; padding: 3rpx 8rpx; border-radius: 6rpx; font-size: 18rpx; font-weight: 800; }
.severity-high { background: #FFE6E1; color: #B13B2E; }
.severity-medium { background: #FFF0D6; color: #986300; }
.severity-low { background: #EAF2D4; color: #5E7E00; }
.audit-issue-title { color: #333333; font-size: 22rpx; font-weight: 700; line-height: 1.45; }
.audit-basis { flex-shrink: 0; color: #999999; font-size: 18rpx; }
.audit-issue-detail, .audit-matched-text { display: block; margin-top: 10rpx; color: #777777; font-size: 20rpx; line-height: 1.55; }
.audit-matched-text { color: #8A713F; }
.audit-preview { display: flex; gap: 12rpx; margin-top: 14rpx; }
.audit-preview-column { flex: 1; min-width: 0; padding: 14rpx; border-radius: 9rpx; background: #F1F2EC; }
.audit-preview-suggestion { background: #F1F7DD; }
.audit-preview-label, .audit-preview-content { display: block; }
.audit-preview-label { color: #69704D; font-size: 19rpx; font-weight: 700; }
.audit-preview-content { margin-top: 8rpx; color: #4D4D4D; font-size: 20rpx; line-height: 1.55; word-break: break-all; }
.audit-issue-actions { display: flex; flex-wrap: wrap; gap: 8rpx; margin-top: 14rpx; }
@media screen and (max-width: 680px) {
  .audit-center-card { padding: 20rpx; border-radius: 14rpx; }
  .audit-center-head { align-items: flex-start; flex-direction: column; }
  .audit-center-head-meta { width: 100%; justify-content: space-between; }
  .audit-preview { flex-direction: column; }
  .audit-actions { flex-wrap: wrap; }
}
</style>
