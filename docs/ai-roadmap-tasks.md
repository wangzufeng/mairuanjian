# FlowWrite AI 能力升级 · 任务拆分交接文档

本文件用于交接给后续执行方。目标是把当前"AI 工具集合"升级为"AI 创作代理"：用户表达目标，系统拆解、执行、检查、迭代。

---

## 0. 执行前必读

### 0.1 项目现状

| 项目 | 现状 |
| --- | --- |
| 主页面 | `pages/app/writer.vue`，约 5800 行，单文件承载全部 UI 与逻辑 |
| 生成引擎 | `common_th_user/article-generator.js`，约 1475 行，**纯离线规则与模板**，无任何模型调用 |
| 框架 | uni-app + Vue 3 `<script setup>`，样式为 `<style scoped>` + rpx |
| 状态管理 | 页面内 `ref` / `computed`，未使用 Pinia（虽已安装） |
| 持久化 | `uni.setStorageSync` / `uni.getStorageSync`，JSON 字符串 |
| 构建 | `npm run build:h5`（= `uni build`）；`npm run dev:h5` |
| Lint | **无** |
| 测试框架 | **无** |

### 0.2 能力边界（硬约束，不可违反）

当前引擎是离线规则引擎。以下红线必须守住：

- **不得**把关键词匹配、正则解析、模板拼接描述为"语义理解""AI 理解""向量检索"。
- **不得**出现"事实已验证""已核实"，除非用户手动标记。只能显示"待人工核验"。
- **不得**虚构联网能力：没有真实请求就不能显示"正在联网搜索""已检索 N 个来源"。
- **不得**把离线规则评分表述为"预测点击率""预测阅读量"。统一叫"离线规则评分"。
- 涉及模型调用时，界面必须显示当前模式（离线 / 联网 / 本地模型）与连接状态。
- API Key 只存本地（`uni.setStorageSync`），**不得**硬编码进代码库，**不得**提交到 git。
- 多语言文本（中/泰/俄/哈萨克/高棉/英）必须 UTF-8 完整保留，禁止写成 `?` 或 `�`。

### 0.3 验证方式（项目无 lint / 无测试）

按此优先级验证，**不要**为了"看起来验证过"反复空跑同一条失败命令：

1. 回读刚改的关键片段，确认逻辑、引用、多语言文案无误。
2. `grep` 符号闭环检查：模板事件是否都有对应函数；新增存储 key 是否读写成对；新对象是否写入 `workspaceId`。
3. 仅在任务目标本身是上线构建、或用户明确要求时，才跑 `npm run build:h5`。

### 0.4 已知失败命令（不要重试）

| 命令 | 结果 |
| --- | --- |
| `node --check common_th_user/article-generator.js` | exit 1，项目是 ESM，默认检查不适配 |
| `node --experimental-default-type=module --check ...` | exit 1，`bad option`，本机 Node 不支持该标志 |
| `git diff --check` / `--stat` | exit 1，输出仅 LF→CRLF 换行警告，**非真实错误**，可忽略 |

同一意图最多尝试 2 次。第 2 次仍失败就停下来报告完整报错，禁止换壳重试（改包装方式、套一层 PowerShell 取 `$LASTEXITCODE` 等都算同一次尝试的重复）。

### 0.5 现有可复用 API（`common_th_user/article-generator.js` 实际导出）

常量：
```
CREATION_MODULES  SUB_GENRES  ARTICLE_TONES  ARTICLE_LENGTHS
PRESET_TEMPLATES  INSPIRATION_TOPICS  SYNONYM_DICTIONARY
PROMPT_CATEGORIES  PROMPT_LIBRARY  WRITING_PLATFORMS
```

生成类：
```
generateArticle({ topic, module, genre, tone, length, lang, brief })
generateArticleFromOutline({ topic, outline, module, genre, tone, length, lang, brief })
rewriteBlock(block, action, topic, lang)
continueWriting(fullText, topic)
generateTitleOptions(topic)      generateOutlineDraft(topic)
generateHashtags(topic, lang)    adaptForPlatform(fullText, platform, topic)
getWritingAssistantReply(input, context)
```

