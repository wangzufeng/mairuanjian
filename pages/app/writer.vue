<template>
  <view class="page">
    <TopBanner />
    <NavBar />

    <view class="writer-container">
      <view class="writer-inner">
        <!-- 头部产品横幅与面包屑 -->
        <view class="header-box">
          <view class="breadcrumb">
            <text class="crumb-link" @tap="goHome">{{ tt('product.home') || '首页' }}</text>
            <text class="crumb-sep">></text>
            <text class="crumb-link" @tap="goMine">{{ tt('mine.title') || '我的' }}</text>
            <text class="crumb-sep">></text>
            <text class="crumb-current">FlowWrite Pro 全能创作矩阵</text>
          </view>

          <view class="header-main">
            <view class="header-left">
              <view class="app-badge-row">
                <view class="app-icon-badge">
                  <text class="app-icon-text">FW</text>
                </view>
                <view class="status-pill active">
                  <view class="pulse-dot"></view>
                  <text class="status-pill-text">{{ currentLocale === 'ru' ? 'Лицензия активна' : (currentLocale === 'th' ? 'เปิดใช้งานแล้ว' : '已授权激活 · 旗舰全功能版') }}</text>
                </view>
                <view class="version-tag">
                  <text class="version-tag-text">v6.0 · 7大矩阵 + 提示词库 + 写作体检 + 风险检测 + 标题工厂</text>
                </view>
              </view>
              <text class="header-title">FlowWrite Pro · 全场景 AI 智能创作工作台</text>
              <text class="header-desc">覆盖深度长文、自媒体爆款、职场公文、电商转化、学术论文与生活文书七大场景，内置 30+ 专业提示词库，支持段落级 AI 微调、写作体检评分与违禁词风险检测。</text>
            </view>
            <view class="header-right">
              <view class="back-btn" @tap="goMine">
                <text class="back-btn-text">← 返回个人中心</text>
              </view>
            </view>
          </view>
        </view>

        <!-- 一级大场景切换栏 (Tabs) -->
        <view class="scene-tabs-bar">
          <view
            v-for="mod in CREATION_MODULES"
            :key="mod.key"
            class="scene-tab-item"
            :class="{ active: currentModule === mod.key }"
            @tap="switchModule(mod.key)"
          >
            <text class="scene-tab-icon">{{ mod.icon }}</text>
            <text class="scene-tab-text">{{ getLocalText(mod) }}</text>
          </view>
        </view>

        <!-- 预设爆款案例模板横幅 (一键装载) -->
        <view class="templates-hub">
          <view class="hub-header">
            <text class="hub-title">🔥 爆款案例模板中心（点击一键载入配置与主题）：</text>
          </view>
          <view class="hub-grid">
            <view
              v-for="tmpl in PRESET_TEMPLATES"
              :key="tmpl.id"
              class="tmpl-card"
              @tap="applyPresetTemplate(tmpl)"
            >
              <view class="tmpl-badge">
                <text class="tmpl-badge-text">{{ tmpl.genre }}</text>
              </view>
              <text class="tmpl-card-title">{{ tmpl.title }}</text>
              <text class="tmpl-card-desc">{{ tmpl.desc }}</text>
            </view>
          </view>
        </view>

        <!-- 工作台双栏主体 -->
        <view class="workspace-grid">
          <!-- 左侧：参数与输入控制面板 -->
          <view class="panel-left">
            <view class="panel-card">
              <view class="panel-card-head">
                <text class="card-head-title">⚙️ 创作参数与细分体裁</text>
                <text class="card-head-sub">已选择：{{ currentModuleName }} 场景</text>
              </view>

              <!-- 二级细分体裁 -->
              <view class="form-item">
                <text class="form-label">细分体裁 / 模板类型</text>
                <view class="tags-group">
                  <view
                    v-for="g in currentSubGenres"
                    :key="g.key"
                    class="tag-pill"
                    :class="{ active: selectedGenre === g.key }"
                    @tap="selectedGenre = g.key"
                  >
                    <text class="tag-pill-text">{{ getLocalText(g) }}</text>
                  </view>
                </view>
              </view>

              <!-- 选择语气 -->
              <view class="form-item">
                <text class="form-label">语调风格</text>
                <view class="tags-group">
                  <view
                    v-for="tone in ARTICLE_TONES"
                    :key="tone.key"
                    class="tag-pill"
                    :class="{ active: selectedTone === tone.key }"
                    @tap="selectedTone = tone.key"
                  >
                    <text class="tag-pill-text">{{ getLocalText(tone) }}</text>
                  </view>
                </view>
              </view>

              <!-- 篇幅长度 -->
              <view class="form-item">
                <text class="form-label">文章篇幅</text>
                <view class="select-box">
                  <view
                    v-for="l in ARTICLE_LENGTHS"
                    :key="l.key"
                    class="length-btn"
                    :class="{ active: selectedLength === l.key }"
                    @tap="selectedLength = l.key"
                  >
                    <text class="length-btn-text">{{ getLocalText(l) }}</text>
                  </view>
                </view>
              </view>

              <!-- 主题与关键词输入 -->
              <view class="form-item">
                <view class="label-with-clear">
                  <text class="form-label">文章主题 / 核心诉求</text>
                  <text v-if="topicText" class="clear-link" @tap="topicText = ''">清空</text>
                </view>
                <view class="input-wrapper">
                  <textarea
                    class="topic-input"
                    v-model="topicText"
                    :placeholder="currentTopicPlaceholder"
                    :maxlength="150"
                  />
                  <text class="input-counter">{{ topicText.length }}/150</text>
                </view>

                <!-- 灵感推荐标签 -->
                <view class="inspirations-box">
                  <text class="inspire-title">💡 热门灵感（点击一键填入）：</text>
                  <view class="inspire-tags">
                    <view
                      v-for="(item, idx) in currentInspirations"
                      :key="idx"
                      class="inspire-tag"
                      @tap="selectInspiration(item)"
                    >
                      <text class="inspire-tag-text">{{ item }}</text>
                    </view>
                  </view>
                </view>
              </view>

              <!-- AI 创作简报 -->
              <view class="brief-card">
                <view class="brief-head" @tap="briefExpanded = !briefExpanded">
                  <view>
                    <text class="brief-title">🧭 AI 创作简报</text>
                    <text class="brief-sub">让生成内容更贴近读者、平台和实际目标</text>
                  </view>
                  <text class="brief-toggle">{{ briefExpanded ? '收起 ▲' : '展开 ▼' }}</text>
                </view>
                <view v-if="briefExpanded" class="brief-body">
                  <text class="brief-label">目标读者</text>
                  <view class="brief-options">
                    <view v-for="item in briefAudienceOptions" :key="item" class="brief-option" :class="{ active: brief.audience === item }" @tap="brief.audience = item">
                      <text class="brief-option-text">{{ item }}</text>
                    </view>
                  </view>
                  <text class="brief-label">发布平台</text>
                  <view class="brief-options">
                    <view v-for="item in briefPlatformOptions" :key="item" class="brief-option" :class="{ active: brief.platform === item }" @tap="brief.platform = item">
                      <text class="brief-option-text">{{ item }}</text>
                    </view>
                  </view>
                  <text class="brief-label">写作目的</text>
                  <view class="brief-options">
                    <view v-for="item in briefPurposeOptions" :key="item" class="brief-option" :class="{ active: brief.purpose === item }" @tap="brief.purpose = item">
                      <text class="brief-option-text">{{ item }}</text>
                    </view>
                  </view>
                  <view class="brief-input-row">
                    <input class="brief-input" v-model="brief.keywords" placeholder="必须包含的关键词（可选）" />
                    <input class="brief-input" v-model="brief.avoidWords" placeholder="尽量避免的词语（可选）" />
                  </view>
                  <view class="brief-checks">
                    <view class="brief-check" :class="{ active: brief.includeData }" @tap="brief.includeData = !brief.includeData">
                      <text class="brief-check-icon">{{ brief.includeData ? '✓' : '○' }}</text><text class="brief-check-text">加入数据</text>
                    </view>
                    <view class="brief-check" :class="{ active: brief.includeCase }" @tap="brief.includeCase = !brief.includeCase">
                      <text class="brief-check-icon">{{ brief.includeCase ? '✓' : '○' }}</text><text class="brief-check-text">加入案例</text>
                    </view>
                    <view class="brief-check" :class="{ active: brief.includeCTA }" @tap="brief.includeCTA = !brief.includeCTA">
                      <text class="brief-check-icon">{{ brief.includeCTA ? '✓' : '○' }}</text><text class="brief-check-text">行动号召</text>
                    </view>
                  </view>
                </view>
              </view>

              <!-- 开始生成按钮 -->
              <view class="generate-btn" :class="{ disabled: isGenerating }" @tap="startGenerate">
                <text class="gen-btn-icon">{{ isGenerating ? '⏳' : '✨' }}</text>
                <text class="gen-btn-text">{{ isGenerating ? 'AI 深度创作中...' : '开始智能创作 (FlowWrite AI)' }}</text>
              </view>
            </view>

            <!-- 专业提示词库 -->
            <view class="prompt-card">
              <view class="prompt-head" @tap="promptExpanded = !promptExpanded">
                <view class="prompt-head-left">
                  <text class="prompt-title">🧩 专业提示词库</text>
                  <text class="prompt-sub">{{ currentPrompts.length }} 条精选 · 点击复制到任意 AI 使用</text>
                </view>
                <text class="prompt-toggle">{{ promptExpanded ? '收起 ▲' : '展开 ▼' }}</text>
              </view>

              <view v-if="promptExpanded">
                <!-- 提示词分类 -->
                <view class="prompt-cats">
                  <view
                    v-for="c in PROMPT_CATEGORIES"
                    :key="c.key"
                    class="prompt-cat"
                    :class="{ active: promptCategory === c.key }"
                    @tap="promptCategory = c.key"
                  >
                    <text class="prompt-cat-icon">{{ c.icon }}</text>
                    <text class="prompt-cat-text">{{ getLocalText(c) }}</text>
                  </view>
                </view>

                <!-- 提示词列表 -->
                <view class="prompt-list">
                  <view v-for="(p, pi) in currentPrompts" :key="pi" class="prompt-item">
                    <view class="prompt-item-head">
                      <text class="prompt-item-title">{{ p.title }}</text>
                    </view>
                    <text class="prompt-item-desc">{{ p.desc }}</text>
                    <text class="prompt-item-text">{{ p.prompt }}</text>
                    <view class="prompt-item-actions">
                      <view class="prompt-btn prompt-btn-primary" @tap.stop="copyPrompt(p)">
                        <text class="prompt-btn-text">📋 复制提示词</text>
                      </view>
                      <view class="prompt-btn" @tap.stop="usePromptTopic(p)">
                        <text class="prompt-btn-text">⚡ 载入主题</text>
                      </view>
                    </view>
                  </view>
                </view>
              </view>
            </view>

            <!-- 自定义全文精确查找与替换工具 -->
            <view class="replace-tool-card" v-if="articleBlocks.length > 0">
              <view class="tool-card-head">
                <text class="tool-card-title">🔍 全文精确查找与批量替换</text>
              </view>
              <view class="find-replace-inputs">
                <input class="mini-input" placeholder="输入要替换的原词..." v-model="customFindWord" />
                <input class="mini-input" placeholder="输入目标新词..." v-model="customReplaceWord" />
                <view class="mini-action-btn" @tap="handleCustomReplace">
                  <text class="mini-btn-text">一键批量替换</text>
                </view>
              </view>
            </view>

            <!-- 词汇与单字精修替换面板 -->
            <view class="vocab-card" v-if="articleBlocks.length > 0">
              <view class="vocab-head">
                <text class="vocab-title">💎 单字/词汇智能精修替换</text>
                <text class="vocab-sub">识别文中使用词汇，点击高阶词汇一键原地替换</text>
              </view>
              <view class="vocab-groups">
                <view class="vocab-item" v-for="(suggestions, baseWord) in currentSynonyms" :key="baseWord">
                  <view class="vocab-word-row">
                    <text class="vocab-base-word">原词：【{{ baseWord }}】</text>
                    <text class="vocab-count" v-if="getWordCountInText(baseWord) > 0">出现 {{ getWordCountInText(baseWord) }} 次</text>
                  </view>
                  <view class="vocab-chips">
                    <view
                      v-for="sug in suggestions"
                      :key="sug"
                      class="vocab-chip"
                      @tap="applyWordReplacement(baseWord, sug)"
                    >
                      <text class="vocab-chip-text">→ {{ sug }}</text>
                    </view>
                  </view>
                </view>
              </view>
            </view>

            <!-- 历史草稿箱 -->
            <view class="draft-card" v-if="draftList.length > 0">
              <view class="draft-head">
                <text class="draft-head-title">📚 历史创作草稿箱 ({{ draftList.length }})</text>
                <text class="draft-clear-btn" @tap="clearDrafts">清空历史</text>
              </view>
              <view class="draft-list">
                <view
                  v-for="(draft, index) in draftList"
                  :key="draft.id"
                  class="draft-item"
                  :class="{ active: currentDraftId === draft.id }"
                  @tap="loadDraft(draft)"
                >
                  <view class="draft-item-info">
                    <text class="draft-item-title">{{ draft.title }}</text>
                    <text class="draft-item-meta">{{ draft.time }} · {{ draft.wordCount }} 字</text>
                  </view>
                  <text class="draft-del-btn" @tap.stop="deleteDraft(index)">✕</text>
                </view>
              </view>
            </view>
          </view>

          <!-- 右侧：生成展示与交互微调工作台 -->
          <view class="panel-right">
            <!-- 右侧 AI 协作助手 -->
            <view class="assistant-card">
              <view class="assistant-head">
                <view class="assistant-title-wrap">
                  <view class="assistant-avatar">✦</view>
                  <view>
                    <text class="assistant-title">FlowWrite AI 协作助手</text>
                    <text class="assistant-status">离线智能引擎 · 已读取当前创作上下文</text>
                  </view>
                </view>
                <text class="assistant-clear" @tap="clearAssistantMessages">清空</text>
              </view>
              <view class="assistant-messages">
                <view v-for="message in assistantMessages" :key="message.id" class="assistant-message" :class="message.role === 'user' ? 'assistant-user' : 'assistant-bot'">
                  <text class="assistant-message-text">{{ message.text }}</text>
                  <view v-if="message.role === 'assistant' && message.action" class="assistant-action-row">
                    <view v-if="message.action === 'titles'" class="assistant-action-btn" @tap="applyAssistantAction(message)"><text>打开标题方案</text></view>
                    <view v-else-if="message.action === 'outline'" class="assistant-action-btn" @tap="applyAssistantAction(message)"><text>打开大纲编辑器</text></view>
                    <view v-else-if="message.action === 'continue'" class="assistant-action-btn" @tap="applyAssistantAction(message)"><text>追加到正文</text></view>
                    <view v-else-if="message.action === 'rewrite'" class="assistant-action-btn" @tap="applyAssistantAction(message)"><text>采用这次修改</text></view>
                    <view v-else-if="message.action === 'risk'" class="assistant-action-btn" @tap="applyAssistantAction(message)"><text>查看风险检测</text></view>
                    <view v-else-if="message.action === 'adapt'" class="assistant-action-btn" @tap="adapterOpen = true"><text>打开平台适配</text></view>
                  </view>
                </view>
                <view v-if="assistantLoading" class="assistant-message assistant-bot">
                  <text class="assistant-message-text assistant-typing">正在根据当前文章整理建议…</text>
                </view>
              </view>
              <view class="assistant-suggestions">
                <view v-for="suggestion in assistantSuggestions" :key="suggestion" class="assistant-suggestion" @tap="askAssistant(suggestion)">
                  <text>{{ suggestion }}</text>
                </view>
              </view>
              <view class="assistant-input-row">
                <input class="assistant-input" v-model="assistantInput" placeholder="告诉 AI 你想怎么写或怎么改..." @confirm="sendAssistantMessage" />
                <view class="assistant-send" @tap="sendAssistantMessage"><text>↑</text></view>
              </view>
              <text class="assistant-disclaimer">当前为离线写作助手，建议对数据、引用和事实进行人工复核。</text>
            </view>

            <!-- 快捷 AI 工具条 -->
            <view class="quick-tools-card">
              <text class="quick-tools-title">⚡ 快捷 AI 工具</text>
              <view class="quick-tools-row">
                <view class="qt-btn" @tap="runQuickTool('titles')">
                  <text class="qt-btn-text">🏷️ 生成10个爆款标题</text>
                </view>
                <view class="qt-btn" @tap="runQuickTool('outline')">
                  <text class="qt-btn-text">🗂️ 一键生成大纲</text>
                </view>
                <view class="qt-btn" @tap="runQuickTool('continue')">
                  <text class="qt-btn-text">✒️ 智能续写</text>
                </view>
                <view class="qt-btn" @tap="runQuickTool('tags')">
                  <text class="qt-btn-text"># 生成话题标签</text>
                </view>
                <view class="qt-btn" :class="{ active: adapterOpen }" @tap="openPlatformAdapter">
                  <text class="qt-btn-text">📤 多平台适配</text>
                </view>
                <view class="qt-btn" :class="{ active: showReport }" @tap="runQuickTool('report')">
                  <text class="qt-btn-text">🩺 写作体检报告</text>
                </view>
              </view>
            </view>

            <!-- 快捷工具结果：爆款标题 -->
            <view class="qt-result-card" v-if="quickToolType === 'titles'">
              <view class="qt-result-head">
                <text class="qt-result-title">🏷️ AI 生成的 10 个爆款标题（点击直接采用）</text>
                <text class="qt-result-close" @tap="closeQuickResult">✕</text>
              </view>
              <view class="qt-title-list">
                <view v-for="(item, ti) in quickTitles" :key="ti" class="qt-title-item" @tap="useQuickTitle(item)">
                  <text class="qt-title-hook">{{ item.hook }}</text>
                  <text class="qt-title-text">{{ item.text }}</text>
                </view>
              </view>
            </view>

            <!-- 快捷工具结果：写作大纲 -->
            <view class="qt-result-card" v-if="quickToolType === 'outline'">
              <view class="qt-result-head">
                <text class="qt-result-title">🗂️ AI 生成的写作大纲</text>
                <view class="qt-result-head-actions">
                  <text class="qt-result-open" @tap="openOutlineEditor">✏️ 编辑</text>
                  <text class="qt-result-close" @tap="closeQuickResult">✕</text>
                </view>
              </view>
              <view class="qt-outline-list">
                <view
                  v-for="(o, oi) in quickOutline"
                  :key="oi"
                  class="qt-outline-item"
                  :class="'qt-lv-' + o.level"
                >
                  <text class="qt-outline-text">{{ o.level === 1 ? '📌' : (o.level === 2 ? '■' : '·') }} {{ o.text }}</text>
                </view>
              </view>
            </view>

            <!-- 可编辑 AI 大纲 -->
            <view class="editable-outline-card" v-if="outlineEditorOpen">
              <view class="editable-outline-head">
                <view>
                  <text class="editable-outline-title">✏️ AI 大纲编辑器</text>
                  <text class="editable-outline-sub">修改章节顺序和内容后，可按大纲生成正文</text>
                </view>
                <text class="qt-result-close" @tap="closeOutlineEditor">✕</text>
              </view>
              <view class="editable-outline-list">
                <view v-for="(item, oi) in editableOutline" :key="oi" class="editable-outline-item" :class="'editable-level-' + item.level">
                  <text class="editable-outline-level">L{{ item.level }}</text>
                  <input class="editable-outline-input" v-model="item.text" />
                  <view class="editable-outline-actions">
                    <text @tap="moveOutlineItem(oi, 'up')">↑</text>
                    <text @tap="moveOutlineItem(oi, 'down')">↓</text>
                    <text class="editable-delete" @tap="removeOutlineItem(oi)">×</text>
                  </view>
                </view>
              </view>
              <view class="editable-outline-footer">
                <view class="outline-add-btn" @tap="addOutlineItem(2)"><text>＋ 添加章节</text></view>
                <view class="outline-add-btn" @tap="addOutlineItem(3)"><text>＋ 添加要点</text></view>
                <view class="outline-generate-btn" @tap="generateFromEditableOutline"><text>✨ 按此大纲生成正文</text></view>
              </view>
            </view>

            <!-- 多平台内容适配 -->
            <view class="platform-adapter-card" v-if="adapterOpen">
              <view class="platform-adapter-head">
                <view>
                  <text class="platform-adapter-title">📤 多平台内容适配</text>
                  <text class="platform-adapter-sub">保留原稿，生成独立发布版本</text>
                </view>
                <text class="qt-result-close" @tap="adapterOpen = false">✕</text>
              </view>
              <view class="platform-options">
                <view v-for="platform in WRITING_PLATFORMS" :key="platform.key" class="platform-option" :class="{ active: selectedAdaptPlatform === platform.key }" @tap="selectAdaptPlatform(platform.key)">
                  <text class="platform-icon">{{ platform.icon }}</text>
                  <text class="platform-label">{{ platform.label }}</text>
                </view>
              </view>
              <view v-if="adaptedResult" class="adapted-result">
                <view class="adapted-result-title-row">
                  <text class="adapted-result-title">{{ adaptedResult.title }}</text>
                  <text class="adapted-result-count">{{ adaptedResult.content.length }}/{{ adaptedResult.limit }} 字</text>
                </view>
                <text class="adapted-result-note">{{ adaptedResult.note }}</text>
                <textarea class="adapted-result-text" v-model="adaptedResult.content" :maxlength="-1" />
                <view class="adapted-actions">
                  <view class="adapted-copy-btn" @tap="copyAdaptedContent"><text>📋 复制适配版本</text></view>
                  <view class="adapted-copy-btn secondary" @tap="generatePlatformVersion"><text>🔄 重新适配</text></view>
                </view>
              </view>
            </view>

            <!-- 快捷工具结果：话题标签 -->
            <view class="qt-result-card" v-if="quickToolType === 'tags'">
              <view class="qt-result-head">
                <text class="qt-result-title"># AI 推荐的社媒话题标签</text>
                <text class="qt-result-close" @tap="closeQuickResult">✕</text>
              </view>
              <view class="qt-tag-wrap">
                <view v-for="(tag, gi) in quickTags" :key="gi" class="qt-tag">
                  <text class="qt-tag-text">{{ tag }}</text>
                </view>
              </view>
              <view class="qt-copy-btn" @tap="copyQuickTags">
                <text class="qt-copy-text">📋 一键复制全部标签</text>
              </view>
            </view>

            <!-- 写作体检报告 -->
            <view class="report-card" v-if="showReport && writingReport">
              <view class="report-head">
                <view class="report-score-box">
                  <text class="report-score">{{ writingReport.overall }}</text>
                  <text class="report-score-label">综合得分</text>
                </view>
                <view class="report-dims">
                  <view v-for="d in writingReport.dimensions" :key="d.key" class="report-dim">
                    <text class="report-dim-label">{{ d.label }}</text>
                    <view class="report-bar-bg">
                      <view class="report-bar-fill" :style="{ width: d.score + '%' }"></view>
                    </view>
                    <text class="report-dim-score">{{ d.score }}</text>
                  </view>
                </view>
              </view>
              <view class="report-stats">
                <text class="report-stat">总字数 {{ writingReport.stats.length }}</text>
                <text class="report-stat">段落 {{ writingReport.stats.paragraphs }}</text>
                <text class="report-stat">句子 {{ writingReport.stats.sentences }}</text>
                <text class="report-stat">平均句长 {{ writingReport.stats.avgSentence }} 字</text>
              </view>
              <view class="report-tips">
                <text class="report-tips-title">💡 优化建议</text>
                <text v-for="(tip, tii) in writingReport.tips" :key="tii" class="report-tip-item">· {{ tip }}</text>
              </view>
            </view>

            <!-- 违禁词与风险表述检测 -->
            <view class="risky-card" v-if="riskyCheck && riskyCheck.count > 0">
              <view class="risky-head">
                <text class="risky-title">⚠️ 风险表述检测（{{ riskyCheck.count }} 处）</text>
                <text class="risky-level" :class="'risky-' + riskyCheck.level">
                  {{ riskyCheck.level === 'high' ? '高风险' : '需注意' }}
                </text>
              </view>
              <text class="risky-advice">{{ riskyCheck.advice }}</text>
              <view class="risky-list">
                <view v-for="(hit, hi) in riskyCheck.hits" :key="hi" class="risky-item">
                  <view class="risky-item-info">
                    <text class="risky-word">「{{ hit.word }}」× {{ hit.count }}</text>
                    <text class="risky-reason">{{ hit.reason }}</text>
                  </view>
                  <view class="risky-fix-btn" @tap="fixRiskyWord(hit)">
                    <text class="risky-fix-text">改为「{{ hit.suggest }}」</text>
                  </view>
                </view>
              </view>
            </view>

            <!-- 智能质检与分析摘要卡片 -->
            <view class="analysis-card" v-if="textAnalysis && articleBlocks.length > 0">
              <view class="analysis-head">
                <view class="score-box">
                  <text class="score-num">{{ textAnalysis.score }}</text>
                  <text class="score-label">质检评分</text>
                </view>
                <view class="analysis-meta">
                  <view class="analysis-line">
                    <text class="meta-label">📖 可读性：</text>
                    <text class="meta-val highlight">{{ textAnalysis.readability }}</text>
                    <text class="meta-label" style="margin-left: 20rpx;">🎭 情感基调：</text>
                    <text class="meta-val">{{ textAnalysis.emotionalTone }}</text>
                  </view>
                  <view class="tags-row">
                    <text class="meta-label">🏷️ 提取关键词：</text>
                    <view class="seo-tag" v-for="tag in textAnalysis.seoKeywords" :key="tag">
                      <text class="seo-tag-text">#{{ tag }}</text>
                    </view>
                  </view>
                </view>
              </view>

              <!-- 社交金句卡片预览 -->
              <view class="golden-quote-banner" v-if="textAnalysis.goldenQuote">
                <view class="quote-header">
                  <text class="quote-tag">✨ 自动提炼核心金句海报文案</text>
                  <text class="quote-copy-link" @tap="copyQuoteText">复制金句</text>
                </view>
                <text class="quote-main-text">“ {{ textAnalysis.goldenQuote }} ”</text>
              </view>
            </view>

            <!-- 文章大纲/目录自动提取 -->
            <view class="outline-card" v-if="articleOutline.length > 0">
              <view class="outline-head">
                <text class="outline-title">📑 文章结构大纲 ({{ articleOutline.length }})</text>
              </view>
              <view class="outline-list">
                <view
                  v-for="item in articleOutline"
                  :key="item.id"
                  class="outline-item"
                  :class="{ 'outline-h1': item.level === 1, 'outline-h2': item.level === 2 }"
                  @tap="scrollToBlock(item.id)"
                >
                  <text class="outline-bullet">{{ item.level === 1 ? '■' : '○' }}</text>
                  <text class="outline-text">{{ item.text }}</text>
                </view>
              </view>
            </view>

            <!-- 全文词频统计TOP榜 -->
            <view class="wordfreq-card" v-if="wordFreqList.length > 0">
              <view class="wordfreq-head">
                <text class="wordfreq-title">📊 词频统计 TOP {{ wordFreqList.length }}</text>
              </view>
              <view class="wordfreq-list">
                <view v-for="(wf, idx) in wordFreqList" :key="wf.word" class="wordfreq-item">
                  <text class="wf-rank">{{ idx + 1 }}</text>
                  <text class="wf-word">{{ wf.word }}</text>
                  <view class="wf-bar-bg">
                    <view class="wf-bar-fill" :style="{ width: (wf.count / wordFreqMax * 100) + '%' }"></view>
                  </view>
                  <text class="wf-count">{{ wf.count }}次</text>
                </view>
              </view>
            </view>

            <!-- 输出主卡片 -->
            <view class="output-card">
              <!-- 输出顶部状态与操作栏 -->
              <view class="output-header">
                <view class="output-status-meta">
                  <view class="state-badge" :class="generationState">
                    <text class="state-badge-dot">●</text>
                    <text class="state-badge-text">{{ stateLabel }}</text>
                  </view>
                  <text class="stat-meta-text" v-if="fullTextContent">
                    {{ fullTextContent.length }} 字 · {{ readingTimeText }}
                  </text>
                </view>

                <view class="output-actions" v-if="fullTextContent">
                  <view class="action-btn" :class="{ active: isEditMode }" @tap="toggleEditMode">
                    <text class="action-btn-text">{{ isEditMode ? '👁️ 预览分段' : '✏️ 自由全篇编辑' }}</text>
                  </view>
                  <view class="action-btn" @tap="copyContent">
                    <text class="action-btn-text">📋 复制全文</text>
                  </view>
                  <view class="action-btn" @tap="exportMarkdown">
                    <text class="action-btn-text">📑 导出 Markdown</text>
                  </view>
                  <view class="action-btn action-btn-primary" @tap="regenerate">
                    <text class="action-btn-text">🔄 重新创作</text>
                  </view>
                </view>
              </view>

              <!-- 文章正文区域 -->
              <view class="output-body">
                <!-- 空白占位状态 -->
                <view v-if="articleBlocks.length === 0 && !isGenerating" class="empty-workspace">
                  <view class="empty-illustration">
                    <text class="empty-icon-large">✨</text>
                  </view>
                  <text class="empty-headline">准备好开启高质感创作了吗？</text>
                  <text class="empty-desc">上方可点击【🔥 爆款案例模板】一键载入，也可选择 7 大场景自由创作；支持创作简报、AI 协作、大纲编辑、段落微调与多平台适配。</text>
                  <view class="quick-try-btn" @tap="quickStartDemo">
                    <text class="quick-try-text">🚀 立即生成一份示例长文</text>
                  </view>
                </view>

                <!-- 全篇自由编辑模式 -->
                <view v-else-if="isEditMode" class="editor-container">
                  <textarea
                    class="full-editor-textarea"
                    v-model="fullTextContent"
                    :maxlength="-1"
                  />
                </view>

                <!-- 交互式段落与局部微调模式 -->
                <view v-else class="interactive-blocks-container">
                  <!-- 顶层提示条 -->
                  <view class="hint-bar" v-if="!isGenerating && articleBlocks.length > 0">
                    <text class="hint-bar-text">💡 提示：每个段落支持 9 种 AI 微调 —— 润色 / 扩写 / 精炼 / 犀利化 / 加数据 / 加案例 / 口语化 / 加金句 / 重写，并可上下调序</text>
                  </view>

                  <!-- 渲染各个段落 Block -->
                  <view
                    v-for="(block, bIndex) in articleBlocks"
                    :key="block.id"
                    class="article-block-card"
                    :class="[
                      'block-' + block.type,
                      { active: activeBlockId === block.id, modifying: updatingBlockId === block.id }
                    ]"
                    @tap="activeBlockId = block.id"
                  >
                    <!-- 标题类型 -->
                    <view v-if="block.type === 'title'" class="block-title-box">
                      <text class="block-title-text">{{ block.text }}</text>
                    </view>

                    <!-- 小标题类型 -->
                    <view v-else-if="block.type === 'heading'" class="block-heading-box">
                      <text class="block-heading-text">{{ block.text }}</text>
                    </view>

                    <!-- 正文 / 引言 / 结语 -->
                    <view v-else class="block-para-box">
                      <text class="block-para-text">{{ block.text }}</text>
                      <text v-if="updatingBlockId === block.id && isBlockTyping" class="typing-cursor">|</text>
                    </view>

                    <!-- 单段局部 AI 微调工具栏 (操作浮层) -->
                    <view class="block-toolbar" v-if="!isGenerating && block.type !== 'title'">
                      <view class="tool-chip" @tap.stop="handleBlockAction(block, bIndex, 'polish')">
                        <text class="tool-chip-text">✨ 润色</text>
                      </view>
                      <view class="tool-chip" @tap.stop="handleBlockAction(block, bIndex, 'expand')">
                        <text class="tool-chip-text">➕ 扩写</text>
                      </view>
                      <view class="tool-chip" @tap.stop="handleBlockAction(block, bIndex, 'summarize')">
                        <text class="tool-chip-text">➖ 精炼</text>
                      </view>
                      <view class="tool-chip" @tap.stop="handleBlockAction(block, bIndex, 'sharp')">
                        <text class="tool-chip-text">⚡ 犀利化</text>
                      </view>
                      <view class="tool-chip" @tap.stop="handleBlockAction(block, bIndex, 'addData')">
                        <text class="tool-chip-text">📊 加数据</text>
                      </view>
                      <view class="tool-chip" @tap.stop="handleBlockAction(block, bIndex, 'addCase')">
                        <text class="tool-chip-text">💡 加案例</text>
                      </view>
                      <view class="tool-chip" @tap.stop="handleBlockAction(block, bIndex, 'oral')">
                        <text class="tool-chip-text">🗣️ 口语化</text>
                      </view>
                      <view class="tool-chip" @tap.stop="handleBlockAction(block, bIndex, 'addQuote')">
                        <text class="tool-chip-text">✨ 加金句</text>
                      </view>
                      <view class="tool-chip tool-chip-refresh" @tap.stop="handleBlockAction(block, bIndex, 'random')">
                        <text class="tool-chip-text">🔄 重写</text>
                      </view>
                      <view class="tool-chip tool-chip-move" @tap.stop="handleMoveBlock(bIndex, 'up')" v-if="bIndex > 1">
                        <text class="tool-chip-text">⬆️ 上移</text>
                      </view>
                      <view class="tool-chip tool-chip-move" @tap.stop="handleMoveBlock(bIndex, 'down')" v-if="bIndex < articleBlocks.length - 1">
                        <text class="tool-chip-text">⬇️ 下移</text>
                      </view>
                    </view>
                  </view>
                </view>
              </view>

              <!-- 底部保障栏 -->
              <view class="output-footer">
                <text class="footer-tip">🔒 FlowWrite Pro 离线创作引擎 · 隐私安全 · 极速生成无需排队与外部Token</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <AppFooter />
  </view>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import TopBanner from '../../components/TopBanner.vue'
