<template>
  <view class="publish-toolbox-card" v-if="open">
    <view class="publish-toolbox-head"><view><text class="publish-toolbox-title">{{ tt('writer.components.publishToolbox.title') }}</text><text class="publish-toolbox-sub">{{ tt('writer.components.publishToolbox.subtitle') }}</text></view><text class="qt-result-close" @tap="emit('close')">✕</text></view>
    <view class="publish-toolbox-grid"><view class="toolbox-field"><text class="toolbox-label">{{ tt('writer.components.publishToolbox.coverTitle') }}</text><input class="toolbox-input" :value="toolkit.coverTitle" @input="update('coverTitle', $event)" /></view><view class="toolbox-field"><text class="toolbox-label">{{ tt('writer.components.publishToolbox.coverSubtitle') }}</text><input class="toolbox-input" :value="toolkit.coverSubtitle" @input="update('coverSubtitle', $event)" /></view><view class="toolbox-field toolbox-field-wide"><text class="toolbox-label">{{ tt('writer.components.publishToolbox.summary') }}</text><textarea class="toolbox-textarea" :value="toolkit.summary" maxlength="220" @input="update('summary', $event)" /></view><view class="toolbox-field toolbox-field-wide"><text class="toolbox-label">{{ tt('writer.components.publishToolbox.imagePrompt') }}</text><textarea class="toolbox-textarea" :value="toolkit.imagePrompt" maxlength="400" @input="update('imagePrompt', $event)" /></view><view class="toolbox-field"><text class="toolbox-label">{{ tt('writer.components.publishToolbox.authorBio') }}</text><textarea class="toolbox-textarea small" :value="toolkit.authorBio" maxlength="180" @input="update('authorBio', $event)" /></view><view class="toolbox-field"><text class="toolbox-label">{{ tt('writer.components.publishToolbox.engagement') }}</text><textarea class="toolbox-textarea small" :value="toolkit.engagementQuestion" maxlength="180" @input="update('engagementQuestion', $event)" /></view><view class="toolbox-field"><text class="toolbox-label">{{ tt('writer.components.publishToolbox.cta') }}</text><textarea class="toolbox-textarea small" :value="toolkit.callToAction" maxlength="180" @input="update('callToAction', $event)" /></view><view class="toolbox-field"><text class="toolbox-label">{{ tt('writer.components.publishToolbox.publishTime') }}</text><textarea class="toolbox-textarea small" :value="toolkit.publishTime" maxlength="180" @input="update('publishTime', $event)" /></view></view>
    <view class="toolbox-actions"><view class="toolbox-regenerate-btn" @tap="emit('regenerate')"><text>{{ tt('writer.components.publishToolbox.regenerate') }}</text></view></view>
    <view class="toolbox-export-head"><text class="toolbox-label">{{ tt('writer.components.publishToolbox.export') }}</text><text class="toolbox-export-note">{{ tt('writer.components.publishToolbox.exportNote') }}</text></view>
    <view class="toolbox-export-row"><view class="toolbox-export-btn" :class="{ active: exportFormat === 'text' }" @tap="emit('export', 'text')"><text>{{ tt('writer.components.publishToolbox.text') }}</text></view><view class="toolbox-export-btn" :class="{ active: exportFormat === 'markdown' }" @tap="emit('export', 'markdown')"><text>{{ tt('writer.components.publishToolbox.markdown') }}</text></view><view class="toolbox-export-btn" :class="{ active: exportFormat === 'html' }" @tap="emit('export', 'html')"><text>{{ tt('writer.components.publishToolbox.html') }}</text></view></view>
  </view>
</template>

<script setup>
import { toRefs } from 'vue'
import { useShopI18n } from '../../common_th_user/shop-i18n.js'

const { tt } = useShopI18n()

const props = defineProps({ open: { type: Boolean, default: false }, toolkit: { type: Object, default: () => ({}) }, exportFormat: { type: String, default: 'text' } })
const emit = defineEmits(['close', 'update:toolkit', 'regenerate', 'export'])
function valueOf(event) { return event?.detail?.value ?? event?.target?.value ?? event }
function update(key, event) { emit('update:toolkit', { ...props.toolkit, [key]: valueOf(event) }) }
const { open, toolkit, exportFormat } = toRefs(props)
</script>

<style scoped>
.publish-toolbox-card { margin-bottom: 24rpx; padding: 26rpx 28rpx; border-radius: 16rpx; background: #FFFFFF; box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);  box-sizing: border-box; width: 100%; max-width: 100%; }
.publish-toolbox-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16rpx; } .publish-toolbox-title { display: block; color: #1A1A1A; font-size: 26rpx; font-weight: 800; } .publish-toolbox-sub { display: block; margin-top: 7rpx; color: #888888; font-size: 20rpx; }
.publish-toolbox-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14rpx; margin-top: 22rpx; } .toolbox-field { min-width: 0; } .toolbox-field-wide { grid-column: 1 / -1; } .toolbox-label { display: block; margin-bottom: 8rpx; color: #444444; font-size: 21rpx; font-weight: 700; }
.toolbox-input, .toolbox-textarea { box-sizing: border-box; width: 100%; border: 2rpx solid #E8E8E2; border-radius: 9rpx; background: #FAFAF7; color: #333333; font-size: 21rpx; } .toolbox-input { height: 66rpx; padding: 0 14rpx; } .toolbox-textarea { min-height: 112rpx; padding: 12rpx 14rpx; line-height: 1.55; } .toolbox-textarea.small { min-height: 96rpx; }
.toolbox-actions { margin-top: 18rpx; } .toolbox-regenerate-btn { padding: 13rpx; border-radius: 9rpx; background: #F0F7D8; color: #5E7E00; text-align: center; font-size: 21rpx; font-weight: 700; } .toolbox-export-head { display: flex; align-items: center; justify-content: space-between; gap: 12rpx; margin-top: 24rpx; padding-top: 20rpx; border-top: 2rpx solid #F0F0EC; } .toolbox-export-note { color: #999999; font-size: 19rpx; } .toolbox-export-row { display: flex; flex-wrap: wrap; gap: 10rpx; margin-top: 12rpx; } .toolbox-export-btn { padding: 11rpx 14rpx; border-radius: 8rpx; background: #F5F5F0; color: #666666; font-size: 20rpx; } .toolbox-export-btn.active { background: #1A1A1A; color: #C8FF3E; }
.qt-result-close { color: #AAAAAA; font-size: 22rpx; cursor: pointer; }
@media screen and (max-width: 750px) {
  .publish-toolbox-card { padding: 20rpx; border-radius: 14rpx; }
  .publish-toolbox-grid { grid-template-columns: 1fr; }
  .toolbox-field-wide { grid-column: auto; }
}
</style>
