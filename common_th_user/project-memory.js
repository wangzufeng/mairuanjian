export const PROJECT_MEMORY_STORAGE_KEY = 'flowwrite_project_memory'
export const DEFAULT_PROJECT_MEMORY_WORKSPACE_ID = 'workspace_default'

const LIST_FIELDS = ['glossary', 'bannedWords', 'sellingPoints', 'avoidList']

function textOf(value) {
  return typeof value === 'string' ? value : String(value || '')
}

function uniqueTextList(value) {
  const list = Array.isArray(value) ? value : textOf(value).split(/[,，、\n]/)
  return Array.from(new Set(list.map(item => textOf(item).trim()).filter(Boolean)))
}

function normalizeConfirmedFacts(value) {
  if (!Array.isArray(value)) return []
  return value
    .map((item, index) => {
      const text = textOf(typeof item === 'string' ? item : item?.text || item?.fact).trim()
      if (!text) return null
      return {
        id: item?.id || `fact_${index}_${text.length}`,
        text,
        confirmedAt: Number(item?.confirmedAt) || null
      }
    })
    .filter(Boolean)
}

export function createDefaultProjectMemory(workspaceId = DEFAULT_PROJECT_MEMORY_WORKSPACE_ID) {
  return {
    workspaceId,
    positioning: '',
    targetReader: '',
    glossary: [],
    bannedWords: [],
    sellingPoints: [],
    toneNotes: '',
    structurePrefs: '',
    confirmedFacts: [],
    avoidList: [],
    updatedAt: 0
  }
}

export function normalizeProjectMemory(memory = {}, workspaceId = DEFAULT_PROJECT_MEMORY_WORKSPACE_ID) {
  const source = memory && typeof memory === 'object' ? memory : {}
  const normalized = {
    ...createDefaultProjectMemory(workspaceId),
    ...source,
    workspaceId: source.workspaceId || workspaceId,
    positioning: textOf(source.positioning).trim(),
    targetReader: textOf(source.targetReader).trim(),
    toneNotes: textOf(source.toneNotes).trim(),
    structurePrefs: textOf(source.structurePrefs).trim(),
    confirmedFacts: normalizeConfirmedFacts(source.confirmedFacts),
    updatedAt: Number(source.updatedAt) || 0
  }
  LIST_FIELDS.forEach(field => {
    normalized[field] = uniqueTextList(source[field])
  })
  return normalized
}

export function loadProjectMemories(defaultWorkspaceId = DEFAULT_PROJECT_MEMORY_WORKSPACE_ID) {
  try {
    const raw = uni.getStorageSync(PROJECT_MEMORY_STORAGE_KEY)
    const saved = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (Array.isArray(saved)) {
      return saved.map(item => normalizeProjectMemory(item, item?.workspaceId || defaultWorkspaceId))
    }
    if (saved && typeof saved === 'object') {
      return Object.entries(saved).map(([workspaceId, item]) => normalizeProjectMemory(item, workspaceId || defaultWorkspaceId))
    }
  } catch (error) {}
  return []
}

export function saveProjectMemories(memories = []) {
  const normalized = Array.isArray(memories)
    ? memories.map(item => normalizeProjectMemory(item, item?.workspaceId || DEFAULT_PROJECT_MEMORY_WORKSPACE_ID))
    : []
  try {
    uni.setStorageSync(PROJECT_MEMORY_STORAGE_KEY, JSON.stringify(normalized))
  } catch (error) {}
  return normalized
}

export function getProjectMemory(memories = [], workspaceId = DEFAULT_PROJECT_MEMORY_WORKSPACE_ID) {
  const found = (Array.isArray(memories) ? memories : []).find(item => item && item.workspaceId === workspaceId)
  return normalizeProjectMemory(found || {}, workspaceId)
}

export function upsertProjectMemory(memories = [], memory = {}, workspaceId = DEFAULT_PROJECT_MEMORY_WORKSPACE_ID) {
  const normalized = normalizeProjectMemory({ ...memory, workspaceId: memory.workspaceId || workspaceId, updatedAt: Date.now() }, workspaceId)
  const list = Array.isArray(memories) ? memories.map(item => normalizeProjectMemory(item, item?.workspaceId || workspaceId)) : []
  const index = list.findIndex(item => item.workspaceId === normalized.workspaceId)
  if (index >= 0) list[index] = normalized
  else list.push(normalized)
  return list
}

export function migrateProjectMemory(memories = [], fromWorkspaceId, toWorkspaceId = DEFAULT_PROJECT_MEMORY_WORKSPACE_ID) {
  const list = Array.isArray(memories) ? memories.map(item => normalizeProjectMemory(item, item?.workspaceId || toWorkspaceId)) : []
  const source = list.find(item => item.workspaceId === fromWorkspaceId)
  if (!source || fromWorkspaceId === toWorkspaceId) return list
  const target = list.find(item => item.workspaceId === toWorkspaceId)
  const merged = normalizeProjectMemory({
    ...(target || {}),
    ...source,
    workspaceId: toWorkspaceId,
    glossary: uniqueTextList([...(target?.glossary || []), ...(source.glossary || [])]),
    bannedWords: uniqueTextList([...(target?.bannedWords || []), ...(source.bannedWords || [])]),
    sellingPoints: uniqueTextList([...(target?.sellingPoints || []), ...(source.sellingPoints || [])]),
    avoidList: uniqueTextList([...(target?.avoidList || []), ...(source.avoidList || [])]),
    confirmedFacts: [...(target?.confirmedFacts || []), ...(source.confirmedFacts || [])]
  }, toWorkspaceId)
  const withoutSource = list.filter(item => item.workspaceId !== fromWorkspaceId && item.workspaceId !== toWorkspaceId)
  return [...withoutSource, merged]
}

export function addConfirmedFact(memory = {}, text, workspaceId = memory?.workspaceId || DEFAULT_PROJECT_MEMORY_WORKSPACE_ID) {
  const value = textOf(text).trim()
  if (!value) return normalizeProjectMemory(memory, workspaceId)
  const current = normalizeProjectMemory(memory, workspaceId)
  if (current.confirmedFacts.some(item => item.text === value)) return current
  return normalizeProjectMemory({
    ...current,
    confirmedFacts: [
      ...current.confirmedFacts,
      { id: `fact_${Date.now()}`, text: value, confirmedAt: Date.now() }
    ],
    updatedAt: Date.now()
  }, workspaceId)
}

export function removeConfirmedFact(memory = {}, factId, workspaceId = memory?.workspaceId || DEFAULT_PROJECT_MEMORY_WORKSPACE_ID) {
  const current = normalizeProjectMemory(memory, workspaceId)
  return normalizeProjectMemory({
    ...current,
    confirmedFacts: current.confirmedFacts.filter(item => item.id !== factId),
    updatedAt: Date.now()
  }, workspaceId)
}
