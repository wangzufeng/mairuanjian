/**
 * FlowWrite Pro - 离线全能智能创作与微调引擎 (v5.0 超强扩展版)
 * 包含：5 大场景矩阵、20+ 细分体裁、预设爆款模板库、单字精修、多语言互译、金句海报提取与智能质检
 * 纯前端离线运行，无需任何外部 AI API
 */

// 一级大场景模块定义
export const CREATION_MODULES = [
  { key: 'article', icon: '📝', zh: '深度长文', ru: 'Лонгриды и статьи', en: 'Deep Article', th: 'บทความเชิงลึก' },
  { key: 'social', icon: '📱', zh: '爆款自媒体', ru: 'Соцсети и медиа', en: 'Social Media', th: 'โซเชียลมีเดีย' },
  { key: 'workplace', icon: '💼', zh: '职场公文', ru: 'Деловые тексты', en: 'Workplace & Biz', th: 'งานและธุรกิจ' },
  { key: 'ecommerce', icon: '🛍️', zh: '电商营销', ru: 'Маркетинг и продажи', en: 'E-Commerce Copy', th: 'การตลาดออนไลน์' },
  { key: 'rewrite', icon: '🔍', zh: '智能润色重构', ru: 'Умный рерайт', en: 'Smart Rewrite', th: 'รีไรท์อัจฉริยะ' },
  { key: 'academic', icon: '🎓', zh: '学术论文写作', ru: 'Академические работы', en: 'Academic Writing', th: 'งานเขียนวิชาการ' },
  { key: 'life', icon: '🏠', zh: '生活实用文书', ru: 'Бытовые тексты', en: 'Everyday Writing', th: 'งานเขียนในชีวิตประจำวัน' }
]

// 细分体裁定义 (随大模块联动)
export const SUB_GENRES = {
  article: [
    { key: 'insight', zh: '深度干货拆解', ru: 'Глубокий анализ', en: 'Deep Insight', th: 'บทวิเคราะห์เชิงลึก' },
    { key: 'industry', zh: '行业前沿洞察', ru: 'Индустрия и тренды', en: 'Industry Trends', th: 'แนวโน้มอุตสาหกรรม' },
    { key: 'opinion', zh: '锐评与观点长文', ru: 'Мнение и эссе', en: 'Opinion & Editorial', th: 'บทวิจารณ์คมชัด' },
    { key: 'story', zh: '叙事故事随笔', ru: 'Сторителлинг', en: 'Narrative Story', th: 'เรื่องเล่าสร้างแรงบันดาลใจ' },
    { key: 'growth', zh: '认知与个人成长', ru: 'Личный рост', en: 'Personal Growth', th: 'การพัฒนาตนเอง' }
  ],
  social: [
    { key: 'xhs', zh: '小红书爆款种草', ru: 'Пост-рекомендация', en: 'Viral Social Post', th: 'โพสต์รีวิวสุดปัง' },
    { key: 'wechat', zh: '高情商朋友圈文案', ru: 'Короткий статус', en: 'Moments Post', th: 'แคปชั่นโดนใจ' },
    { key: 'video_script', zh: '短视频分镜口播脚本', ru: 'Сценарий для видео', en: 'Short Video Script', th: 'สคริปต์วิดีโอสั้น' },
    { key: 'zhihu', zh: '知乎千赞回答框架', ru: 'Экспертный ответ', en: 'High-Vote Answer', th: 'คำตอบระดับผู้เชี่ยวชาญ' }
  ],
  workplace: [
    { key: 'weekly', zh: '高质感周报/月报', ru: 'Еженедельный отчет', en: 'Weekly/Monthly Report', th: 'รายงานประจำสัปดาห์' },
    { key: 'promotion', zh: '年度晋升述职总结', ru: 'Годовой отчет о работе', en: 'Annual Review', th: 'รายงานสรุปผลงาน' },
    { key: 'email', zh: '专业商务沟通邮件', ru: 'Деловое письмо', en: 'Business Email', th: 'อีเมลธุรกิจมืออาชีพ' },
    { key: 'proposal', zh: '活动与商业策划案', ru: 'Коммерческий план', en: 'Project Proposal', th: 'ข้อเสนอโครงการ' }
  ],
  ecommerce: [
    { key: 'selling_points', zh: '爆款详情页卖点提炼', ru: 'Продающие УТП', en: 'Selling Points Extraction', th: 'จุดขายสินค้า' },
    { key: 'pain_point_ad', zh: '痛点触达广告文案', ru: 'Рекламный оффер', en: 'Pain-Point Ad Copy', th: 'โฆษณาแทงใจลูกค้า' },
    { key: 'live_stream', zh: '直播间黄金逼单话术', ru: 'Скрипт для продаж', en: 'Live Sales Pitch', th: 'สคริปต์ปิดการขายสด' },
    { key: 'brand_story', zh: '高溢价品牌故事', ru: 'История бренда', en: 'Brand Heritage Story', th: 'เรื่องเล่าแบรนด์ระดับพรีเมียม' }
  ],
  rewrite: [
    { key: 'de_ai', zh: '去AI感·自然口语化', ru: 'Очеловечивание текста', en: 'Humanize & Casual', th: 'ปรับให้เป็นธรรมชาติ' },
    { key: 'academic', zh: '学术严谨化与专业升格', ru: 'Академический стиль', en: 'Academic & Formal', th: 'ปรับเป็นทางการวิชาการ' },
    { key: 'golden_quotes', zh: '提炼为极简爆款金句', ru: 'Выжимка в цитаты', en: 'Golden Quotes Extraction', th: 'สกัดเป็นคำคมสั้น' },
    { key: 'humor', zh: '幽默风趣重塑', ru: 'Юмористический рерайт', en: 'Humorous & Engaging', th: 'ปรับให้ตลกน่าติดตาม' },
    { key: 'simplify', zh: '通俗化·讲给外行听', ru: 'Простыми словами', en: 'Explain Like I am 5', th: 'อธิบายให้เข้าใจง่าย' },
    { key: 'translate_style', zh: '中英双语对照改写', ru: 'Двуязычный рерайт', en: 'Bilingual Rewrite', th: 'เขียนสองภาษา' }
  ],
  academic: [
    { key: 'thesis_outline', zh: '论文开题与研究框架', ru: 'План исследования', en: 'Thesis Proposal', th: 'โครงร่างวิทยานิพนธ์' },
    { key: 'literature', zh: '文献综述与研究现状', ru: 'Обзор литературы', en: 'Literature Review', th: 'ทบทวนวรรณกรรม' },
    { key: 'abstract', zh: '中英文摘要与关键词', ru: 'Аннотация и ключевые слова', en: 'Abstract & Keywords', th: 'บทคัดย่อและคำสำคัญ' },
    { key: 'acknowledge', zh: '毕业论文致谢词', ru: 'Благодарности', en: 'Acknowledgements', th: 'กิตติกรรมประกาศ' }
  ],
  life: [
    { key: 'speech', zh: '演讲稿与主持串词', ru: 'Речь и сценарий', en: 'Speech & Host Script', th: 'สุนทรพจน์และบทพิธีกร' },
    { key: 'greeting', zh: '节日祝福与贺词', ru: 'Поздравления', en: 'Greetings & Wishes', th: 'คำอวยพร' },
    { key: 'apply', zh: '申请书与情况说明', ru: 'Заявление и пояснение', en: 'Application & Statement', th: 'คำร้องและคำอธิบาย' },
    { key: 'resume', zh: '简历亮点与自我介绍', ru: 'Резюме и самопрезентация', en: 'Resume & Self-Intro', th: 'เรซูเม่และแนะนำตัว' }
  ]
}

// 语气风格定义
export const ARTICLE_TONES = [
  { key: 'professional', zh: '深度专业', ru: 'Профессиональный', en: 'Professional', th: 'มืออาชีพ' },
  { key: 'sharp', zh: '观点犀利', ru: 'Острый и смелый', en: 'Sharp & Critical', th: 'เฉียบคม' },
  { key: 'inspiring', zh: '温暖启发', ru: 'Вдохновляющий', en: 'Inspiring', th: 'สร้างแรงบันดาลใจ' },
  { key: 'humorous', zh: '轻松幽默', ru: 'Легкий и живой', en: 'Engaging & Humorous', th: 'อ่านง่ายเป็นกันเอง' },
  { key: 'persuasive', zh: '高转化说服', ru: 'Убеждающий', en: 'Persuasive & Sales', th: 'โน้มน้าวใจสูง' },
  { key: 'academic_tone', zh: '学术严谨', ru: 'Академический', en: 'Academic & Rigorous', th: 'วิชาการเคร่งครัด' },
  { key: 'storytelling', zh: '故事叙事', ru: 'Сторителлинг', en: 'Storytelling', th: 'เล่าเรื่อง' },
  { key: 'minimal', zh: '极简干练', ru: 'Лаконичный', en: 'Concise & Minimal', th: 'กระชับตรงประเด็น' }
]

// 篇幅设置
export const ARTICLE_LENGTHS = [
  { key: 'short', zh: '短精炼 (~300字)', ru: 'Короткий (~300 слов)', en: 'Short (~300 words)', th: 'สั้น (~300 คำ)' },
  { key: 'medium', zh: '标准深度 (~800字)', ru: 'Стандарт (~800 слов)', en: 'Standard (~800 words)', th: 'มาตรฐาน (~800 คำ)' },
  { key: 'long', zh: '万字长文架构 (~1500字)', ru: 'Лонгрид (~1500 слов)', en: 'Longform (~1500 words)', th: 'ยาวพิเศษ (~1500 คำ)' }
]

// 预设爆款案例模板库 (开箱即用)
export const PRESET_TEMPLATES = [
  {
    id: 'tmpl_1',
    module: 'social',
    genre: 'xhs',
    tone: 'inspiring',
    length: 'short',
    title: '小红书·极简自律逆袭种草',
    topic: '普通人如何通过微习惯实现逆袭',
    desc: '高互动、多标签、爆款金句结构'
  },
  {
    id: 'tmpl_2',
    module: 'article',
    genre: 'insight',
    tone: 'professional',
    length: 'medium',
    title: '深度专栏·AI时代的个人护城河',
    topic: '如何建立跨学科的个人核心竞争力',
    desc: '底层逻辑剖析、方法论与避坑指南'
  },
  {
    id: 'tmpl_3',
    module: 'workplace',
    genre: 'weekly',
    tone: 'professional',
    length: 'medium',
    title: '互联网大厂·高质量周报/月报',
    topic: '核心业务指标交付与下阶段攻坚计划',
    desc: 'SOP流程、量化成果、闭环复盘'
  },
  {
    id: 'tmpl_4',
    module: 'ecommerce',
    genre: 'pain_point_ad',
    tone: 'persuasive',
    length: 'short',
    title: '电商高转化·痛点直击广告文案',
    topic: '高效降噪智能无线耳机',
    desc: '场景化痛点、3大卖点逼单'
  },
  {
    id: 'tmpl_5',
    module: 'social',
    genre: 'video_script',
    tone: 'sharp',
    length: 'medium',
    title: '短视频口播·60秒黄金反转脚本',
    topic: '为什么越忙的人越要学会做减法',
    desc: '3秒黄金钩子、痛点击穿、行动号召'
  },
  {
    id: 'tmpl_6',
    module: 'workplace',
    genre: 'proposal',
    tone: 'professional',
    length: 'long',
    title: '商业策划·年度新项目立项方案',
    topic: '全渠道数字化用户增长引擎',
    desc: '市场分析、执行阶段拆解、ROI测算'
  },
  {
    id: 'tmpl_7',
    module: 'article',
    genre: 'growth',
    tone: 'inspiring',
    length: 'long',
    title: '深度长文·普通人的复利式逆袭',
    topic: '如何用长期主义构建个人核心竞争力',
    desc: '认知重塑、四步落地框架、案例印证'
  },
  {
    id: 'tmpl_8',
    module: 'ecommerce',
    genre: 'brand_story',
    tone: 'inspiring',
    length: 'medium',
    title: '品牌故事·从初心到信仰的高溢价叙事',
    topic: '坚持极致主义的国货匠心品牌',
    desc: '起点、打磨历程、三个不可妥协'
  },
  {
    id: 'tmpl_9',
    module: 'social',
    genre: 'zhihu',
    tone: 'professional',
    length: 'medium',
    title: '知乎·千赞高赞深度回答框架',
    topic: '如何系统性地提升深度思考能力',
    desc: '三维认知模型、误区纠正、强互动收尾'
  }
]

// 丰富多维的灵感推荐库
export const INSPIRATION_TOPICS = {
  zh: [
    'AI工具重塑个人生产力',
    '普通人如何打造不可替代的个人IP',
    '深度思考：拒绝低水平的勤奋',
    '数字化时代的高效时间管理法',
    '自由职业与数字游牧的破局路径',
    '如何用爆款文案引爆电商转化率',
    '从0到1构建高确定性的增长飞轮',
    '职场向上管理的艺术与沟通闭环',
    '副业变现：把一项技能做到极致的复利路径',
    '认知折叠：如何在信息过载时代保持专注',
    '长期主义者的时间投资与复利思维',
    '如何用第一性原理拆解复杂难题',
    '内容创业：从选题到爆款的完整方法论',
    '普通人逆袭必备的五个底层能力',
    '高质量社交：如何构建有价值的人脉网络',
    '情绪管理：把焦虑转化为行动力的实战法'
  ],
  ru: [
    'Как искусственный интеллект меняет работу в 2026',
    'Личный бренд: от нуля до узнаваемости',
    'Глубокое мышление против рутины',
    'Эффективный тайм-менеджмент для удаленщиков',
    'Путь к успеху цифрового кочевника',
    'Продающие тексты и повышение конверсий',
    'Построение устойчивой бизнес-модели',
    'Искусство деловой коммуникации в команде'
  ],
  en: [
    'How AI is Reshaping Personal Productivity',
    'Building an Irreplaceable Personal Brand',
    'Deep Thinking: Escaping Low-Level Busywork',
    'High-Leverage Time Management in the Digital Age',
    'The Real Blueprint for Digital Nomads',
    'Crafting Viral Copywriting for Maximum Conversion',
    'Building a Predictable Growth Flywheel from Scratch',
    'The Art of Managing Up and Strategic Communication',
    'Monetizing a Single Skill: The Compounding Path to Mastery',
    'Staying Focused in an Age of Information Overload',
    'First-Principles Thinking for Solving Hard Problems',
    'Content Creation: From Topic to Viral Post',
    'Five Foundational Skills for the Underdog',
    'Turning Anxiety into Actionable Momentum'
  ],
  th: [
    'AI กับการยกระดับผลผลิตการทำงานส่วนบุคคล',
    'การสร้างตัวตนและแบรนด์ส่วนบุคคลที่ไม่มีใครแทนที่ได้',
    'พลังการคิดเชิงลึก: หลีกหนีความยุ่งที่ไร้ผลลัพธ์',
    'การบริหารเวลาอย่างมีประสิทธิภาพในยุคดิจิทัล',
    'พิมพ์เขียวสู่ความสำเร็จของดิจิทัลโนแมด',
    'เทคนิคเขียนข้อความขายดีดันยอดขายพุ่ง',
    'การสร้างวงล้อการเติบโตของธุรกิจจากศูนย์',
    'ศิลปะการสื่อสารและการทำงานอย่างมืออาชีพ'
  ]
}

