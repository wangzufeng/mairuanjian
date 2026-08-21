<template>
  <view class="content-calendar-card">
    <view class="content-calendar-head" @tap="emit('update:open', !open)">
      <view class="content-calendar-heading">
        <text class="content-calendar-title">{{ tt('writer.components.calendar.title') }}</text>
        <text class="content-calendar-sub">{{ tt('writer.components.calendar.subtitle') }}</text>
      </view>
      <text class="brief-toggle">{{ open ? tt('writer.ui.collapse') + ' ▲' : tt('writer.ui.expand') + ' ▼' }}</text>
    </view>
    <view v-if="open" class="content-calendar-body">
      <input class="calendar-input" :value="ideaDraft.title" :placeholder="tt('writer.components.calendar.titlePlaceholder')" @input="updateDraft('title', $event)" />
      <textarea class="calendar-topic-input" :value="ideaDraft.topic" maxlength="150" :placeholder="tt('writer.components.calendar.topicPlaceholder')" @input="updateDraft('topic', $event)" />
      <view class="calendar-input-row">
        <input class="calendar-input compact" type="date" :value="ideaDraft.plannedDate" :placeholder="tt('writer.components.calendar.datePlaceholder') || 'YYYY-MM-DD'" @input="updateDraft('plannedDate', $event)" />
        <view class="calendar-status-options">
          <view v-for="status in ideaStatuses" :key="status.key" class="calendar-status-pill" :class="{ active: ideaDraft.status === status.key }" @tap="updateDraft('status', status.key)"><text>{{ statusLabel(status) }}</text></view>
        </view>
      </view>
      <view class="calendar-platform-options">
        <view v-for="platform in writingPlatforms" :key="platform.key" class="calendar-platform-pill" :class="{ active: ideaDraft.platformKey === platform.key }" @tap="updateDraft('platformKey', platform.key)"><text>{{ platform.icon }} {{ platformLabel(platform) }}</text></view>
      </view>
      <input class="calendar-input" :value="ideaDraft.notes" :placeholder="tt('writer.components.calendar.notesPlaceholder')" @input="updateDraft('notes', $event)" />
      <view class="calendar-save-btn" @tap="emit('save')"><text>{{ tt('writer.components.calendar.save') }}</text></view>
      <view class="calendar-filter-row">
        <text class="calendar-filter-label">{{ tt('writer.components.calendar.filter') }}</text>
        <text class="calendar-filter-pill" :class="{ active: statusFilter === 'all' }" @tap="emit('update:status-filter', 'all')">{{ tt('writer.components.calendar.all') }}</text>
        <text v-for="status in ideaStatuses" :key="status.key" class="calendar-filter-pill" :class="{ active: statusFilter === status.key }" @tap="emit('update:status-filter', status.key)">{{ statusLabel(status) }}</text>
      </view>
      <view v-if="filteredIdeas.length" class="calendar-idea-list">
        <view v-for="idea in filteredIdeas" :key="idea.id" class="calendar-idea-item" :class="{ active: activeIdeaId === idea.id }" @tap="emit('select-idea', idea)">
          <view class="calendar-idea-main"><text class="calendar-idea-title">{{ idea.title || idea.topic }}</text><text class="calendar-idea-meta">{{ getStatusLabel(idea.status) }} · {{ idea.plannedDate || tt('writer.components.calendar.notScheduled') }} · {{ getPlatformLabel(idea.platformKey) }}</text></view>
          <text class="calendar-delete" @tap.stop="emit('delete', idea.id)">{{ tt('writer.components.calendar.delete') }}</text>
        </view>
      </view>
      <text v-else class="calendar-empty">{{ tt('writer.components.calendar.empty') }}</text>
    </view>
  </view>
</template>

<script setup>
import { toRefs } from 'vue'
import { useShopI18n } from '../../common_th_user/shop-i18n.js'

const { tt } = useShopI18n()

const props = defineProps({
  open: { type: Boolean, default: true },
  ideaDraft: { type: Object, default: () => ({}) },
  ideaStatuses: { type: Array, default: () => [] },
  writingPlatforms: { type: Array, default: () => [] },
  filteredIdeas: { type: Array, default: () => [] },
  activeIdeaId: { type: String, default: '' },
  statusFilter: { type: String, default: 'all' }
})
const emit = defineEmits(['update:open', 'update:idea-draft', 'update:status-filter', 'save', 'select-idea', 'delete'])
function valueOf(event) { return event?.detail?.value ?? event?.target?.value ?? event }
function updateDraft(key, event) { emit('update:idea-draft', { ...props.ideaDraft, [key]: valueOf(event) }) }
function statusLabel(status) { return tt(`writer.options.status.${status.key}`) }
function platformLabel(platform) { return tt(`writer.options.platform.${platform.key}`) }
function getStatusLabel(key) { return key ? tt(`writer.options.status.${key}`) : tt('writer.components.calendar.inspiration') }
function getPlatformLabel(key) { return key ? tt(`writer.options.platform.${key}`) : tt('writer.components.calendar.platform') }
const { open, ideaDraft, ideaStatuses, writingPlatforms, filteredIdeas, activeIdeaId, statusFilter } = toRefs(props)
</script>

