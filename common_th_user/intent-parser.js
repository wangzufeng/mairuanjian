/**
 * FlowWrite 快捷指令解析器。
 * 离线只提取明确槽位，不做开放式语义猜测，也不执行任何页面动作。
 */

export const INSTRUCTION_ACTIONS = {
  generate: { targetFn: 'generate', label: '生成正文' },
  rewriteBlock: { targetFn: 'rewriteBlock', label: '改写段落' },
  compress: { targetFn: 'compress', label: '压缩内容' },
  expand: { targetFn: 'expand', label: '扩写内容' },
  adapt: { targetFn: 'adaptForPlatform', label: '平台转换' },
  titles: { targetFn: 'generateTitleOptions', label: '生成标题' },
  outline: { targetFn: 'generateOutlineDraft', label: '生成大纲' },
  publish: { targetFn: 'generatePublishToolkit', label: '生成发布物料' },
  template: { targetFn: 'applyTemplateConfig', label: '套用模板' }
}

const PLATFORM_ALIASES = {
  微信公众号: 'wechat',
  公众号: 'wechat',
  小红书: 'xhs',
  小红书笔记: 'xhs',
  知乎: 'zhihu',
  知乎回答: 'zhihu',
  短视频: 'video',
  短视频口播: 'video',
  微博: 'weibo',
  微博短文: 'weibo',
  邮件: 'email',
  商务邮件: 'email'
}

const ACTION_ALIASES = {
  generate: 'generate',
  article: 'generate',
  generateArticle: 'generate',
  generateArticleFromOutline: 'generate',
  rewrite: 'rewriteBlock',
  rewriteBlock: 'rewriteBlock',
  compress: 'compress',
  expand: 'expand',
  adapt: 'adapt',
  adaptForPlatform: 'adapt',
  title: 'titles',
  titles: 'titles',
  generateTitleOptions: 'titles',
  outline: 'outline',
  generateOutlineDraft: 'outline',
  publish: 'publish',
  generatePublishToolkit: 'publish',
  template: 'template',
  applyTemplateConfig: 'template'
}

const CHINESE_NUMBERS = { 零: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 }

export const INSTRUCTION_EXAMPLES = [
  '生成 5 个标题',
  '生成大纲，然后按大纲生成正文',
  '把当前文章改成小红书风格',
  '将全文压缩到 800 字，保留核心观点',
  '生成发布物料'
]

function cleanText(value) {
  return String(value || '').trim().replace(/\s+/g, ' ')
}

function toNumber(value) {
  if (value === undefined || value === null || value === '') return null
  const direct = Number(String(value).replace(/,/g, ''))
  if (Number.isFinite(direct)) return direct
  const chinese = String(value).match(/[零一二两三四五六七八九十]/)
  return chinese ? CHINESE_NUMBERS[chinese[0]] : null
}

function extractNumber(text, pattern) {
  const match = String(text || '').match(pattern)
  return match ? toNumber(match[1]) : null
}

function normalizePlatform(value) {
  const raw = cleanText(value)
  if (PLATFORM_ALIASES[raw]) return PLATFORM_ALIASES[raw]
  return ['wechat', 'xhs', 'zhihu', 'video', 'weibo', 'email'].includes(raw) ? raw : ''
}

function findPlatform(text) {
  const source = cleanText(text)
  const alias = Object.keys(PLATFORM_ALIASES).find(item => source.includes(item))
  return alias ? PLATFORM_ALIASES[alias] : ''
}

function findQuotedValue(text) {
  const match = cleanText(text).match(/[「“"']([^」”"']+)[」”"']/)
  return match ? match[1].trim() : ''
}

function splitInstructionParts(input) {
  return cleanText(input)
    .split(/(?:然后|之后|接着|再|并且|同时|并|；|;|\n)+/)
    .map(item => item.trim())
    .filter(Boolean)
}

function makeStep(action, params = {}, description = '') {
  const definition = INSTRUCTION_ACTIONS[action]
  return {
    action,
    params,
    targetFn: definition.targetFn,
    description: description || definition.label,
    changeSummary: changeSummary(action, params)
  }
}