import NavBar from '../../components/NavBar.vue'
import AppFooter from '../../components/Footer.vue'
import { useShopI18n } from '../../common_th_user/shop-i18n.js'
import {
  CREATION_MODULES,
  SUB_GENRES,
  ARTICLE_TONES,
  ARTICLE_LENGTHS,
  PRESET_TEMPLATES,
  INSPIRATION_TOPICS,
  SYNONYM_DICTIONARY,
  PROMPT_CATEGORIES,
  PROMPT_LIBRARY,
  generateArticle,
  rewriteBlock,
  analyzeTextHealth,
  replaceWordInText,
  moveBlockUp,
  moveBlockDown,
  extractOutline,
  getWordFrequencyTop,
  generateTitleOptions,
  generateOutlineDraft,
  continueWriting,
  generateHashtags,
  checkRiskyWords,
  getWritingReport,
  WRITING_PLATFORMS,
  getWritingAssistantReply,
  adaptForPlatform
} from '../../common_th_user/article-generator.js'

const { tt, currentLocale } = useShopI18n()

// 当前一级模块与二级体裁
const currentModule = ref('article')
const selectedGenre = ref('insight')
const selectedTone = ref('professional')
const selectedLength = ref('medium')
const topicText = ref('')

// AI 创作简报：控制受众、平台、目的与内容要求
const briefExpanded = ref(true)
const brief = ref({
  audience: '大众读者',
  platform: '微信公众号',
  purpose: '知识分享',
  keywords: '',
  avoidWords: '',
  includeData: false,
  includeCase: true,
  includeCTA: true
})
const briefAudienceOptions = ['大众读者', '专业人士', '管理层', '学生群体', '潜在消费者']
const briefPlatformOptions = ['微信公众号', '小红书', '知乎', '短视频口播', '商务邮件', '论文/报告']
const briefPurposeOptions = ['知识分享', '产品种草', '销售转化', '工作汇报', '观点说服', '品牌传播']

