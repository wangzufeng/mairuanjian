const NUMBER_PATTERN = /(^|[^\dA-Za-z])([+-]?\d+(?:[,，]\d{3})*(?:[.．]\d+)?\s*(?:万元|%|％|倍|万|亿|千|百|人|份|家|次|天|年|月|元)?)(?=$|[^\dA-Za-z])/g
const TOKEN_PATTERN = /[A-Za-z0-9][A-Za-z0-9_-]*|[\u4e00-\u9fff]{2,}/g
const ROUND_LABELS = ['初稿', '结构优化', '观点增强', '语言润色', '平台适配', '发布检查']
let idSequence = 0

function toText(value) {
  return value === null || value === undefined ? '' : String(value)
}

function unique(values) {
  return Array.from(new Set(values.filter(Boolean)))
}

export function createUniqueId(prefix = 'id') {
  idSequence += 1
  return `${prefix}_${Date.now()}_${idSequence}_${Math.random().toString(36).slice(2, 8)}`
}

function normalizeFullWidthDigits(value) {
  return toText(value).replace(/[０-９]/g, char => String(char.charCodeAt(0) - 0xFF10))
}

function normalizeNumber(value) {
  const text = normalizeFullWidthDigits(value).replace(/[，,\s]/g, '').replace(/[．。]/g, '.').replace(/％/g, '%')
  const match = text.match(/^([+-]?)(\d+)(?:\.(\d+))?(.*)$/)
  if (!match) return text
  const sign = match[1] || ''
  const integer = String(Number(match[2]))
  const decimal = match[3] ? match[3].replace(/0+$/, '') : ''
  return `${sign}${integer}${decimal ? `.${decimal}` : ''}${match[4] || ''}`
}

function extractNumbers(text) {
  const values = []
  const source = normalizeFullWidthDigits(text)
  const pattern = new RegExp(NUMBER_PATTERN.source, 'g')
  let match = pattern.exec(source)
  while (match) {
    values.push(normalizeNumber(match[2]))
    match = pattern.exec(source)
  }
  return unique(values)
}

function flattenKeywordValues(value) {
  if (Array.isArray(value)) return value.reduce((result, item) => result.concat(flattenKeywordValues(item)), [])
  return toText(value).split(/[,，、;；|\n]/).map(item => item.trim()).filter(Boolean)
}

function extractExplicitKeywords(context = {}) {
  const briefs = [context.brief, context.currentBrief, context.historyBrief].filter(item => item && typeof item === 'object')
  const values = [context.topic, context.keywords, ...briefs.map(item => item.keywords)].reduce((result, item) => result.concat(flattenKeywordValues(item)), [])
  return unique(values.reduce((result, value) => result.concat(toText(value).match(TOKEN_PATTERN) || []), []).map(item => item.toLowerCase()))
}

