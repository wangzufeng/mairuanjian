/**
 * FlowWrite 标题与开头实验室。
 * 仅使用本地规则生成候选和评分，不访问网络、不预测真实阅读或点击数据。
 */

export const TITLE_LAB_DIMENSIONS = [
  { key: 'clarity', label: '清晰度' },
  { key: 'appeal', label: '吸引力' },
  { key: 'keywordCoverage', label: '关键词覆盖' },
  { key: 'platformFit', label: '平台适配' },
  { key: 'exaggerationRisk', label: '夸张风险' },
  { key: 'bodyRelevance', label: '与正文相关度' }
]

export const TITLE_LAB_CATEGORIES = [
  { key: 'steady', label: '稳健' },
  { key: 'conflict', label: '冲突' },
  { key: 'search', label: '搜索' },
  { key: 'emotion', label: '情绪' },
  { key: 'professional', label: '专业' }
]

export const OPENING_LAB_TYPES = [
  { key: 'problem', label: '问题式' },
  { key: 'data', label: '数据式' },
  { key: 'story', label: '故事式' },
  { key: 'conclusion', label: '结论先行' },
  { key: 'scene', label: '场景代入' }
]

const PLATFORM_LIMITS = {
  wechat: 2200,
  xhs: 1000,
  zhihu: 3000,
  video: 600,
  weibo: 180,
  email: 1200
}

const PLATFORM_ALIASES = {
  微信公众号: 'wechat',
  小红书: 'xhs',
  小红书笔记: 'xhs',
  知乎: 'zhihu',
  知乎回答: 'zhihu',
  短视频口播: 'video',
  微博: 'weibo',
  微博短文: 'weibo',
  商务邮件: 'email',
  论文: 'wechat',
  报告: 'wechat'
}

const RISK_PATTERNS = [
  /最好|最佳|第一|唯一|顶级|绝对/, /百分百|100%|零风险|稳赚/, /包治|永久|全部都能|一定能/,
  /the best|number one|唯一|guarantee|guaranteed|zero risk/i
]

const STOP_WORDS = new Set([
  '如何', '怎么', '为什么', '哪些', '以及', '关于', '一个', '一种', '这个', '那个', '进行',
  'what', 'how', 'why', 'the', 'and', 'for', 'with', 'from', 'this', 'that', 'your', 'you',
  'ของ', 'และ', 'เพื่อ', 'การ', 'ที่', 'เป็น', 'หรือ', 'как', 'это', 'для', 'что', 'как',
  'бір', 'және', 'үшін', 'бұл', 'мен', 'ជា', 'និង', 'សម្រាប់', 'នេះ'
])