场景生成器（均为 `(topic) => blocks`）：
```
generateZhihuAnswer  generateWechatMoments  generateWeeklyReport
generatePromotionReport  generateBusinessEmail  generateProposal
generateSellingPoints  generateLiveStreamScript  generateBrandStory
generateThesisOutline  generateLiteratureReview  generateAbstract
generateAcknowledgement  generateSpeech  generateGreetings
generateApplication  generateResumeIntro
```

分析与工具类：
```
analyzeTextHealth(fullText)   checkRiskyWords(fullText)
getWritingReport(fullText)    getWordFrequencyTop(fullText, topN)
extractOutline(blocks)        replaceWordInText(fullText, old, new)
moveBlockUp(blocks, i)        moveBlockDown(blocks, i)
```

### 0.6 现有存储 key（不要破坏兼容）

```
flowwrite_drafts               历史草稿
flowwrite_material_library     素材库
flowwrite_brand_voice_library  品牌声音
flowwrite_workspaces           工作区列表
flowwrite_active_workspace     当前工作区 id（存字符串，非 JSON）
flowwrite_content_calendar     选题库
flowwrite_source_library       来源库
flowwrite_custom_templates     自定义模板
```

所有加载函数必须遵循已有模式：`Array.isArray` 判空 → 逐项补 `workspaceId || DEFAULT_WORKSPACE_ID` → 一类数据损坏不影响另一类。参考 `writer.vue` 中 `loadAssetLibrary()`。

### 0.7 writer.vue 模板分块（拆分依据，行号为当前值）

```
   8  头部横幅与面包屑          43  场景 tabs           57  流程导航
  71  项目工作区              105  预设模板中心        152  双栏容器
左栏：
 156  内容日历/选题库         373  素材与品牌声音       429  资料与引用库
 471  专业提示词库            517  查找替换            531  词汇精修
 557  版本管理                588  历史草稿箱          614  版本对比
右栏：
 662  AI 协作助手             708  快捷工具条          736  标题结果
 750  大纲结果                771  可编辑大纲          806  多平台适配
 863  发布工具箱              920  话题标签            936  写作体检
 965  风险词检测              987  SEO 与发布检查     1059  质检摘要
1092  大纲提取               1111  词频榜            1128  输出主卡片
1269  <script setup> 起始
```

---

## 阶段 A · 地基（必须最先完成，否则后续任务无法安全落地）

### A1 · 拆分 writer.vue

**目标**：把 5800 行单文件降到可维护规模。本任务**不新增任何功能**。

**新增文件**：
```
components/writer/WorkspaceCard.vue        工作区（模板 71-104）
components/writer/ContentCalendarCard.vue  内容日历（156-372）
components/writer/AssetLibraryCard.vue     素材与品牌声音（373-428）
components/writer/SourceLibraryCard.vue    资料与引用库（429-470）
components/writer/PromptLibraryCard.vue    提示词库（471-516）
components/writer/VersionManagerCard.vue   版本管理 + 草稿箱 + 对比（557-660）
components/writer/PublishCenterCard.vue    SEO 与发布检查（987-1058）
components/writer/PublishToolboxCard.vue   发布工具箱（863-919）
composables/useWorkspace.js                工作区状态与增删改查
composables/useAssetLibrary.js             素材 / 品牌声音 / 来源库
composables/useDraftVersions.js            草稿、版本、对比
```

**要求**：
- 子组件通过 `props` 接收数据，通过 `emit` 回传动作。**不要**在子组件里直接读写 `uni.storage`；持久化统一留在 composable。
- composable 返回 `ref` 与函数，保持现有函数名不变，降低后续任务的认知成本。
- `<style scoped>` 随组件一起搬迁；`writer.vue` 只保留布局与仍未拆出的部分。
- 搬迁样式时注意：现有第三阶段样式存在**两个** `@media screen and (max-width: 750px)` 块（约 6227 与 6237 行），拆分时合并同类项，不要漏掉其中一个。