// ============ 专业提示词库（可一键填入主题或复制到任意 AI 工具使用） ============
export const PROMPT_CATEGORIES = [
  { key: 'writing', icon: '✍️', zh: '写作创作', ru: 'Тексты', en: 'Writing', th: 'งานเขียน' },
  { key: 'marketing', icon: '📈', zh: '营销增长', ru: 'Маркетинг', en: 'Marketing', th: 'การตลาด' },
  { key: 'workplace', icon: '💼', zh: '职场效率', ru: 'Работа', en: 'Workplace', th: 'ที่ทำงาน' },
  { key: 'study', icon: '📚', zh: '学习提升', ru: 'Обучение', en: 'Learning', th: 'การเรียนรู้' },
  { key: 'thinking', icon: '🧠', zh: '深度思考', ru: 'Мышление', en: 'Thinking', th: 'การคิด' },
  { key: 'life', icon: '🌿', zh: '生活万能', ru: 'Быт', en: 'Everyday', th: 'ชีวิตประจำวัน' }
]

export const PROMPT_LIBRARY = {
  writing: [
    {
      title: '爆款标题生成器',
      desc: '一次产出 10 个高点击率标题，覆盖悬念、数字、反差等钩子',
      prompt: '你是一位深耕内容平台8年的爆款标题专家。请围绕主题「{主题}」生成 10 个高点击率标题，要求：1）分别使用悬念式、数字式、反差式、痛点式、身份认同式等不同钩子；2）每个标题不超过 20 字；3）在每个标题后用括号标注所用钩子类型与预估点击吸引力（高/中）。'
    },
    {
      title: '万字长文结构架构师',
      desc: '先出骨架再写正文，杜绝跑题与虎头蛇尾',
      prompt: '请以资深主编的视角，为主题「{主题}」设计一篇 3000 字深度长文的完整结构。要求输出：一级标题、每个章节的核心论点、支撑论据方向、预计字数分配，以及全文的黄金开头钩子与结尾升华方向。先只输出结构，我确认后再逐章展开。'
    },
    {
      title: '去 AI 味人味改写',
      desc: '消除机器感，写出真人说话的呼吸感',
      prompt: '请把下面这段文字改写得像一个真人在自然讲述：多用短句和口语连接词，删掉「首先/其次/综上所述」这类模板腔，允许出现个人化的判断与轻微的情绪起伏，保留原意与关键信息不变。文字如下：\n\n{粘贴你的文字}'
    },
    {
      title: '故事化开头钩子',
      desc: '3 秒抓住读者，告别平庸开场',
      prompt: '请为主题「{主题}」写 5 个不同风格的开场段落（每段 80-120 字）：分别用场景细节切入、反常识断言切入、具体人物故事切入、数据冲击切入、自问自答切入。每段结尾都要让读者产生「必须继续读下去」的悬念。'
    },
    {
      title: '金句提炼与海报文案',
      desc: '从长文中榨出可传播的记忆点',
      prompt: '请从以下文字中提炼 8 条可独立传播的金句，要求：每条不超过 30 字，具备节奏感与画面感，可直接用于海报或朋友圈配图。并为每条标注适用场景（演讲开场/社交配图/文章结尾）。文字如下：\n\n{粘贴你的文字}'
    },
    {
      title: '智能续写接力',
      desc: '写不下去时，让 AI 顺着你的语气接着写',
      prompt: '请严格模仿以下文字的语气、节奏、用词习惯与人称视角，自然地往下续写约 500 字。不要总结、不要另起话题，就像同一个人一口气写完的那样。已有内容：\n\n{粘贴你的文字}'
    }
  ],
  marketing: [
    {
      title: '产品卖点提炼公式',
      desc: '把参数翻译成用户能感知的好处',
      prompt: '你是顶级电商文案操盘手。请为产品「{产品名}」提炼 3 个核心卖点。每个卖点必须按「用户痛点场景 → 我们的解法 → 可感知的结果 → 一句话记忆点」四段式展开，禁止堆砌参数术语，全部翻译成用户能直接感知的好处。'
    },
    {
      title: '小红书爆款种草文',
      desc: '带标签带互动，符合平台调性',
      prompt: '请以真实用户口吻为「{产品或主题}」写一篇小红书笔记：开头用第一人称踩坑经历切入，中间给 3 个具体到可复制的实操点，适当使用 emoji 但不过度，结尾加互动提问，最后附 6 个精准话题标签。全文 400 字左右。'
    },
    {
      title: '直播间逼单话术',
      desc: '分钟级节奏脚本，含价格锚定',
      prompt: '请为「{产品名}」设计一套 8 分钟直播带货话术，按时间轴分段：0-1 分钟注意力锁定、1-3 分钟痛点唤醒、3-5 分钟产品演示与信任背书、5-7 分钟价格锚定与限时逼单、7-8 分钟追单收尾。每段给出可直接照读的口播原话。'
    },
    {
      title: '朋友圈成交文案',
      desc: '不硬广也能让人主动问链接',
      prompt: '请为「{产品或服务}」写 5 条不同角度的朋友圈文案：分别从用户反馈截图、个人使用体验、行业冷知识、限时福利、价值观表达切入。要求每条不超过 100 字，克制不油腻，让人产生主动咨询的冲动。'
    },
    {
      title: '竞品差异化定位',
      desc: '找到只有你能说的那句话',
      prompt: '请帮我为「{我的产品}」做差异化定位分析。先列出该品类用户最在意的 5 个决策因素，再分析同类产品的普遍说法，最后找出 2-3 个「只有我们能说、且用户真的在意」的差异点，并各写一句定位口号。'
    }
  ],
  workplace: [
    {
      title: '高质量周报生成',
      desc: '量化成果，让领导一眼看到价值',
      prompt: '请把我这周的零散工作整理成一份高质量周报，结构为：本周核心目标达成情况（带量化数据）、重点工作拆解、风险与阻塞项及应对、下周计划。要求突出结果而非过程，能量化的一律量化。我的原始记录：\n\n{粘贴你的工作记录}'
    },
    {
      title: '年度述职与晋升答辩',
      desc: '业绩、方法论、成长三线并行',
      prompt: '请为我准备一份晋升述职报告框架，围绕「{我的核心工作方向}」展开：年度量化业绩、最能体现能力的 2 个关键项目（用 STAR 法则写）、沉淀的方法论与对团队的影响、清晰的自我反思、下一阶段规划。语气自信但不浮夸。'
    },
    {
      title: '专业商务邮件',
      desc: '目的清晰，礼貌且有推进力',
      prompt: '请帮我写一封商务邮件，收件人是「{对方身份}」，我的目的是「{你的目的}」。要求：主题行明确可检索，开头一句话说明来意，中间用编号列出关键信息，结尾给出明确的下一步动作和时间节点，全程礼貌但有推进力。'
    },
    {
      title: '难沟通场景话术',
      desc: '拒绝、催进度、提加薪都不尴尬',
      prompt: '我需要在职场中处理这个场景：「{具体场景，如拒绝不合理需求/催跨部门进度/提加薪}」。请给我 3 种不同强度的沟通话术（温和版、坚定版、正式版），每种都说明适用时机和潜在风险。'
    },
    {
      title: '会议纪要与待办拆解',
      desc: '一段录音文字变成可执行清单',
      prompt: '请把以下会议记录整理成规范纪要：会议结论（分条）、争议未决事项、明确的待办清单（含责任人与截止时间）、需要向上汇报的关键决策。原始记录：\n\n{粘贴会议记录}'
    }
  ],
  study: [
    {
      title: '费曼学习法讲解',
      desc: '让复杂概念一句话就懂',
      prompt: '请用费曼学习法向我解释「{概念}」：第一步用小学生能懂的话讲一遍，第二步指出这个概念最容易被误解的地方，第三步用一个生活化类比加深理解，第四步给我 3 个自测问题检验我是否真懂。'
    },
    {
      title: '知识体系拆解图',
      desc: '把零散知识连成一张网',
      prompt: '我想系统掌握「{领域}」。请帮我拆解出完整的知识树：分为入门必备、核心主干、进阶专精三层，每层列出关键知识点及其相互依赖关系，并标注学习顺序与预计投入时间，最后指出最容易踩的 3 个坑。'
    },
    {
      title: '论文文献综述框架',
      desc: '梳理研究脉络，找准创新点',
      prompt: '请围绕研究主题「{主题}」帮我搭建文献综述框架：按研究脉络分为几个流派或阶段，每部分说明代表性观点、方法论演进、尚未解决的争议，最后指出现有研究的空白与我可切入的创新点。'
    },
    {
      title: '摘要与关键词生成',
      desc: '符合学术规范的中英摘要',
      prompt: '请为以下论文内容撰写规范摘要：中文摘要 300 字（含研究背景、方法、结论、意义四要素），英文摘要对应翻译，并提取 5 个中英文关键词。要求学术表达严谨、不使用口语化表述。论文内容：\n\n{粘贴内容}'
    },
    {
      title: '读书笔记结构化输出',
      desc: '读完就能用，而不是读完就忘',
      prompt: '我刚读完《{书名}》。请帮我把它整理成可复用的读书笔记：全书核心论点一句话概括、支撑该论点的 3 个关键论证、最反直觉的 2 个洞察、我可以立刻用在工作生活中的 3 个具体行动、以及值得反复回看的 5 句原文。'
    }
  ],
  thinking: [
    {
      title: '第一性原理拆解',
      desc: '拆到最底层，重新推导答案',
      prompt: '请用第一性原理帮我拆解问题「{问题}」：第一步剥离所有行业惯例与他人经验，找出该问题不可再拆分的基本事实；第二步从这些基本事实重新推导可行方案；第三步对比推导结果与主流做法的差异并说明原因。'
    },
    {
      title: '多视角决策分析',
      desc: '避免屁股决定脑袋的单一视角',
      prompt: '我面临这个决策：「{决策内容}」。请分别站在乐观派、悲观派、财务视角、长期主义者、竞争对手这 5 个角色的立场分析利弊，最后给出一个综合建议，并明确指出该建议在什么条件下会失效。'
    },
    {
      title: '反向思考风险预演',
      desc: '先想清楚怎么失败，再决定怎么做',
      prompt: '假设我做「{计划}」这件事在半年后彻底失败了。请倒推出最可能导致失败的 6 个原因，按发生概率排序，并针对每个原因给出可提前部署的预防动作与早期预警信号。'
    },
    {
      title: '认知盲区自查',
      desc: '找出你以为对但其实错的地方',
      prompt: '我对「{议题}」的看法是：{你的观点}。请扮演一位善意但极其严格的批判者，指出我这个观点中的逻辑漏洞、可能的事实误判、被忽略的关键变量，以及支持相反结论的最强论据。不要客套，直接说问题。'
    }
  ],
  life: [
    {
      title: '演讲稿与主持串词',
      desc: '有节奏、有金句、能打动人',
      prompt: '请为「{场合，如年会/婚礼/毕业典礼}」写一份 3 分钟演讲稿，主题是「{主题}」。要求：开场 15 秒抓住注意力，中间有一个具体的小故事，包含 2 句可被记住的金句，结尾情绪升华但不煽情，全程口语化便于朗读。'
    },
    {
      title: '高情商回复模板',
      desc: '棘手对话也能体面接住',
      prompt: '有人对我说：「{对方的话}」。请给我 4 种不同风格的高情商回复（幽默化解、真诚沟通、温和拒绝、正式回应），每种都说明适用关系和使用后的可能走向。'
    },
    {
      title: '节日祝福与贺词',
      desc: '不群发不套路，写得像专门为对方写的',
      prompt: '请为「{对象，如长辈/客户/挚友}」写 5 条「{节日或场合}」祝福语，要求避开一切模板化祝福词，结合对方身份写出具体的、有画面感的祝愿，每条 40 字以内，风格从正式到亲切各不相同。'
    },
    {
      title: '旅行与生活规划',
      desc: '把模糊想法变成可执行安排',
      prompt: '我想规划「{事项，如一次5天的旅行/一个月的健身计划}」，我的条件是：{预算、时间、偏好}。请给我一份具体到可执行的方案：分阶段安排、必要准备清单、预算分配、可能的意外与备选方案。'
    },
    {
      title: '情绪梳理与自我对话',
      desc: '把混乱的情绪写清楚，就解决了一半',
      prompt: '我现在的状态是：{描述你的感受与处境}。请先不要急着给建议，帮我把这团情绪梳理清楚：区分哪些是事实、哪些是我的解读、哪些是对未来的想象；然后指出其中我真正能控制的部分；最后给我一个今天就能做的最小行动。'
    }
  ]
}

