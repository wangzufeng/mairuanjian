<template>
  <view class="project-memory-card">
    <view class="project-memory-head" @tap="emit('update:open', !open)">
      <view class="project-memory-heading">
        <text class="project-memory-title">{{ tt('writer.components.memory.title') }}</text>
        <text class="project-memory-subtitle">{{ injectionSummary }}</text>
      </view>
      <text class="project-memory-toggle">{{ open ? tt('writer.ui.collapse') : tt('writer.ui.expand') }}</text>
    </view>

    <view v-if="open" class="project-memory-body">
      <view class="memory-injection-row">
        <view class="memory-injection-copy">
          <text class="memory-injection-title">{{ tt('writer.components.memory.injection') }}</text>
          <text class="memory-injection-summary">{{ injectionSummary }}</text>
        </view>
        <view class="memory-switch" :class="{ active: injectionEnabled }" @tap.stop="emit('toggle-injection')">
          <text class="memory-switch-text">{{ injectionEnabled ? tt('writer.components.memory.enabled') : tt('writer.components.memory.disabled') }}</text>
        </view>
      </view>

      <view class="memory-grid">
        <view class="memory-field memory-field-full">
          <text class="memory-label">{{ tt('writer.components.memory.positioning') }}</text>
          <textarea class="memory-textarea" :value="memory.positioning" :placeholder="tt('writer.components.memory.positioningPlaceholder')" @input="updateField('positioning', $event)" />
        </view>
        <view class="memory-field memory-field-full">
          <text class="memory-label">{{ tt('writer.components.memory.reader') }}</text>
          <textarea class="memory-textarea" :value="memory.targetReader" :placeholder="tt('writer.components.memory.readerPlaceholder')" @input="updateField('targetReader', $event)" />
        </view>
        <view class="memory-field">
          <text class="memory-label">{{ tt('writer.components.memory.tone') }}</text>
          <textarea class="memory-textarea" :value="memory.toneNotes" :placeholder="tt('writer.components.memory.tonePlaceholder')" @input="updateField('toneNotes', $event)" />
        </view>
        <view class="memory-field">
          <text class="memory-label">{{ tt('writer.components.memory.structure') }}</text>
          <textarea class="memory-textarea" :value="memory.structurePrefs" :placeholder="tt('writer.components.memory.structurePlaceholder')" @input="updateField('structurePrefs', $event)" />
        </view>
      </view>

      <view class="memory-list-section">
        <view v-for="field in listFields" :key="field.key" class="memory-list-block">
          <view class="memory-list-head">
            <text class="memory-label">{{ listFieldLabel(field) }}</text>
            <text class="memory-list-hint">{{ listFieldHint(field) }}</text>
          </view>
          <view v-for="(item, index) in memory[field.key]" :key="field.key + '_' + index + '_' + item" class="memory-list-row">
            <input class="memory-list-input" :value="item" @input="updateListItem(field.key, index, $event)" />
            <text class="memory-remove" @tap="removeListItem(field.key, index)">{{ tt('writer.components.memory.delete') }}</text>
          </view>
          <view class="memory-add-row">
            <input class="memory-list-input" :value="draftValues[field.key]" :placeholder="listFieldPlaceholder(field)" @input="draftValues[field.key] = valueOf($event)" @confirm="addListItem(field.key)" />
            <view class="memory-add-btn" @tap="addListItem(field.key)"><text>{{ tt('writer.components.memory.add') }}</text></view>
          </view>
        </view>
      </view>

      <view class="confirmed-facts-section">
        <view class="memory-list-head">
          <text class="memory-label">{{ tt('writer.components.memory.facts') }}</text>
          <text class="memory-list-hint">{{ tt('writer.components.memory.factsHint') }}</text>
        </view>
        <view v-for="fact in memory.confirmedFacts" :key="fact.id" class="confirmed-fact-row">
          <view class="confirmed-fact-copy">
            <text class="confirmed-fact-text">{{ fact.text }}</text>
            <text class="confirmed-fact-time">{{ tt('writer.components.memory.confirmedAt', { time: formatConfirmedAt(fact.confirmedAt) }) }}</text>
          </view>
          <text class="memory-remove" @tap="emit('delete-confirmed-fact', fact.id)">{{ tt('writer.components.memory.delete') }}</text>
        </view>
        <view class="memory-add-row">
          <input class="memory-list-input" :value="confirmedFactDraft" :placeholder="tt('writer.components.memory.factPlaceholder')" @input="confirmedFactDraft = valueOf($event)" @confirm="addConfirmedFact" />
          <view class="memory-add-btn" @tap="addConfirmedFact"><text>{{ tt('writer.components.memory.confirmAdd') }}</text></view>
        </view>
      </view>

      <view class="memory-footer">
        <text class="memory-footer-note">{{ tt('writer.components.memory.footer') }}</text>
        <view class="memory-save-btn" @tap="emit('save')"><text>{{ tt('writer.components.memory.save') }}</text></view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useShopI18n } from '../../common_th_user/shop-i18n.js'