const TEXT_TEMPLATES = {
  zh: {
    titles: {
      steady: ['「{topic}」完整指南：从目标到执行的清晰路径', '把「{topic}」做好：一套稳健、可复用的行动框架'],
      conflict: ['你以为「{topic}」要靠努力，其实更需要这套方法', '同样在做「{topic}」，为什么有人快一步，有人一直原地打转？'],
      search: ['「{topic}」怎么做？一份可执行的步骤与避坑清单', '「{topic}」入门到进阶：常见问题、方法和实践路径'],
      emotion: ['别让焦虑拖住你：重新开始「{topic}」的三个提醒', '做不好「{topic}」时，先把这件重要的事想明白'],
      professional: ['「{topic}」方法论：关键变量、执行框架与复盘机制', '从目标到结果：系统拆解「{topic}」的底层逻辑']
    },
    openings: {
      problem: '你是否也遇到过这样的情况：明明投入了时间，却始终没有把「{topic}」推进到下一步？',
      data: '关于「{topic}」，先记住一个可操作的判断：结果通常取决于少数关键动作，而不是无止境地增加忙碌。',
      story: '我第一次认真处理「{topic}」时，也曾把大量时间花在看起来重要、却无法推动结果的事情上。',
      conclusion: '先说结论：做好「{topic}」不需要同时解决所有问题，先找到一个能验证的最小动作。',
      scene: '想象一下，你打开一天的工作清单，第一项就与「{topic}」有关，却不知道该从哪里开始。'
    }
  },
  en: {
    titles: {
      steady: ['A practical guide to {topic}: from goal to action', 'How to build a reliable system for {topic}'],
      conflict: ['You do not need more effort on {topic}; you need a better system', 'Why do some people move faster with {topic} while others stay stuck?'],
      search: ['How to approach {topic}: steps, examples, and common pitfalls', '{topic} from beginner to advanced: a practical roadmap'],
      emotion: ['Feeling stuck with {topic}? Start with these three reminders', 'Before giving up on {topic}, rethink this one important point'],
      professional: ['The framework behind {topic}: variables, execution, and review', 'A systematic breakdown of {topic}: from goals to measurable results']
    },
    openings: {
      problem: 'Have you ever invested time in {topic} and still felt unable to move forward?',
      data: 'For {topic}, one practical rule matters first: results usually come from a few key actions, not endless busyness.',
      story: 'When I first worked seriously on {topic}, I spent too much time on tasks that looked important but changed little.',
      conclusion: 'Here is the conclusion first: you do not need to solve every part of {topic} at once; start with one testable action.',
      scene: 'Picture opening your task list and seeing {topic} at the top, while still not knowing where to begin.'
    }
  },
  th: {
    titles: {
      steady: ['คู่มือ {topic} แบบใช้งานได้จริง: จากเป้าหมายสู่การลงมือทำ', 'วางระบบที่มั่นคงเพื่อพัฒนา {topic}'],
      conflict: ['{topic} ไม่ได้ต้องการความพยายามมากขึ้น แต่อาจต้องการวิธีที่ดีกว่า', 'ทำไมบางคนจึงไปได้เร็วกว่าเมื่อทำ {topic}?'],
      search: ['ทำ {topic} อย่างไร? ขั้นตอน ตัวอย่าง และข้อผิดพลาดที่ควรเลี่ยง', '{topic} ตั้งแต่เริ่มต้นถึงขั้นต่อไป: เส้นทางที่ทำตามได้'],
      emotion: ['รู้สึกติดขัดกับ {topic} ใช่ไหม? เริ่มจากสามข้อเตือนใจนี้', 'ก่อนจะยอมแพ้กับ {topic} ลองทบทวนเรื่องสำคัญนี้'],
      professional: ['กรอบคิดของ {topic}: ตัวแปร การลงมือทำ และการทบทวน', 'แยกองค์ประกอบของ {topic} อย่างเป็นระบบ ตั้งเป้าหมายสู่ผลลัพธ์']
    },
    openings: {
      problem: 'คุณเคยใช้เวลากับ {topic} แล้วรู้สึกว่ายังเดินหน้าต่อไม่ได้หรือไม่?',
      data: 'สำหรับ {topic} ให้จำหลักง่าย ๆ ก่อนว่า ผลลัพธ์มักมาจากการลงมือทำไม่กี่อย่าง ไม่ใช่ความยุ่งที่เพิ่มขึ้น',
      story: 'ตอนที่ฉันเริ่มทำ {topic} อย่างจริงจัง ฉันก็เคยใช้เวลากับเรื่องที่ดูสำคัญแต่ไม่ได้ขยับผลลัพธ์',
      conclusion: 'ขอสรุปก่อนว่า ไม่จำเป็นต้องแก้ทุกเรื่องของ {topic} พร้อมกัน ให้เริ่มจากการลงมือทำเล็ก ๆ ที่ตรวจสอบได้',
      scene: 'ลองนึกภาพว่าคุณเปิดรายการงานและเห็น {topic} อยู่บรรทัดแรก แต่ยังไม่รู้ว่าจะเริ่มตรงไหน'
    }
  },
  ru: {
    titles: {
      steady: ['Практическое руководство по теме «{topic}»: от цели к действию', 'Как выстроить устойчивую систему для темы «{topic}»'],
      conflict: ['Для темы «{topic}» нужны не дополнительные усилия, а более точная система', 'Почему одни быстрее продвигаются в теме «{topic}», а другие застревают?'],
      search: ['Как работать с темой «{topic}»: шаги, примеры и типичные ошибки', 'Тема «{topic}» от основ до практики: понятный маршрут'],
      emotion: ['Застряли в теме «{topic}»? Начните с этих трёх напоминаний', 'Прежде чем отказаться от темы «{topic}», проверьте одну важную мысль'],
      professional: ['Методология темы «{topic}»: ключевые факторы, действия и разбор результатов', 'Системный разбор темы «{topic}»: от цели к измеримому результату']
    },
    openings: {
      problem: 'Бывало ли у вас, что время на «{topic}» потрачено, но следующий шаг так и не стал понятнее?',
      data: 'В теме «{topic}» сначала важно помнить: результат обычно дают несколько ключевых действий, а не постоянная занятость.',
      story: 'Когда я впервые серьёзно занялся темой «{topic}», много времени ушло на дела, которые выглядели важными, но почти не двигали результат.',
      conclusion: 'Сначала вывод: не нужно решать все вопросы «{topic}» сразу — начните с одного проверяемого действия.',
      scene: 'Представьте, что вы открываете список дел и видите «{topic}» первым пунктом, но не понимаете, с чего начать.'
    }
  },
  kz: {
    titles: {
      steady: ['«{topic}» бойынша практикалық нұсқаулық: мақсаттан әрекетке дейін', '«{topic}» үшін тұрақты жұмыс жүйесін қалай құруға болады'],
      conflict: ['«{topic}» үшін көбірек күш емес, тиімдірек жүйе қажет', 'Неге кейбір адамдар «{topic}» тақырыбында тез ілгерілейді?'],
      search: ['«{topic}» қалай жасалады? Қадамдар, мысалдар және жиі қателер', '«{topic}» бастаудан тәжірибеге дейін: түсінікті жол картасы'],
      emotion: ['«{topic}» тақырыбында тұрып қалдыңыз ба? Осы үш ойдан бастаңыз', '«{topic}» тақырыбынан бас тартпас бұрын, осы маңызды ойды тексеріңіз'],
      professional: ['«{topic}» әдістемесі: негізгі факторлар, әрекет және талдау', '«{topic}» жүйелі талдауы: мақсаттан өлшенетін нәтижеге дейін']
    },
    openings: {
      problem: '«{topic}» тақырыбына уақыт бөліп, бірақ алға жылжу қиын болған кезіңіз болды ма?',
      data: '«{topic}» үшін алдымен бір қағиданы есте сақтаңыз: нәтиже шексіз жұмыстан емес, бірнеше маңызды әрекеттен келеді.',
      story: 'Мен «{topic}» тақырыбымен алғаш жұмыс істегенде, нәтиже бермейтін істерге тым көп уақыт жұмсадым.',
      conclusion: 'Қорытындыны бірден айтайын: «{topic}» бойынша барлық мәселені бірден шешудің қажеті жоқ, тексерілетін бір әрекеттен бастаңыз.',
      scene: 'Күндік тапсырмалар тізімін ашқанда, бірінші жолда «{topic}» тұр, бірақ неден бастау керегін білмейсіз деп елестетіңіз.'
    }
  },
  km: {
    titles: {
      steady: ['មគ្គុទ្ទេសក៍អនុវត្តសម្រាប់ {topic}: ពីគោលដៅទៅសកម្មភាព', 'របៀបបង្កើតប្រព័ន្ធមានស្ថិរភាពសម្រាប់ {topic}'],
      conflict: ['{topic} មិនត្រូវការការខិតខំបន្ថែមទេ ប៉ុន្តែត្រូវការវិធីសាស្ត្រដែលប្រសើរជាង', 'ហេតុអ្វីមនុស្សខ្លះរីកចម្រើនលឿនជាងក្នុង {topic}?'],
      search: ['តើធ្វើ {topic} ដោយរបៀបណា? ជំហាន ឧទាហរណ៍ និងកំហុសដែលគួរជៀសវាង', '{topic} ពីការចាប់ផ្តើមដល់ការអនុវត្ត៖ ផ្លូវដែលអាចធ្វើតាមបាន'],
      emotion: ['មានអារម្មណ៍ជាប់គាំងជាមួយ {topic} មែនទេ? ចាប់ផ្តើមពីការរំលឹកទាំងបីនេះ', 'មុនពេលបោះបង់ {topic} សូមពិចារណាចំណុចសំខាន់មួយនេះ'],
      professional: ['ក្របខណ្ឌនៃ {topic}: កត្តាសំខាន់ សកម្មភាព និងការពិនិត្យឡើងវិញ', 'វិភាគ {topic} ជាប្រព័ន្ធ៖ ពីគោលដៅទៅលទ្ធផលដែលអាចវាស់បាន']
    },
    openings: {
      problem: 'តើអ្នកធ្លាប់ចំណាយពេលលើ {topic} ប៉ុន្តែនៅតែមិនដឹងថាត្រូវបន្តទៅមុខដូចម្តេចទេ?',
      data: 'សម្រាប់ {topic} សូមចងចាំគោលការណ៍មួយជាមុន៖ លទ្ធផលមកពីសកម្មភាពសំខាន់មួយចំនួន មិនមែនពីភាពរវល់ឥតឈប់ទេ។',
      story: 'ពេលខ្ញុំចាប់ផ្តើមធ្វើ {topic} យ៉ាងយកចិត្តទុកដាក់ ខ្ញុំក៏ធ្លាប់ចំណាយពេលលើរឿងដែលមើលទៅសំខាន់ ប៉ុន្តែមិនជួយលទ្ធផលទេ។',
      conclusion: 'សូមនិយាយសេចក្តីសន្និដ្ឋានជាមុន៖ អ្នកមិនចាំបាច់ដោះស្រាយគ្រប់ផ្នែកនៃ {topic} ក្នុងពេលតែមួយទេ។',
      scene: 'ស្រមៃថាអ្នកបើកបញ្ជីការងារ ហើយឃើញ {topic} នៅខាងលើ ប៉ុន្តែមិនដឹងថាត្រូវចាប់ផ្តើមពីណា។'
    }
  }
}

