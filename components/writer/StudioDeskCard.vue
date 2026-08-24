<template>
  <view class="studio-desk">
    <view class="desk-head">
      <view>
        <text class="desk-kicker">EDITORIAL DESK</text>
        <text class="desk-title">{{ tt('writer.desk.title') }}</text>
        <text class="desk-sub">{{ tt('writer.desk.subtitle') }}</text>
      </view>
    </view>

    <view class="desk-spec">
      <text class="desk-block-title">{{ tt('writer.desk.specTitle') }}</text>
      <view class="desk-spec-row">
        <view class="desk-spec-chip">
          <text class="desk-spec-label">{{ tt('writer.desk.specLength') }}</text>
          <text class="desk-spec-text">{{ tt(`writer.desk.lengthSpec.${lengthKey}`) }}</text>
        </view>
        <view class="desk-spec-chip">
          <text class="desk-spec-label">{{ tt('writer.desk.specTone') }}</text>
          <text class="desk-spec-text">{{ tt(`writer.desk.toneSpec.${toneKey}`) }}</text>
        </view>
      </view>
    </view>

    <view class="desk-formulas">
      <text class="desk-block-title">{{ tt('writer.desk.formulasTitle') }}</text>
      <view class="desk-formula-list">
        <view v-for="item in formulas" :key="item.key" class="desk-formula" @tap="emit('formula', item.topic)">
          <text class="desk-formula-title">{{ item.title }}</text>
          <text class="desk-formula-topic">{{ item.topic }}</text>
          <text class="desk-formula-use">{{ tt('writer.desk.useFormula') }}</text>
        </view>
      </view>
    </view>

    <view class="desk-split">
      <view class="desk-check">
        <text class="desk-block-title">{{ tt('writer.desk.checklistTitle') }}</text>
        <view v-for="item in checklist" :key="item.key" class="desk-check-item" @tap="emit('check', item.key)">
          <text class="desk-check-mark">○</text>
          <view>
            <text class="desk-check-title">{{ item.title }}</text>
            <text class="desk-check-desc">{{ item.desc }}</text>
          </view>
        </view>
      </view>
      <view class="desk-side">
        <text class="desk-block-title">{{ tt('writer.desk.pitfallsTitle') }}</text>
        <text class="desk-pitfall">{{ tt(`writer.desk.pitfalls.${sceneKey}`) }}</text>
        <text class="desk-block-title desk-block-gap">{{ tt('writer.desk.voiceTitle') }}</text>
        <text class="desk-voice">{{ tt(`writer.desk.voice.${sceneKey}`) }}</text>
        <text class="desk-block-title desk-block-gap">{{ tt('writer.desk.agendaTitle') }}</text>
        <view v-if="upcomingIdeas.length" class="desk-agenda">
          <view v-for="idea in upcomingIdeas" :key="idea.id" class="desk-agenda-item" @tap="emit('open-idea', idea)">
            <text class="desk-agenda-title">{{ idea.title || idea.topic }}</text>
            <text class="desk-agenda-meta">{{ idea.plannedDate || tt('writer.components.calendar.notScheduled') }}</text>
          </view>
        </view>
        <text v-else class="desk-agenda-empty">{{ tt('writer.desk.agendaEmpty') }}</text>
      </view>
    </view>

    <view class="desk-faq">
      <text class="desk-block-title">{{ tt('writer.desk.faqTitle') }}</text>
      <view v-for="item in faqItems" :key="item.key" class="desk-faq-item">
        <view class="desk-faq-q" @tap="openFaq = openFaq === item.key ? '' : item.key">
          <text class="desk-faq-q-text">{{ item.q }}</text>
          <text class="desk-faq-toggle">{{ openFaq === item.key ? '−' : '+' }}</text>
        </view>
        <text v-if="openFaq === item.key" class="desk-faq-a">{{ item.a }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useShopI18n } from '../../common_th_user/shop-i18n.js'

const props = defineProps({
  sceneKey: { type: String, default: 'article' },
  lengthKey: { type: String, default: 'medium' },
  toneKey: { type: String, default: 'professional' },
  upcomingIdeas: { type: Array, default: () => [] }
})

const emit = defineEmits(['formula', 'check', 'open-idea'])
const { tt } = useShopI18n()
const openFaq = ref('q1')

const formulas = computed(() => {
  const scene = props.sceneKey || 'article'
  return [1, 2, 3].map(n => ({
    key: `${scene}_${n}`,
    title: tt(`writer.desk.formulas.${scene}.f${n}t`),
    topic: tt(`writer.desk.formulas.${scene}.f${n}d`)
  }))
})

const checklist = computed(() => ['reader', 'evidence', 'outline', 'risk', 'adapt', 'memory'].map(key => ({
  key,
  title: tt(`writer.desk.checklist.${key}.title`),
  desc: tt(`writer.desk.checklist.${key}.desc`)
})))

