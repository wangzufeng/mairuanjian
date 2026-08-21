import { ref, computed } from 'vue'
import { calculateChangedBlockIds, compareVersionBlocks, createUniqueId, getRoundLabel, normalizeBlocks, normalizeChangeReasons, reuseBlockIds } from '../common_th_user/version-diff.js'

const STORAGE_KEY_DRAFTS = 'flowwrite_drafts'

function cloneValue(value) {
  try { return JSON.parse(JSON.stringify(value)) } catch (e) { return value }
}

function serializeValue(value) {
  try { return JSON.stringify(value ?? {}) } catch (e) { return '' }
}

function comparableBlocks(blocks) {
  return normalizeBlocks(blocks).map(block => ({ type: block.type, text: block.text }))
}

function inferEditorBlockType(text, index) {
  if (index === 0) return 'title'
  return /^(?:一、|二、|三、|四、|五、|六、|七、|八、|九、|十、|\d+\.)/.test(String(text || '').trim()) ? 'heading' : 'paragraph'
}

function sameVersionSnapshot(left, right) {
  if (!left || !right) return false
  return left.content === right.content &&
    serializeValue(comparableBlocks(left.blocks)) === serializeValue(comparableBlocks(right.blocks)) &&
    (left.title || '') === (right.title || '') &&
    (left.seoTitle || '') === (right.seoTitle || '') &&
    (left.seoDescription || '') === (right.seoDescription || '') &&
    (left.module || '') === (right.module || '') &&
    serializeValue(left.generationConfig) === serializeValue(right.generationConfig) &&
    (left.versionType || 'original') === (right.versionType || 'original') &&
    serializeValue(left.brief) === serializeValue(right.brief) &&
    serializeValue(left.claimMap) === serializeValue(right.claimMap) &&
    serializeValue(left.blockSourceMap) === serializeValue(right.blockSourceMap)
}

