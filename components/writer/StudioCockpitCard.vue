<template>
  <view class="studio-cockpit">
    <view class="studio-head">
      <view class="studio-head-copy">
        <text class="studio-kicker">FLOWWRITE STUDIO</text>
        <text class="studio-title">{{ tt('writer.studio.cockpitTitle') }}</text>
        <text class="studio-sub">{{ tt('writer.studio.cockpitSub') }}</text>
      </view>
      <view class="studio-engine" :class="engineReady ? 'ready' : 'warn'">
        <text class="studio-engine-dot">●</text>
        <text class="studio-engine-text">{{ engineLabel }}</text>
      </view>
    </view>

    <view class="studio-stats">
      <view v-for="item in statItems" :key="item.key" class="studio-stat">
        <text class="studio-stat-num">{{ item.value }}</text>
        <text class="studio-stat-label">{{ item.label }}</text>
      </view>
    </view>

    <view class="studio-stats studio-stats-extra">
      <view v-for="item in extraStatItems" :key="item.key" class="studio-stat">
        <text class="studio-stat-num">{{ item.value }}</text>
        <text class="studio-stat-label">{{ item.label }}</text>
      </view>
    </view>

    <view class="studio-caps">
      <view v-for="cap in capabilityList" :key="cap.key" class="studio-cap" @tap="emit('capability', cap.key)">
        <text class="studio-cap-icon">{{ cap.icon }}</text>
        <text class="studio-cap-title">{{ tt(`writer.studio.caps.${cap.key}.title`) }}</text>
        <text class="studio-cap-desc">{{ tt(`writer.studio.caps.${cap.key}.desc`) }}</text>
      </view>
    </view>

    <view class="studio-scene">
      <view class="studio-scene-top">
        <text class="studio-scene-kicker">{{ tt('writer.studio.sceneBriefTitle') }}</text>
        <text class="studio-scene-name">{{ sceneIcon }} {{ sceneName }}</text>
      </view>
      <view class="studio-scene-grid">
        <view class="studio-scene-cell">
          <text class="studio-scene-label">{{ tt('writer.studio.sceneAudience') }}</text>
          <text class="studio-scene-text">{{ tt(`writer.studio.scenes.${sceneKey}.audience`) }}</text>
        </view>
        <view class="studio-scene-cell">
          <text class="studio-scene-label">{{ tt('writer.studio.sceneStructure') }}</text>
          <text class="studio-scene-text">{{ tt(`writer.studio.scenes.${sceneKey}.structure`) }}</text>
        </view>
        <view class="studio-scene-cell">
          <text class="studio-scene-label">{{ tt('writer.studio.sceneDeliverable') }}</text>
          <text class="studio-scene-text">{{ tt(`writer.studio.scenes.${sceneKey}.deliverable`) }}</text>
        </view>
      </view>
    </view>

    <view class="studio-recent">
      <view class="studio-recent-head">
        <text class="studio-recent-title">{{ tt('writer.studio.recentTitle') }}</text>
        <text class="studio-recent-note">{{ tt('writer.studio.recentNote') }}</text>
      </view>
      <view v-if="recentDrafts.length" class="studio-recent-list">
        <view v-for="draft in recentDrafts" :key="draft.id" class="studio-recent-item" @tap="emit('open-draft', draft)">
          <view class="studio-recent-main">
            <text class="studio-recent-item-title">{{ draft.title || tt('writer.ui.defaultArticleTitle') }}</text>
            <text class="studio-recent-item-meta">{{ tt('writer.studio.recentMeta', { round: draft.round || 1, count: draft.wordCount || 0, time: draft.time || '--' }) }}</text>
          </view>
          <text class="studio-recent-open">{{ tt('writer.studio.openDraft') }}</text>
        </view>
      </view>
      <text v-else class="studio-recent-empty">{{ tt('writer.studio.recentEmpty') }}</text>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useShopI18n } from '../../common_th_user/shop-i18n.js'

const props = defineProps({
  drafts: { type: Number, default: 0 },
  ideas: { type: Number, default: 0 },
  materials: { type: Number, default: 0 },
  sources: { type: Number, default: 0 },
  words: { type: Number, default: 0 },
  streak: { type: Number, default: 0 },
  lifetime: { type: Number, default: 0 },
  todayWords: { type: Number, default: 0 },
  topSceneLabel: { type: String, default: '' },
  sceneKey: { type: String, default: 'article' },
  sceneName: { type: String, default: '' },
  sceneIcon: { type: String, default: '📝' },
  engineLabel: { type: String, default: '' },
  engineReady: { type: Boolean, default: true },
  recentDrafts: { type: Array, default: () => [] }
})

const emit = defineEmits(['capability', 'open-draft'])
const { tt } = useShopI18n()

const capabilityList = [
  { key: 'outline', icon: '🗂️' },
  { key: 'polish', icon: '✨' },
  { key: 'audit', icon: '🩺' },
  { key: 'adapt', icon: '📤' },
  { key: 'titles', icon: '🧪' },
  { key: 'quotes', icon: '✦' },
  { key: 'reader', icon: '👁' },
  { key: 'translate', icon: '🌐' }
]

const statItems = computed(() => [
  { key: 'drafts', value: props.drafts, label: tt('writer.studio.statDrafts') },
  { key: 'ideas', value: props.ideas, label: tt('writer.studio.statIdeas') },
  { key: 'materials', value: props.materials, label: tt('writer.studio.statMaterials') },
  { key: 'sources', value: props.sources, label: tt('writer.studio.statSources') },
  { key: 'words', value: props.words, label: tt('writer.studio.statWords') }
])

