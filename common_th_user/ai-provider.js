import {
  generateArticle,
  rewriteBlock,
  generateTitleOptions,
  generateOutlineDraft,
  getWritingReport,
  checkRiskyWords
} from './article-generator.js'
import { auditArticle } from './writing-audit.js'

export const AI_PROVIDER_STORAGE_KEY = 'flowwrite_ai_provider'

export const AI_MODES = [
  { key: 'offline', label: '离线规则引擎', desc: '内置规则与模板，不联网' },
  { key: 'remote', label: '联网模型', desc: 'OpenAI 兼容接口，需自行配置' },
  { key: 'local', label: '本地模型', desc: '本机或局域网模型服务' }
]

export const DEFAULT_PROVIDER_CONFIG = {
  mode: 'offline',
  baseUrl: '',
  model: '',
  apiKey: '',
  timeout: 30000
}

function normalizeTimeout(value) {
  const timeout = Number(value)
  if (!Number.isFinite(timeout)) return DEFAULT_PROVIDER_CONFIG.timeout
  return Math.min(120000, Math.max(3000, Math.round(timeout)))
}

function normalizeConfig(config = {}) {
  return {
    ...DEFAULT_PROVIDER_CONFIG,
    ...config,
    mode: AI_MODES.some(item => item.key === config.mode) ? config.mode : DEFAULT_PROVIDER_CONFIG.mode,
    baseUrl: String(config.baseUrl || '').trim(),
    model: String(config.model || '').trim(),
    apiKey: String(config.apiKey || '').trim(),
    timeout: normalizeTimeout(config.timeout)
  }
}

export function loadProviderConfig() {
  try {
    const raw = uni.getStorageSync(AI_PROVIDER_STORAGE_KEY)
    const saved = typeof raw === 'string' ? JSON.parse(raw) : raw
    return normalizeConfig(saved && typeof saved === 'object' ? saved : {})
  } catch (error) {
    return { ...DEFAULT_PROVIDER_CONFIG }
  }
}

export function saveProviderConfig(config = {}) {
  const normalized = normalizeConfig(config)
  try {
    uni.setStorageSync(AI_PROVIDER_STORAGE_KEY, JSON.stringify(normalized))
  } catch (error) {}
  return normalized
}

export function maskApiKey(apiKey = '') {
  const value = String(apiKey || '')
  if (!value) return ''
  if (value.length <= 8) return `${value.substring(0, 2)}****`
  return `${value.substring(0, 3)}****${value.slice(-4)}`
}

function getChatEndpoint(baseUrl) {
  const value = String(baseUrl || '').trim().replace(/\/+$/, '')
  if (!value) return ''
  return /\/chat\/completions$/i.test(value) ? value : `${value}/chat/completions`
}

function getRequestHeaders(config) {
  const headers = { 'Content-Type': 'application/json' }
  if (config.apiKey) headers.Authorization = `Bearer ${config.apiKey}`
  return headers
}

function getErrorInfo(error, fallback = '模型请求失败') {
  const message = String(error?.errMsg || error?.message || error || fallback)
  const lower = message.toLowerCase()
  if (lower.includes('timeout') || lower.includes('超时')) return { code: 'timeout', message: '模型请求超时，请检查网络或调大超时时间。' }
  if (lower.includes('401') || lower.includes('403') || lower.includes('unauthorized') || lower.includes('forbidden')) return { code: 'auth', message: '模型认证失败，请检查 API Key 和接口权限。' }
  if (lower.includes('network') || lower.includes('abort') || lower.includes('fail')) return { code: 'network', message: '模型服务不可达，请检查地址、网络或本地服务状态。' }
  return { code: 'request', message }
}

function extractRemoteContent(data) {
  if (!data || typeof data !== 'object') return ''
  const choice = Array.isArray(data.choices) ? data.choices[0] : null
  if (typeof choice?.message?.content === 'string') return choice.message.content
  if (typeof choice?.text === 'string') return choice.text
  if (typeof data.content === 'string') return data.content
  if (typeof data.output_text === 'string') return data.output_text
  if (typeof data.output?.text === 'string') return data.output.text
  return ''
}

function toPrompt(taskType, payload = {}) {
  if (typeof payload.prompt === 'string' && payload.prompt.trim()) return payload.prompt.trim()
  const topic = payload.topic || '当前主题'
  const text = payload.text || payload.fullText || ''
  if (taskType === 'generate') return `请围绕“${topic}”生成一篇文章。创作参数：${JSON.stringify(payload.brief || {})}`
  if (taskType === 'rewrite') return `请执行“${payload.action || '润色'}”，保留原意并改写以下内容：\n${payload.block?.text || text}`
  if (taskType === 'audit') return `请检查以下文章的结构、表达和事实风险，并用 JSON 返回问题清单：\n${text}`
  if (taskType === 'titleLab') return `请围绕“${topic}”生成标题和开头方案。`
  if (taskType === 'strategy') return `请为“${topic}”制定内容策略和文章大纲。`
  if (taskType === 'parseIntent') return `请解析以下创作指令，并用 JSON 返回有序执行计划：${payload.input || ''}`
  return text || topic
}