export function useDraftVersions(options = {}) {
  const activeWorkspaceId = options.activeWorkspaceId
  const defaultWorkspaceId = options.defaultWorkspaceId || 'workspace_default'
  const articleBlocks = options.articleBlocks
  const fullTextContent = options.fullTextContent
  const isEditMode = options.isEditMode
  const isGenerating = options.isGenerating
  const currentModule = options.currentModule
  const selectedGenre = options.selectedGenre
  const selectedTone = options.selectedTone
  const selectedLength = options.selectedLength
  const currentLocale = options.currentLocale
  const setLocale = options.setLocale
  const brief = options.brief
  const seoTitle = options.seoTitle
  const seoDescription = options.seoDescription
  const selectedSourceIds = options.selectedSourceIds
  const workspaceSources = options.workspaceSources
  const claimLinks = options.claimLinks
  const blockSourceMap = options.blockSourceMap
  const getGenerationBrief = options.getGenerationBrief || (() => ({}))
  const draftList = ref([])
  const currentDraftId = ref('')
  const versionType = ref('original')
  const versionTypeOptions = [
    { key: 'original', label: '原始版', desc: '按当前简报生成' },
    { key: 'conservative', label: '保守版', desc: '更严谨，减少夸张表达' },
    { key: 'creative', label: '创意版', desc: '更有画面感和传播性' },
    { key: 'professional', label: '专业版', desc: '强调结构、数据与可信度' }
  ]
  const compareOpen = ref(false)
  const compareDraftId = ref('')
  const workspaceDrafts = computed(() => draftList.value.filter(item => !item.workspaceId || item.workspaceId === activeWorkspaceId.value))
  const compareDraft = computed(() => draftList.value.find(draft => draft.id === compareDraftId.value) || null)
  const currentCompareBlocks = computed(() => isEditMode.value ? getEditorBlocks() : normalizeBlocks(articleBlocks.value))
  const compareHistoryBlocks = computed(() => compareDraft.value ? normalizeBlocks(compareDraft.value.blocks, compareDraft.value.content) : [])
  const currentCompareText = computed(() => currentCompareBlocks.value.map(block => block.text).join('\n\n'))
  const compareHistoryText = computed(() => compareHistoryBlocks.value.map(block => block.text).join('\n\n'))
  const compareHistoryLength = computed(() => compareDraft.value ? (compareDraft.value.wordCount || compareHistoryText.value.length) : 0)
  const currentCompareStats = computed(() => {
    const text = currentCompareText.value
    const paragraphs = text.split('\n\n').filter(item => item.trim()).length
    return { length: text.length, paragraphs, delta: text.length - compareHistoryLength.value }
  })
  const currentCompareMeta = computed(() => {
    if (!currentDraftId.value) return { changeReason: [] }
    const currentDraft = draftList.value.find(draft => draft.id === currentDraftId.value)
    if (!currentDraft) return { changeReason: [] }
    const savedText = currentDraft.content || (currentDraft.blocks || []).map(block => block.text).join('\n\n')
    return savedText === currentCompareText.value ? currentDraft : { changeReason: [] }
  })
  const compareDiff = computed(() => {
    const currentBrief = currentCompareMeta.value?.brief || brief?.value || {}
    return compareVersionBlocks(currentCompareBlocks.value, compareHistoryBlocks.value, {
      topic: options.topicText?.value || '',
      brief: currentBrief,
      currentBrief,
      historyBrief: compareDraft.value?.brief || {},
      currentMeta: currentCompareMeta.value,
      historyMeta: compareDraft.value || {}
    })
  })

  function getVersionTypeLabel(type) {
    const item = versionTypeOptions.find(option => option.key === type)
    return item ? item.label : '原始版'
  }

  function normalizeVersion(version = {}) {
    const round = Number.isFinite(Number(version.round)) && Number(version.round) > 0 ? Math.floor(Number(version.round)) : 1
    return {
      ...version,
      workspaceId: version.workspaceId || defaultWorkspaceId,
      round,
      roundLabel: version.roundLabel || getRoundLabel(round),
      basedOnVersionId: version.basedOnVersionId || null,
      parentVersionPruned: Boolean(version.parentVersionPruned),
      changedBlockIds: Array.isArray(version.changedBlockIds) ? [...version.changedBlockIds] : [],
      changeReason: normalizeChangeReasons(version.changeReason)
    }
  }

  function saveDrafts() {
    try { uni.setStorageSync(STORAGE_KEY_DRAFTS, JSON.stringify(draftList.value)) } catch (e) {}
  }

  function repairParentLinks() {
    const ids = new Set(draftList.value.map(draft => draft.id))
    draftList.value = draftList.value.map(draft => {
      if (draft.basedOnVersionId && !ids.has(draft.basedOnVersionId)) {
        return { ...draft, basedOnVersionId: null, parentVersionPruned: true }
      }
      return draft
    })
  }

  function collectParentChain(startId) {
    const protectedIds = new Set()
    let id = startId
    while (id && !protectedIds.has(id)) {
      const draft = draftList.value.find(item => item.id === id)
      if (!draft) break
      protectedIds.add(id)
      id = draft.basedOnVersionId || ''
    }
    return protectedIds
  }

  function pruneDrafts(preferredId = '') {
    const protectedIds = collectParentChain(preferredId || currentDraftId.value)
    const removedIds = []
    while (draftList.value.length > 12) {
      let candidateIndex = -1
      for (let index = draftList.value.length - 1; index >= 0; index -= 1) {
        if (!protectedIds.has(draftList.value[index].id)) {
          candidateIndex = index
          break
        }
      }
      if (candidateIndex < 0) {
        for (let index = draftList.value.length - 1; index >= 0; index -= 1) {
          const id = draftList.value[index].id
          if (id !== currentDraftId.value && id !== preferredId) {
            candidateIndex = index
            break
          }
        }
      }
      if (candidateIndex < 0) break
      removedIds.push(draftList.value[candidateIndex].id)
      draftList.value.splice(candidateIndex, 1)
    }
    repairParentLinks()
    return removedIds
  }

  function loadSavedDrafts() {
    try {
      const raw = uni.getStorageSync(STORAGE_KEY_DRAFTS)
      if (!raw) return
      const saved = typeof raw === 'string' ? JSON.parse(raw) : raw
      draftList.value = Array.isArray(saved) ? saved.map(normalizeVersion) : []
      repairParentLinks()
      pruneDrafts()
      saveDrafts()
    } catch (e) {}
  }

  function getUniqueVersionId() {
    let id = createUniqueId('version')
    while (draftList.value.some(draft => draft.id === id)) id = createUniqueId('version')
    return id
  }

  function addDraft(draft) {
    const normalized = normalizeVersion(draft)
    draftList.value = draftList.value.filter(item => item.id !== normalized.id)
    draftList.value.unshift(normalized)
    pruneDrafts(normalized.id)
    saveDrafts()
  }

  function getEditorBlocks() {
    if (!isEditMode.value) return JSON.parse(JSON.stringify(articleBlocks.value || []))
    const previousBlocks = Array.isArray(articleBlocks.value) ? articleBlocks.value : []
    const parts = fullTextContent.value.split('\n\n').filter(item => item.trim()).map((text, index) => ({
      type: inferEditorBlockType(text, index),
      text
    }))
    return reuseBlockIds(parts, previousBlocks, 'block_saved', { preserveType: true })
  }

  function buildVersionRecord(saveOptions = {}) {
    const content = isEditMode.value ? fullTextContent.value : (articleBlocks.value || []).map(block => block.text).join('\n\n')
    if (!content.trim()) return null
    const blocks = getEditorBlocks()
    const title = saveOptions.title || seoTitle.value.trim() || blocks[0]?.text || options.topicText?.value || 'FlowWrite 文章'
    const requestedParentId = saveOptions.basedOnVersionId !== undefined ? saveOptions.basedOnVersionId : (currentDraftId.value || null)
    const parent = requestedParentId ? draftList.value.find(draft => draft.id === requestedParentId) : null
    const parentId = parent ? requestedParentId : null
    const round = Number.isFinite(Number(saveOptions.round)) && Number(saveOptions.round) > 0 ? Math.floor(Number(saveOptions.round)) : (parent ? Number(parent.round || 1) + 1 : 1)
    const defaultReason = {
      blockId: saveOptions.blockId ?? null,
      type: saveOptions.reasonType || 'manual',
      text: saveOptions.reasonText || '手动保存当前版本',
      auditIssueIds: saveOptions.auditIssueIds || []
    }
    const changeReason = normalizeChangeReasons(saveOptions.changeReason || defaultReason)
    const changedBlockIds = Array.isArray(saveOptions.changedBlockIds) ? [...saveOptions.changedBlockIds] : calculateChangedBlockIds(parent?.blocks || [], blocks)
    return normalizeVersion({
      id: saveOptions.id || getUniqueVersionId(),
      title,
      module: currentModule.value,
      blocks,
      content,
      workspaceId: activeWorkspaceId.value || defaultWorkspaceId,
      brief: cloneValue(saveOptions.briefOverride || getGenerationBrief()),
      claimMap: claimLinks?.value ? cloneValue(claimLinks.value) : {},
      blockSourceMap: blockSourceMap?.value ? cloneValue(blockSourceMap.value) : {},
      versionType: versionType.value,
      generationConfig: cloneValue(saveOptions.generationConfigOverride || {
        module: currentModule.value,
        genre: selectedGenre?.value || '',
        tone: selectedTone?.value || '',
        length: selectedLength?.value || '',
        locale: currentLocale?.value || '',
        topic: options.topicText?.value || ''
      }),
      round,
      basedOnVersionId: parentId,
      changedBlockIds,
      changeReason,
      seoTitle: title,
      seoDescription: options.seoDescriptionPreview ? options.seoDescriptionPreview.value : seoDescription.value,
      wordCount: content.length,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    })
  }

  function saveCurrentVersion(saveOptions = {}) {
    const savedVersion = buildVersionRecord(saveOptions)
    if (!savedVersion) {
      if (!saveOptions.silent) uni.showToast({ title: '请先生成或编辑正文', icon: 'none' })
      return null
    }
    const previous = currentDraftId.value ? draftList.value.find(draft => draft.id === currentDraftId.value) : null
    if (previous && sameVersionSnapshot(previous, savedVersion)) {
      if (!saveOptions.silent) uni.showToast({ title: '当前内容未发生变化', icon: 'none' })
      return previous
    }
    currentDraftId.value = savedVersion.id
    addDraft(savedVersion)
    if (!saveOptions.silent) uni.showToast({ title: `${getVersionTypeLabel(versionType.value)}已保存 · 第${savedVersion.round}轮`, icon: 'none' })
    return savedVersion
  }

  function loadDraft(draft) {
    if (!draft || isGenerating?.value) return
    const normalized = normalizeVersion(draft)
    if (normalized.basedOnVersionId && !draftList.value.some(item => item.id === normalized.basedOnVersionId)) {
      normalized.basedOnVersionId = null
      normalized.parentVersionPruned = true
    }
    currentDraftId.value = normalized.id
    versionType.value = normalized.versionType || 'original'
    if (normalized.seoTitle || normalized.title) seoTitle.value = normalized.seoTitle || normalized.title
    if (normalized.seoDescription || normalized.content) seoDescription.value = normalized.seoDescription || normalized.content.replace(/\s+/g, ' ').substring(0, 120)
    if (normalized.module) currentModule.value = normalized.module
    if (normalized.generationConfig) {
      if (selectedGenre && normalized.generationConfig.genre) selectedGenre.value = normalized.generationConfig.genre
      if (selectedTone && normalized.generationConfig.tone) selectedTone.value = normalized.generationConfig.tone
      if (selectedLength && normalized.generationConfig.length) selectedLength.value = normalized.generationConfig.length
      if (options.topicText && normalized.generationConfig.topic) options.topicText.value = normalized.generationConfig.topic
      if (setLocale && normalized.generationConfig.locale) setLocale(normalized.generationConfig.locale)
    }
    if (normalized.brief) {
      brief.value = { ...brief.value, ...cloneValue(normalized.brief) }
      if (Array.isArray(normalized.brief.sourceIds)) selectedSourceIds.value = normalized.brief.sourceIds.filter(id => workspaceSources.value.some(item => item.id === id))
    }
    if (claimLinks) claimLinks.value = normalized.claimMap ? cloneValue(normalized.claimMap) : {}
    if (blockSourceMap) blockSourceMap.value = normalized.blockSourceMap ? cloneValue(normalized.blockSourceMap) : {}
    if (normalized.blocks && normalized.blocks.length > 0) articleBlocks.value = cloneValue(normalized.blocks)
    else if (normalized.content) articleBlocks.value = normalized.content.split('\n\n').map((text, index) => ({ id: createUniqueId(`block_d${index}`), type: index === 0 ? 'title' : 'paragraph', text }))
    fullTextContent.value = articleBlocks.value.map(block => block.text).join('\n\n')
    isEditMode.value = false
  }

  function openDraftCompare(draft) {
    if (!draft) return
    compareDraftId.value = draft.id
    compareOpen.value = true
  }

  function restoreComparedDraft() {
    if (!compareDraft.value) return
    loadDraft(compareDraft.value)
    compareOpen.value = false
    uni.showToast({ title: `已恢复第${compareDraft.value.round || 1}轮，下一次修改将从此版本分支`, icon: 'none' })
  }

  function deleteDraft(id) {
    const deletingCurrent = currentDraftId.value === id
    draftList.value = draftList.value.filter(item => item.id !== id)
    if (deletingCurrent) currentDraftId.value = ''
    if (compareDraftId.value === id) {
      compareDraftId.value = ''
      compareOpen.value = false
    }
    repairParentLinks()
    saveDrafts()
  }

  function clearDrafts() {
    const activeId = activeWorkspaceId.value
    const deletingCurrent = draftList.value.some(item => item.id === currentDraftId.value && (!item.workspaceId || item.workspaceId === activeId))
    const deletingCompared = compareDraft.value && (!compareDraft.value.workspaceId || compareDraft.value.workspaceId === activeId)
    draftList.value = draftList.value.filter(item => item.workspaceId && item.workspaceId !== activeId)
    if (deletingCurrent) currentDraftId.value = ''
    if (deletingCompared) {
      compareDraftId.value = ''
      compareOpen.value = false
    }
    repairParentLinks()
    saveDrafts()
  }

  return { currentDraftId, draftList, versionType, versionTypeOptions, compareOpen, compareDraftId, workspaceDrafts, compareDraft, currentCompareText, compareHistoryLength, currentCompareStats, compareDiff, getVersionTypeLabel, getRoundLabel, saveDrafts, loadSavedDrafts, addDraft, saveCurrentVersion, loadDraft, openDraftCompare, restoreComparedDraft, deleteDraft, clearDrafts }
}