const faqItems = computed(() => [1, 2, 3, 4].map(n => ({
  key: `q${n}`,
  q: tt(`writer.desk.faq.q${n}`),
  a: tt(`writer.desk.faq.a${n}`)
})))
</script>

<style scoped>
.studio-desk {
  margin-bottom: 24rpx;
  padding: 28rpx 32rpx;
  background: #FFFFFF;
  border: 1px solid #E8E8E2;
  border-radius: 20px;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.04);
  box-sizing: border-box;
  width: 100%;
}
.desk-kicker {
  display: block;
  font-size: 18rpx;
  font-weight: 800;
  letter-spacing: 2px;
  color: #7A8A3A;
  margin-bottom: 6rpx;
}
.desk-title {
  display: block;
  font-size: 30rpx;
  font-weight: 800;
  color: #1A1A1A;
}
.desk-sub {
  display: block;
  margin: 6rpx 0 22rpx;
  font-size: 20rpx;
  line-height: 1.5;
  color: #888888;
}
.desk-block-title {
  display: block;
  margin-bottom: 12rpx;
  font-size: 22rpx;
  font-weight: 800;
  color: #1A1A1A;
}
.desk-block-gap { margin-top: 18rpx; }
.desk-spec { margin-bottom: 22rpx; }
.desk-spec-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12rpx;
}
.desk-spec-chip {
  padding: 14rpx 16rpx;
  border-radius: 12px;
  background: #F4F8E4;
}
.desk-spec-label {
  display: block;
  font-size: 16rpx;
  font-weight: 700;
  color: #5E7E00;
  margin-bottom: 6rpx;
}
.desk-spec-text {
  display: block;
  font-size: 20rpx;
  line-height: 1.45;
  color: #333333;
}
.desk-formula-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12rpx;
  margin-bottom: 22rpx;
}
.desk-formula {
  padding: 16rpx;
  border-radius: 12px;
  border: 1px solid #ECEDE6;
  background: #FCFCFA;
  cursor: pointer;
}
.desk-formula:hover { border-color: #C8E08A; background: #F4F8E8; }
.desk-formula-title {
  display: block;
  font-size: 20rpx;
  font-weight: 800;
  color: #222222;
}
.desk-formula-topic {
  display: block;
  margin-top: 6rpx;
  font-size: 18rpx;
  line-height: 1.45;
  color: #666666;
}
.desk-formula-use {
  display: block;
  margin-top: 10rpx;
  font-size: 17rpx;
  font-weight: 800;
  color: #4D7C35;
}
.desk-split {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 18rpx;
  margin-bottom: 22rpx;
}
.desk-check-item {
  display: flex;
  align-items: flex-start;
  gap: 10rpx;
  padding: 10rpx 0;
  border-bottom: 1px dashed #E8E8E0;
  cursor: pointer;
}
.desk-check-mark {
  color: #7A8A3A;
  font-size: 20rpx;
  font-weight: 800;
}
.desk-check-title {
  display: block;
  font-size: 20rpx;
  font-weight: 800;
  color: #222222;
}
.desk-check-desc {
  display: block;
  margin-top: 3rpx;
  font-size: 17rpx;
  line-height: 1.4;
  color: #80866F;
}
.desk-pitfall,
.desk-voice {
  display: block;
  padding: 14rpx 16rpx;
  border-radius: 12px;
  background: #FAFAF6;
  font-size: 19rpx;
  line-height: 1.55;
  color: #444444;
}
.desk-agenda-item {
  padding: 10rpx 0;
  border-bottom: 1px dashed #E8E8E0;
  cursor: pointer;
}
.desk-agenda-title {
  display: block;
  font-size: 20rpx;
  font-weight: 700;
  color: #222222;
}
.desk-agenda-meta {
  display: block;
  margin-top: 3rpx;
  font-size: 16rpx;
  color: #999999;
}
.desk-agenda-empty {
  display: block;
  font-size: 18rpx;
  line-height: 1.5;
  color: #80866F;
}
.desk-faq-item {
  border-top: 1px solid #F0F0EC;
}
.desk-faq-q {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  padding: 14rpx 0;
  cursor: pointer;
}
.desk-faq-q-text {
  font-size: 21rpx;
  font-weight: 700;
  color: #222222;
}
.desk-faq-toggle {
  flex-shrink: 0;
  font-size: 28rpx;
  color: #5E7E00;
}
.desk-faq-a {
  display: block;
  padding: 0 0 14rpx;
  font-size: 19rpx;
  line-height: 1.55;
  color: #666666;
}
@media screen and (max-width: 900px) {
  .desk-formula-list,
  .desk-spec-row,
  .desk-split {
    grid-template-columns: 1fr;
  }
}
@media screen and (max-width: 680px) {
  .studio-desk { padding: 20rpx; border-radius: 16px; }
}
</style>