// 自定义查找替换
const customFindWord = ref('')
const customReplaceWord = ref('')

// 提示词库
const promptCategory = ref('writing')
const promptExpanded = ref(true)
const currentPrompts = computed(() => PROMPT_LIBRARY[promptCategory.value] || PROMPT_LIBRARY.writing)

// 快捷 AI 工具结果
const quickToolType = ref('')
const quickTitles = ref([])
const quickOutline = ref([])
const quickTags = ref([])
const showReport = ref(false)

// 右侧离线 AI 协作助手
const assistantMessages = ref([
  { id: 'assistant_welcome', role: 'assistant', text: '你好，我是 FlowWrite AI 协作助手。你可以让我生成标题、规划大纲、续写正文、润色段落或检查风险表述。' }
])
const assistantInput = ref('')
const assistantLoading = ref(false)
const assistantSuggestions = ['帮我生成 10 个标题', '把当前文章改成小红书风格', '帮我续写下一段', '检查全文风险词']

// 可编辑大纲
const editableOutline = ref([])
const outlineEditorOpen = ref(false)

// 多平台适配
const adapterOpen = ref(false)
const selectedAdaptPlatform = ref('wechat')
const adaptedResult = ref(null)

// 生成与打字机控制
const isGenerating = ref(false)
const isTyping = ref(false)
const isEditMode = ref(false)
const activeBlockId = ref('')
const updatingBlockId = ref('')
const isBlockTyping = ref(false)