**验收**：
- `writer.vue` 行数降到 2500 行以内。
- 页面所有原有功能行为不变：工作区切换、选题回填、来源引用、批量适配、模板应用、版本对比、发布工具箱。
- `grep` 确认无残留的孤立函数（模板已搬走但脚本仍留、或反之）。
- 跑一次 `npm run build:h5` 确认构建通过（本任务是唯一必须构建验证的任务，因为改动面最大）。

**风险**：这是纯重构，一次做完风险高。建议按文件逐个拆、逐个回读，不要一次性搬 11 个文件。

---

### A2 · 模型接入层 `ai-provider.js`

**目标**：给所有 AI 能力提供统一入口，支持离线 / 联网 / 本地模型三模式，让后续功能一次编写双模式复用。

**新增文件**：`common_th_user/ai-provider.js`

**接口设计**：
```js
export const AI_MODES = [
  { key: 'offline', label: '离线规则引擎', desc: '内置规则与模板，不联网' },
  { key: 'remote',  label: '联网模型',     desc: 'OpenAI 兼容接口，需自行配置' },
  { key: 'local',   label: '本地模型',     desc: '本机或局域网模型服务' }
]

// 读写用户配置（baseUrl / model / apiKey / mode / timeout）
export function loadProviderConfig()
export function saveProviderConfig(config)

// 连接测试，返回 { ok, latencyMs, message, model }
export async function testConnection(config)

// 统一调用入口。offline 模式内部转调 article-generator 的对应函数，
// 不发任何网络请求；remote / local 模式走 uni.request。
// 返回 { ok, mode, content, raw, error }
export async function runAiTask(taskType, payload, config)
```

`taskType` 至少覆盖：`generate` `rewrite` `audit` `parseIntent` `titleLab` `strategy`。

**要求**：
- 离线模式必须是**默认值**，未配置时一切照现在运行。
- `apiKey` 存 `flowwrite_ai_provider`，界面上只显示掩码（如 `sk-****abcd`），日志与 toast **不得**输出完整 key。
- 请求失败要区分：网络不可达 / 认证失败 / 超时 / 返回格式异常，分别给可读提示，并保留"退回离线模式继续"的选项。
- 超时默认 30 秒，可配置。

**验收**：离线模式下所有现有功能行为完全不变；三种模式在 UI 上可切换；连接测试能正确报成功与各类失败。

---

### A3 · 模型配置面板与状态指示

**目标**：让用户能配置模型、看到当前真实状态。

**改动**：`pages/app/writer.vue` 头部区域 + 新增 `components/writer/AiProviderPanel.vue`

**内容**：
- 模式选择、`baseUrl`、模型名、API Key（密码框）、超时。
- "测试连接"按钮，显示真实延迟与返回的模型名。
- 页头常驻状态徽章：`离线规则引擎` / `联网模型 · 已连接` / `联网模型 · 未连接`。
- 未连接时，所有依赖模型的按钮要么禁用并说明原因，要么明确标注"将使用离线规则替代"。

**验收**：徽章状态与实际配置一致；断网时状态如实反映为未连接，不显示假的已连接。

---

## 阶段 B · 核心 AI 能力

### B1 · 自检规则引擎 `writing-audit.js`

**目标**：把现有分散的检查收敛成统一的、可逐条修复的问题清单。

**新增文件**：`common_th_user/writing-audit.js`

**接口**：
```js
// 返回 issues 数组
export function auditArticle(fullText, blocks, context)

// issue 结构
{
  id, category, severity,     // severity: 'high' | 'medium' | 'low'
  title,                      // 问题一句话
  detail,                     // 依据说明
  blockId,                    // 命中段落，可为 null（全文级问题）
  matchedText,                // 命中片段
  suggestion,                 // 建议修改后的文本；无法自动生成时为 null
  basis: 'rule'               // 依据来源，规则引擎恒为 'rule'
}
```

