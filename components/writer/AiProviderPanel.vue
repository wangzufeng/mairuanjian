<template>
  <view class="ai-provider-panel">
    <view class="ai-provider-head" @tap="emit('update:open', !open)">
      <view>
        <text class="ai-provider-title">{{ tt('writer.components.ai.title') }}</text>
        <text class="ai-provider-sub">{{ tt('writer.components.ai.subtitle') }}</text>
      </view>
      <view class="ai-provider-head-right">
        <text class="ai-provider-status" :class="statusClass">{{ statusLabel }}</text>
        <text class="ai-provider-toggle">{{ open ? tt('writer.components.ai.collapse') : tt('writer.components.ai.configure') }}</text>
      </view>
    </view>
    <view v-if="open" class="ai-provider-body">
      <view class="ai-mode-list">
        <view v-for="mode in modes" :key="mode.key" class="ai-mode-item" :class="{ active: config.mode === mode.key }" @tap="updateConfig('mode', mode.key)">
          <text class="ai-mode-label">{{ modeLabel(mode) }}</text>
          <text class="ai-mode-desc">{{ modeDescription(mode) }}</text>
        </view>
      </view>
      <view v-if="config.mode !== 'offline'" class="ai-provider-fields">
        <input class="ai-provider-input" :value="config.baseUrl" :placeholder="tt('writer.components.ai.baseUrl')" @input="updateConfig('baseUrl', valueOf($event))" />
        <input class="ai-provider-input" :value="config.model" :placeholder="tt('writer.components.ai.model')" @input="updateConfig('model', valueOf($event))" />
        <input class="ai-provider-input" type="password" :value="config.apiKey" :placeholder="tt('writer.components.ai.apiKey')" @input="updateConfig('apiKey', valueOf($event))" />
        <view class="ai-provider-timeout-row">
          <text class="ai-provider-field-label">{{ tt('writer.components.ai.timeout') }}</text>
          <input class="ai-provider-timeout-input" type="number" :value="config.timeout" @input="updateConfig('timeout', valueOf($event))" />
        </view>
        <text v-if="maskedKey" class="ai-provider-key-hint">{{ tt('writer.components.ai.currentKey', { key: maskedKey }) }}</text>
      </view>
      <view class="ai-provider-actions">
        <view class="ai-provider-save" @tap="emit('save')"><text>{{ tt('writer.components.ai.save') }}</text></view>
        <view v-if="config.mode !== 'offline'" class="ai-provider-test" :class="{ disabled: testing }" @tap="emit('test')"><text>{{ testing ? tt('writer.components.ai.testing') : tt('writer.components.ai.test') }}</text></view>
      </view>
      <text class="ai-provider-message" :class="messageClass">{{ message || modeDescriptionText }}</text>
      <text class="ai-provider-disclaimer">{{ tt('writer.components.ai.disclaimer') }}</text>
    </view>
  </view>
</template>

<script setup>
import { computed, toRefs } from 'vue'
import { useShopI18n } from '../../common_th_user/shop-i18n.js'

const { tt } = useShopI18n()

const props = defineProps({
  open: { type: Boolean, default: false },
  config: { type: Object, default: () => ({ mode: 'offline', baseUrl: '', model: '', apiKey: '', timeout: 30000 }) },
  modes: { type: Array, default: () => [] },
  connected: { type: Boolean, default: false },
  testing: { type: Boolean, default: false },
  message: { type: String, default: '' },
  maskedKey: { type: String, default: '' }
})
const emit = defineEmits(['update:open', 'update:config', 'save', 'test'])
const { open, config, modes, connected, testing, message, maskedKey } = toRefs(props)
function valueOf(event) { return event?.detail?.value ?? event?.target?.value ?? event }
function updateConfig(key, value) { emit('update:config', { ...props.config, [key]: value }) }
function modeLabel(mode) { return mode ? tt(`writer.options.ai.${mode.key}`) : tt('writer.components.ai.selectMode') }
function modeDescription(mode) { return mode ? tt(`writer.components.ai.mode.${mode.key}.desc`) : tt('writer.components.ai.selectMode') }
const currentMode = computed(() => props.modes.find(item => item.key === props.config.mode))
const statusLabel = computed(() => props.config.mode === 'offline' ? tt('writer.components.ai.offlineStatus') : (props.connected ? tt('writer.components.ai.connected', { mode: modeLabel(currentMode.value) }) : tt('writer.components.ai.notConnected', { mode: modeLabel(currentMode.value) })))
const statusClass = computed(() => props.config.mode === 'offline' || props.connected ? 'is-ready' : 'is-warning')
const messageClass = computed(() => props.message && !props.connected && props.config.mode !== 'offline' ? 'is-warning-text' : '')
const modeDescriptionText = computed(() => modeDescription(currentMode.value))
</script>