const articleBlocks = ref([])
const fullTextContent = ref('')
const currentDraftId = ref('')
const draftList = ref([])

let typingTimer = null
let blockTypingTimer = null

function switchModule(modKey) {
  currentModule.value = modKey
  const subs = SUB_GENRES[modKey] || []
  if (subs.length > 0) {
    selectedGenre.value = subs[0].key
  }
}

// 应用预设爆款模板
function applyPresetTemplate(tmpl) {
  currentModule.value = tmpl.module
  selectedGenre.value = tmpl.genre
  selectedTone.value = tmpl.tone
  selectedLength.value = tmpl.length
  topicText.value = tmpl.topic
  startGenerate()
}

const currentModuleName = computed(() => {
  const mod = CREATION_MODULES.find(m => m.key === currentModule.value)
  return mod ? mod.zh : '深度长文'
})

const currentSubGenres = computed(() => {
  return SUB_GENRES[currentModule.value] || SUB_GENRES.article
})

const currentTopicPlaceholder = computed(() => {
  if (currentModule.value === 'social') return '例如：打工人如何高效自律、好用的AI神器安利、我的独居生活...'
  if (currentModule.value === 'workplace') return '例如：关于数字商城系统推进汇报、年度个人业绩总结、业务合作提案...'
  if (currentModule.value === 'ecommerce') return '例如：智能AI软件终身授权、人体工学机械键盘、降噪无线耳机...'
  if (currentModule.value === 'academic') return '例如：数字化转型对组织韧性的影响机制、用户行为的多维影响因素...'
  if (currentModule.value === 'life') return '例如：公司年会演讲、给长辈的新年祝福、事假申请说明、产品经理岗求职...'
  return '例如：AI工具重塑个人生产力、现代人的深度思考法、自律与自由的底层逻辑...'
})

const textAnalysis = computed(() => {
  if (!fullTextContent.value) return null
  return analyzeTextHealth(fullTextContent.value)
})

const currentSynonyms = computed(() => {
  const loc = currentLocale.value || 'zh'
  return SYNONYM_DICTIONARY[loc] || SYNONYM_DICTIONARY.zh
})

const currentInspirations = computed(() => {
  const loc = currentLocale.value || 'zh'
  return INSPIRATION_TOPICS[loc] || INSPIRATION_TOPICS.zh
})

function getLocalText(obj) {
  const loc = currentLocale.value || 'zh'
  return obj[loc] || obj.zh || obj.en
}

const readingTimeText = computed(() => {
  const count = fullTextContent.value ? fullTextContent.value.length : 0
  const minutes = Math.max(1, Math.ceil(count / 300))
  return `约 ${minutes} 分钟阅读`
})

const generationState = computed(() => {
  if (isGenerating.value) return 'generating'
  if (articleBlocks.value.length > 0) return 'done'
  return 'idle'
})

const stateLabel = computed(() => {
  if (isGenerating.value) {
    return isTyping.value ? '流式创作输出中...' : '构思大纲中...'
  }
  if (articleBlocks.value.length > 0) return '创作完成（支持局部微调）'
  return '就绪，等待创作'
})

function selectInspiration(item) {
  topicText.value = item
}

// ===== 提示词库交互 =====
function copyPrompt(p) {
  const text = p.prompt.replace(/\{主题\}/g, topicText.value.trim() || '你的主题')
  uni.setClipboardData({
    data: text,
    success: () => uni.showToast({ title: '提示词已复制，可直接粘贴使用', icon: 'none' })
  })
}

function usePromptTopic(p) {
  // 把提示词标题作为创作方向填入主题框，便于直接生成
  const guess = p.title.replace(/生成器|生成|模板|框架|公式/g, '').trim()
  topicText.value = guess || p.title
  uni.showToast({ title: `已载入：${p.title}`, icon: 'none' })
}

// ===== 快捷 AI 工具 =====
function runQuickTool(type) {
  const topic = topicText.value.trim() || currentInspirations.value[0]
  if (!topicText.value.trim()) topicText.value = topic
  const lang = currentLocale.value || 'zh'

  if (type === 'titles') {
    quickTitles.value = generateTitleOptions(topic)
    quickToolType.value = 'titles'
    return
  }
  if (type === 'outline') {
    quickOutline.value = generateOutlineDraft(topic)
    quickToolType.value = 'outline'
    return
  }
  if (type === 'tags') {
    quickTags.value = generateHashtags(topic, lang)
    quickToolType.value = 'tags'
    return
  }
  if (type === 'continue') {
    if (articleBlocks.value.length === 0) {
      uni.showToast({ title: '请先生成正文，再使用续写', icon: 'none' })
      return
    }
    const added = continueWriting(fullTextContent.value, topic)
    articleBlocks.value.push({ id: `b_cont_${Date.now()}`, type: 'paragraph', text: added })
    syncFullTextFromBlocks()
    uni.showToast({ title: 'AI 已为你续写一段', icon: 'none' })
    return
  }
  if (type === 'report') {
    if (!fullTextContent.value) {
      uni.showToast({ title: '请先生成正文', icon: 'none' })
      return
    }
    showReport.value = !showReport.value
  }
}

function useQuickTitle(item) {
  if (articleBlocks.value.length > 0 && articleBlocks.value[0].type === 'title') {
    articleBlocks.value[0].text = item.text
    syncFullTextFromBlocks()
    uni.showToast({ title: '已替换文章标题', icon: 'none' })
  } else {
    topicText.value = item.text
    uni.showToast({ title: '已填入主题框', icon: 'none' })
  }
}

function copyQuickTags() {
  if (quickTags.value.length === 0) return
  uni.setClipboardData({
    data: quickTags.value.join(' '),
    success: () => uni.showToast({ title: '话题标签已复制', icon: 'none' })
  })
}

function closeQuickResult() {
  quickToolType.value = ''
}

// ===== AI 协作助手 =====
function askAssistant(text) {
  assistantInput.value = text
  sendAssistantMessage()
}

function clearAssistantMessages() {
  assistantMessages.value = [{ id: `assistant_welcome_${Date.now()}`, role: 'assistant', text: '对话已清空。请告诉我你想生成、修改或检查什么内容。' }]
}

function sendAssistantMessage() {
  const query = assistantInput.value.trim()
  if (!query || assistantLoading.value) return
  assistantMessages.value.push({ id: `assistant_user_${Date.now()}`, role: 'user', text: query })
  assistantInput.value = ''
  assistantLoading.value = true
  const context = {
    topic: topicText.value.trim() || currentInspirations.value[0],
    text: fullTextContent.value,
    blocks: articleBlocks.value,
    activeBlockId: activeBlockId.value,
    lang: currentLocale.value || 'zh'
  }
  setTimeout(() => {
    const reply = getWritingAssistantReply(query, context)
    assistantMessages.value.push({ id: `assistant_reply_${Date.now()}`, role: 'assistant', ...reply })
    if (reply.action === 'titles') {
      quickTitles.value = reply.payload || []
      quickToolType.value = 'titles'
    } else if (reply.action === 'outline') {
      quickOutline.value = reply.payload || []
      editableOutline.value = JSON.parse(JSON.stringify(reply.payload || []))
      outlineEditorOpen.value = true
      quickToolType.value = 'outline'
    } else if (reply.action === 'risk') {
      showReport.value = false
    }
    assistantLoading.value = false
  }, 260)
}

function applyAssistantAction(message) {
  if (!message || !message.action) return
  if (message.action === 'titles') {
    quickTitles.value = message.payload || []
    quickToolType.value = 'titles'
  } else if (message.action === 'outline') {
    quickOutline.value = message.payload || []
    editableOutline.value = JSON.parse(JSON.stringify(message.payload || []))
    outlineEditorOpen.value = true
    quickToolType.value = 'outline'
  } else if (message.action === 'continue') {
    articleBlocks.value.push({ id: `b_assistant_${Date.now()}`, type: 'paragraph', text: message.payload || '' })
    syncFullTextFromBlocks()
    uni.showToast({ title: '已追加 AI 续写内容', icon: 'none' })
  } else if (message.action === 'rewrite') {
    const block = articleBlocks.value.find(item => item.id === activeBlockId.value) || articleBlocks.value.find(item => item.type === 'paragraph')
    if (block && message.payload) {
      block.text = message.payload
      syncFullTextFromBlocks()
      uni.showToast({ title: '已采用 AI 修改', icon: 'none' })
    }
  } else if (message.action === 'risk') {
    uni.showToast({ title: message.payload && message.payload.count ? '请查看风险检测卡片' : '暂未发现内置风险词', icon: 'none' })
  } else if (message.action === 'adapt') {
    adapterOpen.value = true
  }
}

// ===== 可编辑大纲 =====
function openOutlineEditor() {
  if (quickOutline.value.length === 0) {
    const topic = topicText.value.trim() || currentInspirations.value[0]
    quickOutline.value = generateOutlineDraft(topic)
  }
  editableOutline.value = JSON.parse(JSON.stringify(quickOutline.value))
  outlineEditorOpen.value = true
}

function closeOutlineEditor() {
  outlineEditorOpen.value = false
}

function addOutlineItem(level = 2) {
  editableOutline.value.push({ level, text: level === 1 ? '新的文章主题' : '新的章节标题' })
}

function removeOutlineItem(index) {
  editableOutline.value.splice(index, 1)
}

function moveOutlineItem(index, direction) {
  const target = direction === 'up' ? index - 1 : index + 1
  if (target < 0 || target >= editableOutline.value.length) return
  const list = editableOutline.value
  ;[list[index], list[target]] = [list[target], list[index]]
}

function generateFromEditableOutline() {
  const outline = editableOutline.value.filter(item => item.text && item.text.trim())
  if (outline.length === 0) {
    uni.showToast({ title: '请先填写至少一个大纲节点', icon: 'none' })
    return
  }
  const topic = topicText.value.trim() || currentInspirations.value[0]
  const result = generateArticle({
    topic,
    module: currentModule.value,
    genre: selectedGenre.value,
    tone: selectedTone.value,
    length: selectedLength.value,
    lang: currentLocale.value || 'zh',
    brief: brief.value
  })
  const headings = outline.filter(item => item.level <= 2)
  let cursor = 0
  const blocks = result.blocks.map(block => {
    if ((block.type === 'title' || block.type === 'heading') && headings[cursor]) {
      return { ...block, text: headings[cursor++].text }
    }
    return { ...block }
  })
  articleBlocks.value = blocks
  syncFullTextFromBlocks()
  isEditMode.value = false
  outlineEditorOpen.value = false
  uni.showToast({ title: '已按当前大纲生成正文结构', icon: 'none' })
}

// ===== 多平台适配 =====
function openPlatformAdapter() {
  if (!fullTextContent.value) {
    uni.showToast({ title: '请先生成正文，再进行平台适配', icon: 'none' })
    return
  }
  adapterOpen.value = true
  generatePlatformVersion()
}

function generatePlatformVersion() {
  if (!fullTextContent.value) return
  adaptedResult.value = adaptForPlatform(
    fullTextContent.value,
    selectedAdaptPlatform.value,
    topicText.value.trim() || currentInspirations.value[0]
  )
}

function selectAdaptPlatform(platformKey) {
  selectedAdaptPlatform.value = platformKey
  generatePlatformVersion()
}

function copyAdaptedContent() {
  if (!adaptedResult.value || !adaptedResult.value.content) return
  uni.setClipboardData({
    data: adaptedResult.value.content,
    success: () => uni.showToast({ title: '平台适配版本已复制', icon: 'none' })
  })
}


const writingReport = computed(() => {
  if (!fullTextContent.value) return null
  return getWritingReport(fullTextContent.value)
})

// 违禁词与风险表述检测
const riskyCheck = computed(() => {
  if (!fullTextContent.value) return null
  return checkRiskyWords(fullTextContent.value)
})

// 一键替换风险词
function fixRiskyWord(hit) {
  if (!hit || !hit.suggest) return
  articleBlocks.value.forEach(b => {
    b.text = replaceWordInText(b.text, hit.word, hit.suggest)
  })
  syncFullTextFromBlocks()
  uni.showToast({ title: `已替换为「${hit.suggest}」`, icon: 'none' })
}