function clampScore(score) {
  return Math.max(0, Math.min(100, Math.round(score)))
}

function unique(values) {
  return Array.from(new Set(values.filter(Boolean)))
}

function normalizeLocale(locale) {
  return TEXT_TEMPLATES[locale] ? locale : 'zh'
}

function normalizeText(value) {
  return String(value || '').trim().replace(/\s+/g, ' ')
}

function normalizePlatform(platform) {
  return PLATFORM_ALIASES[platform] || (PLATFORM_LIMITS[platform] ? platform : 'wechat')
}

export function splitTitleLabKeywords(text, limit = 8) {
  const value = normalizeText(text).toLowerCase()
  if (!value) return []
  const keywords = []
  const latinWords = value.match(/[a-z0-9][a-z0-9_-]{1,}/g) || []
  latinWords.forEach(word => {
    if (!STOP_WORDS.has(word) && word.length > 1) keywords.push(word)
  })
  const cjkRuns = value.match(/[\u3400-\u4dbf\u4e00-\u9fff]{2,}/g) || []
  cjkRuns.forEach(run => {
    if (!STOP_WORDS.has(run)) keywords.push(run)
    if (run.length > 4) {
      for (let index = 0; index < run.length - 1 && keywords.length < limit * 2; index += 1) {
        const part = run.slice(index, index + 2)
        if (!STOP_WORDS.has(part)) keywords.push(part)
      }
    }
  })
  const otherWords = value.match(/[\u0e00-\u0e7f\u0400-\u04ff\u0600-\u06ff\u1780-\u17ff\u0400-\u04ff]{2,}/g) || []
  otherWords.forEach(word => {
    if (!STOP_WORDS.has(word)) keywords.push(word)
  })
  return unique(keywords).sort((a, b) => b.length - a.length).slice(0, limit)
}