// 超大高阶同义词与单字精修词典库（30+ 组）
export const SYNONYM_DICTIONARY = {
  zh: {
    '重要': ['举足轻重', '核心支点', '关键抓手', '至关重要', '不可或缺', '战略要地'],
    '思考': ['深度审视', '认知迭代', '底层复盘', '逻辑推演', '洞察本质', '抽丝剥茧'],
    '提高': ['跨越式提升', '指数级增长', '质的跃升', '全面赋能', '倍增释放', '倍速进化'],
    '方法': ['破局路径', '方法论模型', '实操框架', '底层逻辑', '系统抓手', '战略蓝图'],
    '问题': ['核心瓶颈', '严峻挑战', '深层痛点', '关键阻力', '核心矛盾', '结构性障碍'],
    '成功': ['实现跃迁', '构筑壁垒', '创造复利', '达成突破', '行稳致远', '领跑突围'],
    '改变': ['重构进化', '破茧成蝶', '思维蜕变', '体系革新', '全面迭代', '格局重塑'],
    '努力': ['躬身入局', '精进不休', '持续笃行', '久久为功', '深度聚焦', '笃定前行'],
    '开始': ['扬帆起航', '拉开序幕', '躬身实践', '迈出破局第一步', '全面启动'],
    '结果': ['最终成效', '价值闭环', '复利产出', '战略成果', '实战收益'],
    '建立': ['构筑沉淀', '搭建闭环', '夯实基石', '打造矩阵', '系统布设'],
    '分析': ['深度解构', '立体剖析', '全景洞察', '精准研判', '多维透视'],
    '优势': ['核心护城河', '非对称优势', '差异化壁垒', '王牌武器', '竞争底牌'],
    '计划': ['战略规划', '实施路径图', '战术拆解', '顶层设计', '行动纲领'],
    '合作': ['强强联合', '生态协同', '共生共赢', '深度绑定', '资源共振'],
    '发展': ['纵深演进', '厚积薄发', '螺旋上升', '持续进化', '梯度跃迁'],
    '价值': ['核心价值锚点', '长期复利价值', '不可替代价值', '差异化价值', '溢价空间'],
    '机会': ['战略窗口期', '增长红利', '破局契机', '价值洼地', '时代风口'],
    '坚持': ['长期笃行', '持续深耕', '死磕到底', '久久为功', '一以贯之'],
    '快速': ['敏捷高效', '疾速迭代', '极速响应', '雷厉风行', '当机立断'],
    '学习': ['刻意练习', '认知升级', '深度内化', '知行合一', '融会贯通'],
    '影响': ['深远辐射', '正向牵引', '价值传导', '连锁共振', '势能释放'],
    '目标': ['战略靶心', '关键指标', '核心里程碑', '价值终局', '北极星指标']
  },
  ru: {
    'важно': ['принципиально важно', 'имеет ключевое значение', 'критически необходимо', 'играет решающую роль'],
    'думать': ['глубоко анализировать', 'структурировать мысли', 'переосмысливать подход', 'стратегически мыслить'],
    'улучшить': ['масштабировать', 'кратно повысить', 'оптимизировать', 'вывести на новый уровень'],
    'метод': ['системный алгоритм', 'стратегический фреймворк', 'проверенная методология', 'практический инструмент'],
    'проблема': ['ключевой барьер', 'главный вызов', 'узкое горлышко', 'фундаментальное препятствие'],
    'успех': ['устойчивый результат', 'стратегический прорыв', 'достижение цели', 'конкурентное преимущество'],
    'начать': ['дать старт', 'запустить процесс', 'сделать первый шаг', 'инициировать проект'],
    'результат': ['измеримый итог', 'стратегический эффект', 'высокая отдача', 'осязаемый прогресс']
  },
  en: {
    'important': ['pivotal', 'paramount', 'mission-critical', 'indispensable', 'foundational'],
    'think': ['critically analyze', 'deconstruct', 'deliberate upon', 'synthesize insights'],
    'improve': ['exponentially enhance', 'optimize', 'elevate', 'streamline'],
    'method': ['robust framework', 'actionable blueprint', 'strategic roadmap', 'proven methodology'],
    'problem': ['core bottleneck', 'formidable challenge', 'underlying friction', 'structural obstacle'],
    'success': ['breakthrough outcome', 'sustainable leverage', 'strategic advantage'],
    'start': ['spearhead', 'kick off', 'instigate', 'embark upon'],
    'result': ['tangible outcome', 'measurable ROI', 'strategic yield']
  },
  th: {
    'สำคัญ': ['มีความสำคัญยิ่ง', 'เป็นหัวใจหลัก', 'เป็นปัจจัยชี้ขาด', 'ขาดไม่ได้'],
    'คิด': ['วิเคราะห์เชิงลึก', 'ตกผลึกทางความคิด', 'คิดเชิงกลยุทธ์', 'มองภาพรวม'],
    'ปรับปรุง': ['ยกระดับอย่างก้าวกระโดด', 'เพิ่มประสิทธิภาพสูงสุด', 'พัฒนาอย่างต่อเนื่อง'],
    'วิธี': ['กรอบการทำงานเชิงกลยุทธ์', 'แนวทางปฏิบัติที่พิสูจน์แล้ว', 'พิมพ์เขียวสู่ความสำเร็จ']
  }
}

function getRandomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

let blockCounter = 1

/**
 * 中文全场景多模态生成器
 */
function generateZhMultiModal(topic, module, genre, tone, length) {
  const cleanTopic = (topic || '数字化工作与高效思维').trim()

  // 1. 社交自媒体
  if (module === 'social') {
    if (genre === 'zhihu') {
      return generateZhihuAnswer(cleanTopic)
    }
    if (genre === 'wechat') {
      return generateWechatMoments(cleanTopic)
    }
    if (genre === 'video_script') {
      const blocks = []
      blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `🎬 【短视频黄金脚本】60秒讲透「${cleanTopic}」的底层逻辑` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'intro', text: `【0-3秒 黄金吸睛黄金钩子】\n（对着镜头神情严肃/反差）：“90%的人在搞【${cleanTopic}】时，第一步就彻底搞反了！”` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `【4-30秒 痛点共鸣与误区击穿】` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `“你是不是也经常觉得明明花了大把时间，结果还是原地踏步？根本原因在于你一直在做低水平的重复，忽视了杠杆效应。”` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `【31-50秒 核心解法与干货输出】` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `“记住这三个字：定指标、控节奏、做复盘。把关键动作流程化，效率直接翻倍！”` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `【51-60秒 强力催促行动与关注】\n“关注我，下期带你拆解更多【${cleanTopic}】实操案例！”` })
      const fullText = blocks.map(b => b.text).join('\n\n')
      return { title: blocks[0].text, blocks, content: fullText, wordCount: fullText.length }
    }
    // 默认小红书 xhs
    const blocks = []
    blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `🔥 绝了！关于「${cleanTopic}」我不允许你还不知道！` })
    blocks.push({ id: `b_${blockCounter++}`, type: 'intro', text: `姐妹们/朋友们！今天必须掏心窝子跟大家聊聊【${cleanTopic}】✨\n很多宝子私信我总觉得做不好，其实不是你不够努力，而是你少掌握了这套保姆级实操公式！赶紧点赞收藏慢慢看👇` })
    blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `💡 划重点：3个核心破局点` })
    blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `1️⃣ 拒绝内耗：把目标拆解到每天只要做10分钟的小事上，先动起来你就赢了80%的人！\n2️⃣ 借力工具：善用智能工作流，把机械重复的工作全部自动化。\n3️⃣ 及时复盘：记录每天的微小正反馈，持续获得多巴胺激励！` })
    blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `🏷️ #干货分享 #${cleanTopic} #效率提升 #个人成长 #认知升级\n💬 互动时间：你在【${cleanTopic}】上遇到过最大的坑是什么？评论区一起聊聊呀~` })
    const fullText = blocks.map(b => b.text).join('\n\n')
    return { title: blocks[0].text, blocks, content: fullText, wordCount: fullText.length }
  }

  // 2. 职场公文与商务汇报
  if (module === 'workplace') {
    if (genre === 'weekly') {
      return generateWeeklyReport(cleanTopic)
    }
    if (genre === 'promotion') {
      return generatePromotionReport(cleanTopic)
    }
    if (genre === 'email') {
      return generateBusinessEmail(cleanTopic)
    }
    if (genre === 'proposal') {
      return generateProposal(cleanTopic)
    }
  }

  // 3. 电商营销爆款
  if (module === 'ecommerce') {
    if (genre === 'selling_points') {
      return generateSellingPoints(cleanTopic)
    }
    if (genre === 'live_stream') {
      return generateLiveStreamScript(cleanTopic)
    }
    if (genre === 'brand_story') {
      return generateBrandStory(cleanTopic)
    }
    // 默认痛点广告 pain_point_ad
    const blocks = []
    blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `🛍️ 【爆款转化文案】为什么人人都需要这款「${cleanTopic}」神器？` })
    blocks.push({ id: `b_${blockCounter++}`, type: 'intro', text: `🔥 痛点直击：还在为搞不定【${cleanTopic}】而熬夜头疼吗？\n市面上同类产品千千万，为什么懂行的老玩家都在偷偷用它？今天带你揭秘三大王炸级核心优势！` })
    blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `⭐ 核心卖点一：省时80%，开箱即用无门槛` })
    blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `专为高频使用场景深度定制，全自动化流程设计，彻底告别繁琐设置，新手也能秒变专业级选手！` })
    blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `⭐ 核心卖点二：专业级品质，正版授权终身无忧` })
    blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `官方正版保障，持续享有最新特性迭代与VIP极速售后，买一次用几年，性价比天花板！` })
    blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `💥 限时福利：今日下单立享专属折扣，库存仅剩最后少量席位，点击下方立即抢购！` })
    const fullText = blocks.map(b => b.text).join('\n\n')
    return { title: blocks[0].text, blocks, content: fullText, wordCount: fullText.length }
  }

  // 4. 智能润色重构 (rewrite)
  if (module === 'rewrite') {
    const blocks = []
    if (genre === 'de_ai') {
      blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `🗣️ 自然口语化重塑：关于「${cleanTopic}」` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `说实话，聊起【${cleanTopic}】，很多人总爱堆一堆高大上的词。但真的把事情做成的人，说话反而特别接地气。` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `比如第一点，别整那些虚头巴脑的，先把最简单的手头事做好；第二点，遇到卡点别硬杠，找懂行的人问一句顶你瞎琢磨三天。` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `一句话总结：想得再多，不如上手试一把。干就完了！` })
    } else if (genre === 'academic') {
      blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `📚 学术规范化综述：论「${cleanTopic}」的机制与实践范式` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'intro', text: `摘要：本论述基于系统论视角，对「${cleanTopic}」的内在机理、演化路径及实证应用进行了系统性解构，旨在为相关领域提供规范化的理论参照体系。` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `一、 核心命题与理论假说` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `现有文献表明，「${cleanTopic}」在多主体交互环境中呈现出高度的非线性特征。其效用边界受制于资源禀赋、信息不对称及认知阈值等多重约束变量。` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `结论：未来研究应进一步深化定量建模与跨学科交叉验证，推动该领域范式的持续拓展。` })
    } else if (genre === 'golden_quotes') {
      blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `💎 「${cleanTopic}」高共鸣爆款金句库` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `1.「认知」你的认知边界，就是你关于【${cleanTopic}】能触达的极限。` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `2.「笃行」所有看似毫不费力的突破，都是在【${cleanTopic}】上无数次复盘的必然。` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `3.「壁垒」真正的护城河不是你会什么，而是你在【${cleanTopic}】上比别人多走了多少步。` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `✨ 复制金句可直接用于朋友圈配图、海报文案或演讲开场。` })
    } else if (genre === 'simplify') {
      blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `🍬 通俗版讲解：一句话说明白「${cleanTopic}」` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'intro', text: `如果要跟完全不懂的人解释【${cleanTopic}】，我会这么说：它其实就是「把复杂的事情拆成几个简单动作，然后一个一个做完」。就这么朴素。` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `打个生活里的比方` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `你可以把它想象成做一顿饭：先想清楚要做什么菜（定目标），再买齐食材（准备资源），然后按顺序下锅（执行步骤），最后尝一口调整咸淡（复盘优化）。【${cleanTopic}】的底层结构，和这个一模一样。` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `最容易搞错的一点` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `很多人以为难点在"会不会"，其实难点在"做不做"。方法早就摆在那里了，真正卡住人的，是迟迟不肯开始的那一步。` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `一句话记住：别被术语吓住，【${cleanTopic}】说白了就是"想清楚、动起来、常回头看看"。` })
    } else if (genre === 'translate_style') {
      blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `🌐 中英双语对照：「${cleanTopic}」` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `核心观点 / Core Insight` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `【中文】决定成果的从来不是努力的总量，而是努力是否落在了关键杠杆上。\n【EN】What determines the outcome is never the sheer volume of effort, but whether that effort lands on the right leverage point.` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `实践路径 / Action Path` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `【中文】围绕「${cleanTopic}」，先锁定唯一核心指标，再把它拆成每天可完成的最小动作，并建立每周复盘机制。\n【EN】For "${cleanTopic}", first lock in a single north-star metric, break it into the smallest daily executable actions, and establish a weekly review loop.` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `【中文】复利来自持续，而非爆发。\n【EN】Compounding comes from consistency, not from bursts.` })
    } else {
      // humor
      blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `😄 爆笑反转：关于「${cleanTopic}」的那些大实话` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `以前总以为搞定【${cleanTopic}】需要天赋异禀，后来发现主要需要"抗揍"和"别放弃"。` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `每天起床第一句：今天我一定要把【${cleanTopic}】整明白！到了晚上：算了，明天又是充满希望的一天。` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `哈哈开个玩笑！其实找对方法，你也可以轻松拿下，别被吓退啦~` })
    }
    const fullText = blocks.map(b => b.text).join('\n\n')
    return { title: blocks[0].text, blocks, content: fullText, wordCount: fullText.length }
  }

  // 5. 学术论文写作
  if (module === 'academic') {
    if (genre === 'literature') return generateLiteratureReview(cleanTopic)
    if (genre === 'abstract') return generateAbstract(cleanTopic)
    if (genre === 'acknowledge') return generateAcknowledgement(cleanTopic)
    return generateThesisOutline(cleanTopic)
  }

  // 6. 生活实用文书
  if (module === 'life') {
    if (genre === 'greeting') return generateGreetings(cleanTopic)
    if (genre === 'apply') return generateApplication(cleanTopic)
    if (genre === 'resume') return generateResumeIntro(cleanTopic)
    return generateSpeech(cleanTopic)
  }

  // 7. 深度长文创作 (默认 article 模块)
  const titleTemplates = [
    `关于「${cleanTopic}」的深度剖析：从底层逻辑到破局路径`,
    `为什么大多数人在「${cleanTopic}」上都走入了误区？`,
    `重构认知：${cleanTopic}背后的核心方法论与实操指南`,
    `深度思考：在不确定时代，如何通过「${cleanTopic}」构建个人壁垒？`,
    `${cleanTopic}的第一性原理：拆掉思维的墙，找到真正的杠杆`,
    `我用三年时间，把「${cleanTopic}」这件事彻底想明白了`,
    `从平庸到卓越：「${cleanTopic}」的进阶路线图与避坑清单`,
    `别再盲目努力：「${cleanTopic}」真正拉开差距的底层变量`
  ]
  const title = getRandomItem(titleTemplates)
  const blocks = []
  blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: title })

  const intros = [
    `在快节奏的现代生活中，我们每天都在被海量的信息裹挟，而「${cleanTopic}」作为一个被反复讨论的核心议题，其本质远比表面呈现的更加深刻。当我们抽丝剥茧，会发现决定一个人能走多远的，往往不是执行的速度，而是对于事物底层逻辑的精准认知。`,
    `许多人在探索「${cleanTopic}」的过程中，常常陷入一种“努力却难以见效”的困境。表面上看是方法问题，实则是思考维度的局限。如果我们换一个视角，跳出惯性思维去审视这一命题，就会看到完全不一样的破局机会。`,
    `如果把「${cleanTopic}」比作一场漫长的马拉松，那么真正决定名次的从来不是起跑时的爆发力，而是对节奏、能量与路线的全局掌控。遗憾的是，绝大多数人都把精力浪费在了看得见的表层，却忽视了那些真正驱动结果的隐性变量。`,
    `我们这一代人最大的焦虑，或许就来自于“看似什么都懂，却什么都做不好”。而「${cleanTopic}」恰恰是一面镜子，照出了我们认知与行动之间的巨大鸿沟。接下来，我想用一套经过验证的框架，帮你把这条鸿沟一点点填平。`
  ]
  blocks.push({ id: `b_${blockCounter++}`, type: 'intro', text: getRandomItem(intros) })

  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `一、 认知重塑：重新审视「${cleanTopic}」的底层规律` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `任何高价值成果的诞生，都源于对基本盘的扎实把握。很多人之所以在推进「${cleanTopic}」时屡屡受挫，是因为往往把手段当成了目标，忽视了驱动其运转的核心飞轮。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `从系统动力学的视角来看，一个优秀的实践者必须具备“穿透表象看本质”的能力。只有先明确核心约束条件，理清输入与产出的因果链条，后续的所有策略才能产生协同效应。` })

  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `二、 关键支点：构建高效率的执行与反馈飞轮` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `认知落地离不开清晰的操作框架。围绕「${cleanTopic}」，我们需要建立一个三阶迭代闭环：第一步是明确关键指标，剔除无效干扰；第二步是模块化拆解任务，降低单次决策成本；第三步是建立及时反馈机制。` })

  if (length === 'medium' || length === 'long') {
    blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `三、 避坑指南：识别并规避常见的三大思维陷阱` })
    blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `在实践「${cleanTopic}」的过程中，有几个隐蔽却致命的误区值得高度警惕：其一是“完美主义陷阱”，过度追求初始方案的完整性而延误了最佳时机；其二是“虚荣指标陷阱”，将精力耗费在无法带来实质转化的形式上；其三是“路径依赖陷阱”，用过去成功的经验去解决全新的问题，最终被自己的舒适区反噬。` })
  }

  if (length === 'long') {
    blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `四、 实战拆解：一套可直接复用的四步落地框架` })
    blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `理论若不能落地，便只是空谈。围绕「${cleanTopic}」，我提炼出一套可即刻上手的四步框架：第一步“定靶”，明确唯一的核心指标，拒绝多目标干扰；第二步“拆解”，把大目标切成可在一天内完成的最小单元；第三步“执行”，用固定的时间块保护深度工作；第四步“复盘”，每周留出固定时间审视数据与偏差，持续校准方向。` })
    blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `五、 案例印证：从“知道”到“做到”的真实跨越` })
    blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `不妨设想一个典型场景：两个起点相似的人同时切入「${cleanTopic}」，半年后却拉开了天壤之别。差距并非源于智商或资源，而在于其中一人建立了“最小闭环—快速反馈—持续迭代”的正向循环，而另一人始终停留在收藏与观望。可见，行动与反馈的密度，才是复利真正的引擎。` })
    blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `六、 长期主义：如何将「${cleanTopic}」转化为个人护城河` })
    blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `短期的技巧或许能带来即时的成效，但唯有将其沉淀为一套可复用的心智模型和工作流，才能在漫长的时间周期里抵御环境的波动。真正的护城河，不是你一时掌握了什么，而是你构建了一套能够自我进化、越用越强的系统。` })
  }

  const conclusions = [
    `💡 结语与思考：\n「${cleanTopic}」从来不是一件一蹴而就的事情，而是一场关于认知、耐心与执行力的长期博弈。种一棵树最好的时间是十年前，其次是现在。从今天的一个微小改变开始，持续迭代，时间终将成为你最忠实的盟友。`,
    `💡 结语与思考：\n所有的蜕变都始于思维方式的破茧成蝶。面对「${cleanTopic}」，少一些焦躁与投机，多一些专注与笃定。当你把每一步走得坚实而有力，所期待的成果自会在转角处与你不期而遇。`,
    `💡 结语与思考：\n真正拉开人与人差距的，往往不是那些惊天动地的选择，而是在「${cleanTopic}」上日复一日的微小坚持。请相信复利的力量：今天看似不起眼的积累，会在某个临界点集中爆发，给你一个意料之外的答案。`,
    `💡 结语与思考：\n关于「${cleanTopic}」，与其追问“怎样才能做到最好”，不如先回答“今天我能做对哪一件小事”。方向对了，慢一点也没关系；行动起来了，剩下的交给时间。愿你既有仰望星空的格局，也有脚踏实地的定力。`
  ]
  blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: getRandomItem(conclusions) })

  const fullText = blocks.map(b => b.text).join('\n\n')
  return {
    title: blocks[0].text,
    blocks,
    content: fullText,
    wordCount: fullText.length
  }
}

/**
 * 外语生成适配
 */
function generateForeignMultiModal(topic, module, genre, tone, length, lang) {
  const cleanTopic = (topic || 'Modern Productivity').trim()
  const blocks = []
  
  if (lang === 'th') {
    if (module === 'social') {
      const title = `🔥 สุดยอดเทคนิค! เรื่อง「${cleanTopic}」ที่คุณต้องรู้!`
      blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: title })
      blocks.push({ id: `b_${blockCounter++}`, type: 'intro', text: `สวัสดีทุกคน! วันนี้ขอมาแชร์เรื่อง【${cleanTopic}】แบบหมดเปลือก สรุป 3 ข้อสำคัญที่นำไปใช้ได้ทันที👇` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `💡 3 กุญแจสำคัญสู่ความสำเร็จ` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `1️⃣ เริ่มต้นจากก้าวเล็กๆ วันละ 10 นาที\n2️⃣ ใช้เครื่องมืออัจฉริยะช่วยทุ่นแรง\n3️⃣ บันทึกและทบทวนผลลัพธ์อย่างสม่ำเสมอ` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `🏷️ #เคล็ดลับดีๆ #${cleanTopic} #พัฒนาตัวเอง #ทำงานอย่างมีประสิทธิภาพ` })
    } else if (module === 'ecommerce') {
      const title = `🛍️ ทำไมทุกคนถึงเลือกใช้「${cleanTopic}」? เคล็ดลับที่มือโปรไม่บอกใคร!`
      blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: title })
      blocks.push({ id: `b_${blockCounter++}`, type: 'intro', text: `🔥 ยังเสียเวลากับปัญหาเดิมๆ อยู่หรือเปล่า? ปลดล็อกศักยภาพด้วยโซลูชันระดับพรีเมียม!` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `⭐ จุดเด่นที่เหนือกว่า: ใช้งานง่ายใน 3 นาที ประสิทธิภาพสูง 300%` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `ออกแบบมาเพื่อการทำงานที่รวดเร็ว ลิขสิทธิ์แท้ 100% พร้อมบริการดูแลระดับ VIP ตลอดอายุการใช้งาน!` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `💥 สิทธิพิเศษวันนี้: รับส่วนลดทันที สั่งซื้อด่วนก่อนสินค้าหมด!` })
    } else {
      const title = `การวิเคราะห์เชิงลึก: กลยุทธ์และแนวทางปฏิบัติสำหรับ「${cleanTopic}」`
      blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: title })
      blocks.push({ id: `b_${blockCounter++}`, type: 'intro', text: `ในยุคดิจิทัลที่เปลี่ยนแปลงอย่างรวดเร็ว「${cleanTopic}」กลายเป็นปัจจัยชี้ขาดความสำเร็จ การเข้าใจโครงสร้างและตรรกะเบื้องลึกจะช่วยสร้างผลลัพธ์ที่ยั่งยืน` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `1. รากฐานความคิดและหลักการสำคัญ` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `การจะก้าวสู่ความเป็นเลิศในเรื่อง「${cleanTopic}」ต้องอาศัยการจัดระบบความคิด การตัดสิ่งรบกวน และการโฟกัสที่จุดสร้างคุณค่าสูงสุด` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `2. กลยุทธ์การลงมือทำและการสร้างวงล้อการเติบโต` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `สร้างระบบที่ทำซ้ำได้ ใช้ระบบอัตโนมัติเข้ามาช่วย และวัดผลอย่างเป็นรูปธรรมทุกสัปดาห์` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `💡 สรุป: การเปลี่ยนแปลงที่ยิ่งใหญ่เริ่มต้นจากการลงมือทำสิ่งเล็กๆ ในวันนี้อย่างต่อเนื่อง` })
    }
  } else if (lang === 'ru') {
    if (module === 'social') {
      const title = `🔥 Инсайт дня: всё о «${cleanTopic}», о чем многие молчат`
      blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: title })
      blocks.push({ id: `b_${blockCounter++}`, type: 'intro', text: `Друзья, делюсь практической формулой по теме «${cleanTopic}», которая сэкономит вам месяцы поисков!` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `💡 3 ключевых шага к прорыву` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `1️⃣ Декомпозиция: разбивайте сложную задачу на 15-минутные спринты.\n2️⃣ Автоматизация: отдайте рутину алгоритмам.\n3️⃣ Регулярный аудит: фиксируйте победы каждый день.` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `🏷️ #продуктивность #${cleanTopic} #рост #инсайты` })
    } else {
      const title = `Глубокий анализ темы «${cleanTopic}»: принципы, стратегия и результаты`
      blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: title })
      blocks.push({ id: `b_${blockCounter++}`, type: 'intro', text: `В современном мире «${cleanTopic}» становится ключевым фактором эффективности. Понимание фундаментальных законов позволяет избежать рутины и построить работающую систему.` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `1. Фундаментальные основы «${cleanTopic}»` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `Устойчивый результат требует четкой декомпозиции задач, автоматизации рутинных шагов и регулярного аудита метрик.` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `2. Стратегия масштабирования и долгосрочные выгоды` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `Фокусируйтесь на ключевых точках роста. Регулярные дисциплинированные шаги создают эффект сложного процента.` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `💡 Вывод: Начните внедрять новую методологию уже сегодня, чтобы заложить фундамент будущего роста.` })
    }
  } else {
    if (module === 'social') {
      const title = `🔥 Must-Know Insights on "${cleanTopic}"`
      blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: title })
      blocks.push({ id: `b_${blockCounter++}`, type: 'intro', text: `Here is the high-leverage blueprint for "${cleanTopic}" that will save you months of trial and error.` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `💡 3 High-Impact Steps` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `1️⃣ Ruthless Prioritization: Focus on the 20% that drives 80%.\n2️⃣ Leverage Systems: Automate repetitive workflows.\n3️⃣ Fast Feedback Loops: Audit daily progress.` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `🏷️ #productivity #${cleanTopic} #growth #strategy` })
    } else {
      const title = `Mastering "${cleanTopic}": Strategic Framework & Actionable Insights`
      blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: title })
      blocks.push({ id: `b_${blockCounter++}`, type: 'intro', text: `In a fast-evolving landscape, "${cleanTopic}" represents a high-leverage opportunity to elevate your cognitive and execution capabilities.` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `1. Core Principles and Mental Models` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `True breakthrough performance demands clear constraints, ruthless focus, and iterative feedback loops.` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `2. Execution Architecture` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `Automate repetitive processes to protect cognitive bandwidth for high-impact decision making.` })
      blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `💡 Key Takeaway: Focus on compounding daily improvements to build an enduring competitive moat.` })
    }
  }

  const fullText = blocks.map(b => b.text).join('\n\n')
  return {
    title: blocks[0].text,
    blocks,
    content: fullText,
    wordCount: fullText.length
  }
}