**检查项（全部可由规则可靠判定）**：

| category | 判定方式 |
| --- | --- |
| `topic_drift` | 主题关键词在各段落的覆盖率，低于阈值的段落标记 |
| `duplicate` | 段落间字符级相似度，超阈值成对标记 |
| `weak_opening` | 首段长度、是否含疑问/数字/冲突词 |
| `unsupported_claim` | 结论词（因此、说明、证明）附近是否有数据或来源 |
| `tone_shift` | 段落间平均句长与标点密度波动 |
| `empty_talk` | 套话词典命中（赋能、闭环、抓手、深度融合等） |
| `over_limit` | 复用 `WRITING_PLATFORMS` 的 `limit` |
| `fact_risk` | 复用现有 `factRiskHints` 逻辑：数字、来源暗示词、绝对化表达 |
| `risky_word` | 复用 `checkRiskyWords` |
| `missing_cta` | 复用现有 `brief.includeCTA` 判断 |
| `source_unverified` | 复用现有 `sourceVerificationHints` |

**要求**：
- 纯函数，无副作用，不依赖 Vue。
- 阈值集中定义为常量并加注释，方便调参。
- 已有逻辑（`factRiskHints`、`riskyCheck`、`publishingChecks`）要**迁移复用**，不要复制成第二份。

---

### B2 · 自检修复中心

**目标**：`发现问题 → 修改建议 → 预览 → 接受 / 忽略`，全程不覆盖原稿。

**新增文件**：`components/writer/AuditCenterCard.vue`

**交互**：
- 按 severity 分组展示 issues，显示总数与已处理数。
- 每条支持：预览（并排显示原文与建议）、接受、忽略、定位到段落。
- 接受修改前先把当前 `articleBlocks` 快照压入撤销栈；提供"撤销上一步"与"全部还原"。
- 支持"接受全部高危建议"批量操作，但仍逐条记录进撤销栈。
- 忽略过的 issue 在本次会话内不再重复弹出。

**要求**：
- 界面命名用 **"写作规则自检"**，面板内注明"检查依据为本地规则，不代表模型判断或事实核验"。
- 联网模式可用模型补充建议，但必须与规则来源区分标注（`basis: 'rule'` vs `basis: 'model'`）。

**验收**：接受 5 条建议后连续撤销 5 次能完整回到原稿；忽略的条目不再出现；离线模式下不发任何网络请求。

---

### B3 · 项目记忆 `project-memory.js`

**目标**：工作区级长期上下文，减少重复填写创作简报。

**新增文件**：`common_th_user/project-memory.js`
**新增存储 key**：`flowwrite_project_memory`

**字段**：
```js
{
  workspaceId,
  positioning,      // 品牌定位
  targetReader,     // 目标读者
  glossary: [],     // 常用术语（保持原文大小写与多语言）
  bannedWords: [],  // 禁用词
  sellingPoints: [],
  toneNotes,        // 品牌语气说明
  structurePrefs,   // 常用文章结构
  confirmedFacts: [], // 已人工确认的事实，逐条带确认时间
  avoidList: [],    // 不希望 AI 做的事
  updatedAt
}
```

**要求**：
- 按 `workspaceId` 隔离，删除工作区时随其他资产一起迁移到默认工作区（复用现有 `deleteWorkspace` 的 `moveToDefault` 模式）。
- `confirmedFacts` 必须记录用户确认时间，且**不得**自动写入，只能手动添加。

---

### B4 · 记忆注入生成链路

**目标**：让记忆自动参与生成，且用户可见、可关闭。

**改动**：`writer.vue` 的 `getGenerationBrief()`

**要求**：
- 记忆内容合并进 `brief`，与已有 `materials`、`selectedSourceText`、`brandVoiceSample` 同级拼接。
- 生成前显示"本次将带入：定位 / 读者 / 3 条术语 / 2 条禁用词"，允许一键关闭本次注入。
- `bannedWords` 要接进现有 `brief.avoidWords` 通路，生成后在自检中检查是否命中禁用词。

