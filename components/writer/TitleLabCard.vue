<template>
  <view v-if="open" class="title-lab-card">
    <view class="title-lab-head">
      <view class="title-lab-heading">
        <text class="title-lab-title">🧪 {{ tt('writer.titleLab.title') }}</text>
        <text class="title-lab-subtitle">{{ tt('writer.titleLab.subtitle') }}</text>
      </view>
      <text class="title-lab-close" @tap="emit('close')">✕</text>
    </view>

    <view class="title-lab-notice">
      <text class="title-lab-notice-title">{{ tt('writer.titleLab.offlineRule') }}</text>
      <text class="title-lab-notice-text">{{ tt('writer.titleLab.disclaimer') }}</text>
    </view>

    <view class="title-lab-tabs">
      <view class="title-lab-tab" :class="{ active: tab === 'titles' }" @tap="emit('update:tab', 'titles')">
        <text>{{ tt('writer.titleLab.titlesTab') }}（{{ titles.length }}）</text>
      </view>
      <view class="title-lab-tab" :class="{ active: tab === 'openings' }" @tap="emit('update:tab', 'openings')">
        <text>{{ tt('writer.titleLab.openingsTab') }}（{{ openings.length }}）</text>
      </view>
    </view>

    <view v-if="generating" class="title-lab-loading">{{ tt('writer.titleLab.generating') }}</view>
    <view v-else-if="currentCandidates.length === 0" class="title-lab-empty">{{ tt('writer.titleLab.empty') }}</view>
    <view v-else class="title-lab-list">
      <view v-for="candidate in currentCandidates" :key="candidate.id" class="title-lab-item">
        <view class="title-lab-item-head">
          <view class="title-lab-label-wrap">
            <text class="title-lab-category">{{ categoryLabel(candidate) }}</text>
            <text class="title-lab-score">{{ scoreLabel(candidate.score) }}</text>
          </view>
          <text class="title-lab-expand" @tap="toggleDetails(candidate.id)">{{ expandedIds.includes(candidate.id) ? tt('writer.titleLab.collapse') : tt('writer.titleLab.details') }}</text>
        </view>
        <text class="title-lab-candidate-text">{{ candidate.text }}</text>
        <view v-if="expandedIds.includes(candidate.id)" class="title-lab-details">
          <view v-for="dimension in candidate.dimensions" :key="dimension.key" class="title-lab-dimension">
            <view class="title-lab-dimension-head">
              <text class="title-lab-dimension-label">{{ dimensionLabel(dimension.key) }}</text>
              <text class="title-lab-dimension-score">{{ dimension.score === null ? tt('writer.titleLab.pendingBody') : dimension.score }}</text>
            </view>
            <view v-if="dimension.score !== null" class="title-lab-bar-bg">
              <view class="title-lab-bar-fill" :style="{ width: dimension.score + '%' }"></view>
            </view>
            <text v-if="dimension.reasons && dimension.reasons.length" class="title-lab-reason">{{ reasonText(dimension) }}</text>
            <text v-else class="title-lab-reason neutral">{{ tt('writer.titleLab.noPenalty') }}</text>
          </view>
        </view>
        <view class="title-lab-apply-row">
          <view class="title-lab-apply-btn" @tap="emit('apply', candidate)">
            <text>{{ tab === 'titles' ? tt('writer.titleLab.applyTitle') : tt('writer.titleLab.applyOpening') }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useShopI18n } from '../../common_th_user/shop-i18n.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  tab: { type: String, default: 'titles' },
  titles: { type: Array, default: () => [] },
  openings: { type: Array, default: () => [] },
  generating: { type: Boolean, default: false }
})

const emit = defineEmits(['update:tab', 'apply', 'close'])
const { tt, currentLocale } = useShopI18n()
const expandedIds = ref([])
const currentCandidates = computed(() => props.tab === 'openings' ? props.openings : props.titles)

function toggleDetails(id) {
  expandedIds.value = expandedIds.value.includes(id)
    ? expandedIds.value.filter(item => item !== id)
    : [...expandedIds.value, id]
}

function categoryLabel(candidate) {
  const prefix = candidate.type === 'opening' ? 'opening' : 'category'
  return tt(`writer.titleLab.${prefix}.${candidate.category}`)
}

function dimensionLabel(key) {
  return tt(`writer.titleLab.dimension.${key}`)
}

function scoreLabel(score) {
  return score === null || score === undefined ? tt('writer.titleLab.pendingBody') : `${score} ${tt('writer.titleLab.points')}`
}

const reasonKeyMap = {
  '文本过短，主题信息不足': 'tooShort',
  '文本偏长，核心信息不够集中': 'tooLong',
  '没有直接呈现主题关键词': 'missingTopic',
  '信息连接过密，建议减少并列表达': 'denseList',
  '缺少问题、场景、数字或明确承诺等开场信号': 'missingHook',
  '依赖强刺激词，吸引力可能以牺牲可信度为代价': 'strongStimulus',
  '未提供明确主题关键词，按文本结构给出基础分': 'noTopic',
  '未命中主题关键词': 'noKeywordMatch',
  '标题超过本地建议的短标题长度': 'titleTooLong',
  '开头占用平台篇幅较多，建议发布前人工压缩': 'openingTooLong',
  '命中绝对化、保证性或强承诺表达，建议人工复核': 'riskWords',
  '连续感叹号可能放大营销语气': 'repeatedExclamation',
  '待正文：生成正文后再计算候选与正文的关键词关联度': 'bodyPending',
  '候选词与正文关键词没有明显重合': 'noBodyMatch',
  '仅有少量关键词与正文重合，建议人工确认语义': 'weakBodyMatch'
}