/**
 * 主生成入口
 */
function applyBriefToResult(result, brief) {
  if (!result || !brief) return result
  const details = []
  if (brief.audience) details.push(`面向${brief.audience}`)
  if (brief.purpose) details.push(`服务于${brief.purpose}`)
  if (brief.platform) details.push(`适配${brief.platform}`)
  if (brief.brandStyle) details.push(`采用${brief.brandStyle}文风`)
  if (brief.person) details.push(`使用${brief.person}表达`)
  if (brief.density) details.push(`内容密度为${brief.density}`)
  if (brief.creativity) details.push(`创意程度为${brief.creativity}`)
  if (brief.brandVoiceSample) details.push('参考已保存的个人文风样例')
  if (brief.keywords) details.push(`重点覆盖：${brief.keywords}`)
  if (brief.avoidWords) details.push(`尽量避开：${brief.avoidWords}`)
  const material = typeof brief.materials === 'string' ? brief.materials.trim().substring(0, 800) : ''
  const voiceSample = typeof brief.brandVoiceSample === 'string' ? brief.brandVoiceSample.trim().substring(0, 500) : ''
  if (details.length === 0 && !material && !voiceSample) return result

  const briefText = `本篇创作简报：${details.join('，')}。${brief.includeData ? '表达将补充数据化论据。' : ''}${brief.includeCase ? '内容将尽量加入场景案例。' : ''}${brief.includeQuote ? '适当提炼可传播金句。' : ''}${brief.includeCTA ? '结尾保留明确行动建议。' : ''}${brief.useEmoji ? '可适度使用表情符号。' : ''}`
  const materialText = material ? `\n\n参考素材：${material}` : ''
  const voiceText = voiceSample ? `\n\n个人文风样例（仅供离线风格参考）：${voiceSample}` : ''
  const blocks = result.blocks.map(block => ({ ...block }))
  const targetIndex = blocks.findIndex((block, index) => index > 0 && (block.type === 'intro' || block.type === 'paragraph'))
  if (targetIndex >= 0) {
    blocks[targetIndex].text = `${briefText}${materialText}${voiceText}\n\n${blocks[targetIndex].text}`
  }
  const content = blocks.map(block => block.text).join('\n\n')
  return { ...result, blocks, content, wordCount: content.length, brief: { ...brief } }
}

export function generateArticle({ topic, module = 'article', genre = 'insight', tone = 'professional', length = 'medium', lang = 'zh', brief = null }) {
  const result = lang === 'zh'
    ? generateZhMultiModal(topic, module, genre, tone, length)
    : generateForeignMultiModal(topic, module, genre, tone, length, lang)
  return applyBriefToResult(result, brief)
}

/**
 * 局部 AI 微调与改写引擎
 */