function changeSummary(action, params) {
  if (action === 'generate') return '将替换当前正文、段落结构和 SEO 摘要，并保存一个版本'
  if (action === 'rewriteBlock') return '将改写选中段落，不直接改动其他段落'
  if (action === 'compress') return `将压缩${params.target === 'fullText' ? '全文' : '当前段落'}${params.maxLength ? `至约 ${params.maxLength} 字` : ''}`
  if (action === 'expand') return '将扩写当前段落并保存一个版本'
  if (action === 'adapt') return '将生成一个独立的平台适配预览，不覆盖原稿'
  if (action === 'titles') return `将生成 ${params.count || 10} 个标题候选，不直接替换正文标题`
  if (action === 'outline') return '将生成大纲预览，不直接覆盖正文'
  if (action === 'publish') return '将更新发布工具箱字段，不自动发布到任何平台'
  if (action === 'template') return '将更新创作配置，不自动联网或发布'
  return '将按当前步骤更新创作工作区'
}

function resolveAction(segment) {
  const text = cleanText(segment)
  if (/套用|使用|载入|应用/.test(text) && /模板/.test(text)) return 'template'
  if (/发布物料|发布素材|封面文案|作者简介/.test(text)) return 'publish'
  if (/小红书|公众号|知乎|短视频|微博|商务邮件|平台适配|平台转换/.test(text)) return 'adapt'
  if (/标题|标题方案/.test(text)) return 'titles'
  if (/大纲|提纲/.test(text)) return 'outline'
  if (/压缩|缩短|精简/.test(text)) return 'compress'
  if (/扩写|扩充|展开/.test(text)) return 'expand'
  if (/改写|重写|润色|改得|改成/.test(text)) return 'rewriteBlock'
  if (/生成正文|生成文章|写一篇|写正文|创作正文/.test(text)) return 'generate'
  return ''
}

function parseSegment(segment, context = {}) {
  const text = cleanText(segment)
  const action = resolveAction(text)
  if (!action) return { step: null, unresolved: [`无法识别“${text}”对应的快捷动作`] }
  const params = {}
  const unresolved = []
  const topic = findQuotedValue(text) || cleanText(context.topic)
  const platform = findPlatform(text)

  if (action === 'generate') {
    if (!topic) unresolved.push('生成正文需要明确主题')
    params.topic = topic
    params.fromOutline = /按大纲|根据大纲/.test(text)
    if (params.fromOutline && !context.hasOutline) unresolved.push('按大纲生成正文需要先生成或编辑大纲')
  }
  if (action === 'titles') {
    if (!topic) unresolved.push('生成标题需要明确主题')
    params.topic = topic
    params.count = extractNumber(text, /(?:生成|给我|产出)\s*([0-9零一二两三四五六七八九十]+)\s*(?:个|条)?\s*标题/) || 10
    if (params.count < 1 || params.count > 20) unresolved.push('标题数量需要在 1 到 20 之间')
  }
  if (action === 'outline') {
    if (!topic) unresolved.push('生成大纲需要明确主题')
    params.topic = topic
  }
  if (action === 'adapt') {
    if (!platform) unresolved.push('平台转换需要明确平台，例如小红书、知乎或微信公众号')
    if (!context.hasText) unresolved.push('平台转换需要先有正文')
    params.platform = platform
    params.topic = topic || cleanText(context.topic)
  }
  if (action === 'rewriteBlock') {
    if (!context.activeBlockId) unresolved.push('改写段落需要先选中一个正文段落')
    if (!context.hasText) unresolved.push('改写段落需要先有正文')
    params.blockId = context.activeBlockId || ''
    params.action = /润色/.test(text) ? 'polish' : 'random'
    params.topic = topic || cleanText(context.topic)
  }
  if (action === 'compress' || action === 'expand') {
    if (!context.hasText) unresolved.push(`${INSTRUCTION_ACTIONS[action].label}需要先有正文`)
    params.target = /全文|整篇|整篇文章/.test(text) ? 'fullText' : 'activeBlock'
    params.maxLength = extractNumber(text, /(?:到|至|控制在|不超过)\s*([0-9零一二两三四五六七八九十]+)\s*字/)
    params.blockId = context.activeBlockId || ''
    if (params.target === 'activeBlock' && !params.blockId) unresolved.push('改写当前段落需要先选中一个正文段落，或明确写“全文”')
    params.topic = topic || cleanText(context.topic)
  }
  if (action === 'publish') {
    if (!context.hasText) unresolved.push('生成发布物料需要先有正文')
  }
  if (action === 'template') {
    const templateName = findQuotedValue(text) || cleanText(text.replace(/套用|使用|载入|应用|模板/g, '')).trim()
    params.templateName = templateName
    if (!templateName) unresolved.push('套用模板需要明确模板名称')
    if (Array.isArray(context.templateNames) && templateName && !context.templateNames.includes(templateName)) unresolved.push(`未找到模板“${templateName}”，请先选择可用模板`)
  }

  if (unresolved.length > 0) return { step: makeStep(action, params), unresolved }
  const descriptions = {
    generate: params.fromOutline ? '按当前大纲生成正文' : '生成一篇新的正文',
    rewriteBlock: '改写当前选中的正文段落',
    compress: '压缩当前正文内容',
    expand: '扩写当前选中的正文段落',
    adapt: `生成${platform}平台适配预览`,
    titles: `生成 ${params.count} 个标题候选`,
    outline: '生成当前主题的大纲预览',
    publish: '生成封面、摘要、作者简介和互动文案',
    template: `套用模板“${params.templateName}”`
  }
  return { step: makeStep(action, params, descriptions[action]), unresolved: [] }
}