function hasKeyword(text, keyword) {
  const normalized = normalizeText(text).toLowerCase()
  return Boolean(keyword && normalized.includes(keyword.toLowerCase()))
}

function makeDimension(key, score, reasons = [], status = 'scored') {
  const definition = TITLE_LAB_DIMENSIONS.find(item => item.key === key) || { label: key }
  return { key, label: definition.label, score: score === null ? null : clampScore(score), reasons, status }
}

function scoreClarity(text, topic, candidateType) {
  let score = 88
  const reasons = []
  const length = text.length
  if (length < (candidateType === 'opening' ? 24 : 8)) {
    score -= 18
    reasons.push('文本过短，主题信息不足')
  }
  if (length > (candidateType === 'opening' ? 180 :  sixtyOrDefault(58))) {
    score -= 12
    reasons.push('文本偏长，核心信息不够集中')
  }
  if (topic && !hasKeyword(text, topic) && splitTitleLabKeywords(topic, 2).every(keyword => !hasKeyword(text, keyword))) {
    score -= 16
    reasons.push('没有直接呈现主题关键词')
  }
  if (/[，,；;]{4,}/.test(text)) {
    score -= 8
    reasons.push('信息连接过密，建议减少并列表达')
  }
  return makeDimension('clarity', score, reasons)
}