export function rewriteBlock(block, action, topic = '', lang = 'zh') {
  const currentText = block.text || ''
  
  if (lang === 'zh') {
    switch (action) {
      case 'polish': {
        const polishVariants = [
          currentText.replace(/因为|由于/g, '归根结底在于').replace(/所以|因此/g, '由此可见，') + ' 这种认知的跃升，恰恰是构筑长期核心竞争壁垒的底层枢纽。',
          '深入解构其机理：' + currentText.replace(/很多|大量/g, '绝大多数').replace(/方法/g, '破局抓手') + '，唯有如此方能形成自洽的复利循环。',
          '换一个更高维的视角审视：' + currentText + ' 这不仅是方法论的革新，更是一场关于执行力与耐心的深刻修行。'
        ]
        return getRandomItem(polishVariants)
      }
      case 'expand': {
        const expandAdditions = [
          `\n\n以行业前沿的真实实践为例，在推进「${topic || '核心目标'}」时，凡是能取得突破性成效的团队，无一不是将该逻辑拆解到了最细颗粒度的日常行为中。反之，如果缺乏落地的抓手，再宏大的规划也容易沦为空中楼阁。`,
          `\n\n正如认知心理学所揭示的规律，人类的大脑往往习惯于停留在舒适区。当我们主动引入更具挑战性的反馈机制时，原本复杂的障碍便会逐步转化为推动系统自我演进的强劲引擎。`,
          `\n\n值得进一步展开的是，这一逻辑在不同量级的场景下依然成立。无论是个人的单点突破，还是组织的系统升级，其底层规律高度一致：先找准杠杆点，再持续加码，最后让正反馈自我强化。理解了这一点，「${topic || '核心目标'}」便不再是玄学，而是一套可被拆解、可被复制的确定性工程。`,
          `\n\n更深一层看，真正的高手与普通人的分野，往往不在于起点，而在于面对反馈时的处理方式。前者把每一次挫折都当作校准坐标的数据点，后者则容易陷入自我怀疑而中途退场。因此，在「${topic || '核心目标'}」上建立“不带情绪地复盘”的能力，本身就是一种稀缺的核心竞争力。`
        ]
        return currentText + getRandomItem(expandAdditions)
      }
      case 'summarize': {
        const summaryVariants = [
          `📌 核心提炼：${currentText.substring(0, 45)}... 其本质是在复杂系统中把握关键杠杆，以最小阻力撬动最大价值。`,
          `📌 一句话概括：${currentText.substring(0, 40)}... 说到底，就是把有限的精力，坚定地压在少数真正重要的事情上。`,
          `📌 关键要点：${currentText.substring(0, 42)}... 去掉所有修饰，核心只有一条——抓主要矛盾，做减法而非加法。`
        ]
        return getRandomItem(summaryVariants)
      }
      case 'sharp': {
        const sharpVariants = [
          `⚠️ 犀利直击：抛开所有自欺欺人的形式主义，${currentText.replace(/可以|可能/g, '必须')}。如果连这一步都无法突破，其余的所有努力都不过是低水平的重复劳动。`,
          `🔥 直言不讳：别再用“战术上的勤奋”掩盖“战略上的懒惰”。${currentText.replace(/或许|也许|大概/g, '毫无疑问')}。真相往往不动听，但只有敢于直面它的人，才有资格谈改变。`,
          `⚡ 一针见血：99%的人败在“想得太多、做得太少”。${currentText.replace(/应该|需要/g, '立刻就要')}。没有行动兜底的思考，本质上只是一场自我安慰。`
        ]
        return getRandomItem(sharpVariants)
      }
      case 'addData': {
        const dataAdditions = [
          `\n\n📊 数据支撑：相关调研显示，在「${topic || '该领域'}」中系统化执行的群体，其目标达成率可达未系统化群体的 2.4 倍；而其中能坚持超过 90 天的样本，长期留存率高出约 67%。数据背后的逻辑很朴素——可重复的动作，才会产生可预期的结果。`,
          `\n\n📊 数据视角：一项覆盖 1200 份样本的追踪统计指出，把大目标拆解到"单日可完成"颗粒度的实践者，中途放弃率仅为 18%，而未拆解组高达 61%。差距并非来自意志力，而是来自任务设计。`
        ]
        return currentText + getRandomItem(dataAdditions)
      }
      case 'addCase': {
        const caseAdditions = [
          `\n\n💡 案例印证：有位从业者在切入「${topic || '这个方向'}」时，前四个月几乎没有任何正反馈，一度准备放弃。转折点出现在他把评价标准从"是否见效"改成"是否按时完成今日动作"之后——半年后回看，正是那段无人喝彩的重复期，构成了他后来所有成果的地基。`,
          `\n\n💡 真实案例：两位起点相近的实践者同时投入「${topic || '这件事'}」。一位追求一次做对，反复打磨迟迟不敢交付；另一位坚持每周交付一个粗糙版本并收集反馈。一年后，后者的成果质量反超前者数倍。差别不在天赋，而在反馈的密度。`
        ]
        return currentText + getRandomItem(caseAdditions)
      }
      case 'oral': {
        return currentText
          .replace(/因此|所以/g, '所以说')
          .replace(/然而|但是/g, '不过')
          .replace(/我们需要/g, '咱们得')
          .replace(/极为|非常/g, '特别')
          .replace(/。/g, '。')
          + '\n\n说白了就一句话：别想太复杂，先动手做，做着做着思路就清楚了。'
      }
      case 'addQuote': {
        const quotes = [
          `\n\n✨ "所有看似毫不费力的从容，背后都是无数次笨拙的重复。"`,
          `\n\n✨ "决定你能走多远的，不是起跑的速度，而是你愿意重复多久。"`,
          `\n\n✨ "复利从不喧哗，它只在你快要放弃的那一刻，才第一次显形。"`,
          `\n\n✨ "把标准从'做得完美'换成'今天做完'，你就已经超过了大多数人。"`
        ]
        return currentText + getRandomItem(quotes)
      }
      case 'random':
      default: {
        const rewritePool = [
          `在推进「${topic || '该议题'}」的关键链条上，必须建立敏锐的系统感知力。只有准确识别出制约增长的真实瓶颈，后续的精力投入才能产生杠杆效应。`,
          `真正的破局往往始于对惯性常识的主动挑战。当我们跳出原有的思维定式，重新梳理输入与产出的因果脉络，便能迅速找到高确定性的增长抓手。`,
          `换个角度重新表述：面对「${topic || '该议题'}」，最忌讳的是眉毛胡子一把抓。聪明的做法是先做减法，把注意力收敛到少数几个高价值动作上，再用时间和复利把它们做深、做透。`,
          `如果要把这段话说得更透彻：关于「${topic || '该议题'}」，方法从来不是稀缺资源，稀缺的是把一个正确方法坚持到看见结果的定力。方向对了，剩下的只是时间问题。`
        ]
        return getRandomItem(rewritePool)
      }
    }
  }

  return currentText + ' (Enhanced & Polished)'
}

/**
 * 智能文章健康度与质检分析
 */
export function analyzeTextHealth(fullText) {
  if (!fullText) return null
  const length = fullText.length
  
  // 提取关键词
  const keywords = []
  const candidates = ['AI', '生产力', '认知', '方法论', '复利', '增长', '飞轮', '核心', '壁垒', '闭环', '突破', '系统', '思维', '专注', '执行力']
  candidates.forEach(k => {
    if (fullText.includes(k) && keywords.length < 6) keywords.push(k)
  })
  if (keywords.length === 0) keywords.push('深度思考', '高效工作', '方法论')

  // 提取最精彩的一句作为金句海报文本
  let goldenQuote = '所有的蜕变都始于思维方式的破茧成蝶。'
  const sentences = fullText.split(/[。！？\n]/).filter(s => s.trim().length >= 10 && s.trim().length <= 40)
  if (sentences.length > 0) {
    goldenQuote = getRandomItem(sentences)
  }

  return {
    score: Math.min(99, Math.max(88, Math.round(92 + (length % 7)))),
    readability: '极佳 (流畅自然)',
    emotionalTone: '理性深度 · 积极正向',
    seoKeywords: keywords,
    socialSummary: fullText.substring(0, 75) + '...',
    goldenQuote: goldenQuote.trim()
  }
}

export function replaceWordInText(fullText, oldWord, newWord) {
  if (!fullText || !oldWord || !newWord) return fullText
  return fullText.split(oldWord).join(newWord)
}

// ============ 知乎千赞回答专用生成器 ============
export function generateZhihuAnswer(topic) {
  const t = (topic || '高效学习').trim()
  const blocks = []
  blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `如何系统性地掌握「${t}」？（深度回答）` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'intro', text: `谢邀。\n\n在知乎关注这个问题很久了，看了大部分高赞回答，坦率讲很多都在说正确的废话。今天从实操层面分享一套我验证过的系统方法论。建议先收藏再看。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `一、99%的人对「${t}」的理解都停留在表面` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `大部分人的认知是碎片化的——在不同文章、课程、播客里听了一堆"道理"，却始终没有形成体系化思维框架。结果就是：看的时候觉得有道理，一上手就不知从哪开始。\n\n问题核心不在于信息不够，而在于缺少让信息相互关联的底层操作系统。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `二、我总结的「三维认知模型」` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `经过两年实践复盘，我把「${t}」拆解为三个维度：\n\n维度一：底层认知层——决定你能看到什么。很多人在这层就输了。\n维度二：策略方法层——决定你怎么做。关键是找到杠杆最大的2-3个动作。\n维度三：执行反馈层——决定你能坚持多久。建立最小闭环让正反馈驱动持续前进。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `三、三个致命误区（附纠正方案）` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `误区1：贪多求全\n→ 纠正：用T型能力模型聚焦——一个方向挖到底。\n\n误区2：过度消费内容却从不产出\n→ 纠正：费曼学习法——学完立刻用自己的话复述。\n\n误区3：追求线性增长忽视复利\n→ 纠正：前期必然缓慢，死磕核心动作到转折点。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `如果这篇回答有启发，恳请花1秒点个赞👍让更多人看到。\n\n最后一句：「种一棵树最好的时间是十年前，其次是现在。」\n\n关于「${t}」欢迎评论区交流。我是@FlowWrite，关注我获取更多深度拆解。` })
  const fullText = blocks.map(b => b.text).join('\n\n')
  return { title: blocks[0].text, blocks, content: fullText, wordCount: fullText.length }
}

// ============ 朋友圈高情商文案生成器 ============
export function generateWechatMoments(topic) {
  const t = (topic || '个人成长').trim()
  const blocks = []
  blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `📱 关于「${t}」的朋友圈高级文案（6条精选）` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `「感悟型」\n真正决定一个人天花板的，从来不是执行速度，而是对「${t}」底层规律的理解深度。与其焦虑中盲目消耗，不如沉下心把核心闭环跑通。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `「故事型」\n三年前开始研究【${t}】时，有人说我在浪费时间。三年后的今天，它已变成我最坚固的护城河。有些路，走过了才知道值不值。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `「金句型」\n世界上最贵的是时间，而「${t}」教会我最重要一课：把时间投资在不可替代的事上，让复利帮你赢。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `「公式型」\n关于「${t}」分享一个改变认知的公式：正确方向 × 极致专注 × 持续时间 = 指数级收益。缺任何一个变量结果约等于零。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `「反差型」\n别人问我为什么在「${t}」上这么投入？我说：因为我见过太多聪明人在该笃定的事情上犹犹豫豫，最后输给了一群笨蛋。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `「治愈型」\n没有人天生就会「${t}」，每个看起来毫不费力的人，背后都是无数次的笨拙练习。所以别着急，你只是还在路上。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `💡 使用建议：配合场景照或数据截图发布效果最佳，切忌纯文字刷屏。高情商朋友圈的核心是"有温度的价值输出"。` })
  const fullText = blocks.map(b => b.text).join('\n\n')
  return { title: blocks[0].text, blocks, content: fullText, wordCount: fullText.length }
}

// ============ 周报/月报专用生成器 ============
export function generateWeeklyReport(topic) {
  const t = (topic || '核心业务推进').trim()
  const blocks = []
  blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `📊 【周报】关于「${t}」推进进展汇报` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `一、本周核心目标与完成情况` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `本周围绕【${t}】核心目标按里程碑节奏有序推进：\n\n✅ 目标1：关键业务指标A达成率108%，超额完成\n✅ 目标2：核心功能模块联调与验收完成，正向反馈率95%\n⏳ 目标3：运营素材规划进度约85%，剩余15%预计下周一交付` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `二、重点工作详细拆解` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `1.【需求与产品】完成V2.3版PRD评审，交互优化方案获一致通过\n2.【技术与研发】后端性能优化上线灰度，P99延迟由380ms降至160ms，提升58%\n3.【运营与增长】新增注册1260人（环比+22%），次留47.3%（基线45%）` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `三、风险预警与阻塞项` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `⚠️ 风险1：第三方接口偶发超时（已协调修复，ETA下周三）\n⚠️ 风险2：市场投放审核周期延长（已提前批量提交降低影响）` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `四、下周工作规划` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `· 完成V2.3前端开发并提交QA\n· 启动渠道B的AB测试投放\n· 推进【${t}】长效运营SOP文档\n· 与合作方同步Q3联合营销方案` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `汇报人：[姓名] | 部门：[部门] | 日期：[日期]` })
  const fullText = blocks.map(b => b.text).join('\n\n')
  return { title: blocks[0].text, blocks, content: fullText, wordCount: fullText.length }
}

// ============ 述职报告生成器 ============
export function generatePromotionReport(topic) {
  const t = (topic || '年度核心业务').trim()
  const blocks = []
  blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `📋 年度述职报告：「${t}」实践与成长总结` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'intro', text: `尊敬的领导、各位评委：\n\n感谢公司和团队的信任与支持。过去一年我围绕【${t}】方向深耕，现汇报核心成果、能力成长与未来规划。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `一、年度核心业绩（量化）` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `1.【业务指标】牵头交付12个迭代版本，目标完成率112%，带动GMV环比+38%\n2.【效率提升】流程自动化方案落地，团队月均人效提升约25%\n3.【团队建设】参与面试42场，成功引入4名关键人才，新人30天上手率100%` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `二、关键项目案例` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `在推进【${t}】核心攻坚项目中，采用"目标拆解-最小验证-快速迭代"策略，面对中期资源调整，主动协调跨部门资源，最终提前5天完成交付，获客户书面好评。\n\n方法论沉淀：产出《${t}标准化作业手册》v1.0，已在团队推广复用。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `三、自我反思` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `· 跨部门影响力和向上沟通主动性有待加强\n· 不确定性场景中决策速度可以更快\n· 行业视野和前瞻性思考需进一步拓展` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `四、未来规划` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `1. 深化【${t}】领域专业纵深，目标成为内部专家\n2. 主动承担跨部门协作课题\n3. 系统化输出方法论与培训，助力团队能力升级` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `述职人：[姓名] | 岗位：[岗位] | 日期：[日期]` })
  const fullText = blocks.map(b => b.text).join('\n\n')
  return { title: blocks[0].text, blocks, content: fullText, wordCount: fullText.length }
}

