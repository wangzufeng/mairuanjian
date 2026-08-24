<template>
  <view class="instruction-hub-card">
    <view class="instruction-hub-head" @tap="emit('update:open', !open)">
      <view class="instruction-hub-heading">
        <text class="instruction-hub-title">⚡ {{ tt('writer.instructionHub.title') }}</text>
        <text class="instruction-hub-subtitle">{{ open ? tt('writer.instructionHub.subtitle') : tt('writer.instructionHub.collapsedHint') }}</text>
      </view>
      <view class="instruction-hub-head-meta">
        <text class="instruction-hub-mode">{{ modeLabel }}</text>
        <text class="instruction-hub-toggle">{{ open ? tt('writer.ui.collapse') + ' ▲' : tt('writer.ui.expand') + ' ▼' }}</text>
      </view>
    </view>
    <view v-if="open">

    <view class="instruction-hub-mode-note">
      <text>{{ connected ? tt('writer.instructionHub.connected') : tt('writer.instructionHub.disconnected') }}</text>
    </view>

    <view class="instruction-hub-input-row">
      <textarea class="instruction-hub-input" v-model="inputValue" :placeholder="tt('writer.instructionHub.placeholder')" :maxlength="500" />
      <view class="instruction-hub-parse-btn" :class="{ disabled: parsing || !inputValue.trim() }" @tap="!parsing && inputValue.trim() && emit('parse')">
        <text>{{ parsing ? tt('writer.instructionHub.parsing') : tt('writer.instructionHub.parse') }}</text>
      </view>
    </view>

    <view class="instruction-hub-examples">
      <text class="instruction-hub-examples-label">{{ tt('writer.instructionHub.examples') }}</text>
      <view v-for="example in examples" :key="example" class="instruction-hub-example" @tap="selectExample(example)">
        <text>{{ example }}</text>
      </view>
    </view>

    <view v-if="parseState.status === 'error' || (parseState.status === 'review' && parseState.unresolved && parseState.unresolved.length)" class="instruction-hub-error">
      <text>{{ parseState.message || tt('writer.instructionHub.parseFailed') }}</text>
      <text v-if="parseState.unresolved && parseState.unresolved.length" class="instruction-hub-unresolved">{{ parseState.unresolved.join(' · ') }}</text>
    </view>
    <view v-if="parseState.status === 'review' && parseState.confidence < 0.7" class="instruction-hub-warning">
      <text>{{ tt('writer.instructionHub.lowConfidence') }}</text>
    </view>

    <view v-if="plan.length" class="instruction-hub-plan">
      <view class="instruction-hub-plan-head">
        <text class="instruction-hub-plan-title">{{ tt('writer.instructionHub.planTitle') }}</text>
        <text class="instruction-hub-confidence">{{ tt('writer.instructionHub.confidence') }} {{ Math.round((parseState.confidence || 0) * 100) }}%</text>
      </view>
      <view v-for="(step, index) in plan" :key="`${step.action}_${index}`" class="instruction-hub-step">
        <view class="instruction-hub-step-index">{{ index + 1 }}</view>
        <view class="instruction-hub-step-main">
          <text class="instruction-hub-step-title">{{ step.description }}</text>
          <text class="instruction-hub-step-change">{{ tt('writer.instructionHub.change') }}{{ step.changeSummary }}</text>
        </view>
        <text class="instruction-hub-step-status">{{ stepStatus(index) }}</text>
      </view>
    </view>

    <view v-if="execution.status === 'running' || execution.status === 'completed' || execution.status === 'cancelled' || execution.status === 'failed' || execution.status === 'rolled_back'" class="instruction-hub-progress">
      <view class="instruction-hub-progress-head">
        <text>{{ tt('writer.instructionHub.progress') }} {{ execution.completedCount || 0 }}/{{ plan.length }}</text>
        <text>{{ execution.currentDescription || execution.message || '' }}</text>
      </view>
      <view class="instruction-hub-progress-bg"><view class="instruction-hub-progress-fill" :style="{ width: progressWidth + '%' }"></view></view>
    </view>

    <view class="instruction-hub-actions">
      <view v-if="parseState.status === 'review' && parseState.confidence >= 0.7 && (!parseState.unresolved || parseState.unresolved.length === 0) && execution.status !== 'running'" class="instruction-hub-action primary" @tap="emit('confirm')"><text>{{ tt('writer.instructionHub.confirm') }}</text></view>
      <view v-if="execution.status === 'running'" class="instruction-hub-action warning" @tap="emit('cancel')"><text>{{ tt('writer.instructionHub.cancel') }}</text></view>
      <view v-if="canRollback" class="instruction-hub-action secondary" @tap="emit('rollback')"><text>{{ tt('writer.instructionHub.rollback') }}</text></view>
      <view v-if="plan.length || parseState.status !== 'idle'" class="instruction-hub-action ghost" @tap="emit('clear')"><text>{{ tt('writer.instructionHub.clear') }}</text></view>
    </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useShopI18n } from '../../common_th_user/shop-i18n.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  input: { type: String, default: '' },
  modeLabel: { type: String, default: '' },
  connected: { type: Boolean, default: false },
  parsing: { type: Boolean, default: false },
  examples: { type: Array, default: () => [] },
  plan: { type: Array, default: () => [] },
  parseState: { type: Object, default: () => ({ status: 'idle', confidence: 0 }) },
  execution: { type: Object, default: () => ({ status: 'idle', completedCount: 0, currentIndex: -1 }) },
  canRollback: { type: Boolean, default: false }
})

