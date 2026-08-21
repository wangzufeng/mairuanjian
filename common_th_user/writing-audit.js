import { checkRiskyWords, WRITING_PLATFORMS } from './article-generator.js'

/**
 * 写作规则审计阈值。所有判断均为离线规则，不代表模型判断或事实核验。
 */
export const AUDIT_THRESHOLDS = Object.freeze({
  topicMinBlockLength: 24,
  topicMinCoverage: 0.25,
  duplicateMinBlockLength: 36,
  duplicateSimilarity: 0.82,
  openingMinLength: 60,
  openingMinSignalCount: 1,
  toneMinBlockLength: 60,
  toneAverageLengthRatio: 2.2,
  tonePunctuationDelta: 0.18
})

const FACT_NUMERIC_PATTERN = /\d+(?:\.\d+)?\s*%?|\d+\s*倍|\d+\s*份|\d+\s*人/g
const FACT_SOURCE_PATTERN = /调研|研究表明|数据显示|权威|官方|认证|报告显示|根据/g
const FACT_ABSOLUTE_PATTERN = /一定|必然|绝对|零风险|稳赚|第一|唯一/g
const CLAIM_PATTERN = /因此|所以|说明|证明|可见|表明|意味着/g
const EVIDENCE_PATTERN = /\d+(?:\.\d+)?\s*%?|\d+\s*倍|\d+\s*份|\d+\s*人|调研|研究表明|数据显示|权威|官方|认证|报告显示|根据/
const CTA_PATTERN = /行动|点击|评论|关注|联系|了解/
const CONFLICT_PATTERN = /但是|却|误区|问题|为什么|别再|风险|痛点|困境|真相|错在|不要再/
const SENTENCE_PATTERN = /[^。！？!?；;]+[。！？!?；;]?/g

const EMPTY_TALK_DICTIONARY = Object.freeze([
  { word: '赋能', suggestion: '支持' },
  { word: '闭环', suggestion: '完整流程' },
  { word: '抓手', suggestion: '具体做法' },
  { word: '深度融合', suggestion: '结合' },
  { word: '生态位', suggestion: '角色' },
  { word: '颗粒度', suggestion: '细化程度' },
  { word: '顶层设计', suggestion: '整体规划' },
  { word: '破圈', suggestion: '扩大影响' },
  { word: '价值链', suggestion: '价值流程' }
])

function toText(value) {
  return typeof value === 'string' ? value : String(value || '')
}

function auditText(context, key, params = {}, fallback = '') {
  if (typeof context?.translate === 'function') {
    const translated = context.translate(key, params)
    if (translated && translated !== key && !translated.startsWith('writer.audit.')) return translated
  }
  return fallback
}

function stableHash(value) {
  let hash = 2166136261
  const text = toText(value)
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0).toString(36)
}

function createIssue(category, key, fields = {}) {
  return {
    id: `audit_${category}_${stableHash(`${category}|${key}`)}`,
    category,
    severity: fields.severity || 'medium',
    title: fields.title || '发现一项待处理问题',
    detail: fields.detail || '',
    blockId: fields.blockId ?? null,
    matchedText: fields.matchedText ?? '',
    suggestion: fields.suggestion ?? null,
    basis: 'rule'
  }
}

function normalizeBlocks(fullText, blocks) {
  if (Array.isArray(blocks) && blocks.length > 0) {
    return blocks
      .filter(block => block && toText(block.text).trim())
      .map((block, index) => ({
        id: block.id ?? null,
        type: block.type || (index === 0 ? 'title' : 'paragraph'),
        text: toText(block.text)
      }))
  }

  return toText(fullText)
    .split(/\n\n+/)
    .filter(text => text.trim())
    .map((text, index) => ({ id: null, type: index === 0 ? 'title' : 'paragraph', text }))
}

function getSourceText(fullText, normalizedBlocks) {
  const value = toText(fullText)
  if (value.trim()) return value
  return normalizedBlocks.map(block => block.text).join('\n\n')
}

function getBodyBlocks(blocks) {
  return blocks.filter(block => block.type !== 'title' && block.type !== 'heading')
}