function sixtyOrDefault(value) {
  return value || 58
}

function scoreAppeal(text, candidateType) {
  let score = 66
  const reasons = []
  const hookSignals = candidateType === 'opening'
    ? /[？?!！]|先说|想象|imagine|conclusion|ลองนึก|представьте|елестетіңіз|ស្រមៃ/i
    : /[？?!！]|\d|为什么|如何|别再|真正|关键|why|how|start|before|ทำไม|วิธี|почему|как/i
  if (hookSignals.test(text)) score += 18
  else {
    score -= 8
    reasons.push('缺少问题、场景、数字或明确承诺等开场信号')
  }
  if (candidateType === 'title' && text.length >= 12 && text.length <= 38) score += 10
  if (candidateType === 'opening' && text.length >= 45) score += 6
  if (/震撼|必看|爆款|百分百|guarantee|必然|убийственный|100%/i.test(text)) {
    score -= 10
    reasons.push('依赖强刺激词，吸引力可能以牺牲可信度为代价')
  }
  return makeDimension('appeal', score, reasons)
}

function scoreKeywordCoverage(text, topic) {
  const keywords = splitTitleLabKeywords(topic, 6)
  if (!keywords.length) return makeDimension('keywordCoverage', 72, ['未提供明确主题关键词，按文本结构给出基础分'])
  const matched = keywords.filter(keyword => hasKeyword(text, keyword))
  const ratio = matched.length / keywords.length
  const score = 42 + ratio * 58
  const reasons = []
  if (matched.length === 0) reasons.push('未命中主题关键词')
  else if (matched.length < keywords.length) reasons.push(`命中 ${matched.length}/${keywords.length} 个主题关键词`)
  return makeDimension('keywordCoverage', score, reasons)
}

function scorePlatformFit(text, platform, candidateType) {
  const platformKey = normalizePlatform(platform)
  const limit = PLATFORM_LIMITS[platformKey]
  let score = 92
  const reasons = []
  if (candidateType === 'title' && text.length > 45) {
    score -= 16
    reasons.push('标题超过本地建议的短标题长度')
  }
  if (candidateType === 'opening' && limit && text.length > Math.min(limit * 0.25, 180)) {
    score -= 10
    reasons.push('开头占用平台篇幅较多，建议发布前人工压缩')
  }
  if (limit && text.length > limit) {
    score -= 35
    reasons.push(`超过${platformKey}本地建议长度 ${limit}`)
  }
  return makeDimension('platformFit', score, reasons)
}

function scoreExaggerationRisk(text) {
  let score = 96
  const reasons = []
  const hits = RISK_PATTERNS.filter(pattern => pattern.test(text)).length
  if (hits > 0) {
    score -= hits * 18
    reasons.push('命中绝对化、保证性或强承诺表达，建议人工复核')
  }
  if (/[!！]{2,}/.test(text)) {
    score -= 8
    reasons.push('连续感叹号可能放大营销语气')
  }
  return makeDimension('exaggerationRisk', score, reasons)
}

