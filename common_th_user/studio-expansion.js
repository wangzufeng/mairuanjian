/**
 * FlowWrite 工作室扩充能力：金句、读者反馈、首屏预览、术语校正、写作统计、导出包、离线多语。
 * 全部本地规则，不调用外部 API。
 */
import { generateArticle, generateTitleOptions, generateHashtags } from './article-generator.js'

export const WRITING_STATS_KEY = 'flowwrite_writing_stats'
export const STUDIO_LANGS = [
  { key: 'zh', labelKey: 'zh' },
  { key: 'th', labelKey: 'th' },
  { key: 'ru', labelKey: 'ru' },
  { key: 'en', labelKey: 'en' },
  { key: 'km', labelKey: 'km' },
  { key: 'kz', labelKey: 'kz' }
]

function textOf(value) {
  return String(value || '').trim()
}

function splitSentences(text) {
  return textOf(text)
    .replace(/\r/g, '')
    .split(/[\n。！？!?；;]+/)
    .map(item => item.replace(/^["「『“‘]+|[」』”’"]+$/g, '').trim())
    .filter(item => item.length >= 8)
}

function hashId(prefix, text, index) {
  return `${prefix}_${index}_${text.length}`
}

const QUOTE_SCENE_CYCLE = ['speech', 'poster', 'ending']