const emit = defineEmits(['update:open', 'update:input', 'parse', 'confirm', 'cancel', 'rollback', 'clear'])
const { tt } = useShopI18n()
const inputValue = computed({ get: () => props.input, set: value => emit('update:input', value) })
const progressWidth = computed(() => props.plan.length ? Math.round(((props.execution.completedCount || 0) / props.plan.length) * 100) : 0)

function selectExample(example) {
  emit('update:input', example)
}

function stepStatus(index) {
  if (props.execution.status === 'rolled_back') return tt('writer.instructionHub.rolledBack')
  if (index < (props.execution.completedCount || 0)) return tt('writer.instructionHub.completed')
  if (index === props.execution.currentIndex && props.execution.status === 'running') return tt('writer.instructionHub.running')
  return tt('writer.instructionHub.pending')
}
</script>

<style scoped>
.instruction-hub-card { margin-bottom: 24rpx; padding: 24rpx 26rpx; border: 1px solid #E3E8D5; border-radius: 16rpx; background: #FFFFFF; box-shadow: 0 2rpx 12rpx rgba(40, 50, 20, .04);  box-sizing: border-box; width: 100%; max-width: 100%; }
.instruction-hub-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16rpx; cursor: pointer; }
.instruction-hub-heading { min-width: 0; }
.instruction-hub-title { display: block; color: #20251A; font-size: 26rpx; font-weight: 800; }
.instruction-hub-subtitle { display: block; margin-top: 7rpx; color: #8A907C; font-size: 19rpx; line-height: 1.45; }
.instruction-hub-head-meta { display: flex; flex-direction: column; align-items: flex-end; gap: 8rpx; flex-shrink: 0; }
.instruction-hub-mode { flex-shrink: 0; padding: 6rpx 10rpx; border-radius: 100rpx; background: #F0F7D8; color: #5B7400; font-size: 18rpx; font-weight: 700; }
.instruction-hub-toggle { color: #5A788B; font-size: 20rpx; font-weight: 700; }
.instruction-hub-mode-note { margin-top: 14rpx; padding: 12rpx 14rpx; border-radius: 8rpx; background: #F7F8F2; color: #68703F; font-size: 19rpx; line-height: 1.45; }
.instruction-hub-input-row { display: flex; align-items: flex-end; gap: 10rpx; margin-top: 16rpx; }
.instruction-hub-input { flex: 1; min-height: 82rpx; padding: 14rpx; box-sizing: border-box; border: 2rpx solid #E4E8D9; border-radius: 10rpx; background: #FCFCF9; color: #333333; font-size: 21rpx; line-height: 1.5; }
.instruction-hub-parse-btn, .instruction-hub-action { padding: 13rpx 16rpx; border-radius: 9rpx; color: #FFFFFF; background: #1C2117; font-size: 20rpx; font-weight: 800; white-space: nowrap; }
.instruction-hub-parse-btn.disabled { opacity: .45; }
.instruction-hub-examples { display: flex; flex-wrap: wrap; align-items: center; gap: 8rpx; margin-top: 12rpx; }
.instruction-hub-examples-label { color: #8B9180; font-size: 18rpx; }
.instruction-hub-example { padding: 7rpx 10rpx; border-radius: 7rpx; background: #F4F6ED; color: #63723A; font-size: 18rpx; }
.instruction-hub-error, .instruction-hub-warning { margin-top: 14rpx; padding: 13rpx 15rpx; border-radius: 8rpx; background: #FFF0EC; color: #A5483B; font-size: 19rpx; line-height: 1.5; }
.instruction-hub-warning { background: #FFF8E7; color: #956D1D; }
.instruction-hub-unresolved { display: block; margin-top: 5rpx; }
.instruction-hub-plan { margin-top: 16rpx; padding: 15rpx; border-radius: 10rpx; background: #F8FAF3; }
.instruction-hub-plan-head, .instruction-hub-progress-head { display: flex; align-items: center; justify-content: space-between; gap: 12rpx; }
.instruction-hub-plan-title { color: #526900; font-size: 21rpx; font-weight: 800; }
.instruction-hub-confidence { color: #85906F; font-size: 18rpx; }
.instruction-hub-step { display: flex; align-items: flex-start; gap: 10rpx; margin-top: 10rpx; padding: 11rpx; border-radius: 8rpx; background: #FFFFFF; }
.instruction-hub-step-index { flex-shrink: 0; width: 30rpx; height: 30rpx; border-radius: 50%; background: #E2F0B7; color: #587000; font-size: 18rpx; line-height: 30rpx; text-align: center; font-weight: 800; }
.instruction-hub-step-main { flex: 1; min-width: 0; }
.instruction-hub-step-title, .instruction-hub-step-change { display: block; }
.instruction-hub-step-title { color: #333333; font-size: 20rpx; font-weight: 700; line-height: 1.4; }
.instruction-hub-step-change { margin-top: 4rpx; color: #858C78; font-size: 18rpx; line-height: 1.45; }
.instruction-hub-step-status { flex-shrink: 0; color: #79903B; font-size: 18rpx; }
.instruction-hub-progress { margin-top: 16rpx; padding: 13rpx 15rpx; border-radius: 9rpx; background: #F2F5EA; color: #63723A; font-size: 19rpx; }
.instruction-hub-progress-head { align-items: flex-start; }
.instruction-hub-progress-bg { height: 8rpx; margin-top: 10rpx; overflow: hidden; border-radius: 8rpx; background: #DCE5C9; }
.instruction-hub-progress-fill { height: 100%; border-radius: 8rpx; background: #9EBD2D; transition: width .2s ease; }
.instruction-hub-actions { display: flex; flex-wrap: wrap; gap: 9rpx; margin-top: 16rpx; }
.instruction-hub-action { background: #1C2117; }
.instruction-hub-action.warning { background: #A94B3F; }
.instruction-hub-action.secondary { background: #EAF2D5; color: #5B7400; }
.instruction-hub-action.ghost { background: #F2F3EE; color: #66705B; }
@media screen and (max-width: 680px) {
  .instruction-hub-card { padding: 20rpx; border-radius: 14rpx; }
  .instruction-hub-head { flex-direction: column; }
  .instruction-hub-mode { align-self: flex-start; }
  .instruction-hub-input-row { align-items: stretch; flex-direction: column; }
  .instruction-hub-parse-btn { text-align: center; }
  .instruction-hub-progress-head { align-items: flex-start; flex-direction: column; }
}
</style>