function reasonText(dimension) {
  const separator = currentLocale.value === 'ru' ? '; ' : '；'
  return dimension.reasons.map(reason => {
    const exactKey = reasonKeyMap[reason]
    if (exactKey) return tt(`writer.titleLab.reason.${exactKey}`)
    const keywordMatch = reason.match(/^命中 (\d+)\/(\d+) 个主题关键词$/)
    if (keywordMatch) return tt('writer.titleLab.reason.keywordMatch', { matched: keywordMatch[1], total: keywordMatch[2] })
    const platformMatch = reason.match(/^超过([^本]+)本地建议长度 (\d+)$/)
    if (platformMatch) return tt('writer.titleLab.reason.platformTooLong', { platform: tt(`writer.options.platform.${platformMatch[1]}`), limit: platformMatch[2] })
    return reason
  }).join(separator)
}
</script>

<style scoped>
.title-lab-card { margin-bottom: 24rpx; padding: 26rpx 28rpx; border: 1px solid #E6EAD7; border-radius: 18rpx; background: #FFFFFF; box-shadow: 0 2rpx 14rpx rgba(40, 50, 20, .05);  box-sizing: border-box; width: 100%; max-width: 100%; }
.title-lab-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 18rpx; }
.title-lab-heading { min-width: 0; }
.title-lab-title { display: block; color: #20251A; font-size: 27rpx; font-weight: 800; }
.title-lab-subtitle { display: block; margin-top: 8rpx; color: #888E7A; font-size: 20rpx; line-height: 1.5; }
.title-lab-close { flex-shrink: 0; padding: 4rpx 8rpx; color: #999999; font-size: 22rpx; }
.title-lab-notice { margin-top: 18rpx; padding: 16rpx 18rpx; border-radius: 10rpx; background: #F5F9E8; }
.title-lab-notice-title, .title-lab-notice-text { display: block; }
.title-lab-notice-title { color: #557000; font-size: 21rpx; font-weight: 800; }
.title-lab-notice-text { margin-top: 6rpx; color: #68703F; font-size: 19rpx; line-height: 1.5; }
.title-lab-tabs { display: flex; gap: 10rpx; margin-top: 20rpx; }
.title-lab-tab { flex: 1; padding: 13rpx 10rpx; border: 2rpx solid #E5E8DC; border-radius: 9rpx; background: #FAFBF7; color: #68705A; font-size: 21rpx; text-align: center; }
.title-lab-tab.active { border-color: #A8C83E; background: #F1F8D9; color: #506900; font-weight: 800; }
.title-lab-loading, .title-lab-empty { padding: 32rpx 12rpx; color: #8B9180; font-size: 21rpx; text-align: center; }
.title-lab-list { display: flex; flex-direction: column; gap: 12rpx; margin-top: 16rpx; }
.title-lab-item { padding: 18rpx; border: 2rpx solid #ECEFE5; border-radius: 12rpx; background: #FCFCF9; }
.title-lab-item-head, .title-lab-dimension-head { display: flex; align-items: center; justify-content: space-between; gap: 12rpx; }
.title-lab-label-wrap { display: flex; align-items: center; gap: 10rpx; min-width: 0; }
.title-lab-category { padding: 4rpx 9rpx; border-radius: 6rpx; background: #EAF3D0; color: #5D7600; font-size: 19rpx; font-weight: 800; }
.title-lab-score { color: #66754D; font-size: 20rpx; font-weight: 800; }
.title-lab-expand { flex-shrink: 0; color: #687F29; font-size: 19rpx; }
.title-lab-candidate-text { display: block; margin-top: 14rpx; color: #30352B; font-size: 23rpx; line-height: 1.55; }
.title-lab-details { margin-top: 16rpx; padding: 14rpx; border-radius: 9rpx; background: #F3F5ED; }
.title-lab-dimension { padding: 10rpx 0; border-bottom: 1px solid #E3E7D8; }
.title-lab-dimension:last-child { border-bottom: 0; }
.title-lab-dimension-label, .title-lab-dimension-score { color: #626B53; font-size: 19rpx; }
.title-lab-dimension-score { color: #526A12; font-weight: 800; }
.title-lab-bar-bg { height: 8rpx; margin-top: 8rpx; overflow: hidden; border-radius: 8rpx; background: #DDE4CB; }
.title-lab-bar-fill { height: 100%; border-radius: 8rpx; background: #9DBC2D; }
.title-lab-reason { display: block; margin-top: 7rpx; color: #93713B; font-size: 18rpx; line-height: 1.45; }
.title-lab-reason.neutral { color: #89907D; }
.title-lab-apply-row { display: flex; justify-content: flex-end; margin-top: 15rpx; }
.title-lab-apply-btn { padding: 10rpx 15rpx; border-radius: 8rpx; background: #1B2017; color: #C8FF3E; font-size: 20rpx; font-weight: 800; }
@media screen and (max-width: 680px) {
  .title-lab-item-head { align-items: flex-start; }
  .title-lab-candidate-text { font-size: 22rpx; }
  .title-lab-apply-row { justify-content: stretch; }
  .title-lab-apply-btn { flex: 1; text-align: center; }
}
</style>