function normalizeStepParams(action, parsedParams = {}, rawParams = {}, context = {}) {
  const params = { ...parsedParams, ...rawParams }
  if (action === 'generate') {
    params.topic = cleanText(params.topic || context.topic)
    params.fromOutline = params.fromOutline === true || params.fromOutline === 'true' || params.fromOutline === 1
  }
  if (action === 'titles') {
    params.topic = cleanText(params.topic || context.topic)
    const count = toNumber(params.count)
    params.count = count === null ? 10 : count
  }
  if (action === 'outline') params.topic = cleanText(params.topic || context.topic)
  if (action === 'adapt') {
    params.platform = normalizePlatform(params.platform)
    params.topic = cleanText(params.topic || context.topic)
  }
  if (action === 'rewriteBlock') {
    params.blockId = cleanText(params.blockId || context.activeBlockId)
    params.topic = cleanText(params.topic || context.topic)
  }
  if (action === 'compress' || action === 'expand') {
    if (!params.target) params.target = 'activeBlock'
    params.blockId = cleanText(params.blockId || context.activeBlockId)
    const maxLength = toNumber(params.maxLength)
    params.maxLength = maxLength === null ? null : maxLength
    params.topic = cleanText(params.topic || context.topic)
  }
  if (action === 'template') params.templateName = cleanText(params.templateName)
  return params
}

function validateInstructionStep(action, params, context = {}) {
  const unresolved = []
  const topic = cleanText(params.topic || context.topic)
  if (action === 'generate') {
    if (!topic) unresolved.push('生成正文需要明确主题')
    if (params.fromOutline && !context.hasOutline) unresolved.push('按大纲生成正文需要先生成或编辑大纲')
  }
  if (action === 'titles') {
    if (!topic) unresolved.push('生成标题需要明确主题')
    if (!Number.isInteger(params.count) || params.count < 1 || params.count > 20) unresolved.push('标题数量需要在 1 到 20 之间')
  }
  if (action === 'outline' && !topic) unresolved.push('生成大纲需要明确主题')
  if (action === 'adapt') {
    if (!params.platform) unresolved.push('平台转换需要明确平台，例如小红书、知乎或微信公众号')
    if (!context.hasText) unresolved.push('平台转换需要先有正文')
  }
  if (action === 'rewriteBlock') {
    if (!params.blockId) unresolved.push('改写段落需要先选中一个正文段落')
    if (!context.hasText) unresolved.push('改写段落需要先有正文')
  }
  if (action === 'compress' || action === 'expand') {
    if (!context.hasText) unresolved.push(`${INSTRUCTION_ACTIONS[action].label}需要先有正文`)
    if (!['fullText', 'activeBlock'].includes(params.target)) unresolved.push('内容目标只能是全文或当前段落')
    if (params.target === 'activeBlock' && !params.blockId) unresolved.push('改写当前段落需要先选中一个正文段落，或明确写“全文”')
    if (params.maxLength !== null && (!Number.isFinite(params.maxLength) || params.maxLength < 1)) unresolved.push('目标字数必须是正整数')
  }
  if (action === 'publish' && !context.hasText) unresolved.push('生成发布物料需要先有正文')
  if (action === 'template') {
    if (!params.templateName) unresolved.push('套用模板需要明确模板名称')
    if (Array.isArray(context.templateNames) && params.templateName && !context.templateNames.includes(params.templateName)) unresolved.push(`未找到模板“${params.templateName}”，请先选择可用模板`)
  }
  return unresolved
}

