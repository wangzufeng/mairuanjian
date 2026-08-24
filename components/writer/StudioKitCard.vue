<template>
  <view class="studio-kit">
    <view class="kit-head">
      <view>
        <text class="kit-kicker">STUDIO KIT</text>
        <text class="kit-title">{{ tt('writer.kit.title') }}</text>
        <text class="kit-sub">{{ tt('writer.kit.subtitle') }}</text>
      </view>
      <text class="kit-keys">{{ tt('writer.kit.shortcutsHint') }}</text>
    </view>

    <view class="kit-tabs">
      <view
        v-for="item in tabs"
        :key="item"
        class="kit-tab"
        :class="{ active: tab === item }"
        @tap="emit('update:tab', item)"
      >
        <text>{{ tt(`writer.kit.tabs.${item}`) }}</text>
      </view>
    </view>

    <view v-if="tab === 'titles'" class="kit-pane">
      <view class="kit-pane-head">
        <text class="kit-block-title">{{ tt('writer.kit.titlesLead') }}</text>
        <view class="kit-mini-btn" @tap="emit('refresh-titles')"><text>{{ tt('writer.kit.refresh') }}</text></view>
      </view>
      <view v-if="titles.length" class="kit-title-list">
        <view v-for="item in titles" :key="item.id || item.text" class="kit-title-item" @tap="emit('apply-title', item)">
          <text class="kit-hook">{{ item.hook || item.category }}</text>
          <text class="kit-title-text">{{ item.text }}</text>
          <text class="kit-use">{{ tt('writer.kit.useTitle') }}</text>
        </view>
      </view>
      <text v-else class="kit-empty">{{ tt('writer.kit.titlesEmpty') }}</text>
    </view>

    <view v-else-if="tab === 'quotes'" class="kit-pane">
      <text class="kit-block-title">{{ tt('writer.kit.quotesLead') }}</text>
      <view v-if="quotes.length" class="kit-quote-grid">
        <view v-for="item in quotes" :key="item.id" class="kit-quote-card">
          <text class="kit-hook">{{ tt(`writer.kit.quoteScene.${item.scene}`) }}</text>
          <text class="kit-quote-text">{{ item.text }}</text>
          <text class="kit-use" @tap="emit('copy-quote', item.text)">{{ tt('writer.kit.copyQuote') }}</text>
        </view>
      </view>
      <text v-else class="kit-empty">{{ tt('writer.kit.bodyRequired') }}</text>
    </view>

    <view v-else-if="tab === 'reader'" class="kit-pane">
      <text class="kit-block-title">{{ tt('writer.kit.readerLead') }}</text>
      <view v-if="feedback.length" class="kit-feedback-list">
        <view v-for="item in feedback" :key="item.id" class="kit-feedback-item" @tap="emit('jump-reader', item)">
          <text class="kit-hook">{{ tt(`writer.kit.readerType.${item.type}`) }}</text>
          <text class="kit-feedback-text">{{ tt(`writer.kit.readerCopy.${item.type}`, { topic: item.topic || topic, audience: item.audience || audience, platform: item.platform }) }}</text>
          <text v-if="item.snippet" class="kit-snippet">{{ item.snippet }}</text>
        </view>
      </view>
      <text v-else class="kit-empty">{{ tt('writer.kit.bodyRequired') }}</text>
    </view>

    <view v-else-if="tab === 'preview'" class="kit-pane">
      <text class="kit-block-title">{{ tt('writer.kit.previewLead') }}</text>
      <view v-if="preview.title || (preview.lines && preview.lines.length)" class="kit-preview-row">
        <view class="kit-phone">
          <text class="kit-phone-bar">9:41</text>
          <text class="kit-phone-title" :class="{ overflow: preview.titleOverflow }">{{ preview.title }}</text>
          <text v-for="(line, index) in (preview.lines || [])" :key="index" class="kit-phone-line">{{ line }}</text>
          <text v-if="preview.foldHint" class="kit-phone-fold">{{ tt('writer.kit.previewFold') }}</text>
        </view>
        <view class="kit-preview-meta">
          <text class="kit-meta">{{ tt('writer.kit.previewTitleLen', { count: preview.titleLen, limit: preview.titleLimit }) }}</text>
          <text class="kit-meta" :class="{ warn: preview.titleOverflow }">{{ preview.titleOverflow ? tt('writer.kit.previewOverflow') : tt('writer.kit.previewOk') }}</text>
          <text class="kit-meta">{{ tt('writer.kit.previewPlatform', { platform: preview.platformLabel || preview.platform }) }}</text>
        </view>
      </view>
      <text v-else class="kit-empty">{{ tt('writer.kit.bodyRequired') }}</text>
    </view>

    <view v-else-if="tab === 'glossary'" class="kit-pane">
      <view class="kit-pane-head">
        <text class="kit-block-title">{{ tt('writer.kit.glossaryLead') }}</text>
        <view class="kit-mini-btn" @tap="emit('apply-glossary')"><text>{{ tt('writer.kit.applyGlossary') }}</text></view>
      </view>
      <view v-if="glossaryIssues.length" class="kit-issue-list">
        <view v-for="item in glossaryIssues" :key="item.id" class="kit-issue">
          <text class="kit-hook">{{ tt(`writer.kit.glossaryType.${item.type}`) }}</text>
          <text class="kit-issue-text">{{ glossaryIssueText(item) }}</text>
        </view>
      </view>
      <text v-else class="kit-empty">{{ tt('writer.kit.glossaryClean') }}</text>
    </view>

    <view v-else-if="tab === 'batch'" class="kit-pane">
      <view class="kit-pane-head">
        <text class="kit-block-title">{{ tt('writer.kit.batchLead') }}</text>
        <view class="kit-mini-btn" :class="{ disabled: batchRunning || !selectedIdeaIds.length }" @tap="emit('run-batch')">
          <text>{{ batchRunning ? tt('writer.kit.batchRunning', { current: batchProgress.current, total: batchProgress.total }) : tt('writer.kit.runBatch') }}</text>
        </view>
      </view>
      <view v-if="ideas.length" class="kit-idea-list">
        <view
          v-for="idea in ideas"
          :key="idea.id"
          class="kit-idea"
          :class="{ active: selectedIdeaIds.includes(idea.id) }"
          @tap="emit('toggle-idea', idea.id)"
        >
          <text class="kit-check">{{ selectedIdeaIds.includes(idea.id) ? '●' : '○' }}</text>
          <view>
            <text class="kit-idea-title">{{ idea.title || idea.topic }}</text>
            <text class="kit-idea-meta">{{ idea.plannedDate || tt('writer.components.calendar.notScheduled') }}</text>
          </view>
        </view>
      </view>
      <text v-else class="kit-empty">{{ tt('writer.kit.batchEmpty') }}</text>
    </view>

    <view v-else-if="tab === 'translate'" class="kit-pane">
      <text class="kit-block-title">{{ tt('writer.kit.translateLead') }}</text>
      <text class="kit-note">{{ tt('writer.kit.translateNote') }}</text>
      <view class="kit-lang-row">
        <view
          v-for="lang in langs"
          :key="lang"
          class="kit-lang"
          :class="{ active: activeLang === lang }"
          @tap="emit('translate', lang)"
        >
          <text>{{ tt(`writer.kit.lang.${lang}`) }}</text>
        </view>
      </view>
      <view v-if="translating" class="kit-empty">{{ tt('writer.kit.translating') }}</view>
      <view v-else-if="altDraft" class="kit-alt">
        <text class="kit-alt-title">{{ altDraft.title }}</text>
        <text class="kit-alt-body">{{ altPreview }}</text>
        <view class="kit-mini-btn" @tap="emit('apply-lang')"><text>{{ tt('writer.kit.applyLang') }}</text></view>
      </view>
    </view>

    <view v-else class="kit-pane">
      <text class="kit-block-title">{{ tt('writer.kit.exportLead') }}</text>
      <view class="kit-export-row">
        <view class="kit-mini-btn" @tap="emit('export', 'html')"><text>{{ tt('writer.kit.exportHtml') }}</text></view>
        <view class="kit-mini-btn" @tap="emit('export', 'package')"><text>{{ tt('writer.kit.exportPackage') }}</text></view>
        <view class="kit-mini-btn ghost" @tap="emit('save-playbook')"><text>{{ tt('writer.kit.savePlaybook') }}</text></view>
      </view>
      <text class="kit-note">{{ tt('writer.kit.exportNote') }}</text>

      <text class="kit-block-title kit-block-gap">{{ tt('writer.kit.coversTitle') }}</text>
      <view v-if="assist.covers && assist.covers.length" class="kit-title-list">
        <view v-for="item in assist.covers" :key="item.id" class="kit-title-item" @tap="emit('apply-title', item)">
          <text class="kit-hook">{{ item.hook }}</text>
          <text class="kit-title-text">{{ item.text }}</text>
          <text class="kit-use">{{ tt('writer.kit.useCover') }}</text>
        </view>
      </view>
      <text v-else class="kit-empty">{{ tt('writer.kit.assistEmpty') }}</text>

      <text class="kit-block-title kit-block-gap">{{ tt('writer.kit.hashtagsTitle') }}</text>
      <view class="kit-tag-row">
        <text v-for="tag in (assist.hashtags || [])" :key="tag" class="kit-tag" @tap="emit('copy-quote', tag)">{{ tag }}</text>
      </view>

      <text class="kit-block-title kit-block-gap">{{ tt('writer.kit.questionsTitle') }}</text>
      <view class="kit-title-list">
        <view v-for="(item, index) in (assist.questions || [])" :key="'q'+index" class="kit-title-item" @tap="emit('copy-quote', item)">
          <text class="kit-title-text">{{ item }}</text>
          <text class="kit-use">{{ tt('writer.kit.copyLine') }}</text>
        </view>
      </view>

      <text class="kit-block-title kit-block-gap">{{ tt('writer.kit.ctaTitle') }}</text>
      <view class="kit-title-list">
        <view v-for="(item, index) in (assist.ctas || [])" :key="'c'+index" class="kit-title-item" @tap="emit('copy-quote', item)">
          <text class="kit-title-text">{{ item }}</text>
          <text class="kit-use">{{ tt('writer.kit.copyLine') }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useShopI18n } from '../../common_th_user/shop-i18n.js'