const extraStatItems = computed(() => [
  { key: 'streak', value: props.streak, label: tt('writer.kit.statStreak') },
  { key: 'lifetime', value: props.lifetime, label: tt('writer.kit.statLifetime') },
  { key: 'today', value: props.todayWords, label: tt('writer.kit.statToday') },
  { key: 'scene', value: props.topSceneLabel || '—', label: tt('writer.kit.statTopScene') }
])
</script>

<style scoped>
.studio-cockpit {
  margin-bottom: 24rpx;
  padding: 28rpx 32rpx;
  background: #FFFFFF;
  border: 1px solid #E8E8E2;
  border-radius: 20px;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.04);
  box-sizing: border-box;
  width: 100%;
}
.studio-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 24rpx;
}
.studio-kicker {
  display: block;
  font-size: 18rpx;
  font-weight: 800;
  letter-spacing: 2px;
  color: #7A8A3A;
  margin-bottom: 6rpx;
}
.studio-title {
  display: block;
  font-size: 30rpx;
  font-weight: 800;
  color: #1A1A1A;
}
.studio-sub {
  display: block;
  margin-top: 6rpx;
  font-size: 20rpx;
  line-height: 1.5;
  color: #888888;
}
.studio-engine {
  display: flex;
  align-items: center;
  gap: 8rpx;
  flex-shrink: 0;
  padding: 10rpx 16rpx;
  border-radius: 999rpx;
  font-size: 18rpx;
  font-weight: 700;
}
.studio-engine.ready { background: #EEF8DC; color: #5E7E00; }
.studio-engine.warn { background: #FFF4D6; color: #966B00; }
.studio-engine-dot { font-size: 16rpx; }
.studio-stats {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 12rpx;
  margin-bottom: 12rpx;
}
.studio-stats-extra {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-bottom: 22rpx;
}
.studio-stat {
  padding: 16rpx 12rpx;
  border-radius: 12px;
  background: #F7F8F2;
  text-align: center;
}
.studio-stat-num {
  display: block;
  font-size: 32rpx;
  font-weight: 800;
  color: #1A1A1A;
}
.studio-stat-label {
  display: block;
  margin-top: 4rpx;
  font-size: 18rpx;
  color: #7A8270;
}
.studio-caps {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12rpx;
  margin-bottom: 22rpx;
}
.studio-cap {
  padding: 16rpx;
  border-radius: 12px;
  border: 1px solid #ECEDE6;
  background: #FCFCFA;
  cursor: pointer;
}
.studio-cap:hover {
  border-color: #C8E08A;
  background: #F4F8E8;
}
.studio-cap-icon {
  display: block;
  font-size: 24rpx;
  margin-bottom: 6rpx;
}
.studio-cap-title {
  display: block;
  font-size: 22rpx;
  font-weight: 800;
  color: #222222;
}
.studio-cap-desc {
  display: block;
  margin-top: 4rpx;
  font-size: 18rpx;
  line-height: 1.45;
  color: #80866F;
}
.studio-scene {
  padding: 18rpx 20rpx;
  border-radius: 14px;
  background: linear-gradient(135deg, #1A1A1A 0%, #2C3218 100%);
  margin-bottom: 20rpx;
}
.studio-scene-kicker {
  display: block;
  font-size: 16rpx;
  font-weight: 700;
  letter-spacing: 1px;
  color: #C8FF3E;
}
.studio-scene-name {
  display: block;
  margin: 6rpx 0 14rpx;
  font-size: 26rpx;
  font-weight: 800;
  color: #FFFFFF;
}
.studio-scene-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12rpx;
}
.studio-scene-cell {
  padding: 12rpx;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.08);
}
.studio-scene-label {
  display: block;
  font-size: 16rpx;
  color: #C8FF3E;
  margin-bottom: 6rpx;
}
.studio-scene-text {
  display: block;
  font-size: 18rpx;
  line-height: 1.45;
  color: #F3F3EC;
}
.studio-recent-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12rpx;
  margin-bottom: 12rpx;
}
.studio-recent-title {
  font-size: 22rpx;
  font-weight: 800;
  color: #1A1A1A;
}
.studio-recent-note {
  font-size: 18rpx;
  color: #999999;
}
.studio-recent-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  padding: 14rpx 16rpx;
  border-radius: 10px;
  background: #F7F8F2;
  margin-bottom: 8rpx;
  cursor: pointer;
}
.studio-recent-item-title {
  display: block;
  font-size: 22rpx;
  font-weight: 700;
  color: #222222;
}
.studio-recent-item-meta {
  display: block;
  margin-top: 4rpx;
  font-size: 18rpx;
  color: #888888;
}
.studio-recent-open {
  flex-shrink: 0;
  font-size: 18rpx;
  font-weight: 700;
  color: #5E7E00;
}
.studio-recent-empty {
  display: block;
  padding: 16rpx;
  border-radius: 10px;
  background: #F7F8F2;
  font-size: 20rpx;
  line-height: 1.5;
  color: #80866F;
}
@media screen and (max-width: 900px) {
  .studio-stats,
  .studio-stats-extra,
  .studio-caps,
  .studio-scene-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .studio-head,
  .studio-recent-head,
  .studio-recent-item {
    flex-direction: column;
    align-items: flex-start;
  }
}
@media screen and (max-width: 680px) {
  .studio-cockpit { padding: 20rpx; border-radius: 16px; }
  .studio-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .studio-caps,
  .studio-scene-grid { grid-template-columns: 1fr; }
}
</style>