const { tt } = useShopI18n()

const props = defineProps({
  open: { type: Boolean, default: false },
  memory: { type: Object, default: () => ({ positioning: '', targetReader: '', toneNotes: '', structurePrefs: '', glossary: [], bannedWords: [], sellingPoints: [], avoidList: [], confirmedFacts: [] }) },
  injectionEnabled: { type: Boolean, default: true },
  injectionSummary: { type: String, default: '当前没有可带入的项目记忆。' }
})

const emit = defineEmits(['update:open', 'update:memory', 'save', 'toggle-injection', 'add-confirmed-fact', 'delete-confirmed-fact'])
const draftValues = reactive({ glossary: '', bannedWords: '', sellingPoints: '', avoidList: '' })
const confirmedFactDraft = ref('')
const listFields = [
  { key: 'glossary', label: '常用术语', hint: '保持原文大小写和多语言写法', placeholder: '例如：FlowWrite、内容资产' },
  { key: 'bannedWords', label: '禁用词', hint: '生成与自检时会作为项目规则使用', placeholder: '例如：绝对、稳赚' },
  { key: 'sellingPoints', label: '产品卖点', hint: '用于帮助生成更稳定的内容角度', placeholder: '例如：离线、隐私安全' },
  { key: 'avoidList', label: '不希望 AI 做的事', hint: '例如：不要虚构数据、不要改变原意', placeholder: '输入一条约束' }
]

function valueOf(event) {
  return event?.detail?.value ?? event?.target?.value ?? ''
}

function memoryFieldKey(key) { return { glossary: 'glossary', bannedWords: 'banned', sellingPoints: 'selling', avoidList: 'avoid' }[key] || key }
function listFieldLabel(field) { return tt(`writer.components.memory.${memoryFieldKey(field.key)}`) }
function listFieldHint(field) { return tt(`writer.components.memory.${memoryFieldKey(field.key)}Hint`) }
function listFieldPlaceholder(field) { return tt(`writer.components.memory.${memoryFieldKey(field.key)}Placeholder`) }

function updateField(field, event) {
  emit('update:memory', { ...props.memory, [field]: valueOf(event) })
}

function updateListItem(field, index, event) {
  const list = [...(props.memory[field] || [])]
  list[index] = valueOf(event)
  emit('update:memory', { ...props.memory, [field]: list })
}

function addListItem(field) {
  const value = String(draftValues[field] || '').trim()
  if (!value) return
  const list = [...(props.memory[field] || []), value]
  draftValues[field] = ''
  emit('update:memory', { ...props.memory, [field]: list })
}

function removeListItem(field, index) {
  const list = (props.memory[field] || []).filter((item, itemIndex) => itemIndex !== index)
  emit('update:memory', { ...props.memory, [field]: list })
}

function addConfirmedFact() {
  const value = confirmedFactDraft.value.trim()
  if (!value) return
  confirmedFactDraft.value = ''
  emit('add-confirmed-fact', value)
}

function formatConfirmedAt(timestamp) {
  if (!timestamp) return '未记录'
  return new Date(timestamp).toLocaleString()
}
</script>