const props = defineProps({
  tab: { type: String, default: 'titles' },
  topic: { type: String, default: '' },
  audience: { type: String, default: '' },
  titles: { type: Array, default: () => [] },
  quotes: { type: Array, default: () => [] },
  feedback: { type: Array, default: () => [] },
  preview: { type: Object, default: () => ({ title: '', lines: [], titleLen: 0, titleLimit: 32, titleOverflow: false, platform: 'wechat' }) },
  glossaryIssues: { type: Array, default: () => [] },
  ideas: { type: Array, default: () => [] },
  selectedIdeaIds: { type: Array, default: () => [] },
  batchRunning: { type: Boolean, default: false },
  batchProgress: { type: Object, default: () => ({ current: 0, total: 0 }) },
  langs: { type: Array, default: () => ['zh', 'th', 'ru', 'en', 'km', 'kz'] },
  activeLang: { type: String, default: '' },
  translating: { type: Boolean, default: false },
  altDraft: { type: Object, default: null },
  assist: { type: Object, default: () => ({ covers: [], hashtags: [], questions: [], ctas: [] }) }
})

const emit = defineEmits([
  'update:tab', 'refresh-titles', 'apply-title', 'copy-quote', 'jump-reader',
  'apply-glossary', 'toggle-idea', 'run-batch', 'translate', 'apply-lang',
  'export', 'save-playbook'
])

