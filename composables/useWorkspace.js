import { ref, computed } from 'vue'
import { useShopI18n } from '../common_th_user/shop-i18n.js'

export const DEFAULT_WORKSPACE_ID = 'workspace_default'
const STORAGE_KEY_WORKSPACES = 'flowwrite_workspaces'
const STORAGE_KEY_ACTIVE_WORKSPACE = 'flowwrite_active_workspace'

export function useWorkspace(options = {}) {
  const { tt } = useShopI18n()
  const workspaceList = ref([{ id: DEFAULT_WORKSPACE_ID, name: '默认工作区', createdAt: Date.now(), updatedAt: Date.now() }])
  const activeWorkspaceId = ref(DEFAULT_WORKSPACE_ID)
  const workspacePanelOpen = ref(false)
  const workspaceDraftName = ref('')
  const workspaceEditingId = ref('')
  const workspaceEditingName = ref('')
  const activeWorkspace = computed(() => workspaceList.value.find(item => item.id === activeWorkspaceId.value) || workspaceList.value[0])

  function saveWorkspaceState() {
    try {
      uni.setStorageSync(STORAGE_KEY_WORKSPACES, JSON.stringify(workspaceList.value))
      uni.setStorageSync(STORAGE_KEY_ACTIVE_WORKSPACE, activeWorkspaceId.value)
    } catch (e) {}
  }

  function loadWorkspaceState() {
    try {
      const raw = uni.getStorageSync(STORAGE_KEY_WORKSPACES)
      const saved = typeof raw === 'string' ? JSON.parse(raw) : raw
      if (Array.isArray(saved) && saved.length) workspaceList.value = saved
      if (!workspaceList.value.some(item => item.id === DEFAULT_WORKSPACE_ID)) {
        workspaceList.value.unshift({ id: DEFAULT_WORKSPACE_ID, name: '默认工作区', createdAt: Date.now(), updatedAt: Date.now() })
      }
      const savedActive = uni.getStorageSync(STORAGE_KEY_ACTIVE_WORKSPACE)
      if (savedActive && workspaceList.value.some(item => item.id === savedActive)) activeWorkspaceId.value = savedActive
    } catch (e) {
      workspaceList.value = [{ id: DEFAULT_WORKSPACE_ID, name: '默认工作区', createdAt: Date.now(), updatedAt: Date.now() }]
      activeWorkspaceId.value = DEFAULT_WORKSPACE_ID
    }
  }

  function switchWorkspace(workspaceId) {
    if (!workspaceList.value.some(item => item.id === workspaceId)) return
    activeWorkspaceId.value = workspaceId
    if (options.onSwitchWorkspace) options.onSwitchWorkspace(workspaceId)
    saveWorkspaceState()
  }

  function createWorkspace() {
    const name = workspaceDraftName.value.trim()
    if (!name) {
      uni.showToast({ title: tt('writer.ui.messages.workspaceNameRequired') || '请输入工作区名称', icon: 'none' })
      return
    }
    const workspace = { id: `workspace_${Date.now()}`, name, createdAt: Date.now(), updatedAt: Date.now() }
    workspaceList.value.push(workspace)
    workspaceDraftName.value = ''
    saveWorkspaceState()
    switchWorkspace(workspace.id)
    uni.showToast({ title: tt('writer.ui.messages.workspaceCreated') || '工作区已创建', icon: 'none' })
  }

  function beginRenameWorkspace(workspace) {
    workspaceEditingId.value = workspace.id
    workspaceEditingName.value = workspace.name
  }

  function cancelRenameWorkspace() {
    workspaceEditingId.value = ''
    workspaceEditingName.value = ''
  }

  function saveWorkspaceRename() {
    const name = workspaceEditingName.value.trim()
    const workspace = workspaceList.value.find(item => item.id === workspaceEditingId.value)
    if (!workspace || !name) return
    workspace.name = name
    workspace.updatedAt = Date.now()
    cancelRenameWorkspace()
    saveWorkspaceState()
  }

  function deleteWorkspace(workspace) {
    if (!workspace || workspace.id === DEFAULT_WORKSPACE_ID || workspaceList.value.length <= 1) {
      uni.showToast({ title: tt('writer.ui.messages.cannotDeleteDefault') || '默认工作区不能删除', icon: 'none' })
      return
    }
    uni.showModal({
      title: tt('writer.components.workspace.delete') || '删除工作区',
      content: (tt('writer.ui.messages.deleteWorkspaceConfirm', { name: workspace.name }) || `删除「${workspace.name}」后，其中的内容会移动到默认工作区。`),
      success: (result) => {
        if (!result.confirm) return
        if (options.onDeleteWorkspace) options.onDeleteWorkspace(workspace)
        workspaceList.value = workspaceList.value.filter(item => item.id !== workspace.id)
        if (activeWorkspaceId.value === workspace.id) switchWorkspace(DEFAULT_WORKSPACE_ID)
        saveWorkspaceState()
        if (options.onDeleteWorkspacePersist) options.onDeleteWorkspacePersist()
        uni.showToast({ title: tt('writer.ui.messages.workspaceDeleted') || '工作区已删除，内容已迁移', icon: 'none' })
      }
    })
  }

  return {
    DEFAULT_WORKSPACE_ID,
    workspaceList,
    activeWorkspaceId,
    activeWorkspace,
    workspacePanelOpen,
    workspaceDraftName,
    workspaceEditingId,
    workspaceEditingName,
    saveWorkspaceState,
    loadWorkspaceState,
    createWorkspace,
    beginRenameWorkspace,
    cancelRenameWorkspace,
    saveWorkspaceRename,
    switchWorkspace,
    deleteWorkspace
  }
}