function getWordCountInText(word) {
  if (!fullTextContent.value || !word) return 0
  return (fullTextContent.value.match(new RegExp(word, 'g')) || []).length
}

function applyWordReplacement(baseWord, targetWord) {
  if (!fullTextContent.value) return
  articleBlocks.value.forEach(b => {
    b.text = replaceWordInText(b.text, baseWord, targetWord)
  })
  syncFullTextFromBlocks()
  uni.showToast({
    title: `已将【${baseWord}】替换为【${targetWord}】`,
    icon: 'none'
  })
}

// 自定义精准替换
function handleCustomReplace() {
  const findW = customFindWord.value.trim()
  const repW = customReplaceWord.value.trim()
  if (!findW) {
    uni.showToast({ title: '请输入要查找的原词', icon: 'none' })
    return
  }
  const count = getWordCountInText(findW)
  if (count === 0) {
    uni.showToast({ title: `未在文中找到【${findW}】`, icon: 'none' })
    return
  }
  applyWordReplacement(findW, repW)
  customFindWord.value = ''
  customReplaceWord.value = ''
}

function copyQuoteText() {
  if (!textAnalysis.value || !textAnalysis.value.goldenQuote) return
  uni.setClipboardData({
    data: textAnalysis.value.goldenQuote,
    success: () => {
      uni.showToast({ title: '已复制金句！', icon: 'none' })
    }
  })
}

function startGenerate() {
  if (isGenerating.value) return
  const topic = topicText.value.trim() || currentInspirations.value[0]
  if (!topicText.value.trim()) {
    topicText.value = topic
  }

  isGenerating.value = true
  isEditMode.value = false
  updatingBlockId.value = ''

  setTimeout(() => {
    const lang = currentLocale.value || 'zh'
    const result = generateArticle({
      topic,
      module: currentModule.value,
      genre: selectedGenre.value,
      tone: selectedTone.value,
      length: selectedLength.value,
      lang,
      brief: brief.value
    })

    articleBlocks.value = result.blocks
    syncFullTextFromBlocks()
    isGenerating.value = false

    const draft = {
      id: 'draft_' + Date.now(),
      title: result.title,
      module: currentModule.value,
      blocks: JSON.parse(JSON.stringify(result.blocks)),
      content: result.content,
      brief: JSON.parse(JSON.stringify(brief.value)),
      wordCount: result.wordCount,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
    currentDraftId.value = draft.id
    draftList.value.unshift(draft)
    if (draftList.value.length > 8) draftList.value.pop()
    saveDrafts()
  }, 400)
}

function handleBlockAction(block, bIndex, action) {
  if (isGenerating.value || isBlockTyping.value) return

  const topic = topicText.value.trim() || currentInspirations.value[0]
  const lang = currentLocale.value || 'zh'
  const newText = rewriteBlock(block, action, topic, lang)

  updatingBlockId.value = block.id
  isBlockTyping.value = true

  let idx = 0
  block.text = ''
  if (blockTypingTimer) clearInterval(blockTypingTimer)

  blockTypingTimer = setInterval(() => {
    idx += 4
    if (idx >= newText.length) {
      block.text = newText
      clearInterval(blockTypingTimer)
      blockTypingTimer = null
      isBlockTyping.value = false
      updatingBlockId.value = ''
      syncFullTextFromBlocks()
      uni.showToast({ title: '段落微调完成！', icon: 'none' })
    } else {
      block.text = newText.substring(0, idx)
    }
  }, 16)
}

function syncFullTextFromBlocks() {
  fullTextContent.value = articleBlocks.value.map(b => b.text).join('\n\n')
}

function regenerate() {
  startGenerate()
}

function quickStartDemo() {
  topicText.value = currentInspirations.value[0]
  startGenerate()
}

function toggleEditMode() {
  if (!isEditMode.value) {
    syncFullTextFromBlocks()
  } else {
    if (fullTextContent.value) {
      const parts = fullTextContent.value.split('\n\n').filter(p => p.trim())
      articleBlocks.value = parts.map((p, i) => ({
        id: `block_manual_${i}`,
        type: i === 0 ? 'title' : (p.startsWith('一、') || p.startsWith('二、') || p.startsWith('三、') || p.startsWith('四、') || p.startsWith('1.') || p.startsWith('2.') ? 'heading' : 'paragraph'),
        text: p
      }))
    }
  }
  isEditMode.value = !isEditMode.value
}

function copyContent() {
  syncFullTextFromBlocks()
  if (!fullTextContent.value) return
  uni.setClipboardData({
    data: fullTextContent.value,
    success: () => {
      uni.showToast({ title: '已复制全文到剪贴板！', icon: 'none' })
    }
  })
}

function exportMarkdown() {
  syncFullTextFromBlocks()
  if (!fullTextContent.value) return
  const md = `# ${articleBlocks.value[0]?.text || 'FlowWrite 文章'}\n\n` + fullTextContent.value
  uni.setClipboardData({
    data: md,
    success: () => {
      uni.showModal({
        title: '已复制 Markdown 格式全文',
        content: md.substring(0, 100) + '...',
        showCancel: false
      })
    }
  })
}

function loadDraft(draft) {
  if (isGenerating.value) return
  currentDraftId.value = draft.id
  if (draft.module) currentModule.value = draft.module
  if (draft.brief) brief.value = { ...brief.value, ...JSON.parse(JSON.stringify(draft.brief)) }
  if (draft.blocks && draft.blocks.length > 0) {
    articleBlocks.value = JSON.parse(JSON.stringify(draft.blocks))
  } else if (draft.content) {
    const parts = draft.content.split('\n\n')
    articleBlocks.value = parts.map((p, i) => ({
      id: `block_d_${i}`,
      type: i === 0 ? 'title' : 'paragraph',
      text: p
    }))
  }
  syncFullTextFromBlocks()
  isEditMode.value = false
}

function deleteDraft(index) {
  draftList.value.splice(index, 1)
  saveDrafts()
}

function clearDrafts() {
  draftList.value = []
  saveDrafts()
}

const STORAGE_KEY_DRAFTS = 'flowwrite_drafts'
function saveDrafts() {
  try {
    uni.setStorageSync(STORAGE_KEY_DRAFTS, JSON.stringify(draftList.value))
  } catch (e) {}
}

function loadSavedDrafts() {
  try {
    const raw = uni.getStorageSync(STORAGE_KEY_DRAFTS)
    if (raw) {
      draftList.value = typeof raw === 'string' ? JSON.parse(raw) : raw
    }
  } catch (e) {}
}

// 文章大纲提取
const articleOutline = computed(() => {
  if (articleBlocks.value.length === 0) return []
  return extractOutline(articleBlocks.value)
})

// 词频统计
const wordFreqList = computed(() => {
  if (!fullTextContent.value) return []
  return getWordFrequencyTop(fullTextContent.value, 10)
})

const wordFreqMax = computed(() => {
  if (wordFreqList.value.length === 0) return 1
  return wordFreqList.value[0].count || 1
})

// 段落上移 / 下移
function handleMoveBlock(index, direction) {
  if (direction === 'up') {
    articleBlocks.value = moveBlockUp(articleBlocks.value, index)
  } else {
    articleBlocks.value = moveBlockDown(articleBlocks.value, index)
  }
  syncFullTextFromBlocks()
  uni.showToast({ title: direction === 'up' ? '已上移' : '已下移', icon: 'none' })
}

// 定位到指定段落
function scrollToBlock(blockId) {
  activeBlockId.value = blockId
  uni.showToast({ title: '已定位到该段落', icon: 'none' })
}

function goHome() {
  uni.navigateTo({ url: '/pages/cart/index' })
}

function goMine() {
  uni.navigateTo({ url: '/pages/mine/mine' })
}

onMounted(() => {
  loadSavedDrafts()
})

onUnmounted(() => {
  if (typingTimer) clearInterval(typingTimer)
  if (blockTypingTimer) clearInterval(blockTypingTimer)
})
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #F5F5F0;
  display: flex;
  flex-direction: column;
}

.writer-container {
  flex: 1;
  padding: 32rpx 0 60rpx;
}

.writer-inner {
  max-width: 1260px;
  margin: 0 auto;
  padding: 0 40rpx;
}

/* 面包屑与产品头部 */
.header-box {
  margin-bottom: 24rpx;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 24rpx;
}

.crumb-link {
  font-size: 24rpx;
  color: #888888;
  cursor: pointer;
}

.crumb-link:hover {
  color: #1A1A1A;
}

.crumb-sep {
  font-size: 20rpx;
  color: #CCCCCC;
}

.crumb-current {
  font-size: 24rpx;
  font-weight: 600;
  color: #1A1A1A;
}

.header-main {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #FFFFFF;
  border-radius: 20px;
  padding: 36rpx 40rpx;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.04);
}

.app-badge-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 12rpx;
  flex-wrap: wrap;
}

.app-icon-badge {
  width: 48rpx;
  height: 48rpx;
  border-radius: 10px;
  background: #1A1A1A;
  display: flex;
  align-items: center;
  justify-content: center;
}

.app-icon-text {
  color: #C8FF3E;
  font-size: 24rpx;
  font-weight: 800;
}

.status-pill {
  display: flex;
  align-items: center;
  gap: 10rpx;
  background: #E8FDE8;
  border: 1px solid #B8EEB8;
  border-radius: 20px;
  padding: 6rpx 16rpx;
}

.pulse-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background: #1FC95B;
}

.status-pill-text {
  font-size: 22rpx;
  font-weight: 600;
  color: #12883B;
}

.version-tag {
  background: #F2F2ED;
  border-radius: 20px;
  padding: 4rpx 16rpx;
}

.version-tag-text {
  font-size: 20rpx;
  color: #777777;
  font-weight: 500;
}

.header-title {
  font-size: 38rpx;
  font-weight: 800;
  color: #1A1A1A;
  margin-bottom: 8rpx;
  display: block;
}

.header-desc {
  font-size: 24rpx;
  color: #777777;
  line-height: 1.5;
}

.back-btn {
  background: #F5F5F0;
  border-radius: 12px;
  padding: 16rpx 28rpx;
  cursor: pointer;
  transition: background 0.2s;
}

.back-btn:hover {
  background: #EAEAE5;
}

.back-btn-text {
  font-size: 24rpx;
  font-weight: 600;
  color: #1A1A1A;
}

/* 一级大场景切换栏 (Tabs) */
.scene-tabs-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-bottom: 24rpx;
  padding-bottom: 6rpx;
}

.scene-tab-item {
  display: flex;
  align-items: center;
  gap: 12rpx;
  background: #FFFFFF;
  border: 1.5px solid #E8E8E2;
  border-radius: 14px;
  padding: 18rpx 32rpx;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s;
}

.scene-tab-item:hover {
  border-color: #1A1A1A;
  transform: translateY(-2rpx);
}

.scene-tab-item.active {
  background: #1A1A1A;
  border-color: #1A1A1A;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.scene-tab-icon {
  font-size: 28rpx;
}

.scene-tab-text {
  font-size: 26rpx;
  font-weight: 700;
  color: #555555;
}

.scene-tab-item.active .scene-tab-text {
  color: #C8FF3E;
}

/* 模板中心横幅 */
.templates-hub {
  background: #FFFFFF;
  border-radius: 16px;
  padding: 24rpx 32rpx;
  margin-bottom: 32rpx;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  border: 1px solid #ECECE6;
}

.hub-header {
  margin-bottom: 16rpx;
}

.hub-title {
  font-size: 24rpx;
  font-weight: 700;
  color: #1A1A1A;
}

.hub-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(360rpx, 1fr));
  gap: 16rpx;
}

.tmpl-card {
  background: #F9F9F6;
  border: 1px solid #E8E8E0;
  border-radius: 12px;
  padding: 16rpx 20rpx;
  cursor: pointer;
  transition: all 0.2s;
}

.tmpl-card:hover {
  background: #F0F8DE;
  border-color: #A6E320;
  transform: translateY(-2rpx);
}

.tmpl-badge {
  display: inline-block;
  background: #1A1A1A;
  border-radius: 6rpx;
  padding: 2rpx 10rpx;
  margin-bottom: 6rpx;
}

.tmpl-badge-text {
  font-size: 18rpx;
  color: #C8FF3E;
  font-weight: 600;
}

.tmpl-card-title {
  font-size: 22rpx;
  font-weight: 700;
  color: #222222;
  display: block;
  margin-bottom: 4rpx;
}