function advanceInstructionContext(context = {}, step) {
  const params = step?.params || {}
  return {
    ...context,
    topic: cleanText(params.topic || context.topic),
    hasText: Boolean(context.hasText || step?.action === 'generate'),
    hasOutline: Boolean(context.hasOutline || step?.action === 'outline')
  }
}

export function normalizeInstructionPlan(rawPlan, context = {}) {
  const source = Array.isArray(rawPlan) ? rawPlan : []
  const plan = []
  const unresolved = []
  let derivedContext = { ...context }
  source.forEach((rawStep, index) => {
    if (!rawStep || typeof rawStep !== 'object' || Array.isArray(rawStep)) {
      unresolved.push(`第 ${index + 1} 步不是有效的计划对象`)
      return
    }
    const rawAction = rawStep.action || rawStep.targetFn
    const action = ACTION_ALIASES[rawAction]
    if (!action) {
      unresolved.push(`第 ${index + 1} 步动作不在本地白名单中`)
      return
    }
    const rawParams = rawStep.params && typeof rawStep.params === 'object' && !Array.isArray(rawStep.params) ? rawStep.params : {}
    if (rawStep.params !== undefined && (!rawStep.params || typeof rawStep.params !== 'object' || Array.isArray(rawStep.params))) {
      unresolved.push(`第 ${index + 1} 步参数不是有效对象`)
    }
    const description = cleanText(rawStep.description || INSTRUCTION_ACTIONS[action].label)
    const parsed = parseSegment(description, derivedContext)
    const params = normalizeStepParams(action, parsed.step?.params || {}, rawParams, derivedContext)
    if (action === 'generate' && rawAction === 'generateArticleFromOutline') params.fromOutline = true
    const step = makeStep(action, params, description || parsed.step?.description)
    plan.push(step)
    const stepUnresolved = validateInstructionStep(action, params, derivedContext)
    unresolved.push(...stepUnresolved.map(item => `第 ${index + 1} 步：${item}`))
    derivedContext = advanceInstructionContext(derivedContext, step)
  })
  return { plan, unresolved: Array.from(new Set(unresolved)) }
}

const INSTRUCTION_EXAMPLES_RU = [
  'Создай 5 заголовков',
  'Создай план, затем напиши текст по нему',
  'Адаптируй текущую статью под стиль Xiaohongshu',
  'Сократи весь текст до 800 знаков, сохранив главную мысль',
  'Создай материалы для публикации'
]

const INSTRUCTION_PLATFORM_NAMES_RU = {
  wechat: 'WeChat Official Account',
  xhs: 'Xiaohongshu',
  zhihu: 'Zhihu',
  video: 'короткое видео',
  weibo: 'короткий пост Weibo',
  email: 'деловое письмо'
}