function scoreBodyRelevance(text, topic, bodyText) {
  const body = normalizeText(bodyText)
  if (!body) return makeDimension('bodyRelevance', null, ['待正文：生成正文后再计算候选与正文的关键词关联度'], 'pending')
  const candidateKeywords = splitTitleLabKeywords(`${topic} ${text}`, 8)
  const bodyKeywords = splitTitleLabKeywords(body, 12)
  const matched = candidateKeywords.filter(keyword => bodyKeywords.includes(keyword) || hasKeyword(body, keyword))
  const score = candidateKeywords.length ? 38 + (matched.length / candidateKeywords.length) * 62 : 62
  const reasons = []
  if (matched.length === 0) reasons.push('候选词与正文关键词没有明显重合')
  else if (matched.length < Math.ceil(candidateKeywords.length / 2)) reasons.push('仅有少量关键词与正文重合，建议人工确认语义')
  return makeDimension('bodyRelevance', score, reasons)
}

export function scoreTitleLabCandidate(text, options = {}) {
  const candidateText = normalizeText(text)
  const topic = normalizeText(options.topic)
  const candidateType = options.candidateType === 'opening' ? 'opening' : 'title'
  const dimensions = [
    scoreClarity(candidateText, topic, candidateType),
    scoreAppeal(candidateText, candidateType),
    scoreKeywordCoverage(candidateText, topic),
    scorePlatformFit(candidateText, options.platform, candidateType),
    scoreExaggerationRisk(candidateText),
    scoreBodyRelevance(candidateText, topic, options.bodyText)
  ]
  const available = dimensions.filter(item => item.score !== null)
  const score = available.length ? Math.round(available.reduce((sum, item) => sum + item.score, 0) / available.length) : null
  return {
    score,
    dimensions,
    reasons: dimensions.flatMap(item => item.reasons.map(reason => ({ dimension: item.key, text: reason }))),
    basis: 'rule'
  }
}

function fillTemplate(template, topic) {
  return template.replace(/\{topic\}/g, topic)
}

function createCandidate({ id, category, type, text, topic, bodyText, platform }) {
  const rating = scoreTitleLabCandidate(text, { topic, bodyText, platform, candidateType: type })
  return { id, category, type, text: normalizeText(text), ...rating }
}

export function generateTitleLabTitles(topic, options = {}) {
  const value = normalizeText(topic) || '个人成长'
  const locale = normalizeLocale(options.locale)
  const templates = TEXT_TEMPLATES[locale].titles
  return TITLE_LAB_CATEGORIES.flatMap(category => (templates[category.key] || TEXT_TEMPLATES.zh.titles[category.key]).map((template, index) => createCandidate({
    id: `title_lab_title_${category.key}_${index + 1}`,
    category: category.key,
    type: 'title',
    text: fillTemplate(template, value),
    topic: value,
    bodyText: options.bodyText,
    platform: options.platform
  })))
}

export function generateTitleLabOpenings(topic, options = {}) {
  const value = normalizeText(topic) || '当前主题'
  const locale = normalizeLocale(options.locale)
  const templates = TEXT_TEMPLATES[locale].openings
  return OPENING_LAB_TYPES.map((opening, index) => createCandidate({
    id: `title_lab_opening_${opening.key}_${index + 1}`,
    category: opening.key,
    type: 'opening',
    text: fillTemplate(templates[opening.key] || TEXT_TEMPLATES.zh.openings[opening.key], value),
    topic: value,
    bodyText: options.bodyText,
    platform: options.platform
  }))
}

export function generateTitleLab(options = {}) {
  const topic = normalizeText(options.topic) || '个人成长'
  return {
    titles: generateTitleLabTitles(topic, options),
    openings: generateTitleLabOpenings(topic, options),
    basis: 'rule'
  }
}