.tmpl-card-desc {
  font-size: 18rpx;
  color: #888888;
  display: block;
}

/* 工作台双栏布局 */
.workspace-grid {
  display: grid;
  grid-template-columns: 480rpx 1fr;
  gap: 32rpx;
  align-items: start;
}

/* 左侧配置面板 */
.panel-left {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.panel-card {
  background: #FFFFFF;
  border-radius: 20px;
  padding: 32rpx;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.04);
}

.panel-card-head {
  margin-bottom: 28rpx;
}

.card-head-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #1A1A1A;
  display: block;
  margin-bottom: 6rpx;
}

.card-head-sub {
  font-size: 22rpx;
  color: #999999;
}

.form-item {
  margin-bottom: 28rpx;
}

.form-label {
  font-size: 24rpx;
  font-weight: 700;
  color: #333333;
  margin-bottom: 12rpx;
  display: block;
}

.tags-group {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.tag-pill {
  background: #F5F5F0;
  border: 1px solid transparent;
  border-radius: 10px;
  padding: 10rpx 20rpx;
  cursor: pointer;
  transition: all 0.2s;
}

.tag-pill:hover {
  background: #EAEAE5;
}

.tag-pill.active {
  background: #1A1A1A;
  border-color: #1A1A1A;
}

.tag-pill-text {
  font-size: 22rpx;
  font-weight: 600;
  color: #555555;
}

.tag-pill.active .tag-pill-text {
  color: #C8FF3E;
}

.select-box {
  display: flex;
  gap: 12rpx;
}

.length-btn {
  flex: 1;
  background: #F5F5F0;
  border-radius: 8px;
  padding: 12rpx 8rpx;
  text-align: center;
  cursor: pointer;
}

.length-btn.active {
  background: #1A1A1A;
}

.length-btn-text {
  font-size: 20rpx;
  font-weight: 600;
  color: #555555;
}

.length-btn.active .length-btn-text {
  color: #C8FF3E;
}

.label-with-clear {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12rpx;
}

.clear-link {
  font-size: 22rpx;
  color: #999999;
  cursor: pointer;
}

.clear-link:hover {
  color: #FF5B5B;
}

.input-wrapper {
  position: relative;
  margin-bottom: 16rpx;
}

.topic-input {
  width: 100%;
  height: 160rpx;
  background: #F8F8F6;
  border: 1.5px solid #E8E8E2;
  border-radius: 12px;
  padding: 16rpx;
  box-sizing: border-box;
  font-size: 24rpx;
  color: #1A1A1A;
  line-height: 1.5;
}

.topic-input:focus {
  border-color: #1A1A1A;
  background: #FFFFFF;
}

.input-counter {
  position: absolute;
  right: 16rpx;
  bottom: 12rpx;
  font-size: 20rpx;
  color: #AAAAAA;
}

.inspirations-box {
  background: #FBFBFA;
  border: 1px dashed #E0E0D8;
  border-radius: 10px;
  padding: 16rpx;
}

.inspire-title {
  font-size: 22rpx;
  color: #888888;
  font-weight: 600;
  margin-bottom: 10rpx;
  display: block;
}

.inspire-tags {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.inspire-tag {
  background: #FFFFFF;
  border: 1px solid #ECECE6;
  border-radius: 6px;
  padding: 8rpx 14rpx;
  cursor: pointer;
  transition: all 0.2s;
}

.inspire-tag:hover {
  background: #F0F9DF;
  border-color: #A6E320;
}

.inspire-tag-text {
  font-size: 22rpx;
  color: #444444;
}

.generate-btn {
  background: #1A1A1A;
  border-radius: 14px;
  padding: 24rpx 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  transition: transform 0.15s, background 0.2s;
}

.generate-btn:hover {
  transform: translateY(-2rpx);
  background: #2B2B2B;
}

.generate-btn.disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.gen-btn-icon {
  font-size: 28rpx;
}

.gen-btn-text {
  color: #C8FF3E;
  font-size: 26rpx;
  font-weight: 700;
  letter-spacing: 1px;
}

/* 查找替换工具卡片 */
.replace-tool-card {
  background: #FFFFFF;
  border-radius: 16px;
  padding: 24rpx;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  border: 1px solid #EAEAE5;
}

.tool-card-head {
  margin-bottom: 12rpx;
}

.tool-card-title {
  font-size: 22rpx;
  font-weight: 700;
  color: #333333;
}

.find-replace-inputs {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.mini-input {
  width: 100%;
  height: 64rpx;
  background: #F8F8F6;
  border: 1px solid #E0E0D8;
  border-radius: 8px;
  padding: 0 14rpx;
  box-sizing: border-box;
  font-size: 22rpx;
  color: #222222;
}

.mini-action-btn {
  background: #1A1A1A;
  border-radius: 8px;
  padding: 12rpx 0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.mini-btn-text {
  font-size: 22rpx;
  font-weight: 600;
  color: #C8FF3E;
}

/* 词汇精修卡片 */
.vocab-card {
  background: #FFFFFF;
  border-radius: 20px;
  padding: 28rpx;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.04);
  border: 1px solid #EAEAE5;
}

.vocab-head {
  margin-bottom: 16rpx;
}

.vocab-title {
  font-size: 26rpx;
  font-weight: 700;
  color: #1A1A1A;
  display: block;
  margin-bottom: 4rpx;
}

.vocab-sub {
  font-size: 20rpx;
  color: #888888;
  display: block;
}

.vocab-groups {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  max-height: 480rpx;
  overflow-y: auto;
}

.vocab-item {
  background: #FBFBFA;
  border-radius: 10px;
  padding: 12rpx 16rpx;
}

.vocab-word-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10rpx;
}

.vocab-base-word {
  font-size: 22rpx;
  font-weight: 700;
  color: #333333;
}

.vocab-count {
  font-size: 20rpx;
  color: #FFA500;
  background: #FFF8E5;
  padding: 2rpx 10rpx;
  border-radius: 6px;
}

.vocab-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
}

.vocab-chip {
  background: #FFFFFF;
  border: 1px solid #E0E0D8;
  border-radius: 6px;
  padding: 6rpx 12rpx;
  cursor: pointer;
  transition: all 0.15s;
}

.vocab-chip:hover {
  background: #1A1A1A;
  border-color: #1A1A1A;
}

.vocab-chip:hover .vocab-chip-text {
  color: #C8FF3E;
}

.vocab-chip-text {
  font-size: 20rpx;
  color: #555555;
  font-weight: 500;
}

/* 草稿箱 */
.draft-card {
  background: #FFFFFF;
  border-radius: 20px;
  padding: 28rpx;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.04);
}

.draft-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16rpx;
}

.draft-head-title {
  font-size: 24rpx;
  font-weight: 700;
  color: #333333;
}

.draft-clear-btn {
  font-size: 20rpx;
  color: #AAAAAA;
  cursor: pointer;
}

.draft-clear-btn:hover {
  color: #FF5B5B;
}

.draft-list {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
  max-height: 400rpx;
  overflow-y: auto;
}

.draft-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #F9F9F7;
  border-radius: 10px;
  padding: 12rpx 16rpx;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all 0.2s;
}

.draft-item:hover {
  background: #F2F2ED;
}

.draft-item.active {
  border-color: #1A1A1A;
  background: #FFFFFF;
}

.draft-item-info {
  flex: 1;
  min-width: 0;
}

.draft-item-title {
  font-size: 22rpx;
  font-weight: 600;
  color: #222222;
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.draft-item-meta {
  font-size: 18rpx;
  color: #999999;
}

.draft-del-btn {
  font-size: 20rpx;
  color: #CCCCCC;
  padding: 0 8rpx;
  cursor: pointer;
}

.draft-del-btn:hover {
  color: #FF5B5B;
}

/* 右侧工作台 */
.panel-right {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

/* 质检与分析卡片 */
.analysis-card {
  background: #FFFFFF;
  border-radius: 16px;
  padding: 24rpx 32rpx;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  border: 1px solid #ECECE6;
}

.analysis-head {
  display: flex;
  align-items: center;
  gap: 28rpx;
  margin-bottom: 16rpx;
}

.score-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100rpx;
  height: 100rpx;
  background: #1A1A1A;
  border-radius: 16rpx;
  flex-shrink: 0;
}

.score-num {
  color: #C8FF3E;
  font-size: 38rpx;
  font-weight: 900;
  line-height: 1;
}

.score-label {
  color: #AAAAAA;
  font-size: 18rpx;
  margin-top: 4rpx;
}

.analysis-meta {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.analysis-line {
  display: flex;
  align-items: center;
  font-size: 22rpx;
}

.meta-label {
  color: #777777;
  font-size: 22rpx;
}

.meta-val {
  color: #1A1A1A;
  font-weight: 600;
  font-size: 22rpx;
}

.meta-val.highlight {
  color: #12883B;
}

.tags-row {
  display: flex;
  align-items: center;
  gap: 8rpx;
  flex-wrap: wrap;
}

.seo-tag {
  background: #F4F4EE;
  border-radius: 6px;
  padding: 2rpx 12rpx;
}

.seo-tag-text {
  font-size: 20rpx;
  color: #555555;
  font-weight: 500;
}

/* 金句海报横幅 */
.golden-quote-banner {
  background: linear-gradient(135deg, #1A1A1A 0%, #333333 100%);
  border-radius: 12px;
  padding: 20rpx 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1);
}

.quote-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8rpx;
}

.quote-tag {
  font-size: 20rpx;
  color: #C8FF3E;
  font-weight: 600;
}

.quote-copy-link {
  font-size: 20rpx;
  color: #FFFFFF;
  text-decoration: underline;
  cursor: pointer;
}

.quote-main-text {
  font-size: 26rpx;
  color: #FFFFFF;
  font-weight: 600;
  line-height: 1.6;
  font-style: italic;
  display: block;
}

.output-card {
  background: #FFFFFF;
  border-radius: 20px;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.04);
  display: flex;
  flex-direction: column;
  min-height: 860rpx;
}

.output-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16rpx;
  padding: 24rpx 32rpx;
  border-bottom: 1px solid #F0F0EB;
}