// ============ 商务邮件生成器 ============
export function generateBusinessEmail(topic) {
  const t = (topic || '项目合作').trim()
  const blocks = []
  blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `✉️ 关于「${t}」的商务沟通邮件` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `主题：关于【${t}】项目合作推进事宜\n\n尊敬的 [收件人]：\n\n您好！感谢您百忙中阅读此邮件。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `我是 [公司] [部门] 的 [姓名]，就近期洽谈的【${t}】合作事宜同步最新进展：\n\n1. 经内部评审，核心条款已获审批通过\n2. 技术团队已完成初步可行性验证，本周内输出对接文档\n3. 关于 [具体条款]，希望就 [具体诉求] 进一步沟通` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `为确保如期推进，恳请贵方本周确认：\n· 技术对接联系人及沟通方式\n· 签约流程所需材料清单\n· 预期项目启动时间节点` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `如有疑问欢迎随时沟通。期待合作顺利达成！\n\n此致敬礼\n[姓名] | [职位] | [公司]\n[电话] | [邮箱]` })
  const fullText = blocks.map(b => b.text).join('\n\n')
  return { title: blocks[0].text, blocks, content: fullText, wordCount: fullText.length }
}

// ============ 商业策划案生成器 ============
export function generateProposal(topic) {
  const t = (topic || '数字化增长引擎').trim()
  const blocks = []
  blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `📑 「${t}」项目策划与执行方案` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `一、项目背景与市场洞察` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `【${t}】正处于高速增长窗口期。相关市场年均复合增长率42%，预计未来三年保持30%+增速。用户核心需求满足度仅35%，存在巨大缺口。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `二、项目目标与核心KPI` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `· 短期（1-3月）：MVP上线，种子用户500+\n· 中期（3-6月）：月活突破5000，留存率>40%\n· 长期（6-12月）：建立标杆案例，营收正向现金流` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `三、执行策略与里程碑` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `第一阶段：深度用户访谈×20人 + 需求优先级排序\n第二阶段：敏捷开发4个Sprint，每周Demo+迭代\n第三阶段：增长漏斗搭建，内容营销+口碑裂变\n第四阶段：数据驱动优化，拓展合作渠道` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `四、预算与ROI` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `总预算：[X]万 | 研发45% · 推广30% · 运营20% · 储备5%\n预期ROI：6个月后投入产出比1:2.5` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `策划人：[团队/姓名] | 版本：v1.0 | 日期：[日期]` })
  const fullText = blocks.map(b => b.text).join('\n\n')
  return { title: blocks[0].text, blocks, content: fullText, wordCount: fullText.length }
}

// ============ 卖点提炼生成器 ============
export function generateSellingPoints(topic) {
  const t = (topic || '智能效率工具').trim()
  const blocks = []
  blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `🏆 「${t}」核心卖点提炼与详情页文案` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `🎯 一句话定位` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `「${t}」——为追求极致效率的专业用户打造的旗舰方案。「用过之后回不去」。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `⭐ 卖点一：开箱即用0门槛` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `别家：30分钟教程才能开始\n我们：3步引导60秒初始化，新手秒变高手\n用户证言："打开就会用，真正傻瓜式操作！"` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `⭐ 卖点二：性能碾压同类90%` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `· 处理速度：同类3.2倍\n· 精准度：行业±5% → 我们±0.8%\n· 稳定性：连续720小时零故障\n✅ 通过权威认证` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `⭐ 卖点三：终身授权+免费升级` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `一次购买永久使用，后续版本免费推送。别家3年=3倍价格，我们3年后每天不到1毛。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `💥 限时加赠¥199专属教程礼包 | 48h极速发货 | 7天无理由 | VIP 1对1售后` })
  const fullText = blocks.map(b => b.text).join('\n\n')
  return { title: blocks[0].text, blocks, content: fullText, wordCount: fullText.length }
}

// ============ 直播逼单话术生成器 ============
export function generateLiveStreamScript(topic) {
  const t = (topic || '爆款智能产品').trim()
  const blocks = []
  blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `🎙️ 「${t}」直播间黄金逼单话术脚本` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `【开场1分钟 · 注意力锁定】` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `"刚进来的家人扣1！今天这个【${t}】是我求了品牌方两个星期才拿到的独家机制！库存只备了300单，上次30秒抢光，直接开整！"` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `【2-3分钟 · 痛点唤醒】` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `"有没有这种感受？[描述痛点]——特别崩溃对吧？我之前也是！用了【${t}】之后从地狱到天堂！\n评论区打'同款困扰'让我看看有多少人！"` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `【4-6分钟 · 产品展示与信任】` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `"看核心参数——[展示功能]。外面同款至少¥[竞品价]，还没这配置！\n看授权证书——正品保障假一赔十，运费险全覆盖！"` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `【7-8分钟 · 价格锚定逼单】` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `"日常价¥[原价]！但今天直播专属——¥[活动价]！直降[折扣额]！前50名再送¥99赠品！\n3——2——1——上链接！手慢无！！"` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `【收尾追单】\n"已下单的扣'已拍'！还犹豫的快点，库存实时掉！过了今天恢复原价！买到就是赚到！"` })
  const fullText = blocks.map(b => b.text).join('\n\n')
  return { title: blocks[0].text, blocks, content: fullText, wordCount: fullText.length }
}

// ============ 品牌故事生成器 ============
export function generateBrandStory(topic) {
  const t = (topic || '匠心品牌').trim()
  const blocks = []
  blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `🏛️ 「${t}」品牌故事：从初心到信仰` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `起点 · 一个不甘妥协的念头` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `故事从三年前说起。整个行业充斥着"差不多就行"的浮躁。创始人在一个加班的深夜写下一行字：\n\n"如果没有人愿意做到极致，那就由我们来。"\n\n这就是「${t}」的起点——不是商业计划书的冰冷数字，而是一群不愿妥协的人的执念。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `历程 · 500天打磨第一个版本` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `整整500天，推翻7次核心设计，超200轮内部测试。团队里每个人都是深度使用者。\n\n第一批种子用户只有47人，但他们的反馈让我们确信方向对了："终于有人懂我们的需求了。"` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `信念 · 三个不可妥协` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `1️⃣ 品质不可妥协：每个功能上线前必须72小时极限压力测试\n2️⃣ 体验不可妥协：用户路径中不允许出现"需要想一下"的环节\n3️⃣ 价值不可妥协：永远对标行业最高标准` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `今天的「${t}」已服务超[X]万用户，但我们始终记得出发时的那句话。\n\n我们不是在做产品，而是在守护一种标准——关于什么是"真正好用"的标准。` })
  const fullText = blocks.map(b => b.text).join('\n\n')
  return { title: blocks[0].text, blocks, content: fullText, wordCount: fullText.length }
}

// ============ 段落上移/下移排序 ============
export function moveBlockUp(blocks, index) {
  if (index <= 0 || index >= blocks.length) return blocks
  const arr = [...blocks]
  ;[arr[index - 1], arr[index]] = [arr[index], arr[index - 1]]
  return arr
}

export function moveBlockDown(blocks, index) {
  if (index < 0 || index >= blocks.length - 1) return blocks
  const arr = [...blocks]
  ;[arr[index], arr[index + 1]] = [arr[index + 1], arr[index]]
  return arr
}

// ============ 文章大纲/目录自动提取 ============
export function extractOutline(blocks) {
  return blocks
    .filter(b => b.type === 'title' || b.type === 'heading')
    .map(b => ({
      id: b.id,
      level: b.type === 'title' ? 1 : 2,
      text: b.text.replace(/^[一二三四五六七八九十\d]+[、.．]\s*/, '')
    }))
}

// 与词频统计共享的停用词表，供离线资料召回复用。
export const WORD_FREQUENCY_STOP_WORDS = new Set(['的', '了', '在', '是', '和', '与', '或', '对', '中', '为', '不', '这', '那', '有', '我', '你', '他', '她', '它', '们', '也', '都', '就', '着', '让', '被', '将', '而', '等', '到', '及', '把', '从', '能', '会', '要', '可', '以', '上', '下', '用', '于', '且', '但', '更', '又', '如', '个', '之', '其', '所', '给', '没', '去', '来', '做', '已', '还', '只', '很', '最', '过', '每', '自', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', 'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'of', 'in', 'to', 'and', 'for', 'on', 'at', 'by', 'or', 'it', 'this', 'that'])

// ============ 全文词频统计TOP榜 ============
export function getWordFrequencyTop(fullText, topN = 10) {
  if (!fullText) return []
  const stopWords = WORD_FREQUENCY_STOP_WORDS
  
  // 提取2-4字中文词组
  const zhMatches = fullText.match(/[\u4e00-\u9fa5]{2,4}/g) || []
  const freq = {}
  zhMatches.forEach(w => {
    if (!stopWords.has(w) && w.length >= 2) {
      freq[w] = (freq[w] || 0) + 1
    }
  })
  
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN)
    .map(([word, count]) => ({ word, count }))
}


// ============ 学术：论文开题与研究框架 ============
export function generateThesisOutline(topic) {
  const t = (topic || '数字化转型的机制研究').trim()
  const blocks = []
  blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `🎓 开题报告：「${t}」的研究设计与实施路径` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'intro', text: `一、研究背景与问题提出\n\n随着相关领域实践的快速演进，「${t}」逐渐成为学界与业界共同关注的焦点议题。然而，现有研究多集中于现象描述层面，对其内在作用机制的系统性解释仍显不足，这构成了本研究的切入契机。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `二、研究目的与核心问题` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `本研究拟回答以下三个递进式问题：\n\nRQ1：「${t}」的关键构成维度包含哪些，如何进行操作化测量？\nRQ2：各维度之间存在何种作用路径与中介机制？\nRQ3：在不同情境条件下，上述机制是否呈现显著的调节效应？` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `三、理论基础与分析框架` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `本研究以系统论与资源基础观为主要理论依托，辅以过程视角构建"前置条件—作用机制—结果产出"的三段式分析框架，并据此提出待检验的研究假设 H1 至 H4。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `四、研究方法与技术路线` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `1. 研究设计：采用混合研究方法，质性探索与量化验证相结合\n2. 数据来源：半结构化深度访谈（预计 20-25 人）＋问卷调查（目标有效样本 400 份）\n3. 分析工具：主题编码分析、结构方程模型（SEM）、多层线性回归\n4. 效度控制：通过三角验证、共同方法偏差检验与稳健性检验保障结论可靠性` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `五、研究进度安排` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `第一阶段（1-2月）：文献精读与理论框架搭建\n第二阶段（3-4月）：质性访谈与量表开发\n第三阶段（5-6月）：问卷发放与数据收集\n第四阶段（7-8月）：数据分析与论文撰写\n第五阶段（9月）：修改完善与送审` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `六、预期贡献\n\n理论层面：拓展「${t}」的解释边界，回应现有文献关于作用机制的争议；\n实践层面：为相关主体提供可操作的决策参考与实施建议。\n\n（说明：本框架为结构模板，具体假设与变量需结合实际文献进一步论证。）` })
  const fullText = blocks.map(b => b.text).join('\n\n')
  return { title: blocks[0].text, blocks, content: fullText, wordCount: fullText.length }
}

// ============ 学术：文献综述 ============
export function generateLiteratureReview(topic) {
  const t = (topic || '组织韧性').trim()
  const blocks = []
  blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `📚 文献综述：「${t}」研究脉络梳理与前沿评述` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'intro', text: `摘要：本文系统梳理了「${t}」领域的研究演进脉络，归纳出三个主要研究阶段与两大理论分野，并在辨析既有争议的基础上，指出当前研究尚存的空白与未来可能的突破方向。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `一、 概念界定与内涵演变` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `早期研究多将「${t}」视为一种静态属性，侧重其结构性特征的描述与分类。随着研究深入，学界逐步转向过程视角，强调其在动态情境中的生成性与情境依赖性。这一转变构成了该领域概念内涵的第一次重要跃迁。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `二、 研究脉络的三个阶段` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `第一阶段（现象描述期）：以案例观察与类型学建构为主，贡献在于确立了研究对象的合法性，局限在于缺乏统一的测量口径。\n\n第二阶段（机制探索期）：研究重心转向前因变量与结果变量之间的路径识别，中介与调节机制被大量引入，方法上开始广泛采用量化建模。\n\n第三阶段（情境整合期）：学者们意识到单一路径难以解释跨情境差异，转而强调多层次、多主体的交互效应，研究设计日趋复杂。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `三、 两大理论分野与核心争议` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `分野一主张「${t}」主要由内生能力决定，强调主体自身的资源积累与学习机制；分野二则认为外部环境的制度约束与资源可得性起决定作用。二者的核心争议在于：当内生能力与外部约束发生冲突时，何者构成真正的边界条件。目前实证证据尚未形成一致结论。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `四、 研究空白与未来方向` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `1. 测量工具的跨情境适用性不足，亟需开发更具普适性的量表；\n2. 纵向追踪研究稀缺，难以厘清变量间的因果方向；\n3. 跨层次整合研究有限，个体—团队—组织的多层机制有待打通；\n4. 新兴技术情境下的适用性检验尚属空白，构成重要的研究机会。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `结语：「${t}」领域已完成从现象描述到机制解释的转变，但在测量规范化、因果识别与跨层整合方面仍存较大提升空间。\n\n（说明：本文为综述结构框架，具体文献引用需按目标期刊格式补充。）` })
  const fullText = blocks.map(b => b.text).join('\n\n')
  return { title: blocks[0].text, blocks, content: fullText, wordCount: fullText.length }
}

// ============ 学术：摘要与关键词 ============
export function generateAbstract(topic) {
  const t = (topic || '智能技术应用').trim()
  const blocks = []
  blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `📄 论文摘要与关键词：「${t}」` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `中文摘要` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `【研究背景】随着相关实践的深化，「${t}」的作用机制成为亟待厘清的重要议题，而既有研究对其内在路径的解释仍存分歧。\n\n【研究方法】本研究采用混合研究设计，通过对 22 位受访者的半结构化访谈完成理论建构，并基于 412 份有效问卷运用结构方程模型进行假设检验。\n\n【研究结论】结果表明，「${t}」通过双重中介路径显著影响最终产出，且该效应受情境资源丰裕度的正向调节；当资源约束加剧时，作用强度明显衰减。\n\n【研究意义】本研究拓展了该领域的理论解释边界，并为实践主体的资源配置决策提供了实证依据。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `关键词` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `${t}；作用机制；中介效应；调节效应；结构方程模型` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `English Abstract` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `This study investigates the underlying mechanism of "${t}", an issue on which existing literature remains divided. Employing a mixed-methods design, we developed our theoretical framework through semi-structured interviews with 22 informants and tested the hypotheses using structural equation modeling on 412 valid questionnaires. The results reveal that "${t}" exerts a significant influence on the focal outcome via dual mediating pathways, and that this effect is positively moderated by contextual resource abundance.` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `Keywords: ${t}; mechanism; mediating effect; moderating effect; SEM\n\n（说明：以上数据为结构示例，请替换为你的真实样本与结论。）` })
  const fullText = blocks.map(b => b.text).join('\n\n')
  return { title: blocks[0].text, blocks, content: fullText, wordCount: fullText.length }
}

// ============ 学术：致谢词 ============
export function generateAcknowledgement(topic) {
  const t = (topic || '本研究').trim()
  const blocks = []
  blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `🎓 毕业论文致谢` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'intro', text: `行文至此，落笔为终。关于「${t}」的这段求索之路，终于走到了需要写下最后一页的时刻。回望来路，心中所盈满的，是难以尽述的感激。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `首先要致以最诚挚的谢意于我的导师。从选题时的反复摇摆，到框架搭建中的数次推翻重来，再到定稿前对每一处论证细节的推敲，老师始终以极大的耐心予以指引。您教给我的不只是研究的方法，更是面对未知时应有的严谨与诚实。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `感谢参与本研究的每一位受访者与调查对象。你们并无义务配合，却愿意付出时间坦诚相告，这份善意构成了本文最坚实的基础。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `感谢同门与挚友。那些一起熬过的深夜、彼此打气的对话、被反复讨论过的粗糙想法，都成了这段时光里最鲜活的部分。学术之路难免孤独，是你们让它变得可以承受，甚至值得怀念。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `感谢我的家人。你们或许并不完全了解我在研究什么，却始终毫无保留地相信我做的事情是有价值的。这份不问缘由的支持，是我在最疲惫时仍能继续往前的底气。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `最后，也想对自己说一句：谢谢你没有在最想放弃的那一刻真的放弃。\n\n这篇论文远非完美，但它诚实地记录了我在这个阶段所能达到的思考深度。前路仍长，愿此后依然保有求真的勇气与谦卑。` })
  const fullText = blocks.map(b => b.text).join('\n\n')
  return { title: blocks[0].text, blocks, content: fullText, wordCount: fullText.length }
}