**验收**：填写记忆后不填简报也能生成风格一致的内容；关闭注入后行为回到原状。

---

## 阶段 C · 资料智能

### C1 · 召回与实体提取 `knowledge-recall.js`

**目标**：按当前主题推荐素材与来源，并提取可核验的事实点。

**新增文件**：`common_th_user/knowledge-recall.js`

**接口**：
```js
// 关键词 + 分类匹配打分，返回 [{ item, score, matchedKeywords }]
export function recallMaterials(topic, materials, options)
export function recallSources(topic, sources, options)

// 从正文提取数字、结论、机构名，返回待核验事实点
export function extractClaims(fullText)

// 把 claim 与 source 做候选关联，返回 [{ claim, candidates }]
export function mapClaimsToSources(claims, sources)
```

**要求**：
- 第一版是**关键词与分类匹配**，UI 上必须叫"关键词召回"或"相关资料推荐"，**不得**叫"语义检索"或"向量召回"。
- 复用 `getWordFrequencyTop` 的停用词表，不要新造一份。
- `mapClaimsToSources` 返回的是**候选**，界面必须表述为"可能相关，请人工确认"。

---

### C2 · 召回 UI 与引用映射

**改动**：`SourceLibraryCard.vue`、`AssetLibraryCard.vue`，新增 `components/writer/ClaimMapCard.vue`

**内容**：
- 主题输入后在素材库、来源库顶部显示推荐条目与命中关键词。
- 正文段落旁标注"本段引用了哪些来源"。
- 待核验事实清单：每条显示候选来源、"确认关联"、"标记无来源"。
- 发布前生成引用清单（纯文本 + Markdown 两种复制格式）。
- 无资料支撑的结论要标出，但表述为"未找到关联资料"，不是"内容错误"。

---

## 阶段 D · 迭代与实验

### D1 · 多轮改稿工作流

**目标**：把单次"润色全文"升级为可追溯的多轮迭代。

**改动**：`useDraftVersions.js`、`VersionManagerCard.vue`

**轮次**：`初稿 → 结构优化 → 观点增强 → 语言润色 → 平台适配 → 发布检查`

**要求**：
- 每轮自动存版本，记录 `round`、`basedOnVersionId`、`changedBlockIds`。
- 与现有 `versionType`（原始/保守/创意/专业）是两个正交维度，不要互相覆盖。
- 支持回退到任意轮次并从该轮重新分支。

---

### D2 · 改稿差异说明

**改动**：复用现有 `compareDiff` 计算属性

**要求**：
- 在现有 `added` / `deleted` / `rewritten` 高亮之外，补充每段的改动原因（关联到触发它的 audit issue id）。
- 提供"是否影响原意"的规则判断：对比改动前后的关键词与数字是否保留，缺失则提示"可能改变原意，请人工确认"。

---

### D3 · 标题与开头实验室

**新增文件**：`components/writer/TitleLabCard.vue`

**内容**：
- 五类标题各生成若干：稳健、冲突、搜索、情绪、专业。基于 `generateTitleOptions` 扩展。
- 同步生成 3 到 5 种开头（问题式、数据式、故事式、结论先行、场景代入）。
- 六维离线规则评分：清晰度、吸引力、关键词覆盖、平台适配、夸张风险、与正文相关度。

**要求**：
- 评分面板标题必须写明 **"离线规则评分"**，并附一行说明：依据本地规则计算，不预测真实阅读或点击数据。
- 每个维度要能展开看到扣分原因，避免变成不可解释的黑盒分数。

---

## 阶段 E · 意图理解（依赖 A2 完成）

### E1 · 指令解析器

**新增文件**：`common_th_user/intent-parser.js`

**接口**：
```js
// 返回 { ok, confidence, plan, unresolved }
export function parseInstruction(input, context)

// plan 为有序步骤数组
// { action, params, targetFn, description }
```