.output-status-meta {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.state-badge {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 6rpx 16rpx;
  border-radius: 20px;
  background: #F0F0EA;
}

.state-badge.generating {
  background: #FFF8E5;
}

.state-badge.done {
  background: #E8FDE8;
}

.state-badge-dot {
  font-size: 16rpx;
  color: #888888;
}

.state-badge.generating .state-badge-dot {
  color: #FFA500;
  animation: blink 1s infinite;
}

.state-badge.done .state-badge-dot {
  color: #1FC95B;
}

.state-badge-text {
  font-size: 22rpx;
  font-weight: 600;
  color: #333333;
}

.stat-meta-text {
  font-size: 22rpx;
  color: #888888;
}

.output-actions {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.action-btn {
  background: #F5F5F0;
  border-radius: 8px;
  padding: 10rpx 18rpx;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover {
  background: #E8E8E0;
}

.action-btn.active {
  background: #1A1A1A;
}

.action-btn.active .action-btn-text {
  color: #C8FF3E;
}

.action-btn-primary {
  background: #1A1A1A;
}

.action-btn-primary:hover {
  background: #333333;
}

.action-btn-text {
  font-size: 22rpx;
  font-weight: 600;
  color: #333333;
}

.action-btn-primary .action-btn-text {
  color: #C8FF3E;
}

/* 正文渲染区 */
.output-body {
  flex: 1;
  padding: 32rpx;
  min-height: 600rpx;
}

.empty-workspace {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100rpx 40rpx;
  text-align: center;
}

.empty-icon-large {
  font-size: 96rpx;
  margin-bottom: 24rpx;
  display: inline-block;
}

.empty-headline {
  font-size: 32rpx;
  font-weight: 700;
  color: #1A1A1A;
  margin-bottom: 12rpx;
}

.empty-desc {
  font-size: 24rpx;
  color: #888888;
  max-width: 500rpx;
  line-height: 1.6;
  margin-bottom: 32rpx;
}

.quick-try-btn {
  background: #1A1A1A;
  border-radius: 12px;
  padding: 16rpx 32rpx;
  cursor: pointer;
}

.quick-try-text {
  font-size: 24rpx;
  font-weight: 600;
  color: #C8FF3E;
}

/* 交互式段落卡片 */
.interactive-blocks-container {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.hint-bar {
  background: #F8F9F3;
  border: 1px dashed #D0E090;
  border-radius: 10px;
  padding: 14rpx 20rpx;
  margin-bottom: 12rpx;
}

.hint-bar-text {
  font-size: 22rpx;
  color: #557722;
  font-weight: 500;
}

.article-block-card {
  position: relative;
  background: #FFFFFF;
  border: 1px solid #ECECE6;
  border-radius: 14px;
  padding: 24rpx 28rpx;
  transition: all 0.2s;
}

.article-block-card:hover {
  border-color: #1A1A1A;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
}

.article-block-card.active {
  border-color: #1A1A1A;
  background: #FCFCF9;
}

.article-block-card.modifying {
  border-color: #C8FF3E;
  background: #FAFFF0;
}

.block-title-box .block-title-text {
  font-size: 34rpx;
  font-weight: 800;
  color: #1A1A1A;
  line-height: 1.4;
}

.block-heading-box .block-heading-text {
  font-size: 30rpx;
  font-weight: 700;
  color: #1A1A1A;
  border-left: 6rpx solid #C8FF3E;
  padding-left: 14rpx;
}

.block-para-box .block-para-text {
  font-size: 28rpx;
  color: #2E2E2E;
  line-height: 1.85;
  white-space: pre-wrap;
  word-break: break-word;
}

.block-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
  margin-top: 16rpx;
  padding-top: 14rpx;
  border-top: 1px dashed #EAEAE5;
}

.tool-chip {
  background: #F4F4EE;
  border-radius: 6px;
  padding: 6rpx 14rpx;
  cursor: pointer;
  transition: all 0.15s;
}

.tool-chip:hover {
  background: #1A1A1A;
}

.tool-chip:hover .tool-chip-text {
  color: #C8FF3E;
}

.tool-chip-text {
  font-size: 20rpx;
  font-weight: 600;
  color: #555555;
}

.tool-chip-refresh {
  background: #E8F4FE;
}

.tool-chip-refresh .tool-chip-text {
  color: #1890FF;
}

.typing-cursor {
  font-size: 30rpx;
  font-weight: 900;
  color: #1A1A1A;
  animation: blink 0.8s infinite;
  margin-left: 4rpx;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}

.editor-container {
  height: 100%;
}

.full-editor-textarea {
  width: 100%;
  min-height: 650rpx;
  font-size: 28rpx;
  color: #1A1A1A;
  line-height: 1.8;
  border: 1px solid #EAEAE5;
  border-radius: 12px;
  padding: 24rpx;
  box-sizing: border-box;
  background: #FDFDFB;
}

.output-footer {
  padding: 20rpx 32rpx;
  border-top: 1px solid #F5F5F0;
  background: #FAFAF8;
  border-bottom-left-radius: 20px;
  border-bottom-right-radius: 20px;
}

.footer-tip {
  font-size: 20rpx;
  color: #999999;
}

/* 响应式适配 */
@media (max-width: 900px) {
  .workspace-grid {
    grid-template-columns: 1fr;
  }
}

/* ===== 大纲目录面板 ===== */
.outline-card {
  background: #FFFEFA;
  border: 1px solid #E8E6DD;
  border-radius: 16px;
  margin-bottom: 24rpx;
  overflow: hidden;
}
.outline-head {
  padding: 20rpx 28rpx;
  background: linear-gradient(135deg, #F0EDE4, #E8E4DA);
  border-bottom: 1px solid #E0DDD4;
}
.outline-title {
  font-size: 26rpx;
  font-weight: 700;
  color: #3D3929;
}
.outline-list {
  padding: 16rpx 28rpx 20rpx;
}
.outline-item {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 10rpx 16rpx;
  border-radius: 10px;
  margin-bottom: 6rpx;
  cursor: pointer;
  transition: background 0.15s;
}
.outline-item:hover,
.outline-item:active {
  background: rgba(139, 124, 90, 0.08);
}
.outline-h1 {
  padding-left: 16rpx;
}
.outline-h2 {
  padding-left: 48rpx;
}
.outline-bullet {
  font-size: 18rpx;
  color: #8B7C5A;
  flex-shrink: 0;
}
.outline-text {
  font-size: 24rpx;
  color: #4A4A3D;
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ===== 词频统计面板 ===== */
.wordfreq-card {
  background: #FFFEFA;
  border: 1px solid #E8E6DD;
  border-radius: 16px;
  margin-bottom: 24rpx;
  overflow: hidden;
}
.wordfreq-head {
  padding: 20rpx 28rpx;
  background: linear-gradient(135deg, #EDE8F0, #E4DFE8);
  border-bottom: 1px solid #DDD8E0;
}
.wordfreq-title {
  font-size: 26rpx;
  font-weight: 700;
  color: #3D2949;
}
.wordfreq-list {
  padding: 16rpx 28rpx 20rpx;
}
.wordfreq-item {
  display: flex;
  align-items: center;
  gap: 14rpx;
  padding: 8rpx 0;
}
.wf-rank {
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #8B7C5A, #A6956E);
  color: #FFF;
  font-size: 20rpx;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.wf-word {
  font-size: 24rpx;
  color: #3D3929;
  font-weight: 600;
  min-width: 80rpx;
  flex-shrink: 0;
}
.wf-bar-bg {
  flex: 1;
  height: 14rpx;
  background: #F0EDE4;
  border-radius: 8px;
  overflow: hidden;
}
.wf-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #8B7C5A, #C5B896);
  border-radius: 8px;
  transition: width 0.4s ease;
}
.wf-count {
  font-size: 20rpx;
  color: #999;
  flex-shrink: 0;
  min-width: 60rpx;
  text-align: right;
}

/* ===== 段落排序按钮 ===== */
.tool-chip-move {
  background: rgba(90, 120, 139, 0.08) !important;
  border-color: #5A788B !important;
}
.tool-chip-move .tool-chip-text {
  color: #5A788B !important;
}

/* ===== 提示词库 ===== */
.prompt-card {
  background: #FFFFFF;
  border-radius: 16rpx;
  padding: 28rpx;
  margin-top: 24rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}
.prompt-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
}
.prompt-head-left {
  display: flex;
  flex-direction: column;
}
.prompt-title {
  font-size: 28rpx;
  font-weight: 800;
  color: #1A1A1A;
}
.prompt-sub {
  font-size: 22rpx;
  color: #999999;
  margin-top: 6rpx;
}
.prompt-toggle {
  font-size: 22rpx;
  color: #5A788B;
  font-weight: 600;
}
.prompt-cats {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin: 24rpx 0 20rpx;
}
.prompt-cat {
  display: flex;
  align-items: center;
  gap: 6rpx;
  padding: 10rpx 18rpx;
  border-radius: 100rpx;
  background: #F5F5F0;
  border: 2rpx solid transparent;
  cursor: pointer;
}
.prompt-cat.active {
  background: #1A1A1A;
  border-color: #1A1A1A;
}
.prompt-cat-icon {
  font-size: 22rpx;
}
.prompt-cat-text {
  font-size: 22rpx;
  color: #666666;
  font-weight: 600;
}
.prompt-cat.active .prompt-cat-text {
  color: #C8FF3E;
}
.prompt-list {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}
.prompt-item {
  background: #FAFAF7;
  border-radius: 14rpx;
  padding: 22rpx;
  border-left: 6rpx solid #C8FF3E;
}
.prompt-item-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.prompt-item-title {
  font-size: 26rpx;
  font-weight: 800;
  color: #1A1A1A;
}
.prompt-item-desc {
  display: block;
  font-size: 22rpx;
  color: #888888;
  margin-top: 8rpx;
  line-height: 1.5;
}
.prompt-item-text {
  display: block;
  font-size: 22rpx;
  color: #555555;
  margin-top: 14rpx;
  line-height: 1.7;
  background: #FFFFFF;
  border-radius: 10rpx;
  padding: 16rpx;
  white-space: pre-wrap;
  word-break: break-word;
}
.prompt-item-actions {
  display: flex;
  gap: 12rpx;
  margin-top: 16rpx;
}
.prompt-btn {
  padding: 10rpx 20rpx;
  border-radius: 10rpx;
  background: #FFFFFF;
  border: 2rpx solid #E5E5E0;
  cursor: pointer;
}
.prompt-btn-primary {
  background: #1A1A1A;
  border-color: #1A1A1A;
}
.prompt-btn-text {
  font-size: 22rpx;
  color: #666666;
  font-weight: 600;
}
.prompt-btn-primary .prompt-btn-text {
  color: #C8FF3E;
}

/* ===== 快捷 AI 工具条 ===== */
.quick-tools-card {
  background: #FFFFFF;
  border-radius: 16rpx;
  padding: 24rpx 28rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}
.quick-tools-title {
  font-size: 26rpx;
  font-weight: 800;
  color: #1A1A1A;
}
.quick-tools-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 18rpx;
}
.qt-btn {
  padding: 12rpx 22rpx;
  border-radius: 100rpx;
  background: #F5F5F0;
  border: 2rpx solid transparent;
  cursor: pointer;
}
.qt-btn.active {
  background: #1A1A1A;
  border-color: #1A1A1A;
}
.qt-btn-text {
  font-size: 22rpx;
  color: #444444;
  font-weight: 700;
}
.qt-btn.active .qt-btn-text {
  color: #C8FF3E;
}

/* ===== 快捷工具结果卡片 ===== */
.qt-result-card {
  background: #FFFFFF;
  border-radius: 16rpx;
  padding: 26rpx 28rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}
.qt-result-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18rpx;
}
.qt-result-title {
  font-size: 26rpx;
  font-weight: 800;
  color: #1A1A1A;
}
.qt-result-close {
  font-size: 26rpx;
  color: #999999;
  cursor: pointer;
}
.qt-title-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}
.qt-title-item {
  display: flex;
  align-items: center;
  gap: 14rpx;
  padding: 16rpx 18rpx;
  background: #FAFAF7;
  border-radius: 12rpx;
  cursor: pointer;
}
.qt-title-hook {
  font-size: 20rpx;
  color: #1A1A1A;
  background: rgba(200, 255, 62, 0.5);
  padding: 4rpx 12rpx;
  border-radius: 6rpx;
  font-weight: 700;
  flex-shrink: 0;
}
.qt-title-text {
  font-size: 24rpx;
  color: #333333;
  line-height: 1.5;
  flex: 1;
}
.qt-outline-list {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}
.qt-outline-item {
  padding: 8rpx 0;
}
.qt-lv-1 .qt-outline-text {
  font-size: 26rpx;
  font-weight: 800;
  color: #1A1A1A;
}
.qt-lv-2 .qt-outline-text {
  font-size: 24rpx;
  font-weight: 700;
  color: #333333;
  padding-left: 20rpx;
}
.qt-lv-3 .qt-outline-text {
  font-size: 22rpx;
  color: #777777;
  padding-left: 48rpx;
  line-height: 1.6;
}
.qt-tag-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}
.qt-tag {
  padding: 10rpx 18rpx;
  background: rgba(200, 255, 62, 0.25);
  border-radius: 100rpx;
}
.qt-tag-text {
  font-size: 22rpx;
  color: #1A1A1A;
  font-weight: 600;
}
.qt-copy-btn {
  margin-top: 20rpx;
  padding: 14rpx;
  background: #1A1A1A;
  border-radius: 10rpx;
  text-align: center;
  cursor: pointer;
}
.qt-copy-text {
  font-size: 22rpx;
  color: #C8FF3E;
  font-weight: 700;
}

/* ===== 写作体检报告 ===== */
.report-card {
  background: #FFFFFF;
  border-radius: 16rpx;
  padding: 26rpx 28rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}
.report-head {
  display: flex;
  align-items: center;
  gap: 28rpx;
}
.report-score-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 130rpx;
  height: 130rpx;
  border-radius: 50%;
  background: #1A1A1A;
  flex-shrink: 0;
}
.report-score {
  font-size: 44rpx;
  font-weight: 800;
  color: #C8FF3E;
  line-height: 1.1;
}
.report-score-label {
  font-size: 20rpx;
  color: #999999;
  margin-top: 4rpx;
}
.report-dims {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}
.report-dim {
  display: flex;
  align-items: center;
  gap: 12rpx;
}
.report-dim-label {
  font-size: 22rpx;
  color: #666666;
  width: 140rpx;
  flex-shrink: 0;
}
.report-bar-bg {
  flex: 1;
  height: 14rpx;
  background: #F0F0EC;
  border-radius: 100rpx;
  overflow: hidden;
}
.report-bar-fill {
  height: 100%;
  background: #C8FF3E;
  border-radius: 100rpx;
}
.report-dim-score {
  font-size: 22rpx;
  color: #1A1A1A;
  font-weight: 700;
  width: 50rpx;
  text-align: right;
}
.report-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
  margin-top: 22rpx;
  padding-top: 20rpx;
  border-top: 2rpx solid #F0F0EC;
}
.report-stat {
  font-size: 22rpx;
  color: #888888;
}
.report-tips {
  margin-top: 20rpx;
  background: #FAFAF7;
  border-radius: 12rpx;
  padding: 18rpx;
}
.report-tips-title {
  display: block;
  font-size: 23rpx;
  font-weight: 700;
  color: #1A1A1A;
  margin-bottom: 10rpx;
}
.report-tip-item {
  display: block;
  font-size: 22rpx;
  color: #666666;
  line-height: 1.7;
}