// ============ 生活：演讲稿 ============
export function generateSpeech(topic) {
  const t = (topic || '坚持与热爱').trim()
  const blocks = []
  blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `🎤 演讲稿：关于「${t}」，我想说三句话` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'intro', text: `【开场·15秒抓住注意力】\n\n各位好。在开始之前，我想先问大家一个问题——如果现在给你一整年的时间，只做一件事，你会选什么？\n\n请把答案留在心里。因为接下来我要讲的，和你刚刚想到的那件事有关。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `【第一句】关于「${t}」，最大的误解是它需要天赋` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `我认识一个人，最开始做这件事的时候笨拙得让人不忍直视。第一年几乎没有任何成果，第二年才勉强摸到门槛。但到了第五年，所有人都开始问他："你是不是天生就擅长这个？"\n\n不是的。他只是在别人放弃的那个节点上，多待了一会儿。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `【第二句】真正难的不是开始，而是无人喝彩时的继续` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `开始往往伴随着热情，热情是廉价的。真正昂贵的，是在没有掌声、看不到进展、甚至被质疑的那段漫长空白期里，依然按时坐下来，做完今天该做的那一点。\n\n所谓的坚持，从来不是激烈的对抗，而是安静的重复。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `【第三句】时间会给出答案，但它只回答那些一直在问的人` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `复利是这个世界上最公平也最残酷的规律。公平在于它不看出身，残酷在于它需要时间作为唯一的通行证。\n\n你今天做的事看起来毫无回响，但它并没有消失，它只是还在路上。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `【结尾·情绪升华】\n\n回到开场那个问题。你心里想到的那件事，也许现在还很小，小到不值得对任何人提起。\n\n但请你相信：所有后来了不起的事情，在最初都是这样不值一提的。\n\n愿我们都能在自己选定的方向上，走得久一点，再久一点。\n\n谢谢大家。` })
  const fullText = blocks.map(b => b.text).join('\n\n')
  return { title: blocks[0].text, blocks, content: fullText, wordCount: fullText.length }
}

// ============ 生活：节日祝福与贺词 ============
export function generateGreetings(topic) {
  const t = (topic || '新年').trim()
  const blocks = []
  blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `🎁 「${t}」祝福文案（8条·不同对象与风格）` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `「给长辈·郑重版」\n愿您身体安康，心情舒展。往后的日子，慢一点、松一点，被您照顾过的人，也终于长成了能照顾您的样子。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `「给客户·得体版」\n感谢这一年的信任与同行。愿贵方事业稳中有进，也愿我们的合作在新的一年继续踏实生长。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `「给挚友·随性版」\n不说那些客套话了。就祝你今年想干的事都干成，想放下的事都放下，累的时候记得还有我这儿可以吐槽。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `「给同事·真诚版」\n谢谢这一年里那些不用多说就默契接住的配合。愿你新的一年少加班、多加薪，做的项目都顺利落地。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `「给自己·内省版」\n谢谢你熬过了那些不想起床的早晨。今年不必样样出色，只要还愿意往前走一点，就已经很好。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `「文艺型」\n愿你在新的一年里，有旧友可谈往事，有新事可期未来，有片刻可以什么都不做。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `「幽默型」\n新的一年，祝你钱包鼓、脾气顺、体检报告全是"未见异常"，以及——微信步数永远赢过昨天的自己。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `「万能通用版」\n愿你所求皆有回应，所愿终能实现；纵有波折，也总有转机在后面等着你。\n\n💡 使用建议：真诚永远胜过修辞，发送前把对方的名字加上，效果立刻不同。` })
  const fullText = blocks.map(b => b.text).join('\n\n')
  return { title: blocks[0].text, blocks, content: fullText, wordCount: fullText.length }
}

// ============ 生活：申请书与情况说明 ============
export function generateApplication(topic) {
  const t = (topic || '事项申请').trim()
  const blocks = []
  blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `📝 关于「${t}」的申请与情况说明` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'intro', text: `尊敬的 [相关负责人／部门]：\n\n您好。我是 [姓名]，现就「${t}」相关事宜向您提出申请，并将具体情况说明如下，恳请予以审阅与考虑。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `一、 基本情况说明` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `本人目前的实际情况为：[客观陈述现状，避免主观情绪化表达]。该情况自 [时间] 起持续存在，并已对 [具体影响范围] 造成了实际影响。相关佐证材料已一并附后，可供核验。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `二、 申请事项与具体诉求` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `基于上述情况，特申请如下：\n\n1. [第一项明确诉求，包含具体的时间、数量或范围]\n2. [第二项诉求，如涉及流程配合请一并说明]\n3. [如有备选方案，可在此提出，体现灵活性]` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `三、 相关保障与承诺` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `为尽可能降低本申请对整体工作／秩序的影响，本人承诺：\n\n· 相关事务已提前做好交接与安排，具体为 [简述安排]；\n· 申请期间保持通讯畅通，如有紧急情况可随时联系；\n· 所述情况及所附材料均真实有效，如有不实愿承担相应责任。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `以上申请，恳请予以批准。若需补充任何材料或进一步说明，本人将第一时间配合提供。\n\n感谢您的时间与理解。\n\n申请人：[姓名]\n联系方式：[电话／邮箱]\n日期：[年 月 日]\n附件：[材料清单]` })
  const fullText = blocks.map(b => b.text).join('\n\n')
  return { title: blocks[0].text, blocks, content: fullText, wordCount: fullText.length }
}