<style scoped>
.project-memory-card { margin-bottom: 24rpx; padding: 24rpx 28rpx; background: #FFFFFF; border-radius: 16rpx; box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05); }
.project-memory-head { display: flex; align-items: center; justify-content: space-between; gap: 16rpx; cursor: pointer; }
.project-memory-heading { min-width: 0; }
.project-memory-title { display: block; color: #1A1A1A; font-size: 25rpx; font-weight: 800; }
.project-memory-subtitle { display: block; margin-top: 7rpx; color: #8B938B; font-size: 19rpx; line-height: 1.45; }
.project-memory-toggle { flex-shrink: 0; color: #6A7D61; font-size: 20rpx; }
.project-memory-body { margin-top: 20rpx; padding-top: 20rpx; border-top: 2rpx solid #F0F0EC; }
.memory-injection-row { display: flex; align-items: center; justify-content: space-between; gap: 18rpx; padding: 16rpx 18rpx; border-radius: 11rpx; background: #F4F9E5; }
.memory-injection-copy { flex: 1; min-width: 0; }
.memory-injection-title, .memory-injection-summary { display: block; }
.memory-injection-title { color: #526600; font-size: 22rpx; font-weight: 800; }
.memory-injection-summary { margin-top: 6rpx; color: #68703F; font-size: 20rpx; line-height: 1.5; }
.memory-switch { flex-shrink: 0; padding: 10rpx 14rpx; border-radius: 100rpx; background: #E5E7DF; }
.memory-switch.active { background: #C8FF3E; }
.memory-switch-text { color: #4F5A45; font-size: 19rpx; font-weight: 700; }
.memory-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16rpx; margin-top: 20rpx; }
.memory-field-full { grid-column: 1 / -1; }
.memory-label { display: block; margin-bottom: 8rpx; color: #444444; font-size: 21rpx; font-weight: 700; }
.memory-textarea, .memory-list-input { box-sizing: border-box; width: 100%; border: 2rpx solid #E6E8DF; border-radius: 9rpx; background: #FAFAF7; color: #333333; font-size: 20rpx; }
.memory-textarea { min-height: 90rpx; padding: 12rpx 14rpx; line-height: 1.5; }
.memory-list-section { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18rpx; margin-top: 20rpx; }
.memory-list-block, .confirmed-facts-section { padding-top: 18rpx; border-top: 2rpx solid #F0F0EC; }
.memory-list-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12rpx; }
.memory-list-hint { color: #999999; font-size: 18rpx; line-height: 1.4; text-align: right; }
.memory-list-row, .memory-add-row, .confirmed-fact-row { display: flex; align-items: center; gap: 8rpx; margin-top: 9rpx; }
.memory-list-input { flex: 1; min-width: 0; height: 58rpx; padding: 0 12rpx; }
.memory-remove { flex-shrink: 0; color: #B45C5C; font-size: 18rpx; }
.memory-add-btn, .memory-save-btn { flex-shrink: 0; padding: 12rpx 14rpx; border-radius: 9rpx; background: #1A1A1A; color: #C8FF3E; text-align: center; font-size: 19rpx; font-weight: 700; }
.confirmed-facts-section { margin-top: 20rpx; }
.confirmed-fact-row { align-items: flex-start; padding: 12rpx; border-radius: 9rpx; background: #FFFDF5; }
.confirmed-fact-copy { flex: 1; min-width: 0; }
.confirmed-fact-text, .confirmed-fact-time { display: block; }
.confirmed-fact-text { color: #5E5130; font-size: 20rpx; line-height: 1.5; }
.confirmed-fact-time { margin-top: 5rpx; color: #A28D59; font-size: 18rpx; }
.memory-footer { display: flex; align-items: center; justify-content: space-between; gap: 16rpx; margin-top: 22rpx; }
.memory-footer-note { flex: 1; color: #999999; font-size: 19rpx; line-height: 1.45; }
@media screen and (max-width: 750px) {
  .memory-grid, .memory-list-section { grid-template-columns: 1fr; }
  .memory-field-full { grid-column: auto; }
  .memory-injection-row, .memory-footer { align-items: flex-start; flex-direction: column; }
  .memory-switch, .memory-save-btn { align-self: flex-end; }
}
</style>
