<template>
  <view class="workspace-context-card">
    <view class="workspace-context-head" @tap="emit('update:panel-open', !panelOpen)">
      <view class="workspace-context-info">
        <text class="workspace-context-title">{{ tt('writer.components.workspace.title', { name: getWorkspaceName(activeWorkspace) }) }}</text>
        <text class="workspace-context-sub">{{ tt('writer.components.workspace.subtitle') }}</text>
      </view>
      <text class="workspace-context-toggle">{{ panelOpen ? tt('writer.ui.collapse') + ' ▲' : tt('writer.ui.expand') + ' ▼' }}</text>
    </view>
    <view v-if="panelOpen" class="workspace-context-body">
      <view class="workspace-list">
        <view v-for="workspace in workspaceList" :key="workspace.id" class="workspace-item" :class="{ active: activeWorkspaceId === workspace.id }">
          <view class="workspace-item-main" @tap="emit('switch', workspace.id)">
            <text class="workspace-item-check">{{ activeWorkspaceId === workspace.id ? '✓' : '○' }}</text>
            <text class="workspace-item-name">{{ getWorkspaceName(workspace) }}</text>
          </view>
          <view v-if="editingId === workspace.id" class="workspace-edit-row">
            <input class="workspace-edit-input" :value="editingName" @input="emit('update:editing-name', valueOf($event))" @confirm="emit('save-rename')" />
            <text class="workspace-inline-action" @tap="emit('save-rename')">{{ tt('writer.components.workspace.save') }}</text>
            <text class="workspace-inline-action muted" @tap="emit('cancel-rename')">{{ tt('writer.components.workspace.cancel') }}</text>
          </view>
          <view v-else class="workspace-item-actions">
            <text class="workspace-inline-action" @tap.stop="emit('begin-rename', workspace)">{{ tt('writer.components.workspace.rename') }}</text>
            <text v-if="workspace.id !== defaultWorkspaceId" class="workspace-inline-action danger" @tap.stop="emit('delete', workspace)">{{ tt('writer.components.workspace.delete') }}</text>
          </view>
        </view>
      </view>
      <view class="workspace-create-row">
        <input class="workspace-create-input" :value="draftName" :placeholder="tt('writer.components.workspace.placeholder')" @input="emit('update:draft-name', valueOf($event))" @confirm="emit('create')" />
        <view class="workspace-create-btn" @tap="emit('create')"><text>{{ tt('writer.components.workspace.create') }}</text></view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { toRefs } from 'vue'
import { useShopI18n } from '../../common_th_user/shop-i18n.js'

const { tt } = useShopI18n()

const props = defineProps({
  workspaceList: { type: Array, default: () => [] },
  activeWorkspaceId: { type: String, default: '' },
  activeWorkspace: { type: Object, default: null },
  panelOpen: { type: Boolean, default: true },
  draftName: { type: String, default: '' },
  editingId: { type: String, default: '' },
  editingName: { type: String, default: '' },
  defaultWorkspaceId: { type: String, default: 'workspace_default' }
})
const emit = defineEmits(['update:panel-open', 'update:draft-name', 'update:editing-name', 'create', 'switch', 'begin-rename', 'cancel-rename', 'save-rename', 'delete'])
function valueOf(event) {
  return event?.detail?.value ?? event?.target?.value ?? ''
}
function getWorkspaceName(workspace) {
  if (!workspace) return tt('writer.components.workspace.default')
  if (
    workspace.id === props.defaultWorkspaceId ||
    workspace.id === 'workspace_default' ||
    workspace.name === '默认工作区' ||
    workspace.name === 'Default Workspace' ||
    workspace.name === 'Рабочее пространство по умолчанию' ||
    workspace.name === 'เวิร์กสเปซเริ่มต้น'
  ) {
    return tt('writer.components.workspace.default')
  }
  return workspace.name
}
const { workspaceList, activeWorkspaceId, activeWorkspace, panelOpen, draftName, editingId, editingName, defaultWorkspaceId } = toRefs(props)
</script>

<style scoped>
.workspace-context-card {
  margin-bottom: 24rpx;
  padding: 22rpx 28rpx;
  background: #FFFFFF;
  border-radius: 16rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
}
.workspace-context-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
  cursor: pointer;
  width: 100%;
  box-sizing: border-box;
}
.workspace-context-info {
  flex: 1;
  min-width: 0;
}
.workspace-context-title {
  display: block;
  color: #1A1A1A;
  font-size: 25rpx;
  font-weight: 800;
  word-break: break-word;
}
.workspace-context-sub {
  display: block;
  margin-top: 6rpx;
  color: #8B938B;
  font-size: 19rpx;
  line-height: 1.45;
  word-break: break-word;
}
.workspace-context-toggle {
  flex-shrink: 0;
  color: #6A7D61;
  font-size: 20rpx;
  white-space: nowrap;
}
.workspace-context-body {
  margin-top: 18rpx;
  padding-top: 18rpx;
  border-top: 2rpx solid #F0F0EC;
  width: 100%;
  box-sizing: border-box;
}
.workspace-list {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
  width: 100%;
  box-sizing: border-box;
}
.workspace-item {
  width: 100%;
  box-sizing: border-box;
  padding: 12rpx 14rpx;
  border: 2rpx solid #E8E8E2;
  border-radius: 10rpx;
  background: #FAFAF7;
}
.workspace-item.active { border-color: #A8C942; background: #F4F9E5; }
.workspace-item-main { display: flex; align-items: center; gap: 8rpx; min-width: 0; }
.workspace-item-check { color: #648000; font-size: 20rpx; font-weight: 800; flex-shrink: 0; }
.workspace-item-name { color: #333333; font-size: 21rpx; font-weight: 700; word-break: break-word; }
.workspace-item-actions, .workspace-edit-row { display: flex; align-items: center; gap: 12rpx; margin-top: 9rpx; flex-wrap: wrap; }
.workspace-inline-action { color: #5E7E00; font-size: 18rpx; font-weight: 700; }
.workspace-inline-action.muted { color: #999999; }
.workspace-inline-action.danger { color: #B45C5C; }
.workspace-edit-input, .workspace-create-input { box-sizing: border-box; width: 100%; border: 2rpx solid #E6E8DF; border-radius: 9rpx; background: #FAFAF7; color: #333333; font-size: 20rpx; }
.workspace-edit-input { flex: 1; min-width: 0; height: 48rpx; padding: 0 10rpx; }
.workspace-create-row { display: flex; align-items: center; gap: 10rpx; margin-top: 14rpx; width: 100%; box-sizing: border-box; }
.workspace-create-input { flex: 1; min-width: 0; height: 62rpx; padding: 0 14rpx; }
.workspace-create-btn { padding: 12rpx 16rpx; border-radius: 9rpx; background: #1A1A1A; color: #C8FF3E; text-align: center; font-size: 20rpx; font-weight: 700; flex-shrink: 0; }
@media screen and (max-width: 750px) {
  .workspace-context-card { padding: 20rpx; border-radius: 14rpx; }
  .workspace-create-row { flex-direction: column; align-items: stretch; }
  .workspace-create-btn { justify-content: center; }
}
</style>
