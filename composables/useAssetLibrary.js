import { ref, computed } from 'vue'

const STORAGE_KEY_MATERIALS = 'flowwrite_material_library'
const STORAGE_KEY_VOICES = 'flowwrite_brand_voice_library'
const STORAGE_KEY_SOURCES = 'flowwrite_source_library'

export function useAssetLibrary(options = {}) {
  const activeWorkspaceId = options.activeWorkspaceId
  const defaultWorkspaceId = options.defaultWorkspaceId || 'workspace_default'
  const brief = options.brief
  const materialLibrary = ref([])
  const materialLibraryOpen = ref(false)
  const selectedMaterialIds = ref([])
  const materialDraft = ref({ title: '', type: '品牌资料', content: '' })
  const brandVoiceLibrary = ref([])
  const selectedBrandVoiceId = ref('')
  const brandVoiceDraft = ref({ name: '', sample: '' })
  const brandVoiceProfile = ref('')
  const sourceLibrary = ref([])
  const sourceLibraryOpen = ref(false)
  const selectedSourceIds = ref([])
  const sourceDraft = ref({ title: '', url: '', author: '', publishedAt: '', quote: '', verified: false })

  const workspaceMaterials = computed(() => materialLibrary.value.filter(item => !item.workspaceId || item.workspaceId === activeWorkspaceId.value))
  const workspaceVoices = computed(() => brandVoiceLibrary.value.filter(item => !item.workspaceId || item.workspaceId === activeWorkspaceId.value))
  const workspaceSources = computed(() => sourceLibrary.value.filter(item => !item.workspaceId || item.workspaceId === activeWorkspaceId.value))
  const selectedMaterialText = computed(() => workspaceMaterials.value.filter(item => selectedMaterialIds.value.includes(item.id)).map(item => `【${item.type}｜${item.title}】\n${item.content}`).join('\n\n'))
  const selectedSourceText = computed(() => workspaceSources.value.filter(item => selectedSourceIds.value.includes(item.id)).map(item => `【来源｜${item.title}】${item.quote ? `\n摘录：${item.quote}` : ''}${item.url ? `\n链接：${item.url}` : ''}`).join('\n\n'))
  const unverifiedSelectedSources = computed(() => workspaceSources.value.filter(item => selectedSourceIds.value.includes(item.id) && !item.verified))
  const sourceVerificationHints = computed(() => unverifiedSelectedSources.value.map(item => `来源「${item.title}」尚未人工核验${item.url ? `：${item.url}` : ''}。`))

  function saveAssetLibrary() {
    try {
      uni.setStorageSync(STORAGE_KEY_MATERIALS, JSON.stringify(materialLibrary.value))
      uni.setStorageSync(STORAGE_KEY_VOICES, JSON.stringify(brandVoiceLibrary.value))
    } catch (e) {}
  }

  function loadAssetLibrary() {
    try {
      const materials = uni.getStorageSync(STORAGE_KEY_MATERIALS)
      const savedMaterials = typeof materials === 'string' ? JSON.parse(materials) : materials
      if (Array.isArray(savedMaterials)) materialLibrary.value = savedMaterials.map(item => ({ ...item, workspaceId: item.workspaceId || defaultWorkspaceId }))
    } catch (e) {}
    try {
      const voices = uni.getStorageSync(STORAGE_KEY_VOICES)
      const savedVoices = typeof voices === 'string' ? JSON.parse(voices) : voices
      if (Array.isArray(savedVoices)) brandVoiceLibrary.value = savedVoices.map(item => ({ ...item, workspaceId: item.workspaceId || defaultWorkspaceId }))
    } catch (e) {}
  }

  function saveMaterial() {
    const title = materialDraft.value.title.trim()
    const content = materialDraft.value.content.trim()
    if (!title || !content) {
      uni.showToast({ title: '请填写素材名称和内容', icon: 'none' })
      return
    }
    const item = { id: `material_${Date.now()}`, title, type: materialDraft.value.type, content, workspaceId: activeWorkspaceId.value }
    materialLibrary.value.unshift(item)
    selectedMaterialIds.value.push(item.id)
    materialDraft.value = { title: '', type: materialDraft.value.type, content: '' }
    saveAssetLibrary()
    uni.showToast({ title: '素材已保存并选中', icon: 'none' })
  }

  function toggleMaterial(id) {
    selectedMaterialIds.value = selectedMaterialIds.value.includes(id) ? selectedMaterialIds.value.filter(itemId => itemId !== id) : [...selectedMaterialIds.value, id]
  }

  function deleteMaterial(id) {
    materialLibrary.value = materialLibrary.value.filter(item => item.id !== id)
    selectedMaterialIds.value = selectedMaterialIds.value.filter(itemId => itemId !== id)
    saveAssetLibrary()
  }

  function extractBrandVoice() {
    const sample = brandVoiceDraft.value.sample.trim()
    if (!sample) {
      uni.showToast({ title: '请先粘贴一篇文章样例', icon: 'none' })
      return
    }
    const sentences = sample.split(/[。！？!?\n]/).filter(item => item.trim())
    const averageLength = sentences.length ? Math.round(sample.length / sentences.length) : sample.length
    const hasQuestion = /[？?]/.test(sample)
    const hasEmotion = /[！!]/.test(sample)
    const hasFirstPerson = /我|我们|我的/.test(sample)
    const rhythm = averageLength <= 22 ? '短句较多、节奏明快' : averageLength >= 45 ? '长句较多、论述完整' : '长短句搭配、节奏均衡'
    const tone = hasEmotion ? '情绪表达明显' : hasQuestion ? '善用提问引导' : '表达克制稳定'
    const person = hasFirstPerson ? '偏第一人称叙述' : '偏客观或第二人称表达'
    brandVoiceProfile.value = `离线提取结果：${rhythm}；${tone}；${person}。平均句长约 ${averageLength} 字。生成时仅作为风格参考，不代表真实 AI 训练。`
  }

  function saveBrandVoice() {
    const sample = brandVoiceDraft.value.sample.trim()
    if (!sample) {
      uni.showToast({ title: '请先粘贴文风样例', icon: 'none' })
      return
    }
    if (!brandVoiceProfile.value) extractBrandVoice()
    const voice = { id: `voice_${Date.now()}`, name: brandVoiceDraft.value.name.trim() || '我的文风样例', sample, profile: brandVoiceProfile.value, workspaceId: activeWorkspaceId.value }
    brandVoiceLibrary.value.unshift(voice)
    selectedBrandVoiceId.value = voice.id
    brandVoiceDraft.value = { name: '', sample: '' }
    saveAssetLibrary()
    uni.showToast({ title: '品牌声音已保存并选中', icon: 'none' })
  }

  function selectBrandVoice(voice) {
    selectedBrandVoiceId.value = voice.id
    brandVoiceProfile.value = voice.profile
    if (brief) brief.value.brandStyle = voice.name
    uni.showToast({ title: `已选择：${voice.name}`, icon: 'none' })
  }

  function deleteBrandVoice(id) {
    brandVoiceLibrary.value = brandVoiceLibrary.value.filter(item => item.id !== id)
    if (selectedBrandVoiceId.value === id) selectedBrandVoiceId.value = ''
    saveAssetLibrary()
  }

  function saveSourceLibrary() {
    try { uni.setStorageSync(STORAGE_KEY_SOURCES, JSON.stringify(sourceLibrary.value)) } catch (e) {}
  }

  function loadSourceLibrary() {
    try {
      const raw = uni.getStorageSync(STORAGE_KEY_SOURCES)
      const saved = typeof raw === 'string' ? JSON.parse(raw) : raw
      if (Array.isArray(saved)) sourceLibrary.value = saved.map(item => ({ ...item, workspaceId: item.workspaceId || defaultWorkspaceId, verified: Boolean(item.verified) }))
    } catch (e) { sourceLibrary.value = [] }
  }

  function saveSource() {
    const title = sourceDraft.value.title.trim()
    if (!title) {
      uni.showToast({ title: '请填写来源名称', icon: 'none' })
      return
    }
    const source = { id: `source_${Date.now()}`, title, url: sourceDraft.value.url.trim(), author: sourceDraft.value.author.trim(), publishedAt: sourceDraft.value.publishedAt, quote: sourceDraft.value.quote.trim(), verified: Boolean(sourceDraft.value.verified), workspaceId: activeWorkspaceId.value, createdAt: Date.now() }
    sourceLibrary.value.unshift(source)
    selectedSourceIds.value.push(source.id)
    sourceDraft.value = { title: '', url: '', author: '', publishedAt: '', quote: '', verified: false }
    saveSourceLibrary()
    uni.showToast({ title: '来源已保存并选中', icon: 'none' })
  }

  function toggleSource(id) {
    selectedSourceIds.value = selectedSourceIds.value.includes(id) ? selectedSourceIds.value.filter(itemId => itemId !== id) : [...selectedSourceIds.value, id]
  }

  function buildSourceCitation(source) {
    if (!source) return ''
    const author = source.author ? `${source.author}。` : ''
    const date = source.publishedAt ? `（${source.publishedAt}）` : ''
    return `${author}${source.title}${date}${source.url ? `，${source.url}` : ''}`
  }

  function copySourceCitation(source) {
    const citation = buildSourceCitation(source)
    if (!citation) return
    uni.setClipboardData({ data: citation, success: () => uni.showToast({ title: '引用信息已复制', icon: 'none' }) })
  }

  function insertSourceCitation(source) {
    if (!source) return
    const citationText = `【引用：${source.title}】${source.quote ? ` ${source.quote}` : ''}（${buildSourceCitation(source)}）`
    if (brief) brief.value.materials = [brief.value.materials, citationText].filter(item => item && item.trim()).join('\n\n').substring(0, 800)
    if (!selectedSourceIds.value.includes(source.id)) selectedSourceIds.value.push(source.id)
    uni.showToast({ title: '引用已加入创作简报', icon: 'none' })
  }

  function deleteSource(id) {
    sourceLibrary.value = sourceLibrary.value.filter(item => item.id !== id)
    selectedSourceIds.value = selectedSourceIds.value.filter(itemId => itemId !== id)
    saveSourceLibrary()
  }

  function toggleSourceVerified(source) {
    if (!source) return
    source.verified = !source.verified
    saveSourceLibrary()
    uni.showToast({ title: source.verified ? '已标记为人工核验' : '已取消核验标记', icon: 'none' })
  }

  return { materialLibrary, materialLibraryOpen, selectedMaterialIds, materialDraft, brandVoiceLibrary, selectedBrandVoiceId, brandVoiceDraft, brandVoiceProfile, sourceLibrary, sourceLibraryOpen, selectedSourceIds, sourceDraft, workspaceMaterials, workspaceVoices, workspaceSources, selectedMaterialText, selectedSourceText, sourceVerificationHints, saveAssetLibrary, loadAssetLibrary, saveMaterial, toggleMaterial, deleteMaterial, extractBrandVoice, saveBrandVoice, selectBrandVoice, deleteBrandVoice, saveSourceLibrary, loadSourceLibrary, saveSource, toggleSource, buildSourceCitation, copySourceCitation, insertSourceCitation, deleteSource, toggleSourceVerified }
}