function escapeRegExp(value) {
  return toText(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function containsKeyword(text, keyword) {
  if (/^[a-z0-9_-]+$/i.test(keyword)) {
    return new RegExp(`(^|[^a-z0-9_-])${escapeRegExp(keyword)}($|[^a-z0-9_-])`, 'i').test(text)
  }
  return text.includes(keyword)
}

function extractRetainedKeywords(beforeText, context = {}) {
  const before = toText(beforeText).toLowerCase()
  return extractExplicitKeywords(context).filter(keyword => containsKeyword(before, keyword))
}

function evaluateMeaningRisk(beforeText, afterText, context = {}) {
  const before = toText(beforeText)
  const after = toText(afterText).toLowerCase()
  const keywords = extractRetainedKeywords(before, context)
  const missingKeywords = keywords.filter(keyword => !containsKeyword(after, keyword))
  const numbers = extractNumbers(before)
  const afterNumbers = extractNumbers(afterText)
  const missingNumbers = numbers.filter(number => !afterNumbers.includes(number))
  const meaningRisk = missingKeywords.length > 0 || missingNumbers.length > 0
  return {
    meaningRisk,
    missingKeywords,
    missingNumbers,
    warning: meaningRisk ? '可能改变原意，请人工确认' : ''
  }
}

function normalizeBlock(block, index) {
  if (!block) return { id: null, type: index === 0 ? 'title' : 'paragraph', text: '' }
  return {
    id: block.id || null,
    type: block.type || (index === 0 ? 'title' : 'paragraph'),
    text: toText(block.text)
  }
}

export function normalizeBlocks(blocks, content = '') {
  if (Array.isArray(blocks) && blocks.length) return blocks.map(normalizeBlock).filter(block => block.text.trim())
  return toText(content).split(/\n\n+/).filter(text => text.trim()).map((text, index) => normalizeBlock({ text }, index))
}

export function normalizeChangeReasons(reasons) {
  if (!reasons) return []
  const list = Array.isArray(reasons) ? reasons : [reasons]
  return list.map(reason => {
    if (typeof reason === 'string') return { blockId: null, type: 'legacy', text: reason, auditIssueIds: [] }
    return {
      blockId: reason?.blockId ?? null,
      type: reason?.type || 'manual',
      text: reason?.text || '',
      auditIssueIds: unique(Array.isArray(reason?.auditIssueIds) ? reason.auditIssueIds : [])
    }
  }).filter(reason => reason.text || reason.type || reason.auditIssueIds.length)
}

function blockSignature(block) {
  return `${block.type}\u0000${block.text}`
}

function textSimilarity(left, right) {
  const a = toText(left)
  const b = toText(right)
  if (!a && !b) return 1
  if (!a || !b) return 0
  if (a === b) return 1
  if (a.includes(b) || b.includes(a)) return Math.min(a.length, b.length) / Math.max(a.length, b.length)
  const getTokens = value => {
    const normalized = value.replace(/\s+/g, '')
    const lexical = normalized.match(/[A-Za-z0-9][A-Za-z0-9_-]*/g) || []
    const chars = Array.from(normalized)
    const grams = chars.length > 1 ? chars.slice(0, -1).map((_, index) => chars.slice(index, index + 2).join('')) : chars
    return new Set([...lexical, ...grams])
  }
  const aTokens = getTokens(a)
  const bTokens = getTokens(b)
  const union = new Set([...aTokens, ...bTokens]).size
  if (!union) return 0
  return [...aTokens].filter(token => bTokens.has(token)).length / union
}

function pairBlocks(current, history, options = {}) {
  const matchType = options.matchType !== false
  const pairs = []
  const matchedCurrent = new Set()
  const matchedHistory = new Set()
  const addPair = (currentIndex, historyIndex) => {
    matchedCurrent.add(currentIndex)
    matchedHistory.add(historyIndex)
    pairs.push({ currentIndex, historyIndex })
  }

  current.forEach((block, currentIndex) => {
    if (!block.id) return
    const historyIndex = history.findIndex((candidate, index) => candidate.id === block.id && !matchedHistory.has(index))
    if (historyIndex >= 0) addPair(currentIndex, historyIndex)
  })

  current.forEach((block, currentIndex) => {
    if (matchedCurrent.has(currentIndex)) return
    const historyIndex = history.findIndex((candidate, index) => !matchedHistory.has(index) && (matchType ? blockSignature(candidate) === blockSignature(block) : candidate.text === block.text))
    if (historyIndex >= 0) addPair(currentIndex, historyIndex)
  })

  current.forEach((block, currentIndex) => {
    if (matchedCurrent.has(currentIndex)) return
    let bestIndex = -1
    let bestScore = 0.25
    let bestDistance = Number.POSITIVE_INFINITY
    history.forEach((candidate, historyIndex) => {
      if (matchedHistory.has(historyIndex) || (matchType && candidate.type !== block.type)) return
      const score = textSimilarity(block.text, candidate.text)
      const distance = Math.abs(currentIndex - historyIndex)
      if (score > bestScore || (score === bestScore && score > 0.25 && distance < bestDistance)) {
        bestScore = score
        bestDistance = distance
        bestIndex = historyIndex
      }
    })
    if (bestIndex >= 0) addPair(currentIndex, bestIndex)
  })

  return pairs.sort((left, right) => left.currentIndex - right.currentIndex)
}

export function reuseBlockIds(blocks, previousBlocks, prefix = 'block', options = {}) {
  const current = normalizeBlocks(blocks)
  const previous = normalizeBlocks(previousBlocks)
  const pairs = pairBlocks(current, previous, { matchType: false })
  const previousByCurrent = new Map(pairs.map(pair => [pair.currentIndex, previous[pair.historyIndex]]))
  return current.map((block, index) => {
    const previousBlock = previousByCurrent.get(index)
    return {
      ...block,
      type: options.preserveType && previousBlock ? previousBlock.type : block.type,
      id: block.id || previousBlock?.id || createUniqueId(prefix)
    }
  })
}

export function calculateChangedBlockIds(parentBlocks, currentBlocks) {
  const parent = normalizeBlocks(parentBlocks)
  const current = normalizeBlocks(currentBlocks)
  const changed = []
  const pairs = pairBlocks(current, parent)
  const parentByCurrent = new Map(pairs.map(pair => [pair.currentIndex, pair]))
  const currentByParent = new Map(pairs.map(pair => [pair.historyIndex, pair]))

  current.forEach((block, index) => {
    const pair = parentByCurrent.get(index)
    const previous = pair ? parent[pair.historyIndex] : null
    const changedId = block.id || previous?.id || `block_${index}`
    if (!previous || previous.text !== block.text || previous.type !== block.type || pair.historyIndex !== index) changed.push(changedId)
  })
  parent.forEach((block, index) => {
    if (!currentByParent.has(index)) changed.push(block.id || `block_${index}`)
    else if (currentByParent.get(index).currentIndex !== index) changed.push(block.id || `block_${index}`)
  })
  return unique(changed)
}

function reasonForBlock(reasons, blockId) {
  return normalizeChangeReasons(reasons).filter(reason => reason.blockId === blockId || reason.blockId === null)
}

function reasonSummary(reasons) {
  const normalized = normalizeChangeReasons(reasons)
  const auditIssueIds = unique(normalized.reduce((result, reason) => result.concat(reason.auditIssueIds), []))
  const text = normalized.map(reason => reason.text).filter(Boolean).join('；')
  return { changeReason: normalized, reasonText: text || '改动原因未记录', auditIssueIds }
}

function comparePair(currentBlock, historyBlock, context, currentReasons, historyReasons, moved = false) {
  const same = currentBlock.text === historyBlock.text && currentBlock.type === historyBlock.type
  const currentReason = reasonSummary(reasonForBlock(currentReasons, currentBlock.id))
  const historyReason = reasonSummary(reasonForBlock(historyReasons, historyBlock.id))
  if (same) {
    return { text: currentBlock.text, kind: moved ? 'moved' : 'same', moved, blockId: currentBlock.id || historyBlock.id, changeReason: currentReason.changeReason.length ? currentReason.changeReason : historyReason.changeReason, reasonText: currentReason.changeReason.length ? currentReason.reasonText : historyReason.reasonText, auditIssueIds: unique([...currentReason.auditIssueIds, ...historyReason.auditIssueIds]) }
  }
  const risk = evaluateMeaningRisk(historyBlock.text, currentBlock.text, context)
  return {
    text: currentBlock.text,
    kind: 'rewritten',
    moved,
    blockId: currentBlock.id || historyBlock.id,
    beforeText: historyBlock.text,
    afterText: currentBlock.text,
    ...risk,
    changeReason: currentReason.changeReason.length ? currentReason.changeReason : historyReason.changeReason,
    reasonText: currentReason.changeReason.length ? currentReason.reasonText : historyReason.reasonText,
    auditIssueIds: unique([...currentReason.auditIssueIds, ...historyReason.auditIssueIds])
  }
}

/**
 * 按 block id 优先、文本相似度和位置退化的离线差异比较。
 * 原意提示只比较显式关键词和数字字面量，不代表语义理解或事实核验。
 */
export function compareVersionBlocks(currentBlocks, historyBlocks, context = {}) {
  const current = normalizeBlocks(currentBlocks)
  const history = normalizeBlocks(historyBlocks)
  const currentReasons = context.currentChangeReason || context.currentMeta?.changeReason || []
  const historyReasons = context.historyChangeReason || context.historyMeta?.changeReason || []
  const pairs = pairBlocks(current, history)
  const currentByHistory = new Map(pairs.map(pair => [pair.historyIndex, pair]))
  const historyByCurrent = new Map(pairs.map(pair => [pair.currentIndex, pair]))
  const currentDiff = current.map((block, index) => {
    const pair = historyByCurrent.get(index)
    if (pair) return comparePair(block, history[pair.historyIndex], context, currentReasons, historyReasons, pair.historyIndex !== index)
    const reason = reasonSummary(reasonForBlock(currentReasons, block.id))
    return { text: block.text, kind: 'added', blockId: block.id || `block_${index}`, afterText: block.text, meaningRisk: false, missingKeywords: [], missingNumbers: [], warning: '', changeReason: reason.changeReason, reasonText: reason.reasonText, auditIssueIds: reason.auditIssueIds }
  })

  const historyDiff = history.map((block, index) => {
    const pair = currentByHistory.get(index)
    if (pair) {
      const currentItem = currentDiff[pair.currentIndex]
      if (currentItem.kind === 'same' || currentItem.kind === 'moved') return { ...currentItem, text: block.text }
      const risk = evaluateMeaningRisk(block.text, current[pair.currentIndex].text, context)
      const reason = reasonSummary(reasonForBlock(historyReasons, block.id))
      return { ...currentItem, text: block.text, beforeText: block.text, afterText: current[pair.currentIndex].text, ...risk, changeReason: reason.changeReason.length ? reason.changeReason : currentItem.changeReason, reasonText: reason.changeReason.length ? reason.reasonText : currentItem.reasonText, auditIssueIds: unique([...reason.auditIssueIds, ...currentItem.auditIssueIds]) }
    }
    const reason = reasonSummary(reasonForBlock(historyReasons, block.id))
    const risk = evaluateMeaningRisk(block.text, '', context)
    return { text: block.text, kind: 'deleted', blockId: block.id || `block_${index}`, beforeText: block.text, ...risk, changeReason: reason.changeReason, reasonText: reason.reasonText, auditIssueIds: reason.auditIssueIds }
  })

  return { current: currentDiff, history: historyDiff }
}

export function getRoundLabel(round) {
  const value = Number(round)
  if (!Number.isFinite(value) || value <= 0) return ROUND_LABELS[0]
  return ROUND_LABELS[Math.min(Math.floor(value) - 1, ROUND_LABELS.length - 1)] || ROUND_LABELS[ROUND_LABELS.length - 1]
}