const { tt } = useShopI18n()
const tabs = ['titles', 'quotes', 'reader', 'preview', 'glossary', 'batch', 'translate', 'export']
const altPreview = computed(() => String(props.altDraft?.content || '').replace(/\s+/g, ' ').slice(0, 180))

function glossaryIssueText(item) {
  if (item.type === 'replace') return tt('writer.kit.glossaryReplace', { from: item.from, to: item.to })
  if (item.type === 'missing') return tt('writer.kit.glossaryMissing', { to: item.to })
  return tt('writer.kit.glossaryBanned', { from: item.from })
}
</script>

<style scoped>
.studio-kit {
  margin-bottom: 24rpx;
  padding: 28rpx 32rpx;
  background: #FFFFFF;
  border: 1px solid #E8E8E2;
  border-radius: 20px;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.04);
  box-sizing: border-box;
  width: 100%;
}
.kit-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 18rpx;
}
.kit-kicker {
  display: block;
  font-size: 18rpx;
  font-weight: 800;
  letter-spacing: 2px;
  color: #7A8A3A;
  margin-bottom: 6rpx;
}
.kit-title {
  display: block;
  font-size: 30rpx;
  font-weight: 800;
  color: #1A1A1A;
}
.kit-sub, .kit-keys, .kit-note, .kit-empty, .kit-meta, .kit-snippet, .kit-idea-meta {
  display: block;
  font-size: 18rpx;
  line-height: 1.5;
  color: #888888;
}
.kit-sub { margin-top: 6rpx; }
.kit-keys {
  flex-shrink: 0;
  max-width: 280rpx;
  text-align: right;
  color: #6A7D3A;
}
.kit-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
  margin-bottom: 16rpx;
}
.kit-tab {
  padding: 8rpx 14rpx;
  border-radius: 999rpx;
  border: 1px solid #ECEDE6;
  background: #F7F8F2;
  font-size: 18rpx;
  color: #555555;
  cursor: pointer;
}
.kit-tab.active {
  background: #1A1A1A;
  border-color: #1A1A1A;
  color: #C8FF3E;
  font-weight: 800;
}
.kit-pane-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  margin-bottom: 12rpx;
}
.kit-block-title {
  display: block;
  margin-bottom: 10rpx;
  font-size: 22rpx;
  font-weight: 800;
  color: #1A1A1A;
}
.kit-mini-btn {
  padding: 10rpx 16rpx;
  border-radius: 10px;
  background: #1A1A1A;
  color: #C8FF3E;
  font-size: 18rpx;
  font-weight: 800;
  cursor: pointer;
}
.kit-mini-btn.ghost {
  background: #EEF8DC;
  color: #5E7E00;
}
.kit-mini-btn.disabled { opacity: 0.5; }
.kit-title-list, .kit-feedback-list, .kit-issue-list, .kit-idea-list {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}
.kit-title-item, .kit-feedback-item, .kit-issue, .kit-idea {
  padding: 14rpx 16rpx;
  border-radius: 12px;
  border: 1px solid #ECEDE6;
  background: #FCFCFA;
  cursor: pointer;
}
.kit-title-item:hover, .kit-idea.active { border-color: #C8E08A; background: #F4F8E8; }
.kit-hook {
  display: inline-block;
  margin-bottom: 6rpx;
  padding: 2rpx 8rpx;
  border-radius: 6px;
  background: #EAF3D0;
  color: #5D7600;
  font-size: 16rpx;
  font-weight: 800;
}
.kit-title-text, .kit-quote-text, .kit-feedback-text, .kit-issue-text, .kit-idea-title, .kit-alt-title {
  display: block;
  font-size: 22rpx;
  line-height: 1.5;
  color: #222222;
  font-weight: 700;
}
.kit-use {
  display: block;
  margin-top: 8rpx;
  font-size: 17rpx;
  font-weight: 800;
  color: #4D7C35;
}
.kit-quote-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12rpx;
}
.kit-quote-card {
  padding: 16rpx;
  border-radius: 12px;
  background: #F4F8E4;
}
.kit-preview-row {
  display: grid;
  grid-template-columns: 240rpx 1fr;
  gap: 16rpx;
}
.kit-phone {
  padding: 18rpx 16rpx 24rpx;
  border-radius: 28px;
  background: #111111;
  color: #F4F4F0;
  min-height: 320rpx;
}
.kit-phone-bar {
  display: block;
  text-align: center;
  font-size: 16rpx;
  color: #999999;
  margin-bottom: 12rpx;
}
.kit-phone-title {
  display: block;
  font-size: 22rpx;
  font-weight: 800;
  line-height: 1.4;
  margin-bottom: 10rpx;
}
.kit-phone-title.overflow { color: #FFB4B4; }
.kit-phone-line {
  display: block;
  font-size: 18rpx;
  line-height: 1.5;
  color: #DDDDD6;
  margin-bottom: 6rpx;
}
.kit-phone-fold {
  display: block;
  margin-top: 10rpx;
  font-size: 16rpx;
  color: #888888;
}
.kit-meta.warn { color: #B45C5C; font-weight: 700; }
.kit-idea { display: flex; gap: 10rpx; align-items: flex-start; }
.kit-check { color: #7A8A3A; font-weight: 800; }
.kit-lang-row, .kit-export-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
  margin: 12rpx 0;
}
.kit-lang {
  padding: 8rpx 14rpx;
  border-radius: 999rpx;
  background: #F7F8F2;
  font-size: 18rpx;
  cursor: pointer;
}
.kit-lang.active { background: #1A1A1A; color: #C8FF3E; }
.kit-alt {
  padding: 16rpx;
  border-radius: 12px;
  background: #F7F8F2;
}
.kit-alt-body {
  display: block;
  margin: 8rpx 0 12rpx;
  font-size: 18rpx;
  line-height: 1.55;
  color: #555555;
}
.kit-block-gap { margin-top: 18rpx; }
.kit-tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
  margin-bottom: 8rpx;
}
.kit-tag {
  padding: 6rpx 12rpx;
  border-radius: 999rpx;
  background: #EEF8DC;
  color: #5E7E00;
  font-size: 18rpx;
  cursor: pointer;
}
@media screen and (max-width: 900px) {
  .kit-quote-grid, .kit-preview-row { grid-template-columns: 1fr; }
  .kit-head, .kit-pane-head { flex-direction: column; }
  .kit-keys { text-align: left; max-width: none; }
}
</style>
