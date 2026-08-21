import { WORD_FREQUENCY_STOP_WORDS } from './article-generator.js'

const DEFAULT_RECALL_LIMIT = 6
const DEFAULT_CLAIM_SOURCE_LIMIT = 5
const RECALL_FIELDS = {
  material: [
    { key: 'title', weight: 4 },
    { key: 'type', weight: 2 },
    { key: 'content', weight: 1 }
  ],
  source: [
    { key: 'title', weight: 4 },
    { key: 'quote', weight: 2 },
    { key: 'author', weight: 2 },
    { key: 'url', weight: 1 }
  ]
}
const CONCLUSION_WORDS = ['因此', '所以', '由此可见', '这说明', '表明', '说明', '意味着', '可以看出', '研究发现', '数据显示', '结果显示', '结论是', '通常', '必然', '显著']
const ORGANIZATION_SUFFIXES = ['公司', '集团', '机构', '协会', '大学', '学院', '研究院', '委员会', '政府', '部门', '银行', '医院', '实验室', '基金会', '中心', '平台', '品牌', '研究所', '数据局', '统计局']
const NUMBER_PATTERN = /\d+(?:\.\d+)?(?:%|％)?(?:万|亿|千|百)?/g
const ORGANIZATION_PATTERN = new RegExp(`[\\u4e00-\\u9fa5A-Za-z0-9·&（）()]{2,32}(?:${ORGANIZATION_SUFFIXES.join('|')})`, 'g')

function toText(value) {
  if (Array.isArray(value)) return value.map(item => toText(item)).filter(Boolean).join(' ')
  return value === null || value === undefined ? '' : String(value)
}

function normalizeKeyword(value) {
  return toText(value).trim().toLowerCase()
}

function addKeyword(target, value) {
  const keyword = normalizeKeyword(value)
  if (!keyword || keyword.length < 2 || WORD_FREQUENCY_STOP_WORDS.has(keyword)) return
  target.add(keyword)
}

/**
 * 只按文本切分与停用词过滤生成关键词，不做实体语义理解。
 */
export function splitRecallKeywords(input, extraKeywords = []) {
  const source = [input, extraKeywords].map(toText).filter(Boolean).join(' ')
  const keywords = new Set()
  const latinTokens = source.match(/[A-Za-z0-9][A-Za-z0-9_-]{1,}/g) || []
  latinTokens.forEach(token => addKeyword(keywords, token))

  const chineseRuns = source.match(/[\u4e00-\u9fa5]+/g) || []
  chineseRuns.forEach(run => {
    if (run.length <= 4) addKeyword(keywords, run)
    for (let size = 2; size <= 4; size += 1) {
      for (let index = 0; index <= run.length - size; index += 1) {
        addKeyword(keywords, run.slice(index, index + size))
      }
    }
  })

  return Array.from(keywords)
}

function getRecallOptions(options = {}) {
  const limit = Number(options.topN || options.limit || DEFAULT_RECALL_LIMIT)
  const minScore = Number(options.minScore || 1)
  const extraKeywords = options.keywords || options.extraKeywords || []
  return {
    limit: Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : DEFAULT_RECALL_LIMIT,
    minScore: Number.isFinite(minScore) && minScore > 0 ? minScore : 1,
    extraKeywords
  }
}

function scoreRecord(record, keywords, fields) {
  const matchedKeywords = []
  let score = 0
  fields.forEach(field => {
    const value = normalizeKeyword(record && record[field.key])
    if (!value) return
    keywords.forEach(keyword => {
      if (value.includes(keyword)) {
        score += field.weight
        if (!matchedKeywords.includes(keyword)) matchedKeywords.push(keyword)
      }
    })
  })
  return { score, matchedKeywords }
}

function recallRecords(topic, records, options, fields) {
  const list = Array.isArray(records) ? records : []
  const recallOptions = getRecallOptions(options)
  const keywords = splitRecallKeywords(topic, recallOptions.extraKeywords)
  if (!keywords.length) return []

  return list
    .map(item => {
      const result = scoreRecord(item, keywords, fields)
      return { item, score: result.score, matchedKeywords: result.matchedKeywords }
    })
    .filter(result => result.score >= recallOptions.minScore && result.matchedKeywords.length > 0)
    .sort((left, right) => right.score - left.score || String(left.item?.title || '').localeCompare(String(right.item?.title || '')))
    .slice(0, recallOptions.limit)
}

/**
 * 离线关键词召回素材。结果是推荐，不会改变素材选择状态。
 */
export function recallMaterials(topic, materials, options = {}) {
  return recallRecords(topic, materials, options, RECALL_FIELDS.material)
}

/**
 * 离线关键词召回来源。结果是相关资料推荐，不代表来源已核验。
 */
export function recallSources(topic, sources, options = {}) {
  return recallRecords(topic, sources, options, RECALL_FIELDS.source)
}

function uniqueMatches(matches) {
  return Array.from(new Set(matches.filter(Boolean)))
}

function extractSentenceClaims(text) {
  const claims = []
  const sentencePattern = /[^。！？!?；;\n]+[。！？!?；;\n]?/g
  let sentenceMatch
  while ((sentenceMatch = sentencePattern.exec(text))) {
    const rawText = sentenceMatch[0]
    const leadingWhitespace = (rawText.match(/^\s*/) || [''])[0].length
    const claimText = rawText.trim()
    if (!claimText) continue
    const start = sentenceMatch.index + leadingWhitespace
    const end = start + claimText.length
    const numbers = uniqueMatches(claimText.match(NUMBER_PATTERN) || [])
    const conclusionMatches = []
    CONCLUSION_WORDS.forEach(word => {
      if (claimText.includes(word)) conclusionMatches.push(word)
    })
    const organizations = uniqueMatches(claimText.match(ORGANIZATION_PATTERN) || [])
    const kinds = []
    if (numbers.length) kinds.push('number')
    if (conclusionMatches.length) kinds.push('conclusion')
    if (organizations.length) kinds.push('organization')
    if (!kinds.length) continue

    const matchedText = uniqueMatches([...numbers, ...conclusionMatches, ...organizations]).join('、')
    claims.push({
      id: `claim_${claims.length}_${start}`,
      text: claimText,
      matchedText,
      kind: kinds.length > 1 ? 'mixed' : kinds[0],
      numbers,
      organizations,
      start,
      end,
      status: 'unverified'
    })
  }
  return claims
}

/**
 * 用数字、结论词和机构后缀做离线待核验提示，不宣称事实核验或实体理解。
 */
export function extractClaims(fullText) {
  const text = toText(fullText)
  return text ? extractSentenceClaims(text) : []
}

/**
 * 将待核验事实与来源字段做关键词匹配，候选仅供人工确认。
 */
export function mapClaimsToSources(claims, sources, options = {}) {
  const list = Array.isArray(claims) ? claims : []
  const sourceOptions = {
    ...options,
    topN: options.topN || DEFAULT_CLAIM_SOURCE_LIMIT,
    minScore: options.minScore || 1
  }
  return list.map(claim => ({
    claim,
    candidates: recallSources(
      [claim.text, claim.numbers || [], claim.organizations || []].join(' '),
      sources,
      sourceOptions
    )
  }))
}