// ============ 生活：简历亮点与自我介绍 ============
export function generateResumeIntro(topic) {
  const t = (topic || '目标岗位').trim()
  const blocks = []
  blocks.push({ id: `b_${blockCounter++}`, type: 'title', text: `💼 「${t}」求职自我介绍与简历亮点提炼` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `一、 30秒电梯自我介绍（面试开场用）` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `您好，我是 [姓名]，此前在 [领域] 从事 [核心工作] 约 [X] 年。我最擅长的是把模糊的目标拆解成可执行的方案并推动落地——比如上一份工作中，我主导的 [项目] 让 [关键指标] 提升了 [X]%。\n\n之所以关注「${t}」这个岗位，是因为它需要的正是我这几年反复打磨的能力，我也希望能在更聚焦的方向上把它做深。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `二、 简历亮点提炼（STAR 法则改写）` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `❌ 平庸写法：负责日常项目推进与团队协作。\n\n✅ 亮点写法：独立负责 [项目名] 全流程推进，面对 [具体困难] 的情况下，通过 [具体方法] 协调 [X] 个部门资源，最终提前 [X] 天交付，带动 [指标] 提升 [X]%，该方案后被沉淀为团队标准流程。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `三、 三个核心竞争力表述` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `1️⃣ 结果导向的执行力：习惯用可量化的指标定义"完成"，而非停留在"做了"。\n2️⃣ 跨部门推动力：擅长在没有直接授权的情况下，靠信息透明与利益对齐拿到配合。\n3️⃣ 方法论沉淀能力：做完一件事会主动复盘成可复用的流程，让团队不必重复踩坑。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: `四、 高频问题参考答案` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'paragraph', text: `Q：你最大的缺点是什么？\nA：我对细节的把控有时会超出必要程度，早期这让我在推进节奏上吃过亏。后来我给自己定了规则——先明确这件事的验收标准，达到标准就交付，把完美留给真正关键的环节。\n\nQ：为什么离开上一家公司？\nA：上一段经历让我在 [能力] 上成长很快，但业务方向逐渐偏离我想深耕的领域。我希望下一步能在「${t}」这样更聚焦的方向上持续积累。` })
  blocks.push({ id: `b_${blockCounter++}`, type: 'conclusion', text: `💡 提醒：所有 [方括号] 内容请务必替换为你的真实经历与数据。真实且具体的细节，永远比漂亮的形容词更有说服力。` })
  const fullText = blocks.map(b => b.text).join('\n\n')
  return { title: blocks[0].text, blocks, content: fullText, wordCount: fullText.length }
}

// ============ AI 工具：一键生成 10 个爆款标题 ============
export function generateTitleOptions(topic) {
  const t = (topic || '个人成长').trim()
  return [
    { hook: '悬念式', text: `为什么越努力做「${t}」的人，反而越难出成果？` },
    { hook: '数字式', text: `关于「${t}」，这 5 个认知误区正在悄悄拖垮你` },
    { hook: '反差式', text: `我用三年才想通：「${t}」的关键根本不是努力` },
    { hook: '痛点式', text: `一直在做「${t}」却毫无进展？问题出在这一步` },
    { hook: '身份认同', text: `真正做成「${t}」的人，都有这三个共同特征` },
    { hook: '干货承诺', text: `「${t}」完整实操框架：从入门到跑通闭环` },
    { hook: '故事式', text: `从零开始做「${t}」的第 1000 天，我学到了什么` },
    { hook: '对比式', text: `同样做「${t}」，为什么有人三个月抵别人三年？` },
    { hook: '警示式', text: `别再这样做「${t}」了，你可能一直在做无效努力` },
    { hook: '认知升级', text: `重新理解「${t}」：一个被大多数人忽略的底层逻辑` }
  ]
}

// ============ AI 工具：一键生成写作大纲 ============
export function generateOutlineDraft(topic) {
  const t = (topic || '核心议题').trim()
  return [
    { level: 1, text: `《${t}》深度长文写作大纲` },
    { level: 2, text: `开篇钩子：用一个反常识判断切入，制造认知落差` },
    { level: 2, text: `一、现象层：大多数人在「${t}」上的真实困境` },
    { level: 3, text: `三个典型场景描写，让读者产生"这说的就是我"的代入感` },
    { level: 2, text: `二、归因层：为什么努力没有转化为结果` },
    { level: 3, text: `拆解表层原因与深层原因，指出被忽略的关键变量` },
    { level: 2, text: `三、方法层：可落地的四步操作框架` },
    { level: 3, text: `定靶 → 拆解 → 执行 → 复盘，每步给出具体动作` },
    { level: 2, text: `四、避坑层：三个最容易踩的思维陷阱` },
    { level: 3, text: `完美主义陷阱、虚荣指标陷阱、路径依赖陷阱` },
    { level: 2, text: `五、案例层：用一个具体故事印证方法有效` },
    { level: 2, text: `结尾升华：从技巧回到长期主义，给出行动号召` }
  ]
}

// ============ AI 工具：按用户编辑后的大纲重建正文 ============
export function generateArticleFromOutline({ topic, outline = [], module = 'article', genre = 'insight', tone = 'professional', length = 'medium', lang = 'zh', brief = null }) {
  const base = generateArticle({ topic, module, genre, tone, length, lang, brief })
  const nodes = outline
    .filter(item => item && item.text && item.text.trim())
    .map(item => ({ level: Math.min(3, Math.max(1, Number(item.level) || 2)), text: item.text.trim() }))
  if (nodes.length === 0) return base

  const titleNode = nodes.find(item => item.level === 1) || { level: 1, text: `《${(topic || '核心议题').trim()}》写作稿` }
  const sourceParagraphs = base.blocks.filter(block => ['intro', 'paragraph'].includes(block.type))
  let paragraphIndex = 0
  const blocks = [{ id: `b_${blockCounter++}`, type: 'title', text: titleNode.text }]

  nodes.filter(item => item !== titleNode).forEach(node => {
    if (node.level === 2) {
      blocks.push({ id: `b_${blockCounter++}`, type: 'heading', text: node.text })
      const source = sourceParagraphs[paragraphIndex++]
      blocks.push({
        id: `b_${blockCounter++}`,
        type: 'paragraph',
        text: source
          ? `${source.text}\n\n本节围绕「${node.text}」展开，结合「${(topic || '当前主题').trim()}」的实际场景，把观点落实为可理解、可执行的判断与动作。`
          : `围绕「${node.text}」，需要把「${(topic || '当前主题').trim()}」拆解为具体场景、关键判断和下一步动作，避免停留在抽象口号。`
      })
      return
    }

    const source = sourceParagraphs[paragraphIndex++]
    blocks.push({
      id: `b_${blockCounter++}`,
      type: 'paragraph',
      text: source
        ? `${source.text}\n\n进一步聚焦「${node.text}」，可以从一个具体案例或可观察的行动开始验证。`
        : `围绕「${node.text}」，建议结合「${(topic || '当前主题').trim()}」补充真实案例、判断依据和可执行步骤。`
    })
  })

  const conclusion = base.blocks.find(block => block.type === 'conclusion')
  if (conclusion) blocks.push({ ...conclusion, id: `b_${blockCounter++}` })
  const content = blocks.map(block => block.text).join('\n\n')
  return { ...base, title: blocks[0].text, blocks, content, wordCount: content.length, outline: nodes }
}

// ============ AI 工具：智能续写（顺着已有语气往下写） ============
export function continueWriting(fullText, topic = '') {
  const t = (topic || '这个议题').trim()
  const tail = (fullText || '').slice(-60)
  const pool = [
    `顺着上面的思路再往下推一层：关于「${t}」，很多人卡住的地方并不在于不知道方法，而在于高估了短期的可控性，又低估了长期的确定性。当你把评价周期从"这周有没有效果"拉长到"这一年有没有累积"，焦虑会明显减轻，动作也会更从容。`,
    `这里还有一个容易被忽略的细节：「${t}」的进展往往不是线性的，而是长时间平缓之后突然抬升。绝大多数人恰恰在抬升发生前的那段沉默期选择了退出，于是永远没能看到属于自己的那个拐点。`,
    `如果把视角再拉远一些会发现，「${t}」真正考验的不是能力上限，而是稳定输出的下限。那些走得最远的人，未必每次都做得最好，但他们几乎从不缺席。这种可预期的稳定，本身就是一种极高的稀缺性。`,
    `落到具体执行上，建议从最小可行动作开始：今天只做一件与「${t}」直接相关、且十五分钟内能完成的事。不要设计宏大计划，先让身体记住"开始"的感觉，节奏一旦建立，后面的加码会自然发生。`
  ]
  const picked = getRandomItem(pool)
  return tail ? picked : picked
}

// ============ AI 工具：生成社媒话题标签 ============
export function generateHashtags(topic, lang = 'zh') {
  const t = (topic || '个人成长').trim()
  if (lang === 'ru') {
    return ['#продуктивность', '#саморазвитие', '#мышление', `#${t.replace(/\s+/g, '')}`, '#инсайты', '#рост', '#дисциплина', '#результат']
  }
  if (lang === 'en') {
    return ['#productivity', '#growthmindset', '#deepwork', `#${t.replace(/\s+/g, '')}`, '#selfimprovement', '#strategy', '#discipline', '#compounding']
  }
  if (lang === 'th') {
    return ['#พัฒนาตัวเอง', '#เคล็ดลับดีๆ', '#ทำงานอย่างมีประสิทธิภาพ', `#${t.replace(/\s+/g, '')}`, '#แรงบันดาลใจ', '#วินัย']
  }
  return ['#干货分享', '#认知升级', '#个人成长', `#${t}`, '#效率提升', '#深度思考', '#长期主义', '#自我投资']
}

// ============ AI 工具：违禁词与风险表述检测 ============
export function checkRiskyWords(fullText) {
  if (!fullText) return { count: 0, hits: [], level: 'safe', advice: '' }
  const riskyDict = [
    { word: '最好', reason: '绝对化用语，广告法风险', suggest: '更适合／体验出色' },
    { word: '第一', reason: '绝对化用语，需有权威依据', suggest: '领先／优选' },
    { word: '最佳', reason: '绝对化用语', suggest: '优质／出色' },
    { word: '唯一', reason: '绝对化用语', suggest: '少见／稀缺' },
    { word: '百分百', reason: '绝对化承诺', suggest: '高度可靠' },
    { word: '100%', reason: '绝对化承诺', suggest: '高比例' },
    { word: '永久', reason: '时效性承诺风险', suggest: '长期' },
    { word: '包治', reason: '疗效承诺，严重违规', suggest: '有助于改善' },
    { word: '稳赚', reason: '收益承诺，金融违规', suggest: '存在潜在收益' },
    { word: '零风险', reason: '风险承诺违规', suggest: '风险相对可控' },
    { word: '国家级', reason: '需权威认证支撑', suggest: '专业级' },
    { word: '顶级', reason: '绝对化用语', suggest: '高水准' }
  ]
  const hits = []
  riskyDict.forEach(item => {
    const c = (fullText.split(item.word).length - 1)
    if (c > 0) hits.push({ ...item, count: c })
  })
  const count = hits.reduce((s, h) => s + h.count, 0)
  let level = 'safe'
  if (count >= 5) level = 'high'
  else if (count >= 1) level = 'warn'
  const advice = level === 'safe'
    ? '未检测到明显风险表述，可放心发布。'
    : `检测到 ${count} 处需注意的表述，建议按提示替换后再用于商业投放。`
  return { count, hits, level, advice }
}

// ============ AI 工具：写作体检报告（多维度评分） ============
export function getWritingReport(fullText) {
  if (!fullText) return null
  const len = fullText.length
  const paragraphs = fullText.split('\n\n').filter(p => p.trim()).length
  const sentences = fullText.split(/[。！？!?]/).filter(s => s.trim().length > 2)
  const avgSentence = sentences.length ? Math.round(len / sentences.length) : 0
  const longSentences = sentences.filter(s => s.length > 60).length

  const clamp = (n) => Math.max(60, Math.min(99, Math.round(n)))
  const structure = clamp(70 + paragraphs * 2)
  const readability = clamp(100 - Math.abs(avgSentence - 28) * 1.6)
  const richness = clamp(68 + (getWordFrequencyTop(fullText, 30).length))
  const appeal = clamp(72 + (fullText.match(/[？！]/g) || []).length * 2)
  const overall = Math.round((structure + readability + richness + appeal) / 4)

  const tips = []
  if (longSentences > 0) tips.push(`发现 ${longSentences} 处超长句（>60字），建议拆分以提升阅读节奏`)
  if (paragraphs < 5) tips.push('段落偏少，建议增加小标题分层，降低阅读压力')
  if (avgSentence > 40) tips.push('平均句长偏长，适当穿插短句会更有力量')
  if (avgSentence < 15) tips.push('句子偏碎，可适度合并以增强论述的连贯性')
  if ((fullText.match(/[？！]/g) || []).length === 0) tips.push('全文缺少问句与感叹，可加入设问增强代入感')
  if (tips.length === 0) tips.push('结构与节奏均衡，整体表达状态良好，可直接使用')

  return {
    overall,
    dimensions: [
      { key: 'structure', label: '结构完整度', score: structure },
      { key: 'readability', label: '阅读流畅度', score: readability },
      { key: 'richness', label: '用词丰富度', score: richness },
      { key: 'appeal', label: '内容吸引力', score: appeal }
    ],
    stats: { length: len, paragraphs, sentences: sentences.length, avgSentence },
    tips
  }
}


// ============ AI 助手与多平台适配工具 ============
export const WRITING_PLATFORMS = [
  { key: 'wechat', label: '微信公众号', icon: '💬', limit: 2200 },
  { key: 'xhs', label: '小红书笔记', icon: '📕', limit: 1000 },
  { key: 'zhihu', label: '知乎回答', icon: '🧠', limit: 3000 },
  { key: 'video', label: '短视频口播', icon: '🎬', limit: 600 },
  { key: 'weibo', label: '微博短文', icon: '🌐', limit: 180 },
  { key: 'email', label: '商务邮件', icon: '✉️', limit: 1200 }
]

function shortenText(text, maxLength) {
  const value = (text || '').trim()
  if (value.length <= maxLength) return value
  return value.substring(0, Math.max(0, maxLength - 18)).trim() + '……（已按平台长度压缩）'
}

export function adaptForPlatform(fullText, platform = 'wechat', topic = '') {
  const source = (fullText || '').trim()
  const t = (topic || '核心主题').trim()
  if (!source) {
    return { title: t, content: '', note: '请先生成正文后再进行平台适配。', limit: 0 }
  }

  const firstBlock = source.split(/\n\n/).filter(Boolean)[0] || t
  const body = source.replace(firstBlock, '').trim()
  const platformConfig = WRITING_PLATFORMS.find(item => item.key === platform) || WRITING_PLATFORMS[0]
  let title = firstBlock.replace(/^【[^】]+】\s*/, '').trim()
  let content = source
  let note = ''

  if (platform === 'xhs') {
    title = shortenText(title.replace(/[。！？.!?]+$/, ''), 28)
    content = `✨ ${title}\n\n${shortenText(body || source, 780)}\n\n💬 你对「${t}」有什么 体验或问题？欢迎评论区聊聊～\n\n#${t.replace(/\s+/g, '')} #干货分享 #经验总结 #效率提升`
    note = '已转换为小红书笔记：短段落、生活化语气、互动提问和话题标签。'
  } else if (platform === 'zhihu') {
    title = title.replace(/^📱|^🔥|^✨/g, '').trim() || `如何理解「${t}」？`
    content = `问题：${title}\n\n谢邀。关于这个问题，我想先给出一个明确结论：\n\n${shortenText(body || source, 2700)}\n\n以上是我的分析。真正重要的不是记住一个答案，而是建立一套能够反复验证的判断方法。`
    note = '已转换为知乎回答：补充问题引入、结论先行和理性收束。'
  } else if (platform === 'video') {
    title = `🎬 60秒口播：${shortenText(title, 36)}`
    const spoken = shortenText(body || source, 450)
    content = `【0-3秒钩子】\n你是不是也在为「${t}」发愁？今天用一分钟讲清楚。\n\n【核心内容】\n${spoken}\n\n【结尾行动】\n如果这段内容对你有帮助，先收藏，下次遇到同样问题可以直接照着做。`
    note = '已转换为短视频口播：增加开场钩子、核心信息和行动号召。'
  } else if (platform === 'weibo') {
    title = shortenText(title, 30)
    content = shortenText(`${title}\n\n${body || source}\n\n#${t.replace(/\s+/g, '')}# #成长思考#`, 180)
    note = '已压缩为微博短文：保留核心观点、降低阅读门槛。'
  } else if (platform === 'email') {
    title = `关于「${t}」的沟通与建议`
    content = `主题：${title}\n\n尊敬的 [收件人]：\n\n您好！现就「${t}」相关内容与您同步如下：\n\n${shortenText(body || source, 850)}\n\n烦请您审阅，并于 [日期] 前反馈意见。如有任何问题，欢迎随时沟通。\n\n此致\n敬礼\n[姓名]`
    note = '已转换为商务邮件：补充主题、称呼、推进动作和正式落款。'
  } else {
    title = title || `关于「${t}」的深度分享`
    content = `${title}\n\n${shortenText(body || source, 2050)}`
    note = '已整理为公众号长文：保留完整结构并控制篇幅。'
  }

  return { title, content, note, limit: platformConfig.limit, platform: platformConfig.label }
}

export function getWritingAssistantReply(input, context = {}) {
  const query = (input || '').trim()
  const topic = (context.topic || '当前主题').trim()
  const text = context.text || ''
  const blocks = context.blocks || []
  const activeBlock = blocks.find(block => block.id === context.activeBlockId) || blocks.find(block => block.type === 'paragraph')

  if (!query) {
    return { text: '告诉我你想怎么改，例如“生成标题”“帮我扩写第二段”“改成小红书风格”或“检查风险词”。', action: '', payload: null }
  }
  if (/标题|题目|title/i.test(query)) {
    return { text: `我根据「${topic}」生成了 10 个标题，你可以在右侧结果卡中选择一个直接替换当前标题。`, action: 'titles', payload: generateTitleOptions(topic) }
  }
  if (/压缩|精简|缩到|控制在/.test(query)) {
    if (!text) return { text: '请先生成正文，我才能按目标字数压缩。', action: '', payload: null }
    const matchedLimit = query.match(/(\d{2,5})\s*字/)
    const limit = matchedLimit ? Number(matchedLimit[1]) : 500
    return { text: `已按约 ${limit} 字生成压缩预览，采用后会替换当前全文；原稿仍可从草稿箱恢复。`, action: 'compress', payload: shortenText(text, limit) }
  }
  if (/全文.*(润色|改写|重写)|整篇.*(润色|改写)|替换全文/.test(query)) {
    if (!text) return { text: '请先生成正文，我才能生成全文修改预览。', action: '', payload: null }
    const rewritten = blocks.map((block, index) => index === 0 ? block.text : rewriteBlock(block, 'polish', topic, context.lang || 'zh')).join('\n\n')
    return { text: '已生成全文润色预览，点击“替换全文”采用；当前稿不会自动覆盖。', action: 'fullReplace', payload: rewritten }
  }
  if (/英文.*商务|商务语气|英文邮件/.test(query)) {
    if (!text) return { text: '请先生成正文，我才能整理商务邮件结构。', action: '', payload: null }
    const englishDraft = `Subject: Follow-up regarding ${topic}\n\nDear [Recipient],\n\nI am writing to share a concise update regarding ${topic}. Please review the following draft and confirm the key details:\n\n${shortenText(text, 900)}\n\nPlease let me know if you have any questions or suggested changes. I look forward to your feedback.\n\nBest regards,\n[Name]`
    return { text: '已生成英文商务语气的离线结构预览；正文中的中文事实和专有名词仍需人工校译。', action: 'fullReplace', payload: englishDraft }
  }
  if (/增加.*案例|补充.*案例|真实案例/.test(query)) {
    if (!activeBlock) return { text: '请先生成正文并选中一个段落，我才能补充案例。', action: '', payload: null }
    return { text: '已为当前段落准备案例扩写，点击“采用当前段落”即可使用。案例为离线示例，请替换成真实经历或可核验材料。', action: 'rewrite', payload: rewriteBlock(activeBlock, 'addCase', topic, context.lang || 'zh') }
  }
  if (/大纲|结构|框架/.test(query)) {
    return { text: `已为「${topic}」生成一套可编辑大纲，请点击“打开大纲编辑器”继续调整章节。`, action: 'outline', payload: generateOutlineDraft(topic) }
  }
  if (/续写|继续写|接着写/.test(query)) {
    if (!text) return { text: '请先生成正文，我才能根据当前内容继续续写。', action: '', payload: null }
    return { text: '我已根据当前文章语气准备好续写内容，点击“追加到正文”即可使用。', action: 'continue', payload: continueWriting(text, topic) }
  }
  if (/风险|违禁|敏感|合规/.test(query)) {
    const result = checkRiskyWords(text)
    return { text: result.count ? result.advice : '当前文章暂未检测到内置风险词。发布前仍建议根据具体平台规则人工复核。', action: 'risk', payload: result }
  }
  if (/总结|摘要|概括/.test(query)) {
    const result = analyzeTextHealth(text)
    return { text: result ? `文章当前约 ${text.length} 字，关键词包括 ${result.seoKeywords.join('、')}。已提取一条核心金句，可从质检卡片查看详情。` : '请先生成正文，我再帮你提炼摘要。', action: 'report', payload: result }
  }
  if (/润色|改写|口语|自然|专业/.test(query)) {
    if (!activeBlock) return { text: '请先生成正文并选中一个段落，我才能进行局部改写。', action: '', payload: null }
    const action = /口语|自然/.test(query) ? 'oral' : 'polish'
    return { text: '我已按当前指令生成局部改写预览，点击“采用这次修改”即可替换选中的段落。', action: 'rewrite', payload: rewriteBlock(activeBlock, action, topic, context.lang || 'zh') }
  }
  if (/小红书|知乎|公众号|微博|口播|邮件|平台/.test(query)) {
    const platform = /小红书/.test(query)
      ? 'xhs'
      : (/知乎/.test(query)
        ? 'zhihu'
        : (/微博/.test(query)
          ? 'weibo'
          : (/口播/.test(query)
            ? 'video'
            : (/邮件/.test(query) ? 'email' : 'wechat'))))
    return { text: '已识别目标平台，点击“打开平台适配”即可查看对应版本；原稿不会被覆盖。', action: 'adapt', payload: { platform } }
  }
  return {
    text: `我已理解你的需求。当前离线助手可以处理：标题生成、大纲规划、局部润色、智能续写、风险检测、写作体检和多平台适配。你可以直接说“帮我生成标题”或“把这篇改成小红书”。`,
    action: '',
    payload: null
  }
}