function localizeInstructionMessage(message, locale) {
  if (locale !== 'ru') return message
  const text = String(message || '')
  let match = text.match(/^无法识别“(.+)”对应的快捷动作$/)
  if (match) return `Не удалось распознать быстрое действие для «${match[1]}»`
  match = text.match(/^未找到模板“(.+)”，请先选择可用模板$/)
  if (match) return `Шаблон «${match[1]}» не найден. Выберите доступный шаблон.`
  match = text.match(/^第 (\d+) 步不是有效的计划对象$/)
  if (match) return `Шаг ${match[1]} не является корректным объектом плана`
  match = text.match(/^第 (\d+) 步动作不在本地白名单中$/)
  if (match) return `Действие шага ${match[1]} отсутствует в локальном списке разрешённых действий`
  match = text.match(/^第 (\d+) 步参数不是有效对象$/)
  if (match) return `Параметры шага ${match[1]} имеют неверный формат`
  const exact = {
    '请输入一条快捷指令': 'Введите быструю команду',
    '生成正文需要明确主题': 'Для создания основного текста укажите тему',
    '按大纲生成正文需要先生成或编辑大纲': 'Сначала создайте или отредактируйте план, затем создавайте текст по нему',
    '标题数量需要在 1 到 20 之间': 'Количество заголовков должно быть от 1 до 20',
    '生成标题需要明确主题': 'Для создания заголовков укажите тему',
    '生成大纲需要明确主题': 'Для создания плана укажите тему',
    '平台转换需要明确平台，例如小红书、知乎或微信公众号': 'Для адаптации укажите площадку, например Xiaohongshu, Zhihu или WeChat',
    '平台转换需要先有正文': 'Для адаптации сначала создайте основной текст',
    '改写段落需要先选中一个正文段落': 'Для правки выберите абзац основного текста',
    '改写段落需要先有正文': 'Для правки сначала создайте основной текст',
    '生成发布物料需要先有正文': 'Для создания материалов публикации сначала создайте основной текст',
    '套用模板需要明确模板名称': 'Для применения шаблона укажите его название',
    '改写当前段落需要先选中一个正文段落，或明确写“全文”': 'Выберите абзац или явно укажите «весь текст»',
    '内容目标只能是全文或当前段落': 'Целью может быть весь текст или текущий абзац',
    '目标字数必须是正整数': 'Целевой объём должен быть положительным целым числом',
    '按大纲生成正文需要先生成或编辑大纲': 'Сначала создайте или отредактируйте план',
    '套用模板需要明确模板名称': 'Укажите название шаблона',
    '模型没有返回可校验的执行计划，请改写为可选快捷指令': 'Модель не вернула проверяемый план. Переформулируйте запрос как доступную быструю команду'
  }
  if (exact[text]) return exact[text]
  match = text.match(/^(.+)需要先有正文$/)
  if (match) return `Чтобы выполнить действие «${match[1]}», сначала создайте основной текст`
  match = text.match(/^第 (\d+) 步：(.+)$/)
  if (match) return `Шаг ${match[1]}: ${localizeInstructionMessage(match[2], locale)}`
  return text
}

function localizedInstructionStep(step, locale) {
  if (locale !== 'ru') return step.description
  const params = step.params || {}
  const platform = INSTRUCTION_PLATFORM_NAMES_RU[params.platform] || params.platform || ''
  const count = params.count || 10
  const descriptions = {
    generate: params.fromOutline ? 'Создать основной текст по текущему плану' : 'Создать новый основной текст',
    rewriteBlock: 'Переписать выбранный абзац',
    compress: params.target === 'fullText' ? `Сжать весь текст${params.maxLength ? ` примерно до ${params.maxLength} знаков` : ''}` : 'Сжать текущий абзац',
    expand: 'Расширить выбранный абзац',
    adapt: `Создать версию для площадки ${platform}`,
    titles: `Создать ${count} вариантов заголовка`,
    outline: 'Создать план по текущей теме',
    publish: 'Создать обложку, краткое содержание, описание автора и текст для взаимодействия',
    template: `Применить шаблон «${params.templateName || ''}»`
  }
  return descriptions[step.action] || step.description
}

function localizedInstructionChange(step, locale) {
  if (locale !== 'ru') return step.changeSummary
  const params = step.params || {}
  const count = params.count || 10
  if (step.action === 'generate') return 'Заменит текущий текст, структуру и SEO-описание и сохранит новую версию'
  if (step.action === 'rewriteBlock') return 'Изменит выбранный абзац, не затрагивая остальные'
  if (step.action === 'compress') return `Сожмёт ${params.target === 'fullText' ? 'весь текст' : 'текущий абзац'}${params.maxLength ? ` примерно до ${params.maxLength} знаков` : ''}`
  if (step.action === 'expand') return 'Расширит выбранный абзац и сохранит новую версию'
  if (step.action === 'adapt') return 'Создаст отдельный предпросмотр для площадки и не заменит исходник'
  if (step.action === 'titles') return `Создаст ${count} вариантов заголовка и не заменит заголовок автоматически`
  if (step.action === 'outline') return 'Создаст предпросмотр плана и не заменит основной текст'
  if (step.action === 'publish') return 'Обновит поля публикационного набора и ничего не опубликует автоматически'
  if (step.action === 'template') return 'Обновит параметры творчества без подключения к сети и публикации'
  return 'Обновит рабочее пространство по текущему шагу'
}