function uniqueValues(values) {
  return Array.from(new Set(values.filter(Boolean)))
}

function extractTopicTerms(topic) {
  const raw = toText(topic).trim()
  if (!raw) return []
  const chunks = raw.match(/[A-Za-z0-9]+|[\u4e00-\u9fa5]{2,}/g) || []
  return uniqueValues(chunks.map(item => item.toLowerCase()).filter(item => item.length >= 2)).slice(0, 8)
}

function topicCoverage(text, terms) {
  if (!terms.length) return 1
  const value = toText(text).toLowerCase()
  return terms.filter(term => value.includes(term)).length / terms.length
}

function collectRegexMatches(text, pattern) {
  const value = toText(text)
  const flags = pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`
  const matcher = new RegExp(pattern.source, flags)
  const matches = []
  let match = matcher.exec(value)
  while (match) {
    matches.push({ text: match[0], index: match.index })
    if (match[0] === '') matcher.lastIndex += 1
    match = matcher.exec(value)
  }
  return matches
}

function normalizeForSimilarity(text) {
  return toText(text).replace(/[\s，。！？!?；;：:,.、（）(){}<>“”‘’《》…—-]+/g, '').toLowerCase()
}

function getCharacterGrams(text) {
  const value = normalizeForSimilarity(text)
  if (!value) return new Set()
  if (value.length === 1) return new Set([value])
  const grams = new Set()
  for (let index = 0; index < value.length - 1; index += 1) {
    grams.add(value.substring(index, index + 2))
  }
  return grams
}

function characterSimilarity(left, right) {
  const leftGrams = getCharacterGrams(left)
  const rightGrams = getCharacterGrams(right)
  if (!leftGrams.size || !rightGrams.size) return 0
  let intersection = 0
  leftGrams.forEach(value => {
    if (rightGrams.has(value)) intersection += 1
  })
  return intersection / (leftGrams.size + rightGrams.size - intersection)
}

function getSentences(text) {
  return collectRegexMatches(text, SENTENCE_PATTERN)
    .map(item => item.text.trim())
    .filter(Boolean)
}

function getToneMetrics(text) {
  const value = toText(text)
  const sentences = getSentences(value)
  const avgSentenceLength = sentences.length
    ? sentences.reduce((sum, sentence) => sum + sentence.length, 0) / sentences.length
    : value.length
  const punctuationCount = (value.match(/[，。！？!?；;：:,.]/g) || []).length
  const visibleLength = value.replace(/\s/g, '').length || 1
  return {
    avgSentenceLength,
    punctuationDensity: punctuationCount / visibleLength
  }
}

function blockIssueKey(block, matchedText = '') {
  return `${block?.id ?? 'document'}|${matchedText}|${toText(block?.text).substring(0, 80)}`
}

function addTopicDriftIssues(issues, blocks, context) {
  const terms = extractTopicTerms(context.topic)
  const candidates = getBodyBlocks(blocks).filter(block => block.text.trim().length >= AUDIT_THRESHOLDS.topicMinBlockLength)
  if (!terms.length || candidates.length < 2) return

  candidates.forEach(block => {
    const coverage = topicCoverage(block.text, terms)
    if (coverage >= AUDIT_THRESHOLDS.topicMinCoverage) return
    const topic = toText(context.topic).trim()
    const coveragePercent = Math.round(coverage * 100)
    const thresholdPercent = Math.round(AUDIT_THRESHOLDS.topicMinCoverage * 100)
    issues.push(createIssue('topic_drift', blockIssueKey(block, 'topic'), {
      severity: 'medium',
      title: auditText(context, 'topicDriftTitle', {}, '本段主题关键词覆盖不足'),
      detail: auditText(context, 'topicDriftDetail', { topic, coverage: coveragePercent, threshold: thresholdPercent }, `主题“${topic}”的关键词在本段覆盖率约为 ${coveragePercent}%，低于规则阈值 ${thresholdPercent}%。该提示只基于关键词匹配，不代表语义判断。`),
      blockId: block.id,
      matchedText: toText(context.topic).trim(),
      suggestion: null
    }))
  })
}

function addDuplicateIssues(issues, blocks, context) {
  const candidates = getBodyBlocks(blocks).filter(block => normalizeForSimilarity(block.text).length >= AUDIT_THRESHOLDS.duplicateMinBlockLength)
  for (let leftIndex = 0; leftIndex < candidates.length; leftIndex += 1) {
    for (let rightIndex = leftIndex + 1; rightIndex < candidates.length; rightIndex += 1) {
      const left = candidates[leftIndex]
      const right = candidates[rightIndex]
      const similarity = characterSimilarity(left.text, right.text)
      if (similarity < AUDIT_THRESHOLDS.duplicateSimilarity) continue
      const similarityPercent = Math.round(similarity * 100)
      const thresholdPercent = Math.round(AUDIT_THRESHOLDS.duplicateSimilarity * 100)
      const detail = auditText(context, 'duplicateDetail', { similarity: similarityPercent, threshold: thresholdPercent }, `本段与另一段的字符级相似度约为 ${similarityPercent}%，超过规则阈值 ${thresholdPercent}%，建议保留一段并补充不同信息。`)
      const title = auditText(context, 'duplicateTitle', {}, '发现疑似重复段落')
      issues.push(createIssue('duplicate', `${blockIssueKey(left, 'duplicate')}|${right.id ?? rightIndex}`, {
        severity: 'medium',
        title,
        detail,
        blockId: left.id,
        matchedText: left.text.substring(0, 80),
        suggestion: null
      }))
      issues.push(createIssue('duplicate', `${blockIssueKey(right, 'duplicate')}|${left.id ?? leftIndex}`, {
        severity: 'medium',
        title,
        detail,
        blockId: right.id,
        matchedText: right.text.substring(0, 80),
        suggestion: null
      }))
    }
  }
}

function addOpeningIssue(issues, blocks, context) {
  const opening = getBodyBlocks(blocks)[0] || blocks.find(block => block.type !== 'title')
  if (!opening) return
  const text = opening.text.trim()
  const signals = [
    /[？?]/.test(text),
    /\d/.test(text),
    CONFLICT_PATTERN.test(text)
  ].filter(Boolean).length
  CONFLICT_PATTERN.lastIndex = 0
  if (text.length >= AUDIT_THRESHOLDS.openingMinLength && signals >= AUDIT_THRESHOLDS.openingMinSignalCount) return

  const missing = []
  if (text.length < AUDIT_THRESHOLDS.openingMinLength) missing.push(auditText(context, 'openingShort', { count: AUDIT_THRESHOLDS.openingMinLength }, `长度不足 ${AUDIT_THRESHOLDS.openingMinLength} 字`))
  if (!/[？?]/.test(text)) missing.push(auditText(context, 'openingQuestion', {}, '缺少疑问引入'))
  if (!/\d/.test(text)) missing.push(auditText(context, 'openingNumber', {}, '缺少数字信息'))
  if (!CONFLICT_PATTERN.test(text)) missing.push(auditText(context, 'openingConflict', {}, '缺少冲突或痛点表达'))
  CONFLICT_PATTERN.lastIndex = 0
  issues.push(createIssue('weak_opening', blockIssueKey(opening, 'opening'), {
    severity: 'medium',
    title: auditText(context, 'openingTitle', {}, '文章开头吸引力信号不足'),
    detail: auditText(context, 'openingDetail', { missing: missing.join('、') }, `首段规则检查：${missing.join('、')}。规则仅检查长度、疑问、数字和冲突词，不预测真实点击率。`),
    blockId: opening.id,
    matchedText: text.substring(0, 100),
    suggestion: null
  }))
}

function addUnsupportedClaimIssues(issues, blocks, context) {
  blocks.forEach(block => {
    const claims = collectRegexMatches(block.text, CLAIM_PATTERN)
    claims.forEach(claim => {
      const nearbyText = block.text.substring(Math.max(0, claim.index - 60), Math.min(block.text.length, claim.index + claim.text.length + 80))
      if (EVIDENCE_PATTERN.test(nearbyText)) return
      issues.push(createIssue('unsupported_claim', `${blockIssueKey(block, claim.text)}|${claim.index}`, {
        severity: 'medium',
        title: auditText(context, 'unsupportedTitle', {}, '结论表达附近缺少依据提示'),
        detail: auditText(context, 'unsupportedDetail', { claim: claim.text }, `“${claim.text}”附近未检测到数字、比例或来源暗示词。离线规则无法判断结论真伪，请补充真实依据或改为观点/推测表达。`),
        blockId: block.id,
        matchedText: claim.text,
        suggestion: null
      }))
    })
  })
}

function addToneShiftIssues(issues, blocks, context) {
  const candidates = getBodyBlocks(blocks).filter(block => block.text.trim().length >= AUDIT_THRESHOLDS.toneMinBlockLength)
  for (let index = 1; index < candidates.length; index += 1) {
    const previous = getToneMetrics(candidates[index - 1].text)
    const current = getToneMetrics(candidates[index].text)
    const maxAverage = Math.max(previous.avgSentenceLength, current.avgSentenceLength, 1)
    const minAverage = Math.max(Math.min(previous.avgSentenceLength, current.avgSentenceLength), 1)
    const averageRatio = maxAverage / minAverage
    const punctuationDelta = Math.abs(previous.punctuationDensity - current.punctuationDensity)
    if (averageRatio < AUDIT_THRESHOLDS.toneAverageLengthRatio && punctuationDelta < AUDIT_THRESHOLDS.tonePunctuationDelta) continue
    const ratio = averageRatio.toFixed(1)
    const delta = (punctuationDelta * 100).toFixed(1)
    issues.push(createIssue('tone_shift', blockIssueKey(candidates[index], 'tone'), {
      severity: 'low',
      title: auditText(context, 'toneTitle', {}, '相邻段落的表达节奏变化较大'),
      detail: auditText(context, 'toneDetail', { ratio, delta }, `相邻段落平均句长比例约 ${ratio}，标点密度差约 ${delta}%。这只是形式指标，不代表真实语气变化。`),
      blockId: candidates[index].id,
      matchedText: candidates[index].text.substring(0, 80),
      suggestion: null
    }))
  }
}

function addEmptyTalkIssues(issues, blocks, context) {
  blocks.forEach(block => {
    EMPTY_TALK_DICTIONARY.forEach(item => {
      if (!block.text.includes(item.word)) return
      issues.push(createIssue('empty_talk', blockIssueKey(block, item.word), {
        severity: 'low',
        title: auditText(context, 'emptyTalkTitle', { word: item.word }, `发现可能空泛的表达：${item.word}`),
        detail: auditText(context, 'emptyTalkDetail', { word: item.word }, `命中套话词典“${item.word}”。建议结合具体对象、动作或结果，避免脱离语境的泛化表达。`),
        blockId: block.id,
        matchedText: item.word,
        suggestion: block.text.split(item.word).join(item.suggestion)
      }))
    })
  })
}

function addFactRiskIssues(issues, blocks, context) {
  const rules = [
    { pattern: FACT_NUMERIC_PATTERN, title: auditText(context, 'factNumericTitle', {}, '数字或比例需要人工核对'), detail: auditText(context, 'factNumericDetail', {}, '发现数字、比例或数量表达，离线规则无法确认其真实来源。') },
    { pattern: FACT_SOURCE_PATTERN, title: auditText(context, 'factSourceTitle', {}, '来源暗示词需要人工核对'), detail: auditText(context, 'factSourceDetail', {}, '发现调研、研究、官方或报告等来源暗示词，离线规则无法确认出处。') },
    { pattern: FACT_ABSOLUTE_PATTERN, title: auditText(context, 'factAbsoluteTitle', {}, '确定性或承诺式表达需要核对'), detail: auditText(context, 'factAbsoluteDetail', {}, '发现可能过度确定或承诺式表述，请区分事实、观点和推测。') }
  ]

  blocks.forEach(block => {
    rules.forEach(rule => {
      collectRegexMatches(block.text, rule.pattern).forEach(match => {
        issues.push(createIssue('fact_risk', blockIssueKey(block, match.text) + `|${match.index}`, {
          severity: 'medium',
          title: rule.title,
          detail: rule.detail,
          blockId: block.id,
          matchedText: match.text,
          suggestion: null
        }))
      })
    })
  })
}

function addRiskyWordIssues(issues, sourceText, blocks, context) {
  const result = checkRiskyWords(sourceText, context.locale || 'zh')
  result.hits.forEach(hit => {
    const matchedBlocks = blocks.filter(block => block.text.includes(hit.word))
    const targets = matchedBlocks.length > 0 ? matchedBlocks : [{ id: null, text: sourceText }]
    targets.forEach(block => {
      issues.push(createIssue('risky_word', blockIssueKey(block, hit.word), {
        severity: result.level === 'high' ? 'high' : 'medium',
        title: auditText(context, 'riskyTitle', { word: hit.word }, `发现风险表述：${hit.word}`),
        detail: auditText(context, 'riskyDetail', { reason: hit.reason, count: hit.count }, `${hit.reason}。全文命中 ${hit.count} 次。`),
        blockId: block.id,
        matchedText: hit.word,
        suggestion: block.text.split(hit.word).join(hit.suggest)
      }))
    })
  })
}

function getPlatformConfig(context) {
  const requested = context.platformKey || context.platform || 'wechat'
  if (requested && typeof requested === 'object') {
    if (requested.key) return requested
    if (requested.label) return WRITING_PLATFORMS.find(item => item.label === requested.label) || WRITING_PLATFORMS[0]
  }
  return WRITING_PLATFORMS.find(item => item.key === requested || item.label === requested) || WRITING_PLATFORMS[0]
}

function addLimitIssue(issues, sourceText, context) {
  const platform = getPlatformConfig(context)
  const limit = Number(platform.limit)
  if (!Number.isFinite(limit) || sourceText.length <= limit) return
  const platformLabel = typeof context.platformLabel === 'function' ? context.platformLabel(platform.key) : platform.label
  const length = sourceText.length
  issues.push(createIssue('over_limit', `${platform.key}|${length}|${limit}`, {
    severity: 'high',
    title: auditText(context, 'limitTitle', { platform: platformLabel }, `正文超过${platformLabel}长度限制`),
    detail: auditText(context, 'limitDetail', { length, platform: platformLabel, limit }, `当前正文 ${length} 字，${platformLabel}规则上限为 ${limit} 字。长度统计沿用现有 JavaScript .length 语义，包含标题与段落分隔符。`),
    blockId: null,
    matchedText: `${sourceText.length}/${limit}`,
    suggestion: null
  }))
}

function addBannedWordIssues(issues, blocks, bannedWords = [], context) {
  uniqueValues(Array.isArray(bannedWords) ? bannedWords.map(item => toText(item).trim()) : []).forEach(word => {
    blocks.forEach(block => {
      if (!block.text.includes(word)) return
      issues.push(createIssue('banned_word', blockIssueKey(block, word), {
        severity: 'high',
        title: auditText(context, 'bannedTitle', { word }, `命中项目禁用词：${word}`),
        detail: auditText(context, 'bannedDetail', {}, '该词来自当前工作区的项目记忆。规则只能提示命中位置，不能替你决定合适的替换词。'),
        blockId: block.id,
        matchedText: word,
        suggestion: null
      }))
    })
  })
}

function addMissingCtaIssue(issues, sourceText, context) {
  if (!context.brief || context.brief.includeCTA !== true || CTA_PATTERN.test(sourceText)) return
  issues.push(createIssue('missing_cta', 'document|cta', {
    severity: 'low',
    title: auditText(context, 'missingCtaTitle', {}, '简报要求行动号召，但正文暂未发现'),
    detail: auditText(context, 'missingCtaDetail', {}, '当前简报启用了行动号召，现有规则会检查“行动、点击、评论、关注、联系、了解”等表达。'),
    blockId: null,
    matchedText: '',
    suggestion: null
  }))
}

function addSourceIssues(issues, context) {
  const messages = []
  if (Array.isArray(context.sourceVerificationHints)) {
    context.sourceVerificationHints.forEach(item => {
      const text = typeof item === 'string' ? item.trim() : toText(item?.detail || item?.title).trim()
      if (text) messages.push(text)
    })
  }
  if (Array.isArray(context.sources)) {
    context.sources.forEach(source => {
      if (!source || (source.verified !== false && source.needsVerification !== true)) return
      const text = toText(source.title || source.url || source.quote).trim()
      if (text) messages.push(auditText(context, 'sourceUnverified', { source: text }, `来源“${text}”尚未人工核对。`))
    })
  }

  uniqueValues(messages).forEach(message => {
    issues.push(createIssue('source_unverified', `document|${message}`, {
      severity: 'medium',
      title: auditText(context, 'sourceTitle', {}, '存在尚未人工核对的来源提示'),
      detail: message,
      blockId: null,
      matchedText: message.substring(0, 100),
      suggestion: null
    }))
  })
}

/**
 * 将旧 factRiskHints 的规则输出保留为 string[]，供现有发布检查或迁移代码复用。
 */
export function getFactRiskHints(fullText, translate) {
  const text = toText(fullText)
  if (!text) return []
  const localize = (key, params, fallback) => {
    if (typeof translate === 'function') {
      const value = translate(key, params)
      if (value && value !== key && !value.startsWith('writer.audit.')) return value
    }
    return fallback
  }
  const numericMatches = collectRegexMatches(text, FACT_NUMERIC_PATTERN).map(item => item.text)
  const sourceWords = collectRegexMatches(text, FACT_SOURCE_PATTERN)
  const absoluteWords = collectRegexMatches(text, FACT_ABSOLUTE_PATTERN)
  const hints = []
  if (numericMatches.length) hints.push(localize('numericHint', { count: numericMatches.length, items: numericMatches.slice(0, 5).join('、') }, `发现 ${numericMatches.length} 处数字或比例：${numericMatches.slice(0, 5).join('、')}，请补充真实来源。`))
  if (sourceWords.length) hints.push(localize('sourceHint', { count: sourceWords.length }, `发现 ${sourceWords.length} 处来源暗示词，离线引擎无法确认出处，请人工核对。`))
  if (absoluteWords.length) hints.push(localize('absoluteHint', {}, '发现可能过度确定或承诺式表述，请区分事实、观点和推测。'))
  return hints
}

/**
 * 运行纯规则审计。不会修改 blocks，不读写本地存储，不发送网络请求。
 */
export function auditArticle(fullText, blocks = [], context = {}) {
  const normalizedBlocks = normalizeBlocks(fullText, blocks)
  const sourceText = getSourceText(fullText, normalizedBlocks)
  if (!sourceText.trim()) return []

  const safeContext = context && typeof context === 'object' ? context : {}
  const issues = []
  addTopicDriftIssues(issues, normalizedBlocks, safeContext)
  addDuplicateIssues(issues, normalizedBlocks, safeContext)
  addOpeningIssue(issues, normalizedBlocks, safeContext)
  addUnsupportedClaimIssues(issues, normalizedBlocks, safeContext)
  addToneShiftIssues(issues, normalizedBlocks, safeContext)
  addEmptyTalkIssues(issues, normalizedBlocks, safeContext)
  addLimitIssue(issues, sourceText, safeContext)
  addFactRiskIssues(issues, normalizedBlocks, safeContext)
  addRiskyWordIssues(issues, sourceText, normalizedBlocks, safeContext)
  addBannedWordIssues(issues, normalizedBlocks, safeContext.bannedWords, safeContext)
  addMissingCtaIssue(issues, sourceText, safeContext)
  addSourceIssues(issues, safeContext)

  const severityOrder = { high: 0, medium: 1, low: 2 }
  return issues.sort((left, right) => {
    const severityDelta = (severityOrder[left.severity] ?? 9) - (severityOrder[right.severity] ?? 9)
    if (severityDelta !== 0) return severityDelta
    return left.id.localeCompare(right.id)
  })
}