<style scoped>
.content-calendar-card {
  margin-bottom: 24rpx;
  padding: 24rpx 26rpx;
  background: #FFFFFF;
  border-radius: 16rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
}
.content-calendar-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
  cursor: pointer;
  width: 100%;
  box-sizing: border-box;
}
.content-calendar-heading {
  flex: 1;
  min-width: 0;
}
.content-calendar-title {
  display: block;
  color: #1A1A1A;
  font-size: 25rpx;
  font-weight: 800;
  word-break: break-word;
}
.content-calendar-sub {
  display: block;
  margin-top: 6rpx;
  color: #8B938B;
  font-size: 19rpx;
  line-height: 1.45;
  word-break: break-word;
}
.brief-toggle {
  flex-shrink: 0;
  color: #5A788B;
  font-size: 21rpx;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}
.content-calendar-body {
  margin-top: 18rpx;
  padding-top: 18rpx;
  border-top: 2rpx solid #F0F0EC;
  width: 100%;
  box-sizing: border-box;
}
.calendar-input, .calendar-topic-input {
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
  border: 2rpx solid #E6E8DF;
  border-radius: 9rpx;
  background: #FAFAF7;
  color: #333333;
  font-size: 20rpx;
}
.calendar-input {
  height: 62rpx;
  padding: 0 14rpx;
  margin-bottom: 10rpx;
}
.calendar-topic-input {
  min-height: 100rpx;
  padding: 12rpx 14rpx;
  line-height: 1.5;
}
.calendar-input-row {
  display: flex;
  align-items: center;
  gap: 10rpx;
  margin-top: 14rpx;
  width: 100%;
  box-sizing: border-box;
}
.calendar-input.compact {
  flex: 0 0 200rpx;
  margin-bottom: 0;
}
.calendar-status-options, .calendar-platform-options, .calendar-filter-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
  width: 100%;
  box-sizing: border-box;
}
.calendar-status-options {
  flex: 1;
  min-width: 0;
}
.calendar-status-pill, .calendar-platform-pill, .calendar-filter-pill {
  padding: 8rpx 12rpx;
  border-radius: 100rpx;
  background: #F5F5F0;
  color: #777777;
  font-size: 18rpx;
  white-space: normal;
  word-break: break-word;
  box-sizing: border-box;
}
.calendar-status-pill.active, .calendar-platform-pill.active, .calendar-filter-pill.active {
  background: #1A1A1A;
  color: #C8FF3E;
}
.calendar-platform-options {
  margin: 10rpx 0 12rpx;
}
.calendar-save-btn {
  margin-top: 12rpx;
  padding: 12rpx 16rpx;
  border-radius: 9rpx;
  background: #1A1A1A;
  color: #C8FF3E;
  text-align: center;
  font-size: 20rpx;
  font-weight: 700;
  box-sizing: border-box;
}
.calendar-filter-row {
  align-items: center;
  margin-top: 16rpx;
  padding-top: 14rpx;
  border-top: 2rpx solid #F0F0EC;
}
.calendar-filter-label {
  color: #555555;
  font-size: 19rpx;
  font-weight: 700;
  white-space: nowrap;
}
.calendar-idea-list {
  display: flex;
  flex-direction: column;
  gap: 9rpx;
  margin-top: 12rpx;
  width: 100%;
  box-sizing: border-box;
}
.calendar-idea-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  padding: 12rpx;
  border-radius: 9rpx;
  background: #FAFAF7;
  box-sizing: border-box;
  width: 100%;
}
.calendar-idea-item.active { background: #F2F8DE; }
.calendar-idea-main { flex: 1; min-width: 0; }
.calendar-idea-title { display: block; color: #3A443A; font-size: 20rpx; font-weight: 700; word-break: break-word; }
.calendar-idea-meta { display: block; margin-top: 5rpx; color: #969E96; font-size: 18rpx; line-height: 1.4; word-break: break-word; }
.calendar-delete { flex-shrink: 0; color: #B45C5C; font-size: 18rpx; font-weight: 700; white-space: nowrap; }
.calendar-empty { display: block; margin-top: 12rpx; color: #A0A8A0; font-size: 19rpx; }
@media screen and (max-width: 750px) {
  .content-calendar-card { padding: 20rpx; border-radius: 14rpx; }
  .calendar-input-row { align-items: stretch; flex-direction: column; gap: 8rpx; }
  .calendar-input.compact { width: 100%; flex-basis: auto; }
}
</style>