function localizeInstructionResult(result, locale) {
  if (locale !== 'ru' || !result) return result
  return {
    ...result,
    plan: (result.plan || []).map(step => ({
      ...step,
      description: localizedInstructionStep(step, locale),
      changeSummary: localizedInstructionChange(step, locale)
    })),
    unresolved: (result.unresolved || []).map(item => localizeInstructionMessage(item, locale))
  }
}

function normalizeInstructionInput(value, locale = 'zh') {
  const text = cleanText(value)
  if (locale !== 'ru') return text
  return text
    .replace(/создай(?:те)?|сгенерируй(?:те)?/gi, '生成')
    .replace(/заголов(?:ок|ки|ков|ка)?/gi, '标题')
    .replace(/план(?:а|е)?/gi, '大纲')
    .replace(/напиши(?:те)?\s+текст(?:\s+по\s+нему)?/gi, '按大纲生成正文')
    .replace(/адаптируй(?:те)?/gi, '改成')
    .replace(/текущую статью/gi, '当前文章')
    .replace(/под\s+стиль/gi, '风格')
    .replace(/сократи(?:те)?\s+весь текст/gi, '将全文压缩')
    .replace(/\bдо\s+(\d+)\s*(?:знаков|символов)\b/gi, '到 $1 字')
    .replace(/сохранив(?:ая|ую)?/gi, '保留')
    .replace(/главн(?:ую|ая)\s+мысль/gi, '核心观点')
    .replace(/материалы\s+для\s+публикации/gi, '发布物料')
    .replace(/\bзатем\b|\bпосле этого\b/gi, '然后')
    .replace(/xiaohongshu/gi, '小红书')
}

export function parseInstruction(input, context = {}) {
  const value = normalizeInstructionInput(input, context.locale || 'zh')
  if (!value) return localizeInstructionResult({ ok: false, confidence: 0, plan: [], unresolved: ['请输入一条快捷指令'] }, context.locale || 'zh')
  const parts = splitInstructionParts(value)
  const plan = []
  const unresolved = []
  let derivedContext = { ...context }
  parts.forEach(part => {
    const parsed = parseSegment(part, derivedContext)
    if (parsed.step) {
      plan.push(parsed.step)
      derivedContext = advanceInstructionContext(derivedContext, parsed.step)
    }
    unresolved.push(...parsed.unresolved)
  })
  const confidence = plan.length && unresolved.length === 0 ? (plan.length > 1 ? 0.86 : 0.94) : (plan.length ? 0.45 : 0.08)
  return localizeInstructionResult({
    ok: plan.length > 0 && unresolved.length === 0 && confidence >= 0.7,
    confidence,
    plan,
    unresolved: Array.from(new Set(unresolved))
  }, context.locale || 'zh')
}

function parseJsonContent(content) {
  if (content && typeof content === 'object') return content
  const value = String(content || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '')
  if (!value) return null
  try { return JSON.parse(value) } catch (error) { return null }
}

export function parseProviderPlan(content, context = {}) {
  const parsed = parseJsonContent(content)
  if (!parsed || !Array.isArray(parsed.plan)) {
    return localizeInstructionResult({ ok: false, confidence: 0, plan: [], unresolved: ['模型没有返回可校验的执行计划，请改写为可选快捷指令'] }, context.locale || 'zh')
  }
  const normalized = normalizeInstructionPlan(parsed.plan, context)
  const rawConfidence = Number(parsed.confidence)
  const confidence = Number.isFinite(rawConfidence) ? Math.max(0, Math.min(1, rawConfidence)) : 0.72
  const unresolved = Array.from(new Set([...(Array.isArray(parsed.unresolved) ? parsed.unresolved : []), ...normalized.unresolved]))
  return localizeInstructionResult({
    ok: normalized.plan.length > 0 && unresolved.length === 0 && confidence >= 0.7,
    confidence,
    plan: normalized.plan,
    unresolved
  }, context.locale || 'zh')
}

export function getInstructionExamples(locale = 'zh') {
  return locale === 'ru' ? [...INSTRUCTION_EXAMPLES_RU] : [...INSTRUCTION_EXAMPLES]
}