function runOfflineTask(taskType, payload = {}) {
  const topic = payload.topic || '当前主题'
  const lang = payload.lang || 'zh'
  if (taskType === 'generate') {
    const result = generateArticle(payload)
    return { ok: true, mode: 'offline', content: result.content, raw: { source: 'offline-rule-engine', result } }
  }
  if (taskType === 'rewrite') {
    const block = payload.block || { text: payload.text || '' }
    return { ok: true, mode: 'offline', content: rewriteBlock(block, payload.action || 'polish', topic, lang), raw: { source: 'offline-rule-engine' } }
  }
  if (taskType === 'titleLab') return { ok: true, mode: 'offline', content: generateTitleOptions(topic), raw: { source: 'offline-rule-engine' } }
  if (taskType === 'strategy') return { ok: true, mode: 'offline', content: generateOutlineDraft(topic), raw: { source: 'offline-rule-engine' } }
  if (taskType === 'audit') {
    const text = payload.text || payload.fullText || ''
    return {
      ok: true,
      mode: 'offline',
      content: '',
      raw: {
        source: 'offline-rule-engine',
        report: getWritingReport(text),
        risky: checkRiskyWords(text),
        issues: auditArticle(text, payload.blocks || [], payload.context || {})
      }
    }
  }
  return { ok: false, mode: 'offline', content: '', raw: { source: 'offline-rule-engine' }, error: { code: 'unsupported_offline_task', message: '当前离线模式暂不支持该任务，请使用结构化快捷工具。' } }
}

function requestChat(config, taskType, payload = {}) {
  const endpoint = getChatEndpoint(config.baseUrl)
  if (!endpoint) return Promise.resolve({ ok: false, mode: config.mode, content: '', error: { code: 'config', message: '请先填写模型服务地址。' } })
  if (!config.model) return Promise.resolve({ ok: false, mode: config.mode, content: '', error: { code: 'config', message: '请先填写模型名称。' } })
  return new Promise(resolve => {
    uni.request({
      url: endpoint,
      method: 'POST',
      timeout: config.timeout,
      header: getRequestHeaders(config),
      data: {
        model: config.model,
        messages: [
          { role: 'system', content: '你是 FlowWrite 的写作协作模型。请遵守用户要求，不要声称已经完成事实核验。' },
          { role: 'user', content: toPrompt(taskType, payload) }
        ],
        temperature: Number(payload.temperature ?? 0.7)
      },
      success: response => {
        const statusCode = Number(response.statusCode || 0)
        if (statusCode < 200 || statusCode >= 300) {
          const info = getErrorInfo({ message: `HTTP ${statusCode}` })
          return resolve({ ok: false, mode: config.mode, content: '', raw: response.data, error: info })
        }
        const content = extractRemoteContent(response.data)
        if (!content) return resolve({ ok: false, mode: config.mode, content: '', raw: response.data, error: { code: 'response_format', message: '模型返回格式无法识别，请检查接口是否兼容 OpenAI Chat Completions。' } })
        resolve({ ok: true, mode: config.mode, content, raw: response.data })
      },
      fail: error => resolve({ ok: false, mode: config.mode, content: '', error: getErrorInfo(error) })
    })
  })
}

export async function testConnection(config = loadProviderConfig()) {
  const normalized = normalizeConfig(config)
  if (normalized.mode === 'offline') return { ok: true, mode: 'offline', latencyMs: 0, model: '离线规则引擎', message: '离线模式无需连接模型服务。' }
  const startedAt = Date.now()
  const result = await requestChat(normalized, 'strategy', { topic: '连接测试', prompt: '只回复：连接成功' })
  return {
    ok: result.ok,
    mode: normalized.mode,
    latencyMs: Date.now() - startedAt,
    model: normalized.model,
    message: result.ok ? '模型连接成功。' : result.error?.message || '模型连接失败。',
    error: result.error
  }
}

export async function runAiTask(taskType, payload = {}, config = loadProviderConfig()) {
  const normalized = normalizeConfig(config)
  if (normalized.mode === 'offline') return runOfflineTask(taskType, payload)
  return requestChat(normalized, taskType, payload)
}