**要求**：
- 离线模式用**结构化槽位提取**：动作词、平台名、字数、数量、保留项。解析不出来时 `ok: false`，并给出"换成可选指令"的引导，**不要**猜测后强行执行。
- 联网模式可用模型解析，但同样必须产出可读的 plan 供用户确认。
- 界面上离线模式要叫"快捷指令"而非"自然语言指令"，避免过度承诺。

**动作到现有函数的映射**：
```
生成正文  → generateArticle / generateArticleFromOutline
改写段落  → rewriteBlock
压缩/扩写 → getWritingAssistantReply
平台转换  → adaptForPlatform
生成标题  → generateTitleOptions
生成大纲  → generateOutlineDraft
发布物料  → generatePublishToolkit（writer.vue 内）
套用模板  → applyTemplateConfig（writer.vue 内）
```

---

### E2 · 执行计划确认与执行

**新增文件**：`components/writer/InstructionHubCard.vue`

**要求**：
- 解析后先展示计划：`第 1 步做什么 → 第 2 步做什么`，标明每步会改动什么。
- 用户确认后才执行；执行中显示进度与当前步骤。
- 每步执行前压入撤销栈，支持中断和整体回滚。
- 解析置信度低时明确说"没有完全理解，请确认或改写指令"，不要静默降级执行。

---

## 阶段 F · 收尾

### F1 · 术语与边界文案统一

全局检查并统一以下表述：

| 禁止 | 改为 |
| --- | --- |
| 语义检索、向量召回 | 关键词召回、相关资料推荐 |
| AI 判断、AI 认为（离线模式下） | 规则检查、本地规则提示 |
| 事实已验证、已核实 | 待人工核验 / 已人工标记 |
| 预测点击率、预计阅读量 | 离线规则评分 |
| 已训练你的文风 | 已保存文风样例作为参考 |

同时确认所有新增文案在 `locales_th_user/` 六种语言下都有对应键，缺失的补齐，禁止留占位乱码。

### F2 · 回归验证清单

逐项人工走查：

- 离线模式下全流程可用，且不发任何网络请求。
- 未配置模型时无报错、无空白面板。
- 旧存储数据（无 `workspaceId`、无 `project_memory`）能正常加载。
- 单类存储损坏不影响其他资产加载。
- 工作区切换与删除后，记忆、召回、审计结果都正确跟随。
- 撤销栈在自检修复、多轮改稿、指令执行三处都能完整回滚。
- 六种语言下新增面板无文字溢出、无乱码。
- 窄屏（750px 以下）新增面板布局正常。
- `npm run build:h5` 通过。

---

## 依赖顺序

```
A1 拆分 ──┬─→ A2 模型层 ──→ A3 配置面板 ──→ E1 解析器 ──→ E2 执行计划
          │                                      ↑
          ├─→ B1 审计引擎 ──→ B2 修复中心 ───────┤
          │                        ↓             │
          ├─→ B3 记忆 ──→ B4 注入  D2 差异说明   │
          │                        ↑             │
          ├─→ C1 召回 ──→ C2 引用映射            │
          │                                      │
          └─→ D1 多轮改稿 ──→ D2                 │
              D3 标题实验室 ─────────────────────┘
```

**A1 是所有任务的前置**。A2 是 E 阶段的前置。B、C、D 三条线在 A1 之后可并行。

## 建议交付批次

| 批次 | 内容 | 说明 |
| --- | --- | --- |
| 第一批 | A1 | 纯重构，独立验证，不掺功能 |
| 第二批 | A2 + A3 | 模型接入，离线行为必须零变化 |
| 第三批 | B1 + B2 | 收益最确定的功能 |
| 第四批 | B3 + B4 + C1 + C2 | 上下文与资料智能 |
| 第五批 | D1 + D2 + D3 | 迭代与实验 |
| 第六批 | E1 + E2 + F1 + F2 | 意图理解与收尾 |

每批次结束后按 0.3 节的方式验证，不要跨批次堆积未验证的改动。