<style scoped>
.ai-provider-panel { margin: 20rpx 0 24rpx; padding: 22rpx 28rpx; background: #FFFFFF; border: 1px solid #E5E8DF; border-radius: 16rpx; box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);  box-sizing: border-box; width: 100%; max-width: 100%; }
.ai-provider-head { display: flex; align-items: center; justify-content: space-between; gap: 16rpx; cursor: pointer; }
.ai-provider-title { display: block; color: #1A1A1A; font-size: 25rpx; font-weight: 800; }
.ai-provider-sub { display: block; margin-top: 6rpx; color: #8B938B; font-size: 19rpx; line-height: 1.45; }
.ai-provider-head-right { display: flex; align-items: center; gap: 12rpx; flex-shrink: 0; }
.ai-provider-status { padding: 6rpx 10rpx; border-radius: 100rpx; font-size: 18rpx; font-weight: 700; }
.ai-provider-status.is-ready { background: #EEF8DC; color: #5E7E00; }
.ai-provider-status.is-warning { background: #FFF4D6; color: #966B00; }
.ai-provider-toggle { color: #6A7D61; font-size: 20rpx; }
.ai-provider-body { margin-top: 18rpx; padding-top: 18rpx; border-top: 2rpx solid #F0F0EC; }
.ai-mode-list { display: flex; flex-wrap: wrap; gap: 10rpx; }
.ai-mode-item { flex: 1; min-width: 190rpx; padding: 12rpx; border: 2rpx solid #E8E8E2; border-radius: 10rpx; background: #FAFAF7; }
.ai-mode-item.active { border-color: #A8C942; background: #F4F9E5; }
.ai-mode-label, .ai-mode-desc { display: block; }
.ai-mode-label { color: #333333; font-size: 20rpx; font-weight: 700; }
.ai-mode-desc { margin-top: 4rpx; color: #999999; font-size: 17rpx; line-height: 1.4; }
.ai-provider-fields { display: flex; flex-direction: column; gap: 9rpx; margin-top: 14rpx; }
.ai-provider-input, .ai-provider-timeout-input { box-sizing: border-box; border: 2rpx solid #E6E8DF; border-radius: 9rpx; background: #FAFAF7; color: #333333; font-size: 20rpx; }
.ai-provider-input { width: 100%; height: 58rpx; padding: 0 12rpx; }
.ai-provider-timeout-row { display: flex; align-items: center; justify-content: space-between; gap: 12rpx; }
.ai-provider-field-label { color: #666666; font-size: 19rpx; }
.ai-provider-timeout-input { width: 180rpx; height: 52rpx; padding: 0 10rpx; }
.ai-provider-key-hint, .ai-provider-message, .ai-provider-disclaimer { display: block; margin-top: 8rpx; color: #888888; font-size: 18rpx; line-height: 1.45; }
.ai-provider-message.is-warning-text { color: #A56B00; }
.ai-provider-actions { display: flex; gap: 10rpx; margin-top: 14rpx; }
.ai-provider-save, .ai-provider-test { flex: 1; padding: 11rpx 14rpx; border-radius: 9rpx; text-align: center; font-size: 20rpx; font-weight: 700; }
.ai-provider-save { background: #1A1A1A; color: #C8FF3E; }
.ai-provider-test { background: #F0F7D8; color: #5E7E00; }
.ai-provider-test.disabled { opacity: .55; }
.ai-provider-disclaimer { color: #A0A8A0; }
@media screen and (max-width: 750px) {
  .ai-provider-panel { padding: 20rpx; border-radius: 14rpx; }
  .ai-provider-head, .ai-provider-head-right, .ai-provider-timeout-row { align-items: flex-start; flex-direction: column; }
  .ai-provider-head-right { align-items: flex-start; }
  .ai-provider-timeout-input { width: 100%; }
  .ai-provider-actions { flex-direction: column; }
}
</style>