/* ===== 风险表述检测 ===== */
.risky-card {
  background: #FFFDF5;
  border: 2rpx solid #F0E0A0;
  border-radius: 16rpx;
  padding: 26rpx 28rpx;
  margin-bottom: 24rpx;
}
.risky-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.risky-title {
  font-size: 26rpx;
  font-weight: 800;
  color: #8B6914;
}
.risky-level {
  font-size: 20rpx;
  font-weight: 700;
  padding: 4rpx 14rpx;
  border-radius: 100rpx;
}
.risky-warn {
  background: rgba(255, 184, 0, 0.2);
  color: #8B6914;
}
.risky-high {
  background: rgba(230, 70, 70, 0.15);
  color: #C0392B;
}
.risky-advice {
  display: block;
  font-size: 22rpx;
  color: #8B7530;
  margin-top: 10rpx;
  line-height: 1.6;
}
.risky-list {
  margin-top: 18rpx;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}
.risky-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  background: #FFFFFF;
  border-radius: 12rpx;
  padding: 16rpx 18rpx;
}
.risky-item-info {
  flex: 1;
  min-width: 0;
}
.risky-word {
  display: block;
  font-size: 24rpx;
  font-weight: 700;
  color: #1A1A1A;
}
.risky-reason {
  display: block;
  font-size: 21rpx;
  color: #999999;
  margin-top: 4rpx;
}
.risky-fix-btn {
  padding: 10rpx 18rpx;
  background: #1A1A1A;
  border-radius: 8rpx;
  flex-shrink: 0;
  cursor: pointer;
}
.risky-fix-text {
  font-size: 21rpx;
  color: #C8FF3E;
  font-weight: 600;
}
/* ===== AI 创作简报 ===== */
.brief-card {
  margin-top: 20rpx;
  padding: 22rpx;
  border-radius: 14rpx;
  background: #FAFAF7;
  border: 1px solid #E7E7DF;
}
.brief-head,
.assistant-head,
.platform-adapter-head,
.editable-outline-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.brief-title,
.assistant-title,
.platform-adapter-title,
.editable-outline-title {
  display: block;
  font-size: 25rpx;
  font-weight: 800;
  color: #1A1A1A;
}
.brief-sub,
.assistant-status,
.platform-adapter-sub,
.editable-outline-sub {
  display: block;
  margin-top: 5rpx;
  font-size: 20rpx;
  color: #999999;
}
.brief-toggle,
.assistant-clear,
.qt-result-open {
  font-size: 21rpx;
  color: #5A788B;
  font-weight: 700;
  cursor: pointer;
}
.brief-body {
  margin-top: 20rpx;
}
.brief-label {
  display: block;
  margin: 14rpx 0 9rpx;
  font-size: 22rpx;
  color: #555555;
  font-weight: 700;
}
.brief-options,
.brief-checks,
.platform-options {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
}
.brief-option {
  padding: 8rpx 14rpx;
  border-radius: 100rpx;
  background: #FFFFFF;
  border: 1px solid #E4E4DC;
  cursor: pointer;
}
.brief-option.active {
  background: #1A1A1A;
  border-color: #1A1A1A;
}
.brief-option-text {
  font-size: 20rpx;
  color: #666666;
}
.brief-option.active .brief-option-text {
  color: #C8FF3E;
}
.brief-input-row {
  display: flex;
  gap: 10rpx;
  margin-top: 14rpx;
}
.brief-input {
  flex: 1;
  min-width: 0;
  height: 58rpx;
  padding: 0 14rpx;
  background: #FFFFFF;
  border: 1px solid #E4E4DC;
  border-radius: 8rpx;
  font-size: 21rpx;
  color: #333333;
}
.brief-checks {
  margin-top: 14rpx;
}
.brief-check {
  display: flex;
  align-items: center;
  gap: 5rpx;
  padding: 7rpx 12rpx;
  border-radius: 8rpx;
  background: #FFFFFF;
  cursor: pointer;
}
.brief-check.active {
  background: rgba(200, 255, 62, 0.28);
}
.brief-check-icon {
  font-size: 22rpx;
  color: #5A788B;
  font-weight: 800;
}
.brief-check-text {
  font-size: 20rpx;
  color: #555555;
}

/* ===== AI 协作助手 ===== */
.assistant-card {
  margin-bottom: 24rpx;
  padding: 26rpx 28rpx;
  border-radius: 18rpx;
  background: linear-gradient(145deg, #FFFFFF 0%, #F7FBF2 100%);
  border: 1px solid #DFE8D8;
  box-shadow: 0 3rpx 16rpx rgba(40, 70, 45, 0.06);
}
.assistant-title-wrap {
  display: flex;
  align-items: center;
  gap: 12rpx;
}
.assistant-avatar {
  width: 54rpx;
  height: 54rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 16rpx;
  background: #1A1A1A;
  color: #C8FF3E;
  font-size: 32rpx;
  font-weight: 800;
}
.assistant-messages {
  max-height: 310rpx;
  overflow-y: auto;
  margin-top: 20rpx;
  padding: 6rpx 2rpx;
}
.assistant-message {
  max-width: 88%;
  margin-bottom: 12rpx;
  padding: 14rpx 16rpx;
  border-radius: 12rpx;
}
.assistant-bot {
  margin-right: auto;
  background: #FFFFFF;
  border: 1px solid #E5EADF;
}
.assistant-user {
  margin-left: auto;
  background: #1A1A1A;
}
.assistant-message-text {
  display: block;
  font-size: 22rpx;
  line-height: 1.65;
  color: #444444;
}
.assistant-user .assistant-message-text {
  color: #C8FF3E;
}
.assistant-typing {
  color: #789080;
  animation: assistantPulse 1.2s infinite;
}
.assistant-action-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
  margin-top: 12rpx;
}
.assistant-action-btn {
  padding: 7rpx 12rpx;
  border-radius: 8rpx;
  background: #1A1A1A;
  cursor: pointer;
}
.assistant-action-btn text {
  font-size: 19rpx;
  color: #C8FF3E;
  font-weight: 700;
}
.assistant-suggestions {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
  margin-top: 4rpx;
}
.assistant-suggestion {
  padding: 7rpx 12rpx;
  border-radius: 100rpx;
  background: #FFFFFF;
  border: 1px solid #DFE8D8;
  cursor: pointer;
}
.assistant-suggestion text {
  font-size: 19rpx;
  color: #5A788B;
}
.assistant-input-row {
  display: flex;
  gap: 10rpx;
  margin-top: 14rpx;
}
.assistant-input {
  flex: 1;
  min-width: 0;
  height: 66rpx;
  padding: 0 18rpx;
  border-radius: 10rpx;
  background: #FFFFFF;
  border: 1px solid #DDE5D8;
  font-size: 22rpx;
  color: #333333;
}
.assistant-send {
  width: 66rpx;
  height: 66rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10rpx;
  background: #1A1A1A;
  cursor: pointer;
}
.assistant-send text {
  font-size: 32rpx;
  color: #C8FF3E;
  font-weight: 800;
}
.assistant-disclaimer {
  display: block;
  margin-top: 12rpx;
  font-size: 18rpx;
  line-height: 1.5;
  color: #9AA59A;
}
@keyframes assistantPulse {
  0%, 100% { opacity: 0.45; }
  50% { opacity: 1; }
}

/* ===== 大纲编辑器 ===== */
.qt-result-head-actions {
  display: flex;
  align-items: center;
  gap: 16rpx;
}
.editable-outline-card,
.platform-adapter-card {
  margin-bottom: 24rpx;
  padding: 26rpx 28rpx;
  border-radius: 16rpx;
  background: #FFFFFF;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}
.editable-outline-list {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
  margin-top: 20rpx;
}
.editable-outline-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 9rpx 10rpx;
  border-radius: 9rpx;
  background: #FAFAF7;
}
.editable-level-1 { border-left: 5rpx solid #1A1A1A; }
.editable-level-2 { margin-left: 20rpx; border-left: 5rpx solid #C8FF3E; }
.editable-level-3 { margin-left: 40rpx; border-left: 5rpx solid #D9D9D0; }
.editable-outline-level {
  width: 34rpx;
  font-size: 18rpx;
  color: #999999;
  font-weight: 700;
}
.editable-outline-input {
  flex: 1;
  min-width: 0;
  height: 52rpx;
  padding: 0 10rpx;
  background: #FFFFFF;
  border: 1px solid #E5E5DF;
  border-radius: 7rpx;
  font-size: 21rpx;
  color: #333333;
}
.editable-outline-actions {
  display: flex;
  gap: 8rpx;
}
.editable-outline-actions text {
  width: 34rpx;
  height: 34rpx;
  line-height: 34rpx;
  text-align: center;
  border-radius: 6rpx;
  background: #FFFFFF;
  color: #5A788B;
  font-size: 22rpx;
  cursor: pointer;
}
.editable-outline-actions .editable-delete { color: #C0392B; }
.editable-outline-footer {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
  margin-top: 18rpx;
}
.outline-add-btn,
.outline-generate-btn {
  padding: 11rpx 16rpx;
  border-radius: 9rpx;
  background: #F5F5F0;
  cursor: pointer;
}
.outline-add-btn text {
  font-size: 20rpx;
  color: #5A788B;
  font-weight: 700;
}
.outline-generate-btn {
  background: #1A1A1A;
  margin-left: auto;
}
.outline-generate-btn text {
  font-size: 20rpx;
  color: #C8FF3E;
  font-weight: 700;
}

/* ===== 多平台适配 ===== */
.platform-options {
  margin-top: 20rpx;
}
.platform-option {
  display: flex;
  align-items: center;
  gap: 6rpx;
  padding: 10rpx 15rpx;
  border-radius: 100rpx;
  background: #F5F5F0;
  border: 1px solid transparent;
  cursor: pointer;
}
.platform-option.active {
  background: #1A1A1A;
  border-color: #1A1A1A;
}
.platform-icon { font-size: 21rpx; }
.platform-label {
  font-size: 20rpx;
  color: #666666;
  font-weight: 700;
}
.platform-option.active .platform-label { color: #C8FF3E; }
.adapted-result {
  margin-top: 18rpx;
  padding-top: 18rpx;
  border-top: 1px solid #F0F0EB;
}
.adapted-result-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}
.adapted-result-title {
  flex: 1;
  font-size: 24rpx;
  color: #1A1A1A;
  font-weight: 800;
}
.adapted-result-count {
  font-size: 19rpx;
  color: #999999;
  white-space: nowrap;
}
.adapted-result-note {
  display: block;
  margin-top: 7rpx;
  font-size: 20rpx;
  line-height: 1.5;
  color: #788878;
}
.adapted-result-text {
  width: 100%;
  min-height: 260rpx;
  box-sizing: border-box;
  margin-top: 14rpx;
  padding: 14rpx;
  border-radius: 9rpx;
  background: #FAFAF7;
  font-size: 21rpx;
  line-height: 1.65;
  color: #444444;
}
.adapted-actions {
  display: flex;
  gap: 10rpx;
  margin-top: 12rpx;
}
.adapted-copy-btn {
  padding: 11rpx 16rpx;
  border-radius: 8rpx;
  background: #1A1A1A;
  cursor: pointer;
}
.adapted-copy-btn text {
  font-size: 20rpx;
  color: #C8FF3E;
  font-weight: 700;
}
.adapted-copy-btn.secondary {
  background: #F5F5F0;
}
.adapted-copy-btn.secondary text { color: #5A788B; }

@media screen and (max-width: 750px) {
  .brief-input-row { flex-direction: column; }
  .outline-generate-btn { margin-left: 0; }
  .assistant-card { padding: 22rpx; }
  .assistant-messages { max-height: 360rpx; }
}
</style>