export function extractGoldenQuotes(fullText, topic = '', limit = 5) {
  const topicKey = textOf(topic)
  const sentences = splitSentences(fullText)
  const scored = sentences.map((sentence, index) => {
    let score = 40
    const len = sentence.length
    if (len >= 12 && len <= 36) score += 28
    else if (len <= 48) score += 12
    else score -= 8
    if (/不是|而是|真正|关键|决定|从来|只有|别再|记住|not |but |never |only |remember |ไม่ |แต่ |ключ |не |только /.test(sentence)) score += 16
    if (/[0-9０-９]/.test(sentence)) score += 6
    if (topicKey && sentence.includes(topicKey.slice(0, 8))) score += 8
    if (/^["「]|”$|」$/.test(sentence)) score += 10
    return { sentence, score, index }
  })
  scored.sort((a, b) => b.score - a.score)
  const picked = []
  const seen = new Set()
  scored.forEach(item => {
    const key = item.sentence.slice(0, 18)
    if (seen.has(key) || picked.length >= limit) return
    seen.add(key)
    picked.push({
      id: hashId('quote', item.sentence, item.index),
      text: item.sentence,
      scene: QUOTE_SCENE_CYCLE[picked.length % QUOTE_SCENE_CYCLE.length],
      score: item.score
    })
  })
  return picked
}

const READER_TEMPLATES = {
  article: ['skip', 'doubt', 'ask', 'share', 'length'],
  social: ['skip', 'ask', 'share', 'proof', 'cta'],
  workplace: ['doubt', 'ask', 'owner', 'date', 'length'],
  ecommerce: ['skip', 'proof', 'price', 'cta', 'doubt'],
  rewrite: ['voice', 'keep', 'doubt', 'ask', 'length'],
  academic: ['scope', 'source', 'doubt', 'method', 'ask'],
  life: ['tone', 'ask', 'skip', 'share', 'length']
}

export function simulateReaderFeedback({ scene = 'article', platform = 'wechat', audience = '', topic = '', text = '', blocks = [] } = {}) {
  const keys = READER_TEMPLATES[scene] || READER_TEMPLATES.article
  const sentences = splitSentences(text)
  const list = Array.isArray(blocks) ? blocks : []
  return keys.slice(0, 5).map((type, index) => {
    const snippet = sentences[Math.min(index, Math.max(0, sentences.length - 1))] || ''
    const matched = list.find(block => snippet && String(block.text || '').includes(snippet.slice(0, 12)))
      || list.filter(block => block.type === 'paragraph' || block.type === 'intro')[index]
      || list[Math.min(index + 1, Math.max(0, list.length - 1))]
      || null
    return {
      id: `reader_${type}_${index}`,
      type,
      scene,
      platform: textOf(platform) || 'wechat',
      audience: textOf(audience),
      topic: textOf(topic),
      snippet,
      blockId: matched?.id || '',
      blockIndex: matched ? list.indexOf(matched) : index + 1
    }
  })
}

const TITLE_LIMITS = {
  xhs: 20,
  weibo: 30,
  wechat: 32,
  zhihu: 40,
  video: 22,
  email: 36
}

export function buildFirstScreenPreview({ title = '', text = '', platform = 'wechat' } = {}) {
  const cleanTitle = textOf(title)
  const limit = TITLE_LIMITS[platform] || 32
  const sentences = splitSentences(text)
  const lines = sentences.slice(0, 3)
  const firstScreen = (cleanTitle + ' ' + lines.join(' ')).slice(0, platform === 'xhs' ? 80 : 120)
  return {
    title: cleanTitle,
    titleLen: cleanTitle.length,
    titleLimit: limit,
    titleOverflow: cleanTitle.length > limit,
    lines,
    firstScreen,
    foldHint: sentences.length > 3,
    platform
  }
}

export function parseGlossaryEntries(list = []) {
  return (Array.isArray(list) ? list : [])
    .map(item => textOf(item))
    .filter(Boolean)
    .map(raw => {
      const parts = raw.split(/\s*(?:=|＝|:|：|->|→)\s*/)
      if (parts.length >= 2) {
        return { from: parts[0].trim(), to: parts.slice(1).join('=').trim(), raw }
      }
      return { from: '', to: raw, raw }
    })
    .filter(item => item.to)
}

export function applyGlossaryToText(text, glossary = []) {
  let next = String(text || '')
  parseGlossaryEntries(glossary).forEach(entry => {
    if (!entry.from || entry.from === entry.to) return
    next = next.split(entry.from).join(entry.to)
  })
  return next
}

export function applyGlossaryToBlocks(blocks = [], glossary = []) {
  return (Array.isArray(blocks) ? blocks : []).map(block => ({
    ...block,
    text: applyGlossaryToText(block.text, glossary)
  }))
}

export function scanGlossaryIssues(text, glossary = [], bannedWords = []) {
  const body = String(text || '')
  const issues = []
  parseGlossaryEntries(glossary).forEach(entry => {
    if (entry.from && entry.from !== entry.to && body.includes(entry.from)) {
      issues.push({ id: `gloss_${entry.from}`, type: 'replace', from: entry.from, to: entry.to })
    }
    if (!entry.from && entry.to && !body.includes(entry.to)) {
      issues.push({ id: `missing_${entry.to}`, type: 'missing', from: '', to: entry.to })
    }
  })
  ;(Array.isArray(bannedWords) ? bannedWords : []).forEach(word => {
    const token = textOf(word)
    if (token && body.includes(token)) issues.push({ id: `ban_${token}`, type: 'banned', from: token, to: '' })
  })
  return issues
}

function todayKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function emptyStats() {
  return { totalWords: 0, sessions: 0, days: {}, scenes: {}, lastDate: '', streak: 0 }
}

export function loadWritingStats() {
  try {
    const raw = uni.getStorageSync(WRITING_STATS_KEY)
    const saved = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (saved && typeof saved === 'object') return { ...emptyStats(), ...saved, days: saved.days || {}, scenes: saved.scenes || {} }
  } catch (error) {}
  return emptyStats()
}

export function saveWritingStats(stats) {
  const next = { ...emptyStats(), ...stats }
  try { uni.setStorageSync(WRITING_STATS_KEY, JSON.stringify(next)) } catch (error) {}
  return next
}

export function recordWritingSession(stats, { words = 0, scene = 'article' } = {}) {
  const current = { ...emptyStats(), ...stats, days: { ...(stats?.days || {}) }, scenes: { ...(stats?.scenes || {}) } }
  const today = todayKey()
  const yesterday = todayKey(new Date(Date.now() - 86400000))
  current.totalWords += Math.max(0, Number(words) || 0)
  current.sessions += 1
  current.days[today] = (current.days[today] || 0) + Math.max(0, Number(words) || 0)
  current.scenes[scene] = (current.scenes[scene] || 0) + 1
  if (current.lastDate === today) {
    // same day, keep streak
  } else if (current.lastDate === yesterday) {
    current.streak = (current.streak || 0) + 1
  } else {
    current.streak = 1
  }
  current.lastDate = today
  return saveWritingStats(current)
}

export function summarizeWritingStats(stats) {
  const current = { ...emptyStats(), ...stats }
  const sceneEntries = Object.entries(current.scenes || {}).sort((a, b) => b[1] - a[1])
  return {
    totalWords: current.totalWords || 0,
    sessions: current.sessions || 0,
    streak: current.streak || 0,
    todayWords: current.days?.[todayKey()] || 0,
    topScene: sceneEntries[0]?.[0] || '',
    sceneEntries
  }
}

export function buildStyledHtml({ title = '', body = '', summary = '', tags = [] } = {}) {
  const paragraphs = textOf(body).split(/\n\n/).filter(Boolean).map(item => {
    const escaped = item.replace(/[&<>]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[char]))
    if (/^(#{1,3}\s|一、|二、|三、|四、|五、|\d+\.)/.test(item.trim())) {
      return `<h2 style="font-size:18px;line-height:1.6;margin:22px 0 10px;color:#1A1A1A;">${escaped.replace(/^#+\s*/, '')}</h2>`
    }
    return `<p style="font-size:16px;line-height:1.8;margin:0 0 14px;color:#333333;">${escaped.replace(/\n/g, '<br/>')}</p>`
  }).join('')
  const tagLine = (Array.isArray(tags) ? tags : []).filter(Boolean).join(' ')
  return `<section style="max-width:720px;margin:0 auto;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Noto Sans SC',sans-serif;">
<h1 style="font-size:22px;line-height:1.5;margin:0 0 12px;color:#111111;">${String(title || '').replace(/[&<>]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[char]))}</h1>
${summary ? `<p style="font-size:15px;color:#666666;line-height:1.7;margin:0 0 18px;">${String(summary).replace(/[&<>]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[char]))}</p>` : ''}
${paragraphs}
${tagLine ? `<p style="font-size:14px;color:#888888;margin-top:20px;">${tagLine}</p>` : ''}
</section>`
}

export function buildPublishPackage({ title = '', cover = '', subtitle = '', summary = '', body = '', tags = [], quotes = [] } = {}) {
  const quoteLines = (Array.isArray(quotes) ? quotes : []).map(item => `- ${item.text || item}`).join('\n')
  const tagLine = (Array.isArray(tags) ? tags : []).filter(Boolean).join(' ')
  return [
    `【标题】${title}`,
    cover ? `【封面主标题】${cover}` : '',
    subtitle ? `【封面副标题】${subtitle}` : '',
    summary ? `【摘要】${summary}` : '',
    tagLine ? `【标签】${tagLine}` : '',
    quoteLines ? `【金句】\n${quoteLines}` : '',
    '【正文】',
    body
  ].filter(Boolean).join('\n\n')
}

export function generateAltLanguageDraft({ topic, module, genre, tone, length, lang, brief }) {
  return generateArticle({
    topic,
    module: module || 'article',
    genre: genre || 'insight',
    tone: tone || 'professional',
    length: length || 'medium',
    lang: lang || 'en',
    brief: brief || null
  })
}

export function buildTitleFactory(topic, locale = 'zh') {
  return generateTitleOptions(topic, locale).map((item, index) => ({
    id: `tf_${index}`,
    hook: item.hook,
    text: item.text
  }))
}

const ASSIST_COPY = {
  zh: {
    questions: topic => [
      `你在「${topic}」上最卡住的一步是什么？`,
      `如果只能改一个习惯，你会先改哪一件？`,
      `这篇有没有哪一句你想转给同事？`
    ],
    ctas: topic => [
      `今晚用 15 分钟只做「${topic}」里的第一步。`,
      `把这篇收藏，下次动手前先回看结尾那条动作。`,
      `评论区留下你的截止时间，我按这个节奏追问一次。`
    ]
  },
  en: {
    questions: topic => [
      `Where do you get stuck on “${topic}”?`,
      `If you could change one habit first, which one?`,
      `Which line would you forward to a colleague?`
    ],
    ctas: topic => [
      `Spend 15 minutes tonight on the first step of “${topic}”.`,
      `Save this and reread the last action before you start.`,
      `Comment your deadline so the next check-in is concrete.`
    ]
  }
}

function assistBucket(locale) {
  if (locale === 'zh') return ASSIST_COPY.zh
  if (locale === 'th') {
    return {
      questions: topic => [
        `คุณติดตรงไหนในเรื่อง「${topic}」?`,
        `ถ้าเปลี่ยนได้แค่หนึ่งนิสัย จะเริ่มอันไหน?`,
        `ประโยคไหนที่อยากส่งต่อให้เพื่อนร่วมงาน?`
      ],
      ctas: topic => [
        `คืนนี้ใช้ 15 นาทีทำขั้นตอนแรกของ「${topic}」`,
        `เก็บบทความนี้ แล้วอ่านแอคชันท้ายอีกครั้งก่อนลงมือ`,
        `คอมเมนต์เส้นตายของคุณ จะได้ติดตามได้จริง`
      ]
    }
  }
  if (locale === 'ru' || locale === 'kz') {
    return {
      questions: topic => [
        `Где вы чаще всего застреваете в теме «${topic}»?`,
        `Если менять одну привычку, какую возьмёте первой?`,
        `Какую фразу переслали бы коллеге?`
      ],
      ctas: topic => [
        `Сегодня вечером 15 минут на первый шаг по теме «${topic}».`,
        `Сохраните текст и перед стартом перечитайте последнее действие.`,
        `Напишите дедлайн в комментарии — так следующий шаг станет конкретным.`
      ]
    }
  }
  return ASSIST_COPY.en
}

export function buildPublishAssist({ topic = '', locale = 'zh' } = {}) {
  const clean = textOf(topic)
  const bucket = assistBucket(locale)
  return {
    covers: generateTitleOptions(clean, locale).slice(0, 3).map((item, index) => ({
      id: `cover_${index}`,
      hook: item.hook,
      text: item.text
    })),
    hashtags: generateHashtags(clean, locale),
    questions: bucket.questions(clean || (locale === 'ru' ? 'эта тема' : 'this topic')),
    ctas: bucket.ctas(clean || (locale === 'ru' ? 'эта тема' : 'this topic'))
  }
}
