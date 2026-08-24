<template>
  <view class="page">
    <TopBanner />
    <NavBar />

    <view class="writer-container">
      <view class="writer-inner">
        <!-- 头部产品横幅与面包屑 -->
        <view class="header-box">
          <view class="breadcrumb">
            <text class="crumb-link" @tap="goHome">{{ tt('product.home') }}</text>
            <text class="crumb-sep">></text>
            <text class="crumb-link" @tap="goMine">{{ tt('mine.title') }}</text>
            <text class="crumb-sep">></text>
            <text class="crumb-current">{{ tt('writer.ui.productName') }}</text>
          </view>

          <view class="header-main">
            <view class="header-left">
              <view class="app-badge-row">
                <view class="app-icon-badge">
                  <text class="app-icon-text">FW</text>
                </view>
                <view class="status-pill active">
                  <view class="pulse-dot"></view>
                  <text class="status-pill-text">{{ licenseActiveText }}</text>
                </view>
                <view class="version-tag">
                  <text class="version-tag-text">{{ tt('writer.ui.versionFeatures') }}</text>
                </view>
                <view class="ai-provider-header-status" :class="aiProviderConfig.mode === 'offline' || aiProviderConnected ? 'ready' : 'warning'">
                  <text>{{ aiProviderStatusLabel }}</text>
                </view>
              </view>
              <text class="header-title">{{ tt('writer.ui.headerTitle') }}</text>
              <text class="header-desc">{{ tt('writer.ui.headerDescription') }}</text>
            </view>
            <view class="header-right">
              <view class="header-actions">
                <view class="focus-btn" :class="{ active: focusMode }" @tap="focusMode = !focusMode">
                  <text class="focus-btn-text">{{ focusMode ? tt('writer.ui.exitFocusMode') : tt('writer.ui.enterFocusMode') }}</text>
                </view>
                <view class="back-btn" @tap="goMine">
                  <text class="back-btn-text">{{ tt('writer.ui.backToProfile') }}</text>
                </view>
              </view>
            </view>
          </view>
        </view>

        <AiProviderPanel
          :open="aiProviderOpen"
          :config="aiProviderConfig"
          :modes="AI_MODES"
          :connected="aiProviderConnected"
          :testing="aiProviderTesting"
          :message="aiProviderMessage"
          :masked-key="maskedAiApiKey"
          @update:open="aiProviderOpen = $event"
          @update:config="updateAiProviderConfig"
          @save="saveAiProvider"
          @test="testAiProvider"
        />

        <!-- 一级大场景切换栏 (Tabs) -->
        <view id="writer-scene-tabs" class="scene-tabs-bar">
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

        <!-- AI 写作流程导航 -->
        <view class="workflow-bar">
          <view
            v-for="step in workflowSteps"
            :key="step.key"
            class="workflow-step"
            :class="{ active: currentWorkflowStep === step.key, done: workflowStepDone(step.key) }"
            @tap="handleWorkflowStep(step.key)"
          >
            <text class="workflow-step-icon">{{ workflowStepDone(step.key) ? '✓' : step.icon }}</text>
            <text class="workflow-step-label">{{ workflowLabel(step) }}</text>
          </view>
        </view>

        <view v-show="!focusMode">
          <StudioCockpitCard
            :drafts="studioStats.drafts"
            :ideas="studioStats.ideas"
            :materials="studioStats.materials"
            :sources="studioStats.sources"
            :words="studioStats.words"
            :streak="writingSummary.streak"
            :lifetime="writingSummary.totalWords"
            :today-words="writingSummary.todayWords"
            :top-scene-label="topSceneLabel"
            :scene-key="currentModule"
            :scene-name="currentModuleName"
            :scene-icon="currentModuleIcon"
            :engine-label="aiProviderStatusLabel"
            :engine-ready="aiProviderConfig.mode === 'offline' || aiProviderConnected"
            :recent-drafts="recentStudioDrafts"
            @capability="handleStudioCapability"
            @open-draft="loadDraft"
          />
        </view>

        <view v-show="!focusMode">
          <StudioDeskCard
            :scene-key="currentModule"
            :length-key="selectedLength"
            :tone-key="selectedTone"
            :upcoming-ideas="upcomingStudioIdeas"
            @formula="applyOpeningFormula"
            @check="handleDeskCheck"
            @open-idea="selectContentIdea"
          />
        </view>

        <view id="writer-kit" v-show="!focusMode">
          <StudioKitCard
            :tab="kitTab"
            :topic="topicText"
            :audience="brief.audience"
            :titles="kitTitles"
            :quotes="kitQuotes"
            :feedback="kitFeedback"
            :preview="kitPreview"
            :glossary-issues="kitGlossaryIssues"
            :assist="kitAssist"
            :ideas="workspaceIdeas"
            :selected-idea-ids="selectedBatchIdeaIds"
            :batch-running="batchRunning"
            :batch-progress="batchProgress"
            :active-lang="kitActiveLang"
            :translating="kitTranslating"
            :alt-draft="kitAltDraft"
            @update:tab="kitTab = $event"
            @refresh-titles="refreshKitTitles"
            @apply-title="useQuickTitle"
            @copy-quote="copyKitQuote"
            @jump-reader="jumpKitReader"
            @apply-glossary="applyKitGlossary"
            @toggle-idea="toggleBatchIdea"
            @run-batch="runBatchQueue"
            @translate="translateKitLang"
            @apply-lang="applyKitLang"
            @export="exportKit"
            @save-playbook="savePlaybookFromKit"
          />
        </view>

        <!-- 项目工作区 -->
        <view v-show="!focusMode">
        <WorkspaceCard
          :workspace-list="workspaceList"
          :active-workspace-id="activeWorkspaceId"
          :active-workspace="activeWorkspace"
          :panel-open="workspacePanelOpen"
          :draft-name="workspaceDraftName"
          :editing-id="workspaceEditingId"
          :editing-name="workspaceEditingName"
          :default-workspace-id="DEFAULT_WORKSPACE_ID"
          @update:panel-open="workspacePanelOpen = $event"
          @update:draft-name="workspaceDraftName = $event"
          @update:editing-name="workspaceEditingName = $event"
          @create="createWorkspace"
          @switch="switchWorkspace"
          @begin-rename="beginRenameWorkspace"
          @cancel-rename="cancelRenameWorkspace"
          @save-rename="saveWorkspaceRename"
          @delete="deleteWorkspace"
        />
        </view>

        <view v-show="!focusMode">
        <ProjectMemoryCard
          :open="projectMemoryOpen"
          :memory="activeProjectMemory"
          :injection-enabled="memoryInjectionEnabled"
          :injection-summary="memoryInjectionSummary"
          @update:open="projectMemoryOpen = $event"
          @update:memory="updateProjectMemory"
          @save="saveCurrentProjectMemory"
          @toggle-injection="toggleMemoryInjection"
          @add-confirmed-fact="addProjectConfirmedFact"
          @delete-confirmed-fact="deleteProjectConfirmedFact"
        />
        </view>

        <!-- 预设爆款案例模板横幅 (一键装载) -->
        <view v-show="!focusMode" class="templates-hub">
          <view class="hub-header">
            <view>
              <text class="hub-title">{{ tt('writer.ui.templatesTitle') }}</text>
              <text class="hub-sub">{{ tt('writer.studio.templatesSub') }}</text>
            </view>
            <text class="hub-count">{{ tt('writer.studio.templateCount', { count: PRESET_TEMPLATES.length + workspaceTemplates.length }) }}</text>
          </view>
          <view class="hub-grid">
            <view
              v-for="tmpl in workspaceTemplates"
              :key="tmpl.id"
              class="tmpl-card recommended"
              @tap="applyCustomTemplate(tmpl)"
            >
              <view class="tmpl-card-top">
                <view class="tmpl-badge">
                  <text class="tmpl-badge-text">{{ tt('writer.kit.myPlaybook') }}</text>
                </view>
              </view>
              <text class="tmpl-card-title">{{ tmpl.title }}</text>
              <text class="tmpl-card-desc">{{ tmpl.desc || tt('writer.ui.customConfig') }}</text>
              <view class="tmpl-card-foot">
                <text class="custom-template-delete" @tap.stop="deleteCustomTemplate(tmpl.id)">{{ tt('writer.ui.delete') }}</text>
                <text class="tmpl-run">{{ tt('writer.studio.generateNow') }}</text>
              </view>
            </view>
            <view
              v-for="tmpl in PRESET_TEMPLATES"
              :key="tmpl.id"
              class="tmpl-card"
              :class="{ recommended: tmpl.module === currentModule }"
              @tap="applyPresetTemplate(tmpl)"
            >
              <view class="tmpl-card-top">
                <view class="tmpl-badge">
                  <text class="tmpl-badge-text">{{ templateGenreLabel(tmpl) }}</text>
                </view>
                <text v-if="tmpl.module === currentModule" class="tmpl-match">{{ tt('writer.studio.sceneMatch') }}</text>
              </view>
              <text class="tmpl-card-title">{{ templateText(tmpl, 'title') }}</text>
              <text class="tmpl-card-desc">{{ templateText(tmpl, 'desc') }}</text>
              <view class="tmpl-card-foot">
                <text class="tmpl-load" @tap.stop="applyTemplateConfig(tmpl, false)">{{ tt('writer.studio.loadOnly') }}</text>
                <text class="tmpl-run">{{ tt('writer.studio.generateNow') }}</text>
              </view>
            </view>
          </view>
          <view class="custom-template-panel">
            <view class="custom-template-head">
              <view>
                <text class="custom-template-title">{{ tt('writer.ui.customTemplatesTitle') }}</text>
                <text class="custom-template-sub">{{ tt('writer.ui.customTemplatesSubtitle') }}</text>
              </view>
              <text class="custom-template-toggle" @tap="customTemplateOpen = !customTemplateOpen">{{ customTemplateOpen ? tt('writer.ui.collapse') : tt('writer.ui.expand') }}</text>
            </view>
            <view v-if="customTemplateOpen" class="custom-template-body">
              <view class="custom-template-create-row">
                <input class="custom-template-input" v-model="customTemplateName" :placeholder="tt('writer.ui.templateNamePlaceholder')" />
                <input class="custom-template-input" v-model="customTemplateDesc" :placeholder="tt('writer.ui.templateDescPlaceholder')" />
                <view class="custom-template-save-btn" @tap="saveCustomTemplate"><text>{{ tt('writer.ui.saveCurrentConfig') }}</text></view>
              </view>
              <view v-if="workspaceTemplates.length" class="custom-template-list">
                <view v-for="template in workspaceTemplates" :key="template.id" class="custom-template-item">
                  <view class="custom-template-info" @tap="applyCustomTemplate(template)">
                    <text class="custom-template-item-title">{{ template.title }}</text>
                    <text class="custom-template-item-desc">{{ template.desc || tt('writer.ui.customConfig') }}</text>
                  </view>
                  <text class="custom-template-delete" @tap.stop="deleteCustomTemplate(template.id)">{{ tt('writer.ui.delete') }}</text>
                </view>
              </view>
              <text v-else class="custom-template-empty">{{ tt('writer.ui.customTemplatesEmpty') }}</text>
            </view>
          </view>
        </view>

        <!-- 工作台双栏主体 -->
        <view class="workspace-grid">
          <!-- 左侧：参数与输入控制面板 -->
          <view class="panel-left">
            <!-- 内容日历与选题库 -->
            <ContentCalendarCard
              v-show="!focusMode"
              :open="contentCalendarOpen"
              :idea-draft="ideaDraft"
              :idea-statuses="ideaStatuses"
              :writing-platforms="WRITING_PLATFORMS"
              :filtered-ideas="filteredContentIdeas"
              :active-idea-id="activeIdeaId"
              :status-filter="ideaStatusFilter"
              @update:open="contentCalendarOpen = $event"
              @update:idea-draft="ideaDraft = $event"
              @update:status-filter="ideaStatusFilter = $event"
              @save="saveContentIdea"
              @select-idea="selectContentIdea"
              @delete="deleteContentIdea"
            />

            <view class="panel-card">
              <view class="panel-card-head">
                <text class="card-head-title">{{ tt('writer.ui.creativeParams') }}</text>
                <text class="card-head-sub">{{ tt('writer.ui.selectedScene', { scene: currentModuleName }) }}</text>
                <text class="scene-spec-line">{{ tt(`writer.studio.scenes.${currentModule}.structure`) }}</text>
              </view>

              <!-- 二级细分体裁 -->
              <view class="form-item">
                <text class="form-label">{{ tt('writer.ui.genreType') }}</text>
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
                <text class="form-label">{{ tt('writer.ui.toneStyle') }}</text>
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
                <text class="form-label">{{ tt('writer.ui.articleLength') }}</text>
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
              <view id="writer-topic" class="form-item">
                <view class="label-with-clear">
                  <text class="form-label">{{ tt('writer.ui.topicCore') }}</text>
                  <text v-if="topicText" class="clear-link" @tap="topicText = ''">{{ tt('writer.ui.clearText') }}</text>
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
                  <text class="inspire-title">{{ tt('writer.ui.inspirations') }}</text>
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
                <view class="formula-box">
                  <text class="inspire-title">{{ tt('writer.desk.formulasTitle') }}</text>
                  <view class="formula-list">
                    <view v-for="item in openingFormulas" :key="item.key" class="formula-chip" @tap="applyOpeningFormula(item.topic)">
                      <text class="formula-chip-title">{{ item.title }}</text>
                      <text class="formula-chip-text">{{ item.topic }}</text>
                    </view>
                  </view>
                </view>
              </view>

              <!-- AI 创作简报 -->
              <view class="brief-card">
                <view class="brief-head" @tap="briefExpanded = !briefExpanded">
                  <view>
                    <text class="brief-title">{{ tt('writer.ui.briefTitle') }}</text>
                    <text class="brief-sub">{{ briefExpanded ? tt('writer.ui.briefSubtitle') : briefSummaryText }}</text>
                  </view>
                  <text class="brief-toggle">{{ briefExpanded ? tt('writer.ui.collapse') + ' ▲' : tt('writer.ui.expand') + ' ▼' }}</text>
                </view>
                <view v-if="briefExpanded" class="brief-body">
                  <text class="brief-label">{{ tt('writer.ui.briefAudience') }}</text>
                  <view class="brief-options">
                    <view v-for="item in briefAudienceOptions" :key="item" class="brief-option" :class="{ active: brief.audience === item }" @tap="brief.audience = item">
                      <text class="brief-option-text">{{ briefOptionLabel('audience', item) }}</text>
                    </view>
                  </view>
                  <text class="brief-label">{{ tt('writer.ui.briefPlatform') }}</text>
                  <view class="brief-options">
                    <view v-for="item in briefPlatformOptions" :key="item" class="brief-option" :class="{ active: brief.platform === item }" @tap="brief.platform = item">
                      <text class="brief-option-text">{{ briefOptionLabel('platform', item) }}</text>
                    </view>
                  </view>
                  <text class="brief-label">{{ tt('writer.ui.briefPurpose') }}</text>
                  <view class="brief-options">
                    <view v-for="item in briefPurposeOptions" :key="item" class="brief-option" :class="{ active: brief.purpose === item }" @tap="brief.purpose = item">
                      <text class="brief-option-text">{{ briefOptionLabel('purpose', item) }}</text>
                    </view>
                  </view>
                  <text class="brief-label">{{ tt('writer.ui.briefBrandStyle') }}</text>
                  <view class="brief-options">
                    <view v-for="item in briefStyleOptions" :key="item" class="brief-option" :class="{ active: brief.brandStyle === item }" @tap="brief.brandStyle = item">
                      <text class="brief-option-text">{{ briefOptionLabel('style', item) }}</text>
                    </view>
                  </view>
                  <text class="brief-label">{{ tt('writer.ui.briefPerson') }}</text>
                  <view class="brief-options">
                    <view v-for="item in briefPersonOptions" :key="item" class="brief-option" :class="{ active: brief.person === item }" @tap="brief.person = item">
                      <text class="brief-option-text">{{ briefOptionLabel('person', item) }}</text>
                    </view>
                  </view>
                  <text class="brief-label">{{ tt('writer.ui.briefDensity') }}</text>
                  <view class="brief-options">
                    <view v-for="item in briefDensityOptions" :key="item" class="brief-option" :class="{ active: brief.density === item }" @tap="brief.density = item">
                      <text class="brief-option-text">{{ briefOptionLabel('density', item) }}</text>
                    </view>
                  </view>
                  <text class="brief-label">{{ tt('writer.ui.briefCreativity') }}</text>
                  <view class="brief-options">
                    <view v-for="item in briefCreativityOptions" :key="item" class="brief-option" :class="{ active: brief.creativity === item }" @tap="brief.creativity = item">
                      <text class="brief-option-text">{{ briefOptionLabel('creativity', item) }}</text>
                    </view>
                  </view>
                  <text class="brief-label">{{ tt('writer.ui.briefMaterials') }}</text>
                  <textarea class="brief-material-input" v-model="brief.materials" maxlength="800" :placeholder="tt('writer.ui.briefMaterialsPlaceholder')" />
                  <text class="brief-material-count">{{ brief.materials.length }}/800</text>
                  <view class="brief-input-row">
                    <input class="brief-input" v-model="brief.keywords" :placeholder="tt('writer.ui.briefKeywordsPlaceholder')" />
                    <input class="brief-input" v-model="brief.avoidWords" :placeholder="tt('writer.ui.briefAvoidPlaceholder')" />
                  </view>
                  <view class="brief-checks">
                    <view class="brief-check" :class="{ active: brief.includeData }" @tap="brief.includeData = !brief.includeData">
                      <text class="brief-check-icon">{{ brief.includeData ? '✓' : '○' }}</text><text class="brief-check-text">{{ tt('writer.ui.includeData') }}</text>
                    </view>
                    <view class="brief-check" :class="{ active: brief.includeCase }" @tap="brief.includeCase = !brief.includeCase">
                      <text class="brief-check-icon">{{ brief.includeCase ? '✓' : '○' }}</text><text class="brief-check-text">{{ tt('writer.ui.includeCase') }}</text>
                    </view>
                    <view class="brief-check" :class="{ active: brief.includeCTA }" @tap="brief.includeCTA = !brief.includeCTA">
                      <text class="brief-check-icon">{{ brief.includeCTA ? '✓' : '○' }}</text><text class="brief-check-text">{{ tt('writer.ui.includeCTA') }}</text>
                    </view>
                    <view class="brief-check" :class="{ active: brief.useEmoji }" @tap="brief.useEmoji = !brief.useEmoji">
                      <text class="brief-check-icon">{{ brief.useEmoji ? '✓' : '○' }}</text><text class="brief-check-text">{{ tt('writer.ui.useEmoji') }}</text>
                    </view>
                    <view class="brief-check" :class="{ active: brief.includeQuote }" @tap="brief.includeQuote = !brief.includeQuote">
                      <text class="brief-check-icon">{{ brief.includeQuote ? '✓' : '○' }}</text><text class="brief-check-text">{{ tt('writer.ui.includeQuote') }}</text>
                    </view>
                  </view>
                </view>
              </view>

              <!-- 开始生成按钮 -->
              <view class="generate-btn" :class="{ disabled: isGenerating }" @tap="startGenerate">
                <text class="gen-btn-icon">{{ isGenerating ? '⏳' : '✨' }}</text>
                <text class="gen-btn-text">{{ isGenerating ? tt('writer.ui.generating') : tt('writer.ui.startGenerate') }}</text>
              </view>
            </view>

            <!-- 素材与品牌声音资产库 -->
            <AssetLibraryCard
              v-show="!focusMode"
              :open="materialLibraryOpen"
              :material-types="materialTypes"
              :material-draft="materialDraft"
              :workspace-materials="workspaceMaterials"
              :selected-material-ids="selectedMaterialIds"
              :brand-voice-draft="brandVoiceDraft"
              :brand-voice-profile="brandVoiceProfile"
              :workspace-voices="workspaceVoices"
              :selected-brand-voice-id="selectedBrandVoiceId"
              :recall-topic="recallTopic"
              :recalled-materials="recalledMaterials"
              @update:open="materialLibraryOpen = $event"
              @update:material-draft="materialDraft = $event"
              @update:brand-voice-draft="brandVoiceDraft = $event"
              @save-material="saveMaterial"
              @toggle-material="toggleMaterial"
              @delete-material="deleteMaterial"
              @use-recalled-material="useRecalledMaterial"
              @extract-brand-voice="extractBrandVoice"
              @save-brand-voice="saveBrandVoice"
              @select-brand-voice="selectBrandVoice"
              @delete-brand-voice="deleteBrandVoice"
            />

            <!-- 资料与引用库 -->
            <SourceLibraryCard
              v-show="!focusMode"
              :open="sourceLibraryOpen"
              :source-draft="sourceDraft"
              :sources="workspaceSources"
              :selected-source-ids="selectedSourceIds"
              :recall-topic="recallTopic"
              :recalled-sources="recalledSources"
              @update:open="sourceLibraryOpen = $event"
              @update:source-draft="sourceDraft = $event"
              @save="saveSource"
              @toggle="toggleSource"
              @insert-citation="insertSourceCitation"
              @use-recalled-source="useRecalledSource"
              @copy-citation="copySourceCitation"
              @toggle-verified="toggleSourceVerified"
              @delete="deleteSource"
            />

            <!-- 专业提示词库 -->
            <PromptLibraryCard
              v-show="!focusMode"
              :open="promptExpanded"
              :selected-category="promptCategory"
              :categories="PROMPT_CATEGORIES"
              :prompts="currentPrompts"
              :locale="currentLocale"
              @update:open="promptExpanded = $event"
              @update:category="promptCategory = $event"
              @copy="copyPrompt"
              @use-topic="usePromptTopic"
            />

            <!-- 自定义全文精确查找与替换工具 -->
            <view class="replace-tool-card" v-if="articleBlocks.length > 0">
              <view class="tool-card-head">
                <text class="tool-card-title">{{ tt('writer.ui.findReplaceTitle') }}</text>
              </view>
              <view class="find-replace-inputs">
                <input class="mini-input" :placeholder="tt('writer.ui.findPlaceholder')" v-model="customFindWord" />
                <input class="mini-input" :placeholder="tt('writer.ui.replacePlaceholder')" v-model="customReplaceWord" />
                <view class="mini-action-btn" @tap="handleCustomReplace">
                  <text class="mini-btn-text">{{ tt('writer.ui.replaceAll') }}</text>
                </view>
              </view>
            </view>

            <!-- 词汇与单字精修替换面板 -->
            <view class="vocab-card" v-if="articleBlocks.length > 0">
              <view class="vocab-head">
                <text class="vocab-title">{{ tt('writer.ui.vocabTitle') }}</text>
                <text class="vocab-sub">{{ tt('writer.ui.vocabSubtitle') }}</text>
              </view>
              <view class="vocab-groups">
                <view class="vocab-item" v-for="(suggestions, baseWord) in currentSynonyms" :key="baseWord">
                  <view class="vocab-word-row">
                    <text class="vocab-base-word">{{ tt('writer.ui.originalWord', { word: baseWord }) }}</text>
                    <text class="vocab-count" v-if="getWordCountInText(baseWord) > 0">{{ tt('writer.ui.occurrences', { count: getWordCountInText(baseWord) }) }}</text>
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

            <!-- 版本管理与多版本生成 -->
            <VersionManagerCard
              v-show="!focusMode"
              :current-draft-id="currentDraftId"
              :version-type="versionType"
              :version-type-options="versionTypeOptions"
              :full-text-content="fullTextContent"
              :workspace-drafts="workspaceDrafts"
              :compare-open="compareOpen"
              :compare-draft="compareDraft"
              :compare-history-length="compareHistoryLength"
              :current-compare-stats="currentCompareStats"
              :compare-diff="compareDiff"
              @update:version-type="versionType = $event"
              @save="saveCurrentVersion"
              @generate="generateVersion"
              @clear="clearDrafts"
              @load="loadDraft"
              @branch="branchFromDraft"
              @compare="openDraftCompare"
              @delete="deleteDraft"
              @close-compare="compareOpen = false"
              @restore="restoreComparedDraft"
            />
          </view>

          <!-- 右侧：生成展示与交互微调工作台 -->
          <view class="panel-right">
            <!-- 右侧 AI 协作助手 -->
            <view class="assistant-card">
              <view class="assistant-head" @tap="assistantOpen = !assistantOpen">
                <view class="assistant-title-wrap">
                  <view class="assistant-avatar">✦</view>
                  <view>
                    <text class="assistant-title">{{ tt('writer.ui.assistantTitle') }}</text>
                    <text class="assistant-status">{{ tt('writer.ui.assistantStatus') }}</text>
                  </view>
                </view>
                <view class="assistant-head-actions">
                  <text class="assistant-clear" @tap.stop="clearAssistantMessages">{{ tt('writer.ui.assistantClear') }}</text>
                  <text class="assistant-toggle">{{ assistantOpen ? tt('writer.ui.collapse') + ' ▲' : tt('writer.ui.expand') + ' ▼' }}</text>
                </view>
              </view>
              <view v-if="assistantOpen" class="assistant-body">
              <view class="assistant-messages">
                <view v-for="message in assistantMessages" :key="message.id" class="assistant-message" :class="message.role === 'user' ? 'assistant-user' : 'assistant-bot'">
                  <text class="assistant-message-text">{{ message.text }}</text>
                  <view v-if="message.role === 'assistant' && message.action" class="assistant-action-row">
                    <view v-if="message.action === 'titles'" class="assistant-action-btn" @tap="applyAssistantAction(message)"><text>{{ tt('writer.ui.assistantActionTitles') }}</text></view>
                    <view v-else-if="message.action === 'outline'" class="assistant-action-btn" @tap="applyAssistantAction(message)"><text>{{ tt('writer.ui.assistantActionOutline') }}</text></view>
                    <view v-else-if="message.action === 'continue'" class="assistant-action-btn" @tap="applyAssistantAction(message)"><text>{{ tt('writer.ui.assistantActionContinue') }}</text></view>
                    <view v-else-if="message.action === 'rewrite'" class="assistant-action-row">
                      <view class="assistant-action-btn" @tap="applyAssistantAction(message)"><text>{{ tt('writer.ui.assistantActionUseParagraph') }}</text></view>
                      <view class="assistant-action-btn" @tap="replaceFullText(message.payload)"><text>{{ tt('writer.ui.assistantActionReplaceFull') }}</text></view>
                    </view>
                    <view v-else-if="message.action === 'fullReplace'" class="assistant-action-btn" @tap="replaceFullText(message.payload)"><text>{{ tt('writer.ui.assistantActionReplaceFull') }}</text></view>
                    <view v-else-if="message.action === 'compress'" class="assistant-action-btn" @tap="replaceFullText(message.payload)"><text>{{ tt('writer.ui.assistantActionCompress') }}</text></view>
                    <view v-else-if="message.action === 'risk'" class="assistant-action-btn" @tap="applyAssistantAction(message)"><text>{{ tt('writer.ui.assistantActionRisk') }}</text></view>
                    <view v-else-if="message.action === 'report'" class="assistant-action-btn" @tap="applyAssistantAction(message)"><text>{{ tt('writer.ui.assistantActionReport') }}</text></view>
                    <view v-else-if="message.action === 'adapt'" class="assistant-action-btn" @tap="applyAssistantAction(message)"><text>{{ tt('writer.ui.assistantActionAdapt') }}</text></view>
                  </view>
                </view>
                <view v-if="assistantLoading" class="assistant-message assistant-bot">
                  <text class="assistant-message-text assistant-typing">{{ tt('writer.ui.assistantTyping') }}</text>
                </view>
              </view>
              <view class="assistant-suggestions">
                <view v-for="suggestion in assistantSuggestions" :key="suggestion" class="assistant-suggestion" @tap="askAssistant(suggestion)">
                  <text>{{ suggestion }}</text>
                </view>
              </view>
              <view class="assistant-input-row">
                <input class="assistant-input" v-model="assistantInput" :placeholder="tt('writer.ui.assistantInputPlaceholder')" @confirm="sendAssistantMessage" />
                <view class="assistant-send" @tap="sendAssistantMessage"><text>↑</text></view>
              </view>
              <text class="assistant-disclaimer">{{ tt('writer.ui.assistantDisclaimer') }}</text>
              </view>
            </view>

            <view v-show="!focusMode" class="stage-copilot">
            <InstructionHubCard
              :open="instructionHubOpen"
              :input="instructionInput"
              :mode-label="instructionModeLabel"
              :connected="instructionProviderConnected"
              :parsing="instructionParsing"
              :examples="instructionExamples"
              :plan="instructionPlan"
              :parse-state="instructionParseState"
              :execution="instructionExecution"
              :can-rollback="instructionCanRollback"
              @update:open="instructionHubOpen = $event"
              @update:input="instructionInput = $event"
              @parse="parseInstructionRequest"
              @confirm="confirmInstructionPlan"
              @cancel="cancelInstructionBatch"
              @rollback="rollbackInstructionBatch"
              @clear="clearInstructionHub"
            />
            </view>

            <!-- 快捷 AI 工具条 -->
            <view class="quick-tools-card">
              <text class="quick-tools-title">{{ tt('writer.ui.quickToolsTitle') }}</text>
              <view class="quick-tools-row">
                <view class="qt-btn" @tap="runQuickTool('titles')">
                  <text class="qt-btn-text">{{ tt('writer.ui.quickTitles') }}</text>
                </view>
                <view class="qt-btn" @tap="runQuickTool('outline')">
                  <text class="qt-btn-text">{{ tt('writer.ui.quickOutline') }}</text>
                </view>
                <view class="qt-btn" @tap="runQuickTool('continue')">
                  <text class="qt-btn-text">{{ tt('writer.ui.quickContinue') }}</text>
                </view>
                <view class="qt-btn" @tap="runQuickTool('tags')">
                  <text class="qt-btn-text">{{ tt('writer.ui.quickTags') }}</text>
                </view>
                <view class="qt-btn" :class="{ active: adapterOpen }" @tap="openPlatformAdapter">
                  <text class="qt-btn-text">{{ tt('writer.ui.quickAdapt') }}</text>
                </view>
                <view class="qt-btn" :class="{ active: publishToolOpen }" @tap="openPublishToolkit">
                  <text class="qt-btn-text">{{ tt('writer.ui.quickPublish') }}</text>
                </view>
                <view class="qt-btn" :class="{ active: showReport }" @tap="runQuickTool('report')">
                  <text class="qt-btn-text">{{ tt('writer.ui.quickReport') }}</text>
                </view>
              </view>
            </view>

            <view v-if="titleLabOpen" class="stage-tool-panel">
            <TitleLabCard
              :open="titleLabOpen"
              :tab="titleLabTab"
              :titles="titleLabTitles"
              :openings="titleLabOpenings"
              :generating="titleLabGenerating"
              @update:tab="titleLabTab = $event"
              @apply="applyTitleLabCandidate"
              @close="titleLabOpen = false"
            />
            </view>

            <!-- 快捷工具结果：爆款标题 -->
            <view class="qt-result-card" v-if="quickToolType === 'titles'">
              <view class="qt-result-head">
                <text class="qt-result-title">{{ tt('writer.ui.titlesResult') }}</text>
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
                <text class="qt-result-title">{{ tt('writer.ui.outlineResult') }}</text>
                <view class="qt-result-head-actions">
                  <text class="qt-result-open" @tap="openOutlineEditor">{{ tt('writer.ui.edit') }}</text>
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
            <view id="writer-outline-editor" class="editable-outline-card" v-if="outlineEditorOpen">
              <view class="editable-outline-head">
                <view>
                  <text class="editable-outline-title">{{ tt('writer.ui.outlineEditorTitle') }}</text>
                  <text class="editable-outline-sub">{{ tt('writer.ui.outlineEditorSubtitle') }}</text>
                </view>
                <text class="qt-result-close" @tap="closeOutlineEditor">✕</text>
              </view>
              <view class="editable-outline-list">
                <view v-for="(item, oi) in editableOutline" :key="oi" class="editable-outline-item-wrap">
                  <view class="editable-outline-item" :class="'editable-level-' + item.level">
                    <text class="editable-outline-level">L{{ item.level }}</text>
                    <input class="editable-outline-input" v-model="item.text" />
                    <view class="editable-outline-actions">
                      <text @tap.stop="generateOutlineSection(oi)">✦</text>
                      <text @tap.stop="expandOutlineSection(oi)">＋</text>
                      <text @tap.stop="mergeOutlineSection(oi)">⇄</text>
                      <text @tap.stop="moveOutlineItem(oi, 'up')">↑</text>
                      <text @tap.stop="moveOutlineItem(oi, 'down')">↓</text>
                      <text class="editable-delete" @tap.stop="removeOutlineItem(oi)">×</text>
                    </view>
                  </view>
                  <text v-if="item.generatedText" class="outline-section-preview">{{ item.generatedText }}</text>
                </view>
              </view>
              <view class="editable-outline-footer">
                <view class="outline-add-btn" @tap="addOutlineItem(2)"><text>{{ tt('writer.ui.addSection') }}</text></view>
                <view class="outline-add-btn" @tap="addOutlineItem(3)"><text>{{ tt('writer.ui.addPoint') }}</text></view>
                <view class="outline-add-btn" @tap="checkOutlineDuplicates"><text>{{ tt('writer.ui.checkDuplicates') }}</text></view>
                <view class="outline-generate-btn" @tap="generateFromEditableOutline"><text>{{ tt('writer.ui.generateByOutline') }}</text></view>
              </view>
              <text v-if="outlineNotice" class="outline-notice">{{ outlineNotice }}</text>
            </view>

            <!-- 多平台内容适配 -->
            <view id="writer-publish" class="platform-adapter-card" v-if="adapterOpen">
              <view class="platform-adapter-head">
                <view>
                  <text class="platform-adapter-title">{{ tt('writer.ui.platformAdapterTitle') }}</text>
                  <text class="platform-adapter-sub">{{ tt('writer.ui.platformAdapterSubtitle') }}</text>
                </view>
                <text class="qt-result-close" @tap="adapterOpen = false">✕</text>
              </view>
              <view class="batch-adapter-toolbar">
                <view class="batch-adapter-toggle" @tap="batchAdapterOpen = !batchAdapterOpen">
                  <text>{{ batchAdapterOpen ? '▾' : '▸' }} {{ tt('writer.ui.batchGenerateToggle') }}</text>
                </view>
                <text class="batch-adapter-note">{{ tt('writer.ui.batchAdapterNote') }}</text>
              </view>
              <view v-if="batchAdapterOpen" class="batch-adapter-body">
                <view class="batch-platform-options">
                  <view v-for="platform in WRITING_PLATFORMS" :key="platform.key" class="batch-platform-option" :class="{ active: selectedAdaptPlatforms.includes(platform.key) }" @tap="toggleAdaptPlatform(platform.key)">
                    <text>{{ selectedAdaptPlatforms.includes(platform.key) ? '✓' : '○' }} {{ platform.icon }} {{ writingPlatformLabel(platform) }}</text>
                  </view>
                </view>
                <view class="batch-adapter-actions">
                  <view class="batch-generate-btn" @tap="generateBatchPlatformVersions"><text>{{ tt('writer.ui.generateSelectedPlatforms') }}</text></view>
                  <view class="batch-copy-btn" @tap="copyBatchAdaptedContent"><text>{{ tt('writer.ui.copyAllVersions') }}</text></view>
                </view>
                <view v-if="adaptedResults.length" class="batch-result-list">
                  <view v-for="result in adaptedResults" :key="result.platformKey" class="batch-result-item">
                    <view class="batch-result-head">
                      <text class="batch-result-title">{{ platformDisplay(result.platform) }}</text>
                      <text class="batch-result-count" :class="{ over: result.content.length > result.limit }">{{ tt('writer.ui.characterCount', { count: result.content.length, limit: result.limit }) }}</text>
                    </view>
                    <text class="batch-result-note">{{ result.content.length > result.limit ? tt('writer.ui.overLimit') : result.note }}</text>
                    <textarea class="batch-result-text" v-model="result.content" :maxlength="-1" />
                    <view class="batch-result-copy" @tap="copySingleBatchResult(result)"><text>{{ tt('writer.ui.copyThisVersion') }}</text></view>
                  </view>
                </view>
              </view>
              <view class="platform-options">
                <view v-for="platform in WRITING_PLATFORMS" :key="platform.key" class="platform-option" :class="{ active: selectedAdaptPlatform === platform.key }" @tap="selectAdaptPlatform(platform.key)">
                  <text class="platform-icon">{{ platform.icon }}</text>
                  <text class="platform-label">{{ writingPlatformLabel(platform) }}</text>
                </view>
              </view>
              <view v-if="adaptedResult" class="adapted-result">
                <view class="adapted-result-title-row">
                  <text class="adapted-result-title">{{ adaptedResult.title }}</text>
                  <text class="adapted-result-count">{{ tt('writer.ui.characterCount', { count: adaptedResult.content.length, limit: adaptedResult.limit }) }}</text>
                </view>
                <text class="adapted-result-note">{{ adaptedResult.note }}</text>
                <textarea class="adapted-result-text" v-model="adaptedResult.content" :maxlength="-1" />
                <view class="adapted-actions">
                  <view class="adapted-copy-btn" @tap="copyAdaptedContent"><text>{{ tt('writer.ui.copyAdaptedVersion') }}</text></view>
                  <view class="adapted-copy-btn secondary" @tap="generatePlatformVersion"><text>{{ tt('writer.ui.regenerateAdapted') }}</text></view>
                </view>
              </view>
            </view>

            <!-- 发布工具箱 -->
            <view v-if="publishToolOpen" class="stage-tool-panel">
            <PublishToolboxCard
              :open="publishToolOpen"
              :toolkit="publishToolkit"
              :export-format="publishExportFormat"
              @close="publishToolOpen = false"
              @update:toolkit="publishToolkit = $event"
              @regenerate="generatePublishToolkit"
              @export="copyPublishExport"
            />
            </view>

            <!-- 事实与引用映射 -->
            <view v-show="!focusMode && (claims.length || articleBlocks.length)" class="stage-qc">
            <ClaimMapCard
              :open="claimMapOpen"
              :claims="claims"
              :claim-mappings="claimMappings"
              :article-blocks="articleBlocks"
              :sources="workspaceSources"
              :block-source-map="blockSourceMap"
              :citation-entries="citationEntries"
              :export-format="citationExportFormat"
              @update:open="claimMapOpen = $event"
              @confirm-source="confirmClaimSource"
              @mark-no-source="markClaimNoSource"
              @toggle-block-source="toggleBlockSource"
              @copy-citations="copyCitationList"
              @refresh="refreshClaimMappings"
            />
            </view>

            <!-- 快捷工具结果：话题标签 -->
            <view class="qt-result-card" v-if="quickToolType === 'tags'">
              <view class="qt-result-head">
                <text class="qt-result-title">{{ tt('writer.ui.tagsResult') }}</text>
                <text class="qt-result-close" @tap="closeQuickResult">✕</text>
              </view>
              <view class="qt-tag-wrap">
                <view v-for="(tag, gi) in quickTags" :key="gi" class="qt-tag">
                  <text class="qt-tag-text">{{ tag }}</text>
                </view>
              </view>
              <view class="qt-copy-btn" @tap="copyQuickTags">
                <text class="qt-copy-text">{{ tt('writer.ui.copyAllTags') }}</text>
              </view>
            </view>

            <!-- 写作体检报告 -->
            <view id="writer-check" class="report-card" v-if="showReport && writingReport">
              <view class="report-head">
                <view class="report-score-box">
                  <text class="report-score">{{ writingReport.overall }}</text>
                  <text class="report-score-label">{{ tt('writer.ui.reportScore') }}</text>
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
                <text class="report-stat">{{ tt('writer.ui.reportWords', { count: writingReport.stats.length }) }}</text>
                <text class="report-stat">{{ tt('writer.ui.reportParagraphs', { count: writingReport.stats.paragraphs }) }}</text>
                <text class="report-stat">{{ tt('writer.ui.reportSentences', { count: writingReport.stats.sentences }) }}</text>
                <text class="report-stat">{{ tt('writer.ui.reportAvgSentence', { count: writingReport.stats.avgSentence }) }}</text>
              </view>
              <view class="report-tips">
                <text class="report-tips-title">{{ tt('writer.ui.optimizationTips') }}</text>
                <text v-for="(tip, tii) in writingReport.tips" :key="tii" class="report-tip-item">· {{ tip }}</text>
              </view>
            </view>

            <!-- 违禁词与风险表述检测 -->
            <view class="risky-card" v-if="riskyCheck && riskyCheck.count > 0">
              <view class="risky-head">
                <text class="risky-title">{{ tt('writer.ui.riskTitle', { count: riskyCheck.count }) }}</text>
                <text class="risky-level" :class="'risky-' + riskyCheck.level">
                  {{ riskyCheck.level === 'high' ? tt('writer.ui.highRisk') : tt('writer.ui.needsAttention') }}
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
                    <text class="risky-fix-text">{{ tt('writer.ui.riskReplace', { suggest: hit.suggest }) }}</text>
                  </view>
                </view>
              </view>
            </view>

            <!-- SEO 与发布前检查中心 -->
            <view v-if="!focusMode && fullTextContent" class="stage-qc">
            <PublishCenterCard
              :full-text-content="fullTextContent"
              :expanded="seoExpanded"
              :seo-title="seoTitle"
              :seo-description="seoDescription"
              :title-suggestions="seoTitleSuggestions"
              :description-preview="seoDescriptionPreview"
              :keyword-stats="seoKeywordStats"
              :publish-platform="publishPlatform"
              :publishing-checks="publishingChecks"
              :fact-risk-hints="factRiskHints"
              :source-verification-hints="sourceVerificationHints"
              @update:expanded="seoExpanded = $event"
              @update:seo-title="seoTitle = $event"
              @update:seo-description="seoDescription = $event"
              @use-title="useSeoTitle"
              @copy-package="copySeoPackage"
            />

            <AuditCenterCard
              :issues="writingAuditIssues"
              :article-blocks="articleBlocks"
              :full-text-content="fullTextContent"
              :active-block-id="activeBlockId"
              :is-edit-mode="isEditMode"
              :expanded="auditCenterOpen"
              :ignored-issue-ids="auditIgnoredIssueIds"
              :accepted-issue-ids="auditAcceptedIssueIds"
              :can-undo="auditUndoStack.length > 0"
              :can-restore="Boolean(auditOriginalSnapshot)"
              :undo-count="auditUndoStack.length"
              @update:expanded="auditCenterOpen = $event"
              @accept="acceptAuditIssue"
              @ignore="ignoreAuditIssue"
              @locate="locateAuditIssue"
              @undo="undoAuditChange"
              @restore-all="restoreAuditOriginal"
              @accept-all-high="acceptAllHighAuditIssues"
            />
            </view>

            <!-- 智能质检与分析摘要卡片 -->
            <view class="analysis-card" v-if="textAnalysis && articleBlocks.length > 0">
              <view class="analysis-head">
                <view class="score-box">
                  <text class="score-num">{{ textAnalysis.score }}</text>
                  <text class="score-label">{{ tt('writer.ui.analysisScore') }}</text>
                </view>
                <view class="analysis-meta">
                  <view class="analysis-line">
                    <text class="meta-label">{{ tt('writer.ui.readability') }}</text>
                    <text class="meta-val highlight">{{ textAnalysis.readability }}</text>
                    <text class="meta-label" style="margin-left: 20rpx;">{{ tt('writer.ui.emotionalTone') }}</text>
                    <text class="meta-val">{{ textAnalysis.emotionalTone }}</text>
                  </view>
                  <view class="tags-row">
                    <text class="meta-label">{{ tt('writer.ui.extractedKeywords') }}</text>
                    <view class="seo-tag" v-for="tag in textAnalysis.seoKeywords" :key="tag">
                      <text class="seo-tag-text">#{{ tag }}</text>
                    </view>
                  </view>
                </view>
              </view>

              <!-- 社交金句卡片预览 -->
              <view class="golden-quote-banner" v-if="textAnalysis.goldenQuote">
                <view class="quote-header">
                  <text class="quote-tag">{{ tt('writer.ui.goldenQuote') }}</text>
                  <text class="quote-copy-link" @tap="copyQuoteText">{{ tt('writer.ui.copyQuote') }}</text>
                </view>
                <text class="quote-main-text">“ {{ textAnalysis.goldenQuote }} ”</text>
              </view>
            </view>

            <!-- 文章大纲/目录自动提取 -->
            <view class="outline-card" v-if="articleOutline.length > 0">
              <view class="outline-head">
                <text class="outline-title">{{ tt('writer.ui.outlineTitle', { count: articleOutline.length }) }}</text>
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
                <text class="wordfreq-title">{{ tt('writer.ui.wordFrequency', { count: wordFreqList.length }) }}</text>
              </view>
              <view class="wordfreq-list">
                <view v-for="(wf, idx) in wordFreqList" :key="wf.word" class="wordfreq-item">
                  <text class="wf-rank">{{ idx + 1 }}</text>
                  <text class="wf-word">{{ wf.word }}</text>
                  <view class="wf-bar-bg">
                    <view class="wf-bar-fill" :style="{ width: (wf.count / wordFreqMax * 100) + '%' }"></view>
                  </view>
                  <text class="wf-count">{{ tt('writer.ui.frequencyCount', { count: wf.count }) }}</text>
                </view>
              </view>
            </view>

            <!-- 输出主卡片 -->
            <view id="writer-output" class="output-card">
              <!-- 输出顶部状态与操作栏 -->
              <view class="output-header">
                <view class="output-status-meta">
                  <view class="state-badge" :class="generationState">
                    <text class="state-badge-dot">●</text>
                    <text class="state-badge-text">{{ stateLabel }}</text>
                  </view>
                  <text class="stat-meta-text" v-if="fullTextContent">
                    {{ tt('writer.ui.singleCharacterCount', { count: fullTextContent.length }) }} · {{ readingTimeText }}
                  </text>
                </view>

                <view class="output-actions" v-if="fullTextContent">
                  <view class="action-btn" :class="{ active: isEditMode }" @tap="toggleEditMode">
                    <text class="action-btn-text">{{ isEditMode ? tt('writer.ui.previewBlocks') : tt('writer.ui.editFullText') }}</text>
                  </view>
                  <view class="action-btn" @tap="copyContent">
                    <text class="action-btn-text">{{ tt('writer.ui.copyFullText') }}</text>
                  </view>
                  <view class="action-btn" @tap="exportMarkdown">
                    <text class="action-btn-text">{{ tt('writer.ui.exportMarkdown') }}</text>
                  </view>
                  <view class="action-btn" @tap="exportKit('html')">
                    <text class="action-btn-text">{{ tt('writer.kit.exportHtml') }}</text>
                  </view>
                  <view class="action-btn" @tap="exportKit('package')">
                    <text class="action-btn-text">{{ tt('writer.kit.exportPackage') }}</text>
                  </view>
                  <view class="action-btn action-btn-primary" @tap="regenerate">
                    <text class="action-btn-text">{{ tt('writer.ui.regenerate') }}</text>
                  </view>
                </view>
              </view>

              <view v-if="articleBlocks.length && !isGenerating" class="next-actions">
                <text class="next-actions-title">{{ tt('writer.kit.nextTitle') }}</text>
                <view class="next-actions-row">
                  <text class="next-chip" @tap="openKitPanel('titles')">{{ tt('writer.kit.nextTitles') }}</text>
                  <text class="next-chip" @tap="openKitPanel('quotes')">{{ tt('writer.kit.nextQuotes') }}</text>
                  <text class="next-chip" @tap="openKitPanel('reader')">{{ tt('writer.kit.nextReader') }}</text>
                  <text class="next-chip" @tap="openKitPanel('preview')">{{ tt('writer.kit.nextPreview') }}</text>
                  <text class="next-chip" @tap="handleWorkflowStep('check')">{{ tt('writer.kit.nextCheck') }}</text>
                  <text class="next-chip" @tap="exportKit('package')">{{ tt('writer.kit.nextPublish') }}</text>
                </view>
              </view>

              <!-- 文章正文区域 -->
              <view class="output-body">
                <!-- 空白占位状态 -->
                <view v-if="articleBlocks.length === 0 && !isGenerating" class="empty-workspace">
                  <view class="empty-hero">
                    <view class="empty-illustration">
                      <text class="empty-icon-large">✦</text>
                    </view>
                    <text class="empty-headline">{{ tt('writer.ui.emptyHeadline') }}</text>
                    <text class="empty-desc">{{ tt('writer.ui.emptyDescription') }}</text>
                    <view class="empty-hero-actions">
                      <view class="quick-try-btn" @tap="quickStartDemo">
                        <text class="quick-try-text">{{ tt('writer.ui.quickStart') }}</text>
                      </view>
                      <view class="empty-outline-btn" @tap="handleWorkflowStep('outline')">
                        <text>{{ tt('writer.studio.startWithOutline') }}</text>
                      </view>
                    </view>
                  </view>

                  <view class="empty-steps">
                    <text class="empty-section-title">{{ tt('writer.studio.emptyStepsTitle') }}</text>
                    <view class="empty-step-list">
                      <view class="empty-step" @tap="handleWorkflowStep('scene')">
                        <text class="empty-step-num">1</text>
                        <view>
                          <text class="empty-step-title">{{ tt('writer.studio.step1') }}</text>
                          <text class="empty-step-desc">{{ tt('writer.studio.step1Desc') }}</text>
                        </view>
                      </view>
                      <view class="empty-step" @tap="handleWorkflowStep('topic')">
                        <text class="empty-step-num">2</text>
                        <view>
                          <text class="empty-step-title">{{ tt('writer.studio.step2') }}</text>
                          <text class="empty-step-desc">{{ tt('writer.studio.step2Desc') }}</text>
                        </view>
                      </view>
                      <view class="empty-step" @tap="handleWorkflowStep('draft')">
                        <text class="empty-step-num">3</text>
                        <view>
                          <text class="empty-step-title">{{ tt('writer.studio.step3') }}</text>
                          <text class="empty-step-desc">{{ tt('writer.studio.step3Desc') }}</text>
                        </view>
                      </view>
                    </view>
                  </view>

                  <view class="empty-playbooks">
                    <text class="empty-section-title">{{ tt('writer.studio.recommendTitle') }}</text>
                    <view class="empty-playbook-list">
                      <view v-for="tmpl in recommendedPlaybooks" :key="tmpl.id" class="empty-playbook" @tap="applyPresetTemplate(tmpl)">
                        <text class="empty-playbook-title">{{ templateText(tmpl, 'title') }}</text>
                        <text class="empty-playbook-desc">{{ templateText(tmpl, 'desc') }}</text>
                        <text class="empty-playbook-go">{{ tt('writer.studio.generateNow') }}</text>
                      </view>
                    </view>
                  </view>

                  <view class="empty-preview">
                    <text class="empty-section-title">{{ tt('writer.studio.previewTitle') }}</text>
                    <view class="empty-preview-card">
                      <text class="empty-preview-kicker">{{ tt('writer.studio.previewKicker') }}</text>
                      <text class="empty-preview-h">{{ tt('writer.studio.previewLead') }}</text>
                      <text class="empty-preview-h2">{{ tt('writer.studio.previewH1') }}</text>
                      <text class="empty-preview-p">{{ tt('writer.studio.previewP1') }}</text>
                      <text class="empty-preview-h2">{{ tt('writer.studio.previewH2') }}</text>
                      <text class="empty-preview-p">{{ tt('writer.studio.previewP2') }}</text>
                    </view>
                  </view>

                  <view class="empty-extra">
                    <view class="empty-extra-card">
                      <text class="empty-section-title">{{ tt('writer.desk.specTitle') }}</text>
                      <text class="empty-extra-text">{{ tt(`writer.desk.lengthSpec.${selectedLength}`) }}</text>
                      <text class="empty-extra-text">{{ tt(`writer.desk.toneSpec.${selectedTone}`) }}</text>
                    </view>
                    <view class="empty-extra-card">
                      <text class="empty-section-title">{{ tt('writer.desk.pitfallsTitle') }}</text>
                      <text class="empty-extra-text">{{ tt(`writer.desk.pitfalls.${currentModule}`) }}</text>
                    </view>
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
                    <text class="hint-bar-text">{{ tt('writer.ui.blockHint') }}</text>
                  </view>

                  <!-- 渲染各个段落 Block -->
                  <view
                    v-for="(block, bIndex) in articleBlocks"
                    :key="block.id"
                    :id="'writer-block-' + block.id"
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
                        <text class="tool-chip-text">{{ tt('writer.ui.blockPolish') }}</text>
                      </view>
                      <view class="tool-chip" @tap.stop="handleBlockAction(block, bIndex, 'expand')">
                        <text class="tool-chip-text">{{ tt('writer.ui.blockExpand') }}</text>
                      </view>
                      <view class="tool-chip" @tap.stop="handleBlockAction(block, bIndex, 'summarize')">
                        <text class="tool-chip-text">{{ tt('writer.ui.blockSummarize') }}</text>
                      </view>
                      <view class="tool-chip" @tap.stop="handleBlockAction(block, bIndex, 'sharp')">
                        <text class="tool-chip-text">{{ tt('writer.ui.blockSharp') }}</text>
                      </view>
                      <view class="tool-chip" @tap.stop="handleBlockAction(block, bIndex, 'addData')">
                        <text class="tool-chip-text">{{ tt('writer.ui.blockData') }}</text>
                      </view>
                      <view class="tool-chip" @tap.stop="handleBlockAction(block, bIndex, 'addCase')">
                        <text class="tool-chip-text">{{ tt('writer.ui.blockCase') }}</text>
                      </view>
                      <view class="tool-chip" @tap.stop="handleBlockAction(block, bIndex, 'oral')">
                        <text class="tool-chip-text">{{ tt('writer.ui.blockOral') }}</text>
                      </view>
                      <view class="tool-chip" @tap.stop="handleBlockAction(block, bIndex, 'addQuote')">
                        <text class="tool-chip-text">{{ tt('writer.ui.blockQuote') }}</text>
                      </view>
                      <view class="tool-chip tool-chip-refresh" @tap.stop="handleBlockAction(block, bIndex, 'random')">
                        <text class="tool-chip-text">{{ tt('writer.ui.blockRewrite') }}</text>
                      </view>
                      <view class="tool-chip tool-chip-move" @tap.stop="handleMoveBlock(bIndex, 'up')" v-if="bIndex > 1">
                        <text class="tool-chip-text">{{ tt('writer.ui.blockUp') }}</text>
                      </view>
                      <view class="tool-chip tool-chip-move" @tap.stop="handleMoveBlock(bIndex, 'down')" v-if="bIndex < articleBlocks.length - 1">
                        <text class="tool-chip-text">{{ tt('writer.ui.blockDown') }}</text>
                      </view>
                    </view>

                    <view v-if="block.type !== 'title'" class="inline-block-sources">
                      <text class="inline-block-sources-label">{{ tt('writer.ui.inlineSources') }}</text>
                      <text v-if="getBlockSources(block.id).length === 0" class="inline-block-sources-empty">{{ tt('writer.ui.notLinked') }}</text>
                      <text v-for="source in getBlockSources(block.id)" :key="source.id" class="inline-block-source">{{ source.title }}</text>
                    </view>
                  </view>
                </view>
              </view>

              <!-- 底部保障栏 -->
              <view class="output-footer">
                <text class="footer-tip">{{ tt('writer.ui.footerTip') }}</text>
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
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import TopBanner from '../../components/TopBanner.vue'
import NavBar from '../../components/NavBar.vue'
import AppFooter from '../../components/Footer.vue'
import WorkspaceCard from '../../components/writer/WorkspaceCard.vue'
import ContentCalendarCard from '../../components/writer/ContentCalendarCard.vue'
import AssetLibraryCard from '../../components/writer/AssetLibraryCard.vue'
import SourceLibraryCard from '../../components/writer/SourceLibraryCard.vue'
import PromptLibraryCard from '../../components/writer/PromptLibraryCard.vue'
import VersionManagerCard from '../../components/writer/VersionManagerCard.vue'
import PublishCenterCard from '../../components/writer/PublishCenterCard.vue'
import PublishToolboxCard from '../../components/writer/PublishToolboxCard.vue'
import AiProviderPanel from '../../components/writer/AiProviderPanel.vue'
import AuditCenterCard from '../../components/writer/AuditCenterCard.vue'
import ProjectMemoryCard from '../../components/writer/ProjectMemoryCard.vue'
import ClaimMapCard from '../../components/writer/ClaimMapCard.vue'
import TitleLabCard from '../../components/writer/TitleLabCard.vue'
import InstructionHubCard from '../../components/writer/InstructionHubCard.vue'
import StudioCockpitCard from '../../components/writer/StudioCockpitCard.vue'
import StudioDeskCard from '../../components/writer/StudioDeskCard.vue'
import StudioKitCard from '../../components/writer/StudioKitCard.vue'
import { useWorkspace, DEFAULT_WORKSPACE_ID } from '../../composables/useWorkspace.js'
import { useAssetLibrary } from '../../composables/useAssetLibrary.js'
import { useDraftVersions } from '../../composables/useDraftVersions.js'
import { AI_MODES, loadProviderConfig, saveProviderConfig, maskApiKey, testConnection, runAiTask } from '../../common_th_user/ai-provider.js'
import { parseInstruction, parseProviderPlan, getInstructionExamples } from '../../common_th_user/intent-parser.js'
import { auditArticle, getFactRiskHints } from '../../common_th_user/writing-audit.js'
import { addConfirmedFact, getProjectMemory, loadProjectMemories, migrateProjectMemory, removeConfirmedFact, saveProjectMemories, upsertProjectMemory } from '../../common_th_user/project-memory.js'
import { extractClaims, mapClaimsToSources, recallMaterials, recallSources } from '../../common_th_user/knowledge-recall.js'
import { generateTitleLab } from '../../common_th_user/title-lab.js'
import { setLocale } from '../../i18n_th_user.js'
import { createUniqueId, reuseBlockIds } from '../../common_th_user/version-diff.js'
import { useShopI18n, isFlowWriteActive, getFlowWriteLicenseStatus } from '../../common_th_user/shop-i18n.js'
import {
  CREATION_MODULES,
  SUB_GENRES,
  ARTICLE_TONES,
  ARTICLE_LENGTHS,
  PRESET_TEMPLATES,
  INSPIRATION_TOPICS,
  SYNONYM_DICTIONARY,
  PROMPT_CATEGORIES,
  getLocalizedPromptLibrary,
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
  generateArticleFromOutline,
  continueWriting,
  generateHashtags,
  checkRiskyWords,
  getWritingReport,
  WRITING_PLATFORMS,
  getWritingAssistantReply,
  adaptForPlatform
} from '../../common_th_user/article-generator.js'
import {
  extractGoldenQuotes,
  simulateReaderFeedback,
  buildFirstScreenPreview,
  applyGlossaryToBlocks,
  scanGlossaryIssues,
  loadWritingStats,
  recordWritingSession,
  summarizeWritingStats,
  buildStyledHtml,
  buildPublishPackage,
  generateAltLanguageDraft,
  buildTitleFactory,
  buildPublishAssist
} from '../../common_th_user/studio-expansion.js'

const { tt, currentLocale } = useShopI18n()
const focusMode = ref(false)
const assistantOpen = ref(false)
const instructionHubOpen = ref(false)

const writerLicense = computed(() => getFlowWriteLicenseStatus())
const licenseActiveText = computed(() => {
  if (writerLicense.value.remainingDays > 0) {
    return tt('writer.ui.licenseRemainingDays', {
      days: writerLicense.value.remainingDays,
      date: writerLicense.value.expireDateStr || '-'
    })
  }
  return tt('writer.ui.licenseActive')
})

onMounted(() => {
  if (!isFlowWriteActive()) {
    uni.showToast({
      title: tt('mine.writerAppTagOpen') || '未开通或已过期',
      icon: 'none'
    })
    setTimeout(() => {
      uni.reLaunch({ url: '/pages/mine/mine' })
    }, 1200)
  }
})

// AI 模型接入状态：默认离线，联网或本地模型必须经过真实连接测试
const aiProviderOpen = ref(false)
const aiProviderConfig = ref(loadProviderConfig())
const aiProviderConnected = ref(aiProviderConfig.value.mode === 'offline')
const aiProviderTesting = ref(false)
const aiProviderMessage = ref(aiProviderConfig.value.mode === 'offline' ? tt('writer.components.ai.offlineMessage') : tt('writer.components.ai.notTested'))
const maskedAiApiKey = computed(() => maskApiKey(aiProviderConfig.value.apiKey))
const aiProviderStatusLabel = computed(() => {
  if (aiProviderConfig.value.mode === 'offline') return tt('writer.components.ai.offlineStatus')
  const mode = AI_MODES.find(item => item.key === aiProviderConfig.value.mode)
  const label = mode ? tt(`writer.options.ai.${mode.key}`) : tt('writer.components.ai.selectMode')
  return aiProviderConnected.value
    ? tt('writer.components.ai.connected', { mode: label })
    : tt('writer.components.ai.notConnected', { mode: label })
})

function updateAiProviderConfig(config) {
  aiProviderConfig.value = { ...aiProviderConfig.value, ...config }
  aiProviderConnected.value = aiProviderConfig.value.mode === 'offline'
  aiProviderMessage.value = aiProviderConfig.value.mode === 'offline' ? tt('writer.components.ai.offlineMessage') : tt('writer.components.ai.configChanged')
}

function saveAiProvider() {
  aiProviderConfig.value = saveProviderConfig(aiProviderConfig.value)
  aiProviderConnected.value = aiProviderConfig.value.mode === 'offline'
  aiProviderMessage.value = aiProviderConfig.value.mode === 'offline' ? tt('writer.components.ai.savedOffline') : tt('writer.components.ai.savedNeedTest')
  uni.showToast({ title: tt('writer.components.ai.configSavedToast'), icon: 'none' })
}

async function testAiProvider() {
  if (aiProviderTesting.value) return
  aiProviderConfig.value = saveProviderConfig(aiProviderConfig.value)
  if (aiProviderConfig.value.mode === 'offline') {
    aiProviderConnected.value = true
    aiProviderMessage.value = tt('writer.components.ai.noConnectionNeeded')
    return
  }
  aiProviderTesting.value = true
  aiProviderMessage.value = tt('writer.components.ai.testingConnection')
  const result = await testConnection(aiProviderConfig.value)
  aiProviderConnected.value = Boolean(result.ok)
  aiProviderMessage.value = result.message || (result.ok ? tt('writer.components.ai.connectionSuccess') : tt('writer.components.ai.connectionFailed'))
  aiProviderTesting.value = false
}

// 当前一级模块与二级体裁
const currentModule = ref('article')
const selectedGenre = ref('insight')
const selectedTone = ref('professional')
const selectedLength = ref('medium')
const topicText = ref('')

// AI 创作简报：控制受众、平台、目的与内容要求
const briefExpanded = ref(false)
const brief = ref({
  audience: '大众读者',
  platform: '微信公众号',
  purpose: '知识分享',
  brandStyle: '专业可信',
  person: '第二人称',
  density: '标准',
  creativity: '平衡',
  keywords: '',
  avoidWords: '',
  materials: '',
  includeData: false,
  includeCase: true,
  includeCTA: true,
  useEmoji: false,
  includeQuote: true
})
const briefAudienceOptions = ['大众读者', '专业人士', '管理层', '学生群体', '潜在消费者']
const briefPlatformOptions = ['微信公众号', '小红书', '知乎', '短视频口播', '商务邮件', '论文/报告']
const briefPurposeOptions = ['知识分享', '产品种草', '销售转化', '工作汇报', '观点说服', '品牌传播']
const briefStyleOptions = ['专业可信', '轻松口语', '犀利观点', '温暖故事', '简洁高效', '品牌高级']
const briefPersonOptions = ['第一人称', '第二人称', '第三人称', '客观叙述']
const briefDensityOptions = ['轻阅读', '标准', '深度']
const briefCreativityOptions = ['严谨', '平衡', '脑洞']
const materialTypes = ['品牌资料', '产品参数', '用户画像', '案例数据', '个人经历', '常用金句', '禁用词', '参考文章']
const workflowSteps = [
  { key: 'scene', label: '选择场景', icon: '①' },
  { key: 'topic', label: '填写主题', icon: '②' },
  { key: 'outline', label: '生成大纲', icon: '③' },
  { key: 'draft', label: '生成正文', icon: '④' },
  { key: 'polish', label: '智能润色', icon: '⑤' },
  { key: 'check', label: '质量检测', icon: '⑥' },
  { key: 'publish', label: '导出发布', icon: '⑦' }
]

const briefOptionKeys = {
  audience: { '大众读者': 'general', '专业人士': 'professional', '管理层': 'management', '学生群体': 'student', '潜在消费者': 'consumer' },
  platform: { '微信公众号': 'wechat', '小红书': 'xhs', '知乎': 'zhihu', '短视频口播': 'video', '商务邮件': 'email', '论文/报告': 'paper' },
  purpose: { '知识分享': 'knowledge', '产品种草': 'product', '销售转化': 'sales', '工作汇报': 'report', '观点说服': 'persuade', '品牌传播': 'brand' },
  style: { '专业可信': 'professional', '轻松口语': 'casual', '犀利观点': 'sharp', '温暖故事': 'warm', '简洁高效': 'concise', '品牌高级': 'premium' },
  person: { '第一人称': 'first', '第二人称': 'second', '第三人称': 'third', '客观叙述': 'objective' },
  density: { '轻阅读': 'light', '标准': 'standard', '深度': 'deep' },
  creativity: { '严谨': 'strict', '平衡': 'balanced', '脑洞': 'creative' }
}

function briefOptionLabel(group, value) {
  const key = briefOptionKeys[group]?.[value]
  return key ? tt(`writer.options.brief.${group}.${key}`) : value
}

const briefSummaryText = computed(() => tt('writer.ui.briefSummary', {
  audience: briefOptionLabel('audience', brief.value.audience),
  platform: briefOptionLabel('platform', brief.value.platform),
  purpose: briefOptionLabel('purpose', brief.value.purpose)
}))

function workflowLabel(step) {
  return tt(`writer.options.workflow.${step.key}`)
}

function templateGenreLabel(template) {
  const genre = (SUB_GENRES[template.module] || []).find(item => item.key === template.genre)
  return genre ? getLocalText(genre) : template.genre
}

function templateText(template, field) {
  return tt(`writer.templates.${template.id}.${field}`)
}

function writingPlatformLabel(platform) {
  return platform?.key ? tt(`writer.options.platform.${platform.key}`) : platform?.label || ''
}

function platformDisplay(value) {
  const platform = WRITING_PLATFORMS.find(item => item.key === value || item.label === value)
  return writingPlatformLabel(platform) || value
}

// 项目记忆：长期内容按工作区保存，本次注入只由页面临时开关控制。
const projectMemoryList = ref([])
const projectMemoryOpen = ref(false)
const memoryInjectionEnabled = ref(true)

// 项目工作区：所有新增内容资产默认归属当前工作区
function handleWorkspaceSwitch() {
  cancelInstructionBatch()
  clearInstructionHub()
  resetAuditSession()
  resetRecallMappings()
  memoryInjectionEnabled.value = true
  selectedMaterialIds.value = selectedMaterialIds.value.filter(id => workspaceMaterials.value.some(item => item.id === id))
  selectedSourceIds.value = selectedSourceIds.value.filter(id => workspaceSources.value.some(item => item.id === id))
  if (!workspaceVoices.value.some(item => item.id === selectedBrandVoiceId.value)) {
    selectedBrandVoiceId.value = ''
    brandVoiceProfile.value = ''
  }
  currentDraftId.value = ''
  compareOpen.value = false
  compareDraftId.value = ''
  const latestDraft = workspaceDrafts.value[0]
  if (latestDraft) loadDraft(latestDraft)
  else {
    articleBlocks.value = []
    fullTextContent.value = ''
    seoTitle.value = ''
    seoDescription.value = ''
  }
}

function migrateWorkspaceContent(workspace) {
  cancelInstructionBatch()
  clearInstructionHub()
  resetAuditSession()
  resetRecallMappings()
  const moveToDefault = item => item.workspaceId === workspace.id ? { ...item, workspaceId: DEFAULT_WORKSPACE_ID } : item
  draftList.value = draftList.value.map(moveToDefault)
  materialLibrary.value = materialLibrary.value.map(moveToDefault)
  brandVoiceLibrary.value = brandVoiceLibrary.value.map(moveToDefault)
  contentIdeas.value = contentIdeas.value.map(moveToDefault)
  sourceLibrary.value = sourceLibrary.value.map(moveToDefault)
  customTemplates.value = customTemplates.value.map(moveToDefault)
  projectMemoryList.value = migrateProjectMemory(projectMemoryList.value, workspace.id, DEFAULT_WORKSPACE_ID)
}

const {
  workspaceList,
  activeWorkspaceId,
  activeWorkspace,
  workspacePanelOpen,
  workspaceDraftName,
  workspaceEditingId,
  workspaceEditingName,
  saveWorkspaceState,
  loadWorkspaceState,
  createWorkspace,
  beginRenameWorkspace,
  cancelRenameWorkspace,
  saveWorkspaceRename,
  switchWorkspace,
  deleteWorkspace
} = useWorkspace({
  onSwitchWorkspace: handleWorkspaceSwitch,
  onDeleteWorkspace: migrateWorkspaceContent,
  onDeleteWorkspacePersist: () => {
    saveDrafts()
    saveAssetLibrary()
    saveContentIdeas()
    saveSourceLibrary()
    saveCustomTemplates()
    saveProjectMemory()
  }
})

const {
  materialLibrary,
  materialLibraryOpen,
  selectedMaterialIds,
  materialDraft,
  brandVoiceLibrary,
  selectedBrandVoiceId,
  brandVoiceDraft,
  brandVoiceProfile,
  workspaceMaterials,
  workspaceVoices,
  sourceLibrary,
  sourceLibraryOpen,
  selectedSourceIds,
  sourceDraft,
  workspaceSources,
  selectedMaterialText,
  selectedSourceText,
  sourceVerificationHints,
  saveAssetLibrary,
  loadAssetLibrary,
  saveMaterial,
  toggleMaterial,
  deleteMaterial,
  extractBrandVoice,
  saveBrandVoice,
  selectBrandVoice,
  deleteBrandVoice,
  saveSourceLibrary,
  loadSourceLibrary,
  saveSource,
  toggleSource,
  buildSourceCitation,
  copySourceCitation,
  insertSourceCitation,
  deleteSource,
  toggleSourceVerified
} = useAssetLibrary({ activeWorkspaceId, defaultWorkspaceId: DEFAULT_WORKSPACE_ID, brief })

const activeProjectMemory = computed(() => getProjectMemory(projectMemoryList.value, activeWorkspaceId.value))
const memoryInjectionSummary = computed(() => {
  if (!memoryInjectionEnabled.value) return tt('writer.components.memory.disabledSummary')
  const memory = activeProjectMemory.value
  const parts = []
  if (memory.positioning) parts.push(tt('writer.components.memory.summaryPositioning'))
  if (memory.targetReader) parts.push(tt('writer.components.memory.summaryReader'))
  if (memory.glossary.length) parts.push(tt('writer.components.memory.summaryGlossary', { count: memory.glossary.length }))
  if (memory.bannedWords.length) parts.push(tt('writer.components.memory.summaryBanned', { count: memory.bannedWords.length }))
  if (memory.sellingPoints.length) parts.push(tt('writer.components.memory.summarySelling', { count: memory.sellingPoints.length }))
  if (memory.toneNotes) parts.push(tt('writer.components.memory.summaryTone'))
  if (memory.structurePrefs) parts.push(tt('writer.components.memory.summaryStructure'))
  if (memory.confirmedFacts.length) parts.push(tt('writer.components.memory.summaryFacts', { count: memory.confirmedFacts.length }))
  return parts.length ? tt('writer.components.memory.summaryWith', { parts: parts.join(' / ') }) : tt('writer.components.memory.emptySummary')
})

function loadProjectMemory() {
  projectMemoryList.value = loadProjectMemories(DEFAULT_WORKSPACE_ID)
}

function saveProjectMemory() {
  projectMemoryList.value = saveProjectMemories(projectMemoryList.value)
}

function updateProjectMemory(memory) {
  projectMemoryList.value = upsertProjectMemory(projectMemoryList.value, memory, activeWorkspaceId.value)
}

function saveCurrentProjectMemory() {
  updateProjectMemory(activeProjectMemory.value)
  saveProjectMemory()
  uni.showToast({ title: tt('writer.ui.messages.projectMemorySaved'), icon: 'none' })
}

function toggleMemoryInjection() {
  memoryInjectionEnabled.value = !memoryInjectionEnabled.value
}

function addProjectConfirmedFact(text) {
  const memory = addConfirmedFact(activeProjectMemory.value, text, activeWorkspaceId.value)
  updateProjectMemory(memory)
  saveProjectMemory()
  uni.showToast({ title: tt('writer.ui.messages.confirmedFactAdded'), icon: 'none' })
}

function deleteProjectConfirmedFact(factId) {
  const memory = removeConfirmedFact(activeProjectMemory.value, factId, activeWorkspaceId.value)
  updateProjectMemory(memory)
  saveProjectMemory()
  uni.showToast({ title: tt('writer.ui.messages.confirmedFactDeleted'), icon: 'none' })
}

// 内容日历与选题库
const contentIdeas = ref([])
const contentCalendarOpen = ref(false)
const activeIdeaId = ref('')
const ideaStatusFilter = ref('all')
const ideaDraft = ref({ title: '', topic: '', plannedDate: '', status: 'idea', platformKey: 'wechat', notes: '' })
const ideaStatuses = [
  { key: 'idea', label: '灵感' },
  { key: 'planned', label: '已排期' },
  { key: 'writing', label: '写作中' },
  { key: 'done', label: '已完成' }
]

// 用户自定义模板
const customTemplates = ref([])
const customTemplateName = ref('')
const customTemplateDesc = ref('')
const customTemplateOpen = ref(true)

const kitTab = ref('titles')
const kitTitles = ref([])
const selectedBatchIdeaIds = ref([])
const batchRunning = ref(false)
const batchProgress = ref({ current: 0, total: 0 })
const kitActiveLang = ref('')
const kitTranslating = ref(false)
const kitAltDraft = ref(null)
const writingStats = ref(loadWritingStats())

// 多平台批量适配
const batchAdapterOpen = ref(false)
const selectedAdaptPlatforms = ref(WRITING_PLATFORMS.map(platform => platform.key))
const adaptedResults = ref([])

// 自定义查找替换
const customFindWord = ref('')
const customReplaceWord = ref('')

// 提示词库
const promptCategory = ref('writing')
const promptExpanded = ref(false)
const currentPrompts = computed(() => getLocalizedPromptLibrary(currentLocale.value || 'zh')[promptCategory.value] || getLocalizedPromptLibrary(currentLocale.value || 'zh').writing)

// 快捷 AI 工具结果
const quickToolType = ref('')
const quickTitles = ref([])
const quickOutline = ref([])
const quickTags = ref([])
const titleLabOpen = ref(false)
const titleLabTab = ref('titles')
const titleLabTitles = ref([])
const titleLabOpenings = ref([])
const titleLabGenerating = ref(false)
const showReport = ref(false)

// 右侧离线 AI 协作助手
const assistantWelcomeMessage = computed(() => tt('writer.ui.assistantWelcome'))
const assistantMessages = ref([
  { id: 'assistant_welcome', role: 'assistant', text: assistantWelcomeMessage.value }
])
const assistantInput = ref('')
const assistantLoading = ref(false)
const assistantSuggestions = computed(() => [
  tt('writer.ui.assistantSuggestionTitles'),
  tt('writer.ui.assistantSuggestionStyle'),
  tt('writer.ui.assistantSuggestionContinue'),
  tt('writer.ui.assistantSuggestionRisk')
])
watch(currentLocale, (locale, previousLocale) => {
  if (locale === previousLocale || assistantMessages.value.length !== 1 || assistantMessages.value[0].id !== 'assistant_welcome') return
  assistantMessages.value[0].text = assistantWelcomeMessage.value
})

watch(currentLocale, locale => {
  instructionExamples.value = getInstructionExamples(locale || 'zh')
})

// 快捷指令：解析、确认和批次执行状态独立于普通助手与单次生成锁。
const instructionInput = ref('')
const instructionExamples = ref(getInstructionExamples(currentLocale.value || 'zh'))
const instructionParsing = ref(false)
const instructionParseState = ref({ status: 'idle', confidence: 0, message: '', unresolved: [] })
const instructionPlan = ref([])
const instructionExecution = ref({ status: 'idle', currentIndex: -1, completedCount: 0, currentDescription: '', message: '' })
const instructionStepResults = ref([])
const instructionBatchId = ref('')
const instructionWorkspaceId = ref('')
const instructionBaseline = ref(null)
const instructionUndoStack = ref([])
const instructionModeLabel = computed(() => aiProviderStatusLabel.value)
const instructionProviderConnected = computed(() => aiProviderConfig.value.mode === 'offline' || aiProviderConnected.value)
const instructionCanRollback = computed(() => Boolean(instructionBaseline.value && ['completed', 'cancelled', 'failed'].includes(instructionExecution.value.status)))
watch(assistantLoading, loading => {
  if (loading) assistantOpen.value = true
})
watch(() => instructionPlan.value.length, count => {
  if (count) instructionHubOpen.value = true
})
watch(() => instructionExecution.value.status, status => {
  if (status === 'running' || status === 'failed') instructionHubOpen.value = true
})
let instructionRunTimer = null
let instructionCancelToken = null

// 可编辑大纲
const editableOutline = ref([])
const outlineEditorOpen = ref(false)
const outlineNotice = ref('')

// 多平台适配
const adapterOpen = ref(false)
const selectedAdaptPlatform = ref('wechat')
const adaptedResult = ref(null)
const publishToolOpen = ref(false)
const publishToolkit = ref({
  coverTitle: '',
  coverSubtitle: '',
  imagePrompt: '',
  summary: '',
  authorBio: '',
  engagementQuestion: '',
  callToAction: '',
  publishTime: ''
})
const publishExportFormat = ref('text')
const seoExpanded = ref(false)
const seoTitle = ref('')
const seoDescription = ref('')

// 生成与打字机控制
const isGenerating = ref(false)
const isTyping = ref(false)
const isEditMode = ref(false)
const activeBlockId = ref('')
const updatingBlockId = ref('')
const isBlockTyping = ref(false)

const articleBlocks = ref([])
const fullTextContent = ref('')

// 资料召回与引用映射：所有关联都由用户手动确认，不自动核验来源。
const claimMapOpen = ref(false)
const claimLinks = ref({})
const blockSourceMap = ref({})
const citationExportFormat = ref('text')

// 写作规则自检会话状态：接受建议前保存快照，忽略状态只在当前页面会话内生效。
const auditCenterOpen = ref(false)
const auditIgnoredIssueIds = ref([])
const auditAcceptedIssueIds = ref([])
const auditUndoStack = ref([])
const auditOriginalSnapshot = ref(null)

function cloneAuditValue(value) {
  return JSON.parse(JSON.stringify(value))
}

function resetRecallMappings() {
  claimLinks.value = {}
  blockSourceMap.value = {}
}

function cloneInstructionValue(value) {
  try { return JSON.parse(JSON.stringify(value)) } catch (e) { return value }
}

function getInstructionContext() {
  return {
    locale: currentLocale.value || 'zh',
    topic: topicText.value.trim() || currentInspirations.value[0] || '',
    hasText: Boolean(fullTextContent.value.trim() || articleBlocks.value.length),
    activeBlockId: activeBlockId.value,
    hasOutline: editableOutline.value.length > 0 || quickOutline.value.length > 0,
    templateNames: [...customTemplates.value, ...PRESET_TEMPLATES].map(item => item.title || item.id).filter(Boolean)
  }
}

function createInstructionSnapshot() {
  return {
    articleBlocks: cloneInstructionValue(articleBlocks.value),
    fullTextContent: fullTextContent.value,
    isEditMode: isEditMode.value,
    activeBlockId: activeBlockId.value,
    topic: topicText.value,
    currentModule: currentModule.value,
    selectedGenre: selectedGenre.value,
    selectedTone: selectedTone.value,
    selectedLength: selectedLength.value,
    brief: cloneInstructionValue(brief.value),
    seoTitle: seoTitle.value,
    seoDescription: seoDescription.value,
    quickToolType: quickToolType.value,
    quickTitles: cloneInstructionValue(quickTitles.value),
    quickOutline: cloneInstructionValue(quickOutline.value),
    quickTags: cloneInstructionValue(quickTags.value),
    editableOutline: cloneInstructionValue(editableOutline.value),
    outlineEditorOpen: outlineEditorOpen.value,
    outlineNotice: outlineNotice.value,
    adapterOpen: adapterOpen.value,
    selectedAdaptPlatform: selectedAdaptPlatform.value,
    selectedAdaptPlatforms: cloneInstructionValue(selectedAdaptPlatforms.value),
    adaptedResult: cloneInstructionValue(adaptedResult.value),
    adaptedResults: cloneInstructionValue(adaptedResults.value),
    publishToolOpen: publishToolOpen.value,
    publishToolkit: cloneInstructionValue(publishToolkit.value),
    publishExportFormat: publishExportFormat.value,
    claimLinks: cloneInstructionValue(claimLinks.value),
    blockSourceMap: cloneInstructionValue(blockSourceMap.value),
    currentDraftId: currentDraftId.value,
    versionType: versionType.value,
    titleLabOpen: titleLabOpen.value,
    titleLabTab: titleLabTab.value,
    titleLabTitles: cloneInstructionValue(titleLabTitles.value),
    titleLabOpenings: cloneInstructionValue(titleLabOpenings.value),
    showReport: showReport.value,
    draftList: cloneInstructionValue(draftList.value)
  }
}

function applyInstructionSnapshot(snapshot) {
  if (!snapshot) return
  articleBlocks.value = cloneInstructionValue(snapshot.articleBlocks || [])
  fullTextContent.value = snapshot.fullTextContent || ''
  isEditMode.value = Boolean(snapshot.isEditMode)
  activeBlockId.value = snapshot.activeBlockId || ''
  topicText.value = snapshot.topic || ''
  currentModule.value = snapshot.currentModule || currentModule.value
  selectedGenre.value = snapshot.selectedGenre || selectedGenre.value
  selectedTone.value = snapshot.selectedTone || selectedTone.value
  selectedLength.value = snapshot.selectedLength || selectedLength.value
  brief.value = cloneInstructionValue(snapshot.brief || brief.value)
  seoTitle.value = snapshot.seoTitle || ''
  seoDescription.value = snapshot.seoDescription || ''
  quickToolType.value = snapshot.quickToolType || ''
  quickTitles.value = cloneInstructionValue(snapshot.quickTitles || [])
  quickOutline.value = cloneInstructionValue(snapshot.quickOutline || [])
  quickTags.value = cloneInstructionValue(snapshot.quickTags || [])
  editableOutline.value = cloneInstructionValue(snapshot.editableOutline || [])
  outlineEditorOpen.value = Boolean(snapshot.outlineEditorOpen)
  outlineNotice.value = snapshot.outlineNotice || ''
  adapterOpen.value = Boolean(snapshot.adapterOpen)
  selectedAdaptPlatform.value = snapshot.selectedAdaptPlatform || 'wechat'
  selectedAdaptPlatforms.value = cloneInstructionValue(snapshot.selectedAdaptPlatforms || WRITING_PLATFORMS.map(item => item.key))
  adaptedResult.value = cloneInstructionValue(snapshot.adaptedResult || null)
  adaptedResults.value = cloneInstructionValue(snapshot.adaptedResults || [])
  publishToolOpen.value = Boolean(snapshot.publishToolOpen)
  publishToolkit.value = cloneInstructionValue(snapshot.publishToolkit || publishToolkit.value)
  publishExportFormat.value = snapshot.publishExportFormat || 'text'
  claimLinks.value = cloneInstructionValue(snapshot.claimLinks || {})
  blockSourceMap.value = cloneInstructionValue(snapshot.blockSourceMap || {})
  currentDraftId.value = snapshot.currentDraftId || ''
  versionType.value = snapshot.versionType || 'original'
  titleLabOpen.value = Boolean(snapshot.titleLabOpen)
  titleLabTab.value = snapshot.titleLabTab || 'titles'
  titleLabTitles.value = cloneInstructionValue(snapshot.titleLabTitles || [])
  titleLabOpenings.value = cloneInstructionValue(snapshot.titleLabOpenings || [])
  showReport.value = Boolean(snapshot.showReport)
  draftList.value = cloneInstructionValue(snapshot.draftList || [])
  saveDrafts()
}

function parseInstructionContextError(message, unresolved = []) {
  instructionPlan.value = []
  instructionStepResults.value = []
  instructionParseState.value = { status: 'error', confidence: 0, message, unresolved }
  instructionExecution.value = { status: 'idle', currentIndex: -1, completedCount: 0, currentDescription: '', message: '' }
}

async function parseInstructionRequest() {
  if (instructionParsing.value || instructionExecution.value.status === 'running') return
  const input = instructionInput.value.trim()
  if (!input) {
    parseInstructionContextError(tt('writer.ui.messages.instructionInputRequired'), [tt('writer.ui.messages.instructionExample')])
    return
  }
  instructionParsing.value = true
  instructionPlan.value = []
  instructionStepResults.value = []
  const context = getInstructionContext()
  let result
  if (aiProviderConfig.value.mode === 'offline') {
    result = parseInstruction(input, context)
  } else if (!instructionProviderConnected.value) {
    result = { ok: false, confidence: 0, plan: [], unresolved: [tt('writer.ui.messages.instructionConnectionRequired')] }
  } else {
    const providerResult = await runAiTask('parseIntent', { input, ...context }, aiProviderConfig.value)
    result = providerResult.ok
      ? parseProviderPlan(providerResult.content, context)
      : { ok: false, confidence: 0, plan: [], unresolved: [providerResult.error?.message || tt('writer.ui.messages.instructionParseFailed')] }
  }
  instructionParsing.value = false
  instructionPlan.value = result.plan || []
  instructionParseState.value = {
    status: result.plan && result.plan.length ? 'review' : 'error',
    confidence: Number(result.confidence || 0),
    message: result.ok ? tt('writer.ui.messages.instructionPlanReady') : (result.unresolved || []).join(currentLocale.value === 'ru' ? '; ' : '；') || tt('writer.ui.messages.instructionFallback'),
    unresolved: result.unresolved || []
  }
  instructionExecution.value = { status: 'idle', currentIndex: -1, completedCount: 0, currentDescription: '', message: '' }
}

function confirmInstructionPlan() {
  if (instructionParseState.value.status !== 'review' || instructionParseState.value.confidence < 0.7 || instructionParseState.value.unresolved.length || instructionPlan.value.length === 0) {
    uni.showToast({ title: tt('writer.ui.messages.instructionNotUnderstood'), icon: 'none' })
    return
  }
  if (instructionExecution.value.status === 'running') return
  instructionBatchId.value = createUniqueId('instruction_batch')
  instructionWorkspaceId.value = activeWorkspaceId.value
  instructionBaseline.value = createInstructionSnapshot()
  instructionUndoStack.value = []
  instructionStepResults.value = []
  instructionCancelToken = { cancelled: false, batchId: instructionBatchId.value }
  instructionExecution.value = { status: 'running', currentIndex: 0, completedCount: 0, currentDescription: '', message: '' }
  executeNextInstructionStep()
}

function isInstructionBatchValid() {
  return Boolean(instructionCancelToken && !instructionCancelToken.cancelled && instructionWorkspaceId.value === activeWorkspaceId.value)
}

function executeNextInstructionStep() {
  if (!isInstructionBatchValid()) return
  const index = instructionExecution.value.currentIndex
  if (index >= instructionPlan.value.length) {
    instructionExecution.value = { ...instructionExecution.value, status: 'completed', currentIndex: -1, currentDescription: '', message: tt('writer.ui.messages.instructionCompleted') }
    instructionRunTimer = null
    return
  }
  const step = instructionPlan.value[index]
  instructionUndoStack.value.push(createInstructionSnapshot())
  instructionExecution.value = { ...instructionExecution.value, currentIndex: index, currentDescription: step.description, message: '' }
  try {
    const result = executeInstructionStep(step)
    instructionStepResults.value = [...instructionStepResults.value, { index, action: step.action, status: 'completed', message: result || tt('writer.ui.messages.instructionStepDone') }]
    instructionExecution.value = { ...instructionExecution.value, completedCount: index + 1 }
    instructionRunTimer = setTimeout(() => {
      instructionRunTimer = null
      if (isInstructionBatchValid()) {
        instructionExecution.value = { ...instructionExecution.value, currentIndex: index + 1 }
        executeNextInstructionStep()
      }
    }, 120)
  } catch (error) {
    instructionExecution.value = { ...instructionExecution.value, status: 'failed', currentDescription: step.description, message: error?.message || tt('writer.ui.messages.instructionStepFailed') }
    instructionStepResults.value = [...instructionStepResults.value, { index, action: step.action, status: 'failed', message: error?.message || tt('writer.ui.messages.instructionStepFailed') }]
    instructionRunTimer = null
  }
}

function replaceInstructionText(text, reasonText) {
  const value = String(text || '').trim()
  if (!value) throw new Error(tt('writer.ui.messages.instructionNoTextResult'))
  const parts = value.split('\n\n').filter(part => part.trim())
  articleBlocks.value = reuseBlockIds(parts.map((part, index) => ({
    type: index === 0 ? 'title' : (/^(?:一、|二、|三、|四、|五、|六、|七、|八、|九、|十、|\d+\.)/.test(part.trim()) ? 'heading' : 'paragraph'),
    text: part
  })), articleBlocks.value, 'instruction_block')
  fullTextContent.value = value
  isEditMode.value = false
  saveCurrentVersion({ silent: true, reasonType: 'instruction', reasonText })
}

function executeInstructionStep(step) {
  const topic = step.params.topic || topicText.value.trim() || currentInspirations.value[0]
  const lang = currentLocale.value || 'zh'
  if (step.action === 'generate') {
    resetAuditSession()
    resetRecallMappings()
    const generation = step.params.fromOutline && editableOutline.value.length
      ? generateArticleFromOutline({ topic, outline: editableOutline.value, module: currentModule.value, genre: selectedGenre.value, tone: selectedTone.value, length: selectedLength.value, lang, brief: getGenerationBrief() })
      : generateArticle({ topic, module: currentModule.value, genre: selectedGenre.value, tone: selectedTone.value, length: selectedLength.value, lang, brief: getGenerationBrief() })
    topicText.value = topic
    articleBlocks.value = generation.blocks
    seoTitle.value = generation.title
    seoDescription.value = generation.content.replace(/\s+/g, ' ').substring(0, 120)
    syncFullTextFromBlocks()
    isEditMode.value = false
    saveCurrentVersion({ silent: true, reasonType: 'instruction', reasonText: step.description })
    return tt('writer.ui.messages.instructionGenerated')
  }
  if (step.action === 'rewriteBlock' || step.action === 'expand') {
    const block = articleBlocks.value.find(item => item.id === step.params.blockId) || articleBlocks.value.find(item => item.id === activeBlockId.value)
    if (!block) throw new Error(tt('writer.ui.messages.instructionBlockMissing'))
    block.text = rewriteBlock(block, step.params.action || (step.action === 'expand' ? 'expand' : 'polish'), topic, lang)
    syncFullTextFromBlocks()
    saveCurrentVersion({ silent: true, reasonType: 'instruction', reasonText: step.description, blockId: block.id })
    return tt('writer.ui.messages.instructionBlockUpdated')
  }
  if (step.action === 'compress') {
    if (step.params.target === 'fullText') {
      const reply = getWritingAssistantReply(`压缩全文到 ${step.params.maxLength || 500} 字`, { topic, text: fullTextContent.value, blocks: articleBlocks.value, lang })
      if (reply.action !== 'compress' || !reply.payload) throw new Error(tt('writer.ui.messages.instructionCompressFailed'))
      replaceInstructionText(reply.payload, step.description)
      return tt('writer.ui.messages.instructionFullCompressed')
    }
    const block = articleBlocks.value.find(item => item.id === step.params.blockId) || articleBlocks.value.find(item => item.id === activeBlockId.value)
    if (!block) throw new Error(tt('writer.ui.messages.instructionBlockMissing'))
    block.text = rewriteBlock(block, 'summarize', topic, lang)
    syncFullTextFromBlocks()
    saveCurrentVersion({ silent: true, reasonType: 'instruction', reasonText: step.description, blockId: block.id })
    return tt('writer.ui.messages.instructionCompressed')
  }
  if (step.action === 'adapt') {
    if (!fullTextContent.value) throw new Error(tt('writer.ui.messages.instructionNeedBodyForAdapt'))
    selectedAdaptPlatform.value = step.params.platform
    adaptedResult.value = adaptForPlatform(fullTextContent.value, step.params.platform, topic, lang)
    adapterOpen.value = true
    return tt('writer.ui.messages.instructionAdapted')
  }
  if (step.action === 'titles') {
    generateTitleLabResults('titles')
    if (step.params.count) titleLabTitles.value = titleLabTitles.value.slice(0, step.params.count)
    return tt('writer.ui.messages.instructionTitlesGenerated')
  }
  if (step.action === 'outline') {
    quickOutline.value = generateOutlineDraft(topic, lang)
    outlineEditorOpen.value = true
    quickToolType.value = 'outline'
    return tt('writer.ui.messages.instructionOutlineGenerated')
  }
  if (step.action === 'publish') {
    if (!fullTextContent.value) throw new Error(tt('writer.ui.messages.instructionNeedBodyForPublish'))
    publishToolOpen.value = true
    generatePublishToolkit()
    return tt('writer.ui.messages.instructionPublishUpdated')
  }
  if (step.action === 'template') {
    const templates = [...customTemplates.value, ...PRESET_TEMPLATES]
    const template = templates.find(item => item.title === step.params.templateName || item.id === step.params.templateName)
    if (!template) throw new Error(tt('writer.ui.messages.instructionTemplateMissing', { name: step.params.templateName }))
    applyTemplateConfig(template, false)
    return tt('writer.ui.messages.instructionTemplateApplied')
  }
  throw new Error(tt('writer.ui.messages.instructionActionBlocked'))
}

function cancelInstructionBatch() {
  if (instructionRunTimer) clearTimeout(instructionRunTimer)
  instructionRunTimer = null
  if (instructionCancelToken) instructionCancelToken.cancelled = true
  if (instructionExecution.value.status === 'running') {
    instructionExecution.value = { ...instructionExecution.value, status: 'cancelled', message: tt('writer.ui.messages.instructionCancelled', { count: instructionExecution.value.completedCount || 0 }) }
  }
}

function rollbackInstructionBatch() {
  if (!instructionBaseline.value) return
  cancelInstructionBatch()
  applyInstructionSnapshot(instructionBaseline.value)
  instructionStepResults.value = instructionStepResults.value.map(item => ({ ...item, status: 'rolled_back' }))
  instructionExecution.value = { status: 'rolled_back', currentIndex: -1, completedCount: 0, currentDescription: '', message: tt('writer.ui.messages.instructionRolledBack') }
  instructionBaseline.value = null
  instructionUndoStack.value = []
}

function clearInstructionHub() {
  cancelInstructionBatch()
  instructionInput.value = ''
  instructionPlan.value = []
  instructionStepResults.value = []
  instructionParseState.value = { status: 'idle', confidence: 0, message: '', unresolved: [] }
  instructionExecution.value = { status: 'idle', currentIndex: -1, completedCount: 0, currentDescription: '', message: '' }
  instructionBaseline.value = null
  instructionUndoStack.value = []
  instructionBatchId.value = ''
  instructionWorkspaceId.value = ''
}

function createAuditSnapshot() {
  return {
    articleBlocks: cloneAuditValue(articleBlocks.value),
    fullTextContent: fullTextContent.value,
    activeBlockId: activeBlockId.value,
    isEditMode: isEditMode.value,
    acceptedIssueIds: [...auditAcceptedIssueIds.value]
  }
}

function ensureAuditOriginalSnapshot() {
  if (!auditOriginalSnapshot.value) auditOriginalSnapshot.value = createAuditSnapshot()
}

function resetAuditSession() {
  resetTitleLabSession()
  auditIgnoredIssueIds.value = []
  auditAcceptedIssueIds.value = []
  auditUndoStack.value = []
  auditOriginalSnapshot.value = null
}

function applyAuditSnapshot(snapshot) {
  if (!snapshot) return
  articleBlocks.value = cloneAuditValue(snapshot.articleBlocks || [])
  fullTextContent.value = snapshot.fullTextContent || ''
  activeBlockId.value = snapshot.activeBlockId || ''
  isEditMode.value = Boolean(snapshot.isEditMode)
  auditAcceptedIssueIds.value = [...(snapshot.acceptedIssueIds || [])]
}

function acceptAuditIssue(issue) {
  if (!issue || !issue.suggestion || isEditMode.value) {
    if (isEditMode.value) uni.showToast({ title: tt('writer.ui.messages.editModeAuditWarning'), icon: 'none' })
    return
  }
  const block = articleBlocks.value.find(item => item.id === issue.blockId)
  if (!block) {
    uni.showToast({ title: tt('writer.ui.messages.auditBlockNotFound'), icon: 'none' })
    return
  }
  ensureAuditOriginalSnapshot()
  auditUndoStack.value.push(createAuditSnapshot())
  block.text = issue.suggestion
  syncFullTextFromBlocks()
  saveCurrentVersion({ silent: true, reasonType: 'audit', reasonText: tt('writer.ui.messages.reasonAcceptRule', { title: issue.title }), blockId: issue.blockId, auditIssueIds: [issue.id] })
  if (!auditAcceptedIssueIds.value.includes(issue.id)) auditAcceptedIssueIds.value.push(issue.id)
  uni.showToast({ title: tt('writer.ui.messages.auditAccepted'), icon: 'none' })
}

function ignoreAuditIssue(issue) {
  if (!issue || auditIgnoredIssueIds.value.includes(issue.id)) return
  auditIgnoredIssueIds.value.push(issue.id)
}

function undoAuditChange() {
  if (auditUndoStack.value.length === 0) return
  const snapshot = auditUndoStack.value.pop()
  applyAuditSnapshot(snapshot)
  uni.showToast({ title: tt('writer.ui.messages.auditUndone'), icon: 'none' })
}

function restoreAuditOriginal() {
  if (!auditOriginalSnapshot.value) return
  applyAuditSnapshot(auditOriginalSnapshot.value)
  auditUndoStack.value = []
  uni.showToast({ title: tt('writer.ui.messages.auditRestored'), icon: 'none' })
}

function applyAuditSuggestion(currentText, originalText, issue) {
  if (!issue || !issue.suggestion) return currentText
  const suggestion = String(issue.suggestion)
  if (issue.category === 'risky_word' && issue.matchedText) {
    const hit = checkRiskyWords(issue.matchedText).hits.find(item => item.word === issue.matchedText)
    if (hit && hit.suggest) return currentText.split(issue.matchedText).join(hit.suggest)
  }
  const marker = issue.matchedText || ''
  const markerIndex = marker ? originalText.indexOf(marker) : -1
  if (markerIndex >= 0 && originalText.indexOf(marker, markerIndex + marker.length) < 0) {
    const prefix = originalText.substring(0, markerIndex)
    const suffix = originalText.substring(markerIndex + marker.length)
    if (suggestion.startsWith(prefix) && suggestion.endsWith(suffix)) {
      const replacement = suggestion.substring(prefix.length, suggestion.length - suffix.length)
      return currentText.split(marker).join(replacement)
    }
  }
  return currentText === originalText ? suggestion : currentText
}

function acceptAllHighAuditIssues() {
  if (isEditMode.value) {
    uni.showToast({ title: tt('writer.ui.messages.editModeAuditWarning'), icon: 'none' })
    return
  }
  const highIssues = writingAuditIssues.value.filter(issue => issue.severity === 'high' && issue.suggestion && !auditIgnoredIssueIds.value.includes(issue.id))
  if (highIssues.length === 0) {
    uni.showToast({ title: tt('writer.ui.messages.auditNoHighSuggestions'), icon: 'none' })
    return
  }
  ensureAuditOriginalSnapshot()
  auditUndoStack.value.push(createAuditSnapshot())
  const issuesByBlock = highIssues.reduce((groups, issue) => {
    if (!issue.blockId) return groups
    if (!groups[issue.blockId]) groups[issue.blockId] = []
    groups[issue.blockId].push(issue)
    return groups
  }, {})
  const changedBlockIds = []
  const appliedIssues = []
  Object.keys(issuesByBlock).forEach(blockId => {
    const block = articleBlocks.value.find(item => item.id === blockId)
    if (!block) return
    const originalText = block.text
    let nextText = originalText
    issuesByBlock[blockId].forEach(issue => {
      const candidate = applyAuditSuggestion(nextText, originalText, issue)
      if (candidate !== nextText) {
        nextText = candidate
        appliedIssues.push(issue)
      }
    })
    if (nextText !== originalText) {
      block.text = nextText
      changedBlockIds.push(block.id)
    }
  })
  if (changedBlockIds.length === 0) {
    auditUndoStack.value.pop()
    uni.showToast({ title: tt('writer.ui.messages.auditCannotMerge'), icon: 'none' })
    return
  }
  syncFullTextFromBlocks()
  saveCurrentVersion({
    silent: true,
    reasonType: 'audit',
    reasonText: tt('writer.ui.messages.reasonBatchAcceptHigh'),
    changedBlockIds: [...new Set(changedBlockIds)],
    changeReason: appliedIssues.map(issue => ({
      blockId: issue.blockId,
      type: 'audit',
      text: tt('writer.ui.messages.reasonAcceptRule', { title: issue.title }),
      auditIssueIds: [issue.id]
    }))
  })
  appliedIssues.forEach(issue => {
    if (!auditAcceptedIssueIds.value.includes(issue.id)) auditAcceptedIssueIds.value.push(issue.id)
  })
  uni.showToast({ title: tt('writer.ui.messages.auditBatchAccepted', { count: appliedIssues.length }), icon: 'none' })
}

const {
  currentDraftId,
  draftList,
  versionType,
  versionTypeOptions,
  compareOpen,
  compareDraftId,
  workspaceDrafts,
  compareDraft,
  compareHistoryLength,
  currentCompareStats,
  compareDiff,
  getVersionTypeLabel,
  saveDrafts,
  loadSavedDrafts,
  addDraft,
  saveCurrentVersion,
  loadDraft: loadDraftFromHistory,
  openDraftCompare,
  restoreComparedDraft,
  deleteDraft,
  clearDrafts
} = useDraftVersions({
  activeWorkspaceId,
  defaultWorkspaceId: DEFAULT_WORKSPACE_ID,
  articleBlocks,
  fullTextContent,
  isEditMode,
  isGenerating,
  currentModule,
  selectedGenre,
  selectedTone,
  selectedLength,
  currentLocale,
  setLocale,
  brief,
  seoTitle,
  seoDescription,
  selectedSourceIds,
  workspaceSources,
  claimLinks,
  blockSourceMap,
  topicText,
  getGenerationBrief: () => getGenerationBrief()
})

function loadDraft(draft) {
  resetAuditSession()
  loadDraftFromHistory(draft)
}

function branchFromDraft(draft) {
  if (!draft) return
  loadDraft(draft)
  uni.showToast({ title: tt('writer.ui.messages.draftBranched', { round: draft.round || 1 }), icon: 'none' })
}

let typingTimer = null
let blockTypingTimer = null

function switchModule(modKey) {
  currentModule.value = modKey
  const subs = SUB_GENRES[modKey] || []
  if (subs.length > 0) {
    selectedGenre.value = subs[0].key
  }
}

function applyTemplateConfig(template, shouldGenerate = true) {
  if (!template) return
  currentModule.value = template.module || currentModule.value
  selectedGenre.value = template.genre || (SUB_GENRES[currentModule.value] || SUB_GENRES.article)[0]?.key || selectedGenre.value
  selectedTone.value = template.tone || selectedTone.value
  selectedLength.value = template.length || selectedLength.value
  topicText.value = template.topic || topicText.value
  if (template.brief) brief.value = { ...brief.value, ...JSON.parse(JSON.stringify(template.brief)) }
  if (shouldGenerate) startGenerate()
  else uni.showToast({ title: tt('writer.studio.configLoaded'), icon: 'none' })
}

function applyPresetTemplate(tmpl) {
  applyTemplateConfig(tmpl)
}

const currentModuleName = computed(() => {
  const mod = CREATION_MODULES.find(m => m.key === currentModule.value)
  return mod ? getLocalText(mod) : tt('writer.ui.defaultScene')
})
const currentModuleIcon = computed(() => {
  const mod = CREATION_MODULES.find(m => m.key === currentModule.value)
  return mod?.icon || '📝'
})
const recommendedPlaybooks = computed(() => {
  const matched = PRESET_TEMPLATES.filter(item => item.module === currentModule.value)
  return (matched.length ? matched : PRESET_TEMPLATES).slice(0, 4)
})
const openingFormulas = computed(() => {
  const scene = currentModule.value || 'article'
  return [1, 2, 3].map(n => ({
    key: `${scene}_${n}`,
    title: tt(`writer.desk.formulas.${scene}.f${n}t`),
    topic: tt(`writer.desk.formulas.${scene}.f${n}d`)
  }))
})
const upcomingStudioIdeas = computed(() => workspaceIdeas.value.slice(0, 4))

const recallTopic = computed(() => [topicText.value, brief.value.keywords, currentModuleName.value].map(item => String(item || '').trim()).filter(Boolean).join(' '))
const recalledMaterials = computed(() => recallMaterials(recallTopic.value, workspaceMaterials.value, { topN: 4, keywords: brief.value.keywords }))
const recalledSources = computed(() => recallSources(recallTopic.value, workspaceSources.value, { topN: 4, keywords: brief.value.keywords }))
const claims = computed(() => extractClaims(fullTextContent.value))
const claimMappings = computed(() => mapClaimsToSources(claims.value, workspaceSources.value, { topN: 4 }).map(mapping => {
  const link = claimLinks.value[mapping.claim.id] || {}
  const linkedSourceIds = Array.isArray(link.sourceIds) ? link.sourceIds.filter(id => workspaceSources.value.some(source => source.id === id)) : []
  return { ...mapping, linkedSourceIds, status: link.status || mapping.claim.status }
}))
const citationEntries = computed(() => {
  const sourceIds = new Set(selectedSourceIds.value)
  const claimIdsBySource = {}
  const blockIdsBySource = {}
  Object.entries(claimLinks.value || {}).forEach(([claimId, link]) => {
    ;(link?.sourceIds || []).forEach(sourceId => {
      sourceIds.add(sourceId)
      if (!claimIdsBySource[sourceId]) claimIdsBySource[sourceId] = []
      claimIdsBySource[sourceId].push(claimId)
    })
  })
  Object.entries(blockSourceMap.value || {}).forEach(([blockId, sourceIdList]) => {
    ;(sourceIdList || []).forEach(sourceId => {
      sourceIds.add(sourceId)
      if (!blockIdsBySource[sourceId]) blockIdsBySource[sourceId] = []
      blockIdsBySource[sourceId].push(blockId)
    })
  })
  return workspaceSources.value.filter(source => sourceIds.has(source.id)).map(source => {
    const claimCount = (claimIdsBySource[source.id] || []).length
    const blockCount = (blockIdsBySource[source.id] || []).length
    const status = source.verified ? tt('writer.components.source.verifiedState') : tt('writer.components.source.pendingState')
    const relationParts = [tt('writer.ui.messages.citationStatus', { status })]
    if (claimCount) relationParts.push(tt('writer.ui.messages.citationConfirmed', { count: claimCount }))
    if (blockCount) relationParts.push(tt('writer.ui.messages.citationBlocks', { count: blockCount }))
    return { source, citation: buildSourceCitation(source), relationText: relationParts.join(' · ') }
  })
})

const currentSubGenres = computed(() => {
  return SUB_GENRES[currentModule.value] || SUB_GENRES.article
})

const currentTopicPlaceholder = computed(() => tt(`writer.ui.topicPlaceholder.${currentModule.value}`))

const textAnalysis = computed(() => {
  if (!fullTextContent.value) return null
  return analyzeTextHealth(fullTextContent.value, currentLocale.value || 'zh')
})

const currentSynonyms = computed(() => {
  const loc = currentLocale.value || 'zh'
  return SYNONYM_DICTIONARY[loc] || SYNONYM_DICTIONARY.zh
})

const currentInspirations = computed(() => {
  const loc = currentLocale.value || 'zh'
  return INSPIRATION_TOPICS[loc] || INSPIRATION_TOPICS.en || INSPIRATION_TOPICS.zh
})

const workspaceIdeas = computed(() => contentIdeas.value.filter(item => !item.workspaceId || item.workspaceId === activeWorkspaceId.value))
const filteredContentIdeas = computed(() => ideaStatusFilter.value === 'all' ? workspaceIdeas.value : workspaceIdeas.value.filter(item => item.status === ideaStatusFilter.value))
const workspaceTemplates = computed(() => customTemplates.value.filter(item => !item.workspaceId || item.workspaceId === activeWorkspaceId.value))
const studioStats = computed(() => ({
  drafts: workspaceDrafts.value.length,
  ideas: workspaceIdeas.value.length,
  materials: workspaceMaterials.value.length,
  sources: workspaceSources.value.length,
  words: fullTextContent.value ? fullTextContent.value.length : 0
}))
const recentStudioDrafts = computed(() => workspaceDrafts.value.slice(0, 4))
const writingSummary = computed(() => summarizeWritingStats(writingStats.value))
const topSceneLabel = computed(() => {
  const key = writingSummary.value.topScene
  if (!key) return ''
  const mod = CREATION_MODULES.find(item => item.key === key)
  return mod ? getLocalText(mod) : key
})
const kitQuotes = computed(() => extractGoldenQuotes(fullTextContent.value, topicText.value, 5))
const kitFeedback = computed(() => {
  if (!fullTextContent.value) return []
  return simulateReaderFeedback({
    scene: currentModule.value,
    platform: selectedAdaptPlatform.value,
    audience: brief.value.audience,
    topic: topicText.value,
    text: fullTextContent.value,
    blocks: articleBlocks.value
  })
})
const kitPreview = computed(() => {
  const built = buildFirstScreenPreview({
    title: articleBlocks.value[0]?.text || seoTitle.value || topicText.value,
    text: fullTextContent.value,
    platform: selectedAdaptPlatform.value || 'wechat'
  })
  return { ...built, platformLabel: platformDisplay(selectedAdaptPlatform.value) }
})
const kitAssist = computed(() => buildPublishAssist({
  topic: topicText.value || articleBlocks.value[0]?.text || '',
  locale: currentLocale.value || 'zh'
}))
const kitGlossaryIssues = computed(() => scanGlossaryIssues(
  fullTextContent.value,
  memoryInjectionEnabled.value ? activeProjectMemory.value.glossary : [],
  memoryInjectionEnabled.value ? activeProjectMemory.value.bannedWords : []
))

function getLocalText(obj) {
  if (!obj) return ''
  const loc = currentLocale.value || 'zh'
  return obj[loc] || obj.en || obj.ru || obj.zh || ''
}

const readingTimeText = computed(() => {
  const count = fullTextContent.value ? fullTextContent.value.length : 0
  const minutes = Math.max(1, Math.ceil(count / 300))
  return tt('writer.ui.readingTime', { minutes })
})

const generationState = computed(() => {
  if (isGenerating.value) return 'generating'
  if (articleBlocks.value.length > 0) return 'done'
  return 'idle'
})

const stateLabel = computed(() => {
  if (isGenerating.value) {
    return isTyping.value ? tt('writer.ui.streaming') : tt('writer.ui.outlineThinking')
  }
  if (articleBlocks.value.length > 0) return tt('writer.ui.completedWithTune')
  return tt('writer.ui.ready')
})

function buildProjectMemoryContext(memory) {
  const separator = currentLocale.value === 'ru' ? ', ' : '、'
  const clauseSeparator = currentLocale.value === 'ru' ? '; ' : '；'
  const labels = {
    positioning: tt('writer.components.memory.context.positioning'),
    reader: tt('writer.components.memory.context.reader'),
    glossary: tt('writer.components.memory.context.glossary'),
    sellingPoints: tt('writer.components.memory.context.sellingPoints'),
    tone: tt('writer.components.memory.context.tone'),
    structure: tt('writer.components.memory.context.structure'),
    constraints: tt('writer.components.memory.context.constraints'),
    bannedWords: tt('writer.components.memory.context.bannedWords'),
    confirmedFacts: tt('writer.components.memory.context.confirmedFacts'),
    title: tt('writer.components.memory.context.title')
  }
  const lines = []
  if (memory.positioning) lines.push(`${labels.positioning}: ${memory.positioning}`)
  if (memory.targetReader) lines.push(`${labels.reader}: ${memory.targetReader}`)
  if (memory.glossary.length) lines.push(`${labels.glossary}: ${memory.glossary.join(separator)}`)
  if (memory.sellingPoints.length) lines.push(`${labels.sellingPoints}: ${memory.sellingPoints.join(separator)}`)
  if (memory.toneNotes) lines.push(`${labels.tone}: ${memory.toneNotes}`)
  if (memory.structurePrefs) lines.push(`${labels.structure}: ${memory.structurePrefs}`)
  if (memory.avoidList.length) lines.push(`${labels.constraints}: ${memory.avoidList.join(clauseSeparator)}`)
  if (memory.bannedWords.length) lines.push(`${labels.bannedWords}: ${memory.bannedWords.join(separator)}`)
  if (memory.confirmedFacts.length) lines.push(`${labels.confirmedFacts} (${tt('writer.components.memory.context.reviewHint')}): ${memory.confirmedFacts.map(item => item.text).join(clauseSeparator)}`)
  return lines.length ? `${labels.title}:\n${lines.join('\n')}` : ''
}

function mergeAvoidWords(existing, bannedWords) {
  const current = String(existing || '').split(/[,，、\n]/).map(item => item.trim()).filter(Boolean)
  return Array.from(new Set([...current, ...(bannedWords || [])])).join('、')
}

function getGenerationBrief() {
  const selectedVoice = workspaceVoices.value.find(item => item.id === selectedBrandVoiceId.value)
  const materials = [brief.value.materials, selectedMaterialText.value, selectedSourceText.value].filter(item => item && item.trim()).join('\n\n')
  const generatedBrief = {
    ...brief.value,
    materials,
    brandVoiceSample: selectedVoice ? selectedVoice.sample : '',
    sourceIds: [...selectedSourceIds.value]
  }
  if (!memoryInjectionEnabled.value) return generatedBrief

  const memory = activeProjectMemory.value
  const memoryText = buildProjectMemoryContext(memory)
  return {
    ...generatedBrief,
    materials: [materials, memoryText].filter(item => item && item.trim()).join('\n\n'),
    avoidWords: mergeAvoidWords(generatedBrief.avoidWords, memory.bannedWords),
    projectMemoryText: memoryText,
    projectMemory: JSON.parse(JSON.stringify(memory))
  }
}

function getVersionGenerationConfig(type) {
  const generatedBrief = getGenerationBrief()
  if (type === 'conservative') {
    return {
      tone: 'professional',
      brief: { ...generatedBrief, creativity: '严谨', density: '深度', includeData: true }
    }
  }
  if (type === 'creative') {
    return {
      tone: selectedTone.value,
      brief: { ...generatedBrief, creativity: '脑洞', density: '轻阅读', includeCase: true, includeQuote: true }
    }
  }
  if (type === 'professional') {
    return {
      tone: 'professional',
      brief: { ...generatedBrief, creativity: '严谨', density: '标准', includeData: true, includeQuote: true }
    }
  }
  return { tone: selectedTone.value, brief: generatedBrief }
}

function useRecalledMaterial(item) {
  if (!item || selectedMaterialIds.value.includes(item.id)) return
  toggleMaterial(item.id)
  uni.showToast({ title: tt('writer.ui.messages.materialSelected'), icon: 'none' })
}

function useRecalledSource(item) {
  if (!item || selectedSourceIds.value.includes(item.id)) return
  toggleSource(item.id)
  uni.showToast({ title: tt('writer.ui.messages.sourceSelected'), icon: 'none' })
}

function confirmClaimSource(payload) {
  const claimId = payload?.claimId
  const sourceId = payload?.sourceId
  if (!claimId || !sourceId) return
  const mapping = claimMappings.value.find(item => item.claim.id === claimId)
  if (!mapping || !mapping.candidates.some(candidate => candidate.item.id === sourceId)) return
  const current = claimLinks.value[claimId] || { sourceIds: [], status: 'unverified' }
  const sourceIds = Array.from(new Set([...(current.sourceIds || []), sourceId]))
  claimLinks.value = { ...claimLinks.value, [claimId]: { sourceIds, status: 'confirmed' } }
  uni.showToast({ title: tt('writer.ui.messages.claimLinked'), icon: 'none' })
}

function markClaimNoSource(claimId) {
  if (!claimId) return
  claimLinks.value = { ...claimLinks.value, [claimId]: { sourceIds: [], status: 'no-source' } }
  uni.showToast({ title: tt('writer.ui.messages.claimNoSource'), icon: 'none' })
}

function toggleBlockSource(payload) {
  const blockId = payload?.blockId
  const sourceId = payload?.sourceId
  if (!blockId || !sourceId || !articleBlocks.value.some(block => block.id === blockId) || !workspaceSources.value.some(source => source.id === sourceId)) return
  const current = blockSourceMap.value[blockId] || []
  const sourceIds = current.includes(sourceId) ? current.filter(id => id !== sourceId) : [...current, sourceId]
  blockSourceMap.value = { ...blockSourceMap.value, [blockId]: sourceIds }
}

function refreshClaimMappings() {
  uni.showToast({ title: tt('writer.ui.messages.claimsRefreshed'), icon: 'none' })
}

function getBlockSources(blockId) {
  const sourceIds = blockSourceMap.value[blockId] || []
  return workspaceSources.value.filter(source => sourceIds.includes(source.id))
}

function copyCitationList(format = 'text') {
  citationExportFormat.value = format
  if (!citationEntries.value.length) {
    uni.showToast({ title: tt('writer.ui.messages.citationEmpty'), icon: 'none' })
    return
  }
  const lines = citationEntries.value.map((entry, index) => {
    const prefix = `${index + 1}. ${entry.citation}`
    return format === 'markdown' ? `${prefix}\n   - ${entry.relationText}` : `${prefix}\n${entry.relationText}`
  })
  const output = format === 'markdown' ? `## ${tt('writer.components.claim.citationList')}\n\n${lines.join('\n\n')}` : `${tt('writer.components.claim.citationList')}\n\n${lines.join('\n\n')}`
  const formatLabel = format === 'markdown' ? tt('writer.ui.messages.formatMarkdown') : tt('writer.ui.messages.formatPlainText')
  uni.setClipboardData({ data: output, success: () => uni.showToast({ title: tt('writer.ui.messages.citationCopied', { format: formatLabel }), icon: 'none' }) })
}

const currentWorkflowStep = computed(() => {
  if (!topicText.value.trim()) return 'topic'
  if (!quickOutline.value.length && !articleBlocks.value.some(block => block.type === 'heading')) return 'outline'
  if (!fullTextContent.value) return 'draft'
  if (!showReport.value && !activeBlockId.value) return 'polish'
  if (!showReport.value) return 'check'
  if (!adapterOpen.value && !adaptedResult.value) return 'publish'
  return 'publish'
})

function workflowStepDone(key) {
  if (key === 'scene') return Boolean(currentModule.value)
  if (key === 'topic') return Boolean(topicText.value.trim())
  if (key === 'outline') return Boolean(quickOutline.value.length || articleBlocks.value.some(block => block.type === 'heading'))
  if (key === 'draft') return Boolean(fullTextContent.value)
  if (key === 'polish') return Boolean(activeBlockId.value)
  if (key === 'check') return Boolean(showReport.value)
  if (key === 'publish') return Boolean(adaptedResult.value)
  return false
}

function scrollToAnchor(id) {
  if (!id) return
  if (typeof document !== 'undefined') {
    const el = document.getElementById(id)
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
  }
  if (typeof uni.createSelectorQuery === 'function') {
    try {
      uni.createSelectorQuery()
        .select(`#${id}`)
        .boundingClientRect()
        .selectViewport()
        .scrollOffset()
        .exec(result => {
          const rect = result && result[0]
          const viewport = result && result[1]
          if (rect && viewport && typeof uni.pageScrollTo === 'function') {
            uni.pageScrollTo({ scrollTop: Math.max(0, viewport.scrollTop + rect.top - 120), duration: 200 })
          }
        })
    } catch (error) {}
  }
}

function handleWorkflowStep(stepKey) {
  if (stepKey === 'scene') {
    scrollToAnchor('writer-scene-tabs')
    return
  }
  if (stepKey === 'topic') {
    briefExpanded.value = true
    scrollToAnchor('writer-topic')
    if (!topicText.value.trim()) {
      uni.showToast({ title: tt('writer.ui.messages.topicAndBriefRequired'), icon: 'none' })
    }
    return
  }
  if (stepKey === 'outline') {
    if (!topicText.value.trim()) {
      briefExpanded.value = true
      scrollToAnchor('writer-topic')
      uni.showToast({ title: tt('writer.ui.messages.topicAndBriefRequired'), icon: 'none' })
      return
    }
    if (quickOutline.value.length || outlineEditorOpen.value) {
      outlineEditorOpen.value = true
      scrollToAnchor('writer-outline-editor')
      return
    }
    runQuickTool('outline')
    openOutlineEditor()
    scrollToAnchor('writer-outline-editor')
    return
  }
  if (stepKey === 'draft') {
    if (!topicText.value.trim()) {
      briefExpanded.value = true
      scrollToAnchor('writer-topic')
      uni.showToast({ title: tt('writer.ui.messages.topicAndBriefRequired'), icon: 'none' })
      return
    }
    scrollToAnchor('writer-output')
    if (!fullTextContent.value && !isGenerating.value) startGenerate()
    return
  }
  if (stepKey === 'polish') {
    const target = articleBlocks.value.find(block => block.type === 'paragraph')
    if (target) {
      activeBlockId.value = target.id
      scrollToAnchor('writer-output')
      uni.showToast({ title: tt('writer.ui.messages.firstParagraphSelected'), icon: 'none' })
    } else {
      scrollToAnchor('writer-output')
      uni.showToast({ title: tt('writer.ui.messages.bodyRequired'), icon: 'none' })
    }
    return
  }
  if (stepKey === 'check') {
    if (!fullTextContent.value) {
      scrollToAnchor('writer-output')
      uni.showToast({ title: tt('writer.ui.messages.bodyRequired'), icon: 'none' })
      return
    }
    showReport.value = true
    auditCenterOpen.value = true
    scrollToAnchor('writer-check')
    return
  }
  if (stepKey === 'publish') {
    if (!fullTextContent.value) {
      scrollToAnchor('writer-output')
      uni.showToast({ title: tt('writer.ui.messages.bodyRequired'), icon: 'none' })
      return
    }
    seoExpanded.value = true
    openPlatformAdapter()
    scrollToAnchor('writer-publish')
  }
}

function handleStudioCapability(key) {
  if (key === 'outline') {
    handleWorkflowStep('outline')
    return
  }
  if (key === 'polish') {
    handleWorkflowStep('polish')
    return
  }
  if (key === 'audit') {
    handleWorkflowStep('check')
    return
  }
  if (key === 'adapt') {
    handleWorkflowStep('publish')
    return
  }
  if (key === 'cite') {
    focusMode.value = false
    claimMapOpen.value = true
    return
  }
  if (key === 'memory') {
    focusMode.value = false
    projectMemoryOpen.value = true
    return
  }
  if (key === 'titles') {
    openKitPanel('titles')
    refreshKitTitles()
    return
  }
  if (key === 'quotes') {
    openKitPanel('quotes')
    return
  }
  if (key === 'reader') {
    openKitPanel('reader')
    return
  }
  if (key === 'translate') {
    openKitPanel('translate')
  }
}

function applyOpeningFormula(topic) {
  if (!topic) return
  topicText.value = topic
  scrollToAnchor('writer-topic')
  uni.showToast({ title: tt('writer.desk.formulaFilled'), icon: 'none' })
}

function handleDeskCheck(key) {
  focusMode.value = false
  if (key === 'reader') {
    briefExpanded.value = true
    scrollToAnchor('writer-topic')
    return
  }
  if (key === 'evidence') {
    sourceLibraryOpen.value = true
    return
  }
  if (key === 'outline') {
    handleWorkflowStep('outline')
    return
  }
  if (key === 'risk') {
    handleWorkflowStep('check')
    return
  }
  if (key === 'adapt') {
    handleWorkflowStep('publish')
    return
  }
  if (key === 'memory') projectMemoryOpen.value = true
}

function openKitPanel(tab) {
  focusMode.value = false
  kitTab.value = tab
  if (tab === 'titles' && !kitTitles.value.length) refreshKitTitles()
  scrollToAnchor('writer-kit')
}

function refreshKitTitles() {
  const topic = topicText.value.trim() || currentInspirations.value[0]
  if (!topic) {
    uni.showToast({ title: tt('writer.ui.messages.topicAndBriefRequired'), icon: 'none' })
    return
  }
  if (!topicText.value.trim()) topicText.value = topic
  kitTitles.value = buildTitleFactory(topic, currentLocale.value || 'zh')
}

function copyKitQuote(text) {
  if (!text) return
  uni.setClipboardData({
    data: text,
    success: () => uni.showToast({ title: tt('writer.kit.quoteCopied'), icon: 'none' })
  })
}

function jumpKitReader(item) {
  const block = articleBlocks.value.find(block => block.id === item?.blockId)
    || articleBlocks.value[item?.blockIndex]
    || articleBlocks.value.find(block => block.type === 'paragraph')
  if (block) {
    activeBlockId.value = block.id
    scrollToAnchor('writer-block-' + block.id)
    return
  }
  scrollToAnchor('writer-output')
}

function applyKitGlossary() {
  if (!articleBlocks.value.length) {
    uni.showToast({ title: tt('writer.ui.messages.bodyRequired'), icon: 'none' })
    return
  }
  articleBlocks.value = applyGlossaryToBlocks(articleBlocks.value, activeProjectMemory.value.glossary || [])
  syncFullTextFromBlocks()
  saveCurrentVersion({ silent: true, reasonType: 'glossary', reasonText: tt('writer.kit.glossaryApplied') })
  uni.showToast({ title: tt('writer.kit.glossaryApplied'), icon: 'none' })
}

function toggleBatchIdea(id) {
  if (selectedBatchIdeaIds.value.includes(id)) {
    selectedBatchIdeaIds.value = selectedBatchIdeaIds.value.filter(item => item !== id)
    return
  }
  selectedBatchIdeaIds.value = [...selectedBatchIdeaIds.value, id]
}

async function runBatchQueue() {
  if (batchRunning.value || !selectedBatchIdeaIds.value.length) return
  batchRunning.value = true
  const ids = [...selectedBatchIdeaIds.value]
  batchProgress.value = { current: 0, total: ids.length }
  for (let index = 0; index < ids.length; index++) {
    const idea = contentIdeas.value.find(item => item.id === ids[index])
    if (!idea) continue
    selectContentIdea(idea)
    idea.status = 'writing'
    saveContentIdeas()
    batchProgress.value = { current: index + 1, total: ids.length }
    await startGenerate()
    idea.status = 'done'
    saveContentIdeas()
  }
  batchRunning.value = false
  uni.showToast({ title: tt('writer.kit.batchDone', { count: ids.length }), icon: 'none' })
}

function translateKitLang(lang) {
  const topic = topicText.value.trim() || currentInspirations.value[0]
  if (!topic) {
    uni.showToast({ title: tt('writer.ui.messages.topicAndBriefRequired'), icon: 'none' })
    return
  }
  kitActiveLang.value = lang
  kitTranslating.value = true
  kitAltDraft.value = null
  setTimeout(() => {
    kitAltDraft.value = generateAltLanguageDraft({
      topic,
      module: currentModule.value,
      genre: selectedGenre.value,
      tone: selectedTone.value,
      length: selectedLength.value,
      lang,
      brief: getGenerationBrief()
    })
    kitTranslating.value = false
  }, 280)
}

function applyKitLang() {
  if (!kitAltDraft.value?.blocks?.length) return
  articleBlocks.value = kitAltDraft.value.blocks
  seoTitle.value = kitAltDraft.value.title
  syncFullTextFromBlocks()
  saveCurrentVersion({ silent: true, reasonType: 'translate', reasonText: tt('writer.kit.langApplied') })
  uni.showToast({ title: tt('writer.kit.langApplied'), icon: 'none' })
}

function exportKit(format) {
  syncFullTextFromBlocks()
  if (!fullTextContent.value) {
    uni.showToast({ title: tt('writer.ui.messages.bodyRequired'), icon: 'none' })
    return
  }
  if (!publishToolkit.value.summary) generatePublishToolkit()
  const tags = generateHashtags(topicText.value || kitAltDraft.value?.title || '', currentLocale.value || 'zh')
  const title = articleBlocks.value[0]?.text || topicText.value
  const output = format === 'html'
    ? buildStyledHtml({ title, body: fullTextContent.value, summary: publishToolkit.value.summary, tags })
    : buildPublishPackage({
      title,
      cover: publishToolkit.value.coverTitle,
      subtitle: publishToolkit.value.coverSubtitle,
      summary: publishToolkit.value.summary,
      body: fullTextContent.value,
      tags,
      quotes: kitQuotes.value
    })
  uni.setClipboardData({
    data: output,
    success: () => uni.showToast({ title: tt('writer.kit.exportCopied'), icon: 'none' })
  })
}

function savePlaybookFromKit() {
  if (!customTemplateName.value.trim()) {
    customTemplateName.value = (topicText.value || currentModuleName.value || '').slice(0, 24)
  }
  customTemplateOpen.value = true
  saveCustomTemplate()
}

function selectInspiration(item) {
  topicText.value = item
}

// ===== 提示词库交互 =====
function copyPrompt(p) {
  const text = p.prompt.replace(/\{主题\}|\{тема\}/g, topicText.value.trim() || (currentLocale.value === 'ru' ? 'ваша тема' : '你的主题'))
  uni.setClipboardData({
    data: text,
    success: () => uni.showToast({ title: tt('writer.ui.messages.promptCopied'), icon: 'none' })
  })
}

function usePromptTopic(p) {
  // 把提示词标题作为创作方向填入主题框，便于直接生成
  const guess = p.title.replace(/生成器|生成|模板|框架|公式/g, '').trim()
  topicText.value = guess || p.title
  uni.showToast({ title: tt('writer.ui.messages.promptLoaded', { title: p.title }), icon: 'none' })
}

const STORAGE_KEY_CONTENT_IDEAS = 'flowwrite_content_calendar'
const STORAGE_KEY_CUSTOM_TEMPLATES = 'flowwrite_custom_templates'

function saveContentIdeas() {
  try { uni.setStorageSync(STORAGE_KEY_CONTENT_IDEAS, JSON.stringify(contentIdeas.value)) } catch (e) {}
}

function loadContentIdeas() {
  try {
    const raw = uni.getStorageSync(STORAGE_KEY_CONTENT_IDEAS)
    const saved = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (Array.isArray(saved)) contentIdeas.value = saved.map(item => ({ ...item, workspaceId: item.workspaceId || DEFAULT_WORKSPACE_ID }))
  } catch (e) { contentIdeas.value = [] }
}

function getIdeaStatusLabel(status) {
  return status ? tt(`writer.options.status.${status}`) : tt('writer.components.calendar.inspiration')
}

function getPlatformLabel(platformKey) {
  return platformKey ? tt(`writer.options.platform.${platformKey}`) : tt('writer.components.calendar.platform')
}

function saveContentIdea() {
  const title = ideaDraft.value.title.trim()
  const topic = ideaDraft.value.topic.trim()
  if (!title && !topic) {
    uni.showToast({ title: tt('writer.ui.messages.ideaNameRequired'), icon: 'none' })
    return
  }
  const payload = {
    title: title || topic.substring(0, 24),
    topic: topic || title,
    plannedDate: ideaDraft.value.plannedDate,
    status: ideaDraft.value.status,
    platformKey: ideaDraft.value.platformKey,
    notes: ideaDraft.value.notes.trim(),
    workspaceId: activeWorkspaceId.value,
    updatedAt: Date.now()
  }
  const existing = contentIdeas.value.find(item => item.id === activeIdeaId.value)
  if (existing) Object.assign(existing, payload)
  else contentIdeas.value.unshift({ id: `idea_${Date.now()}`, createdAt: Date.now(), ...payload })
  saveContentIdeas()
  activeIdeaId.value = ''
  ideaDraft.value = { title: '', topic: '', plannedDate: '', status: 'idea', platformKey: 'wechat', notes: '' }
  uni.showToast({ title: existing ? tt('writer.ui.messages.ideaUpdated') : tt('writer.ui.messages.ideaSaved'), icon: 'none' })
}

function selectContentIdea(idea) {
  if (!idea) return
  activeIdeaId.value = idea.id
  ideaDraft.value = { title: idea.title || '', topic: idea.topic || '', plannedDate: idea.plannedDate || '', status: idea.status || 'idea', platformKey: idea.platformKey || 'wechat', notes: idea.notes || '' }
  topicText.value = idea.topic || idea.title || ''
  const platform = WRITING_PLATFORMS.find(item => item.key === idea.platformKey)
  if (platform) {
    brief.value.platform = platform.label
    selectedAdaptPlatform.value = platform.key
  }
  uni.showToast({ title: tt('writer.ui.messages.ideaLoaded'), icon: 'none' })
}

function deleteContentIdea(id) {
  contentIdeas.value = contentIdeas.value.filter(item => item.id !== id)
  if (activeIdeaId.value === id) activeIdeaId.value = ''
  saveContentIdeas()
}

function saveCustomTemplates() {
  try { uni.setStorageSync(STORAGE_KEY_CUSTOM_TEMPLATES, JSON.stringify(customTemplates.value)) } catch (e) {}
}

function loadCustomTemplates() {
  try {
    const raw = uni.getStorageSync(STORAGE_KEY_CUSTOM_TEMPLATES)
    const saved = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (Array.isArray(saved)) customTemplates.value = saved.map(item => ({ ...item, workspaceId: item.workspaceId || DEFAULT_WORKSPACE_ID }))
  } catch (e) { customTemplates.value = [] }
}

function saveCustomTemplate() {
  const name = customTemplateName.value.trim()
  if (!name) {
    uni.showToast({ title: tt('writer.ui.messages.templateNameRequired'), icon: 'none' })
    return
  }
  customTemplates.value.unshift({
    id: `custom_template_${Date.now()}`,
    title: name,
    desc: customTemplateDesc.value.trim(),
    module: currentModule.value,
    genre: selectedGenre.value,
    tone: selectedTone.value,
    length: selectedLength.value,
    topic: topicText.value.trim(),
    brief: JSON.parse(JSON.stringify(brief.value)),
    workspaceId: activeWorkspaceId.value,
    createdAt: Date.now()
  })
  customTemplateName.value = ''
  customTemplateDesc.value = ''
  saveCustomTemplates()
  uni.showToast({ title: tt('writer.ui.messages.templateSaved'), icon: 'none' })
}

function applyCustomTemplate(template) {
  applyTemplateConfig(template)
}

function deleteCustomTemplate(id) {
  customTemplates.value = customTemplates.value.filter(item => item.id !== id)
  saveCustomTemplates()
}

// ===== 快捷 AI 工具 =====
function runQuickTool(type) {
  const topic = topicText.value.trim() || currentInspirations.value[0]
  if (!topicText.value.trim()) topicText.value = topic
  const lang = currentLocale.value || 'zh'

  if (type === 'titles') {
    quickTitles.value = generateTitleOptions(topic, lang)
    quickToolType.value = ''
    generateTitleLabResults('titles')
    return
  }
  if (type === 'outline') {
    quickOutline.value = generateOutlineDraft(topic, lang)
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
      uni.showToast({ title: tt('writer.ui.messages.bodyBeforeContinue'), icon: 'none' })
      return
    }
    const added = continueWriting(fullTextContent.value, topic, lang)
    articleBlocks.value.push({ id: createUniqueId('block_continue'), type: 'paragraph', text: added })
    syncFullTextFromBlocks()
    saveCurrentVersion({ silent: true, reasonType: 'continue', reasonText: tt('writer.ui.messages.reasonContinue'), blockId: articleBlocks.value[articleBlocks.value.length - 1]?.id })
    uni.showToast({ title: tt('writer.ui.messages.continued'), icon: 'none' })
    return
  }
  if (type === 'report') {
    if (!fullTextContent.value) {
      uni.showToast({ title: tt('writer.ui.messages.bodyRequired'), icon: 'none' })
      return
    }
    showReport.value = !showReport.value
  }
}

function getTitleLabBodyText() {
  return articleBlocks.value
    .filter(block => block && block.type !== 'title')
    .map(block => block.text || '')
    .join('\n\n')
    .trim()
}

function generateTitleLabResults(tab = titleLabTab.value) {
  const topic = topicText.value.trim() || currentInspirations.value[0]
  if (!topicText.value.trim()) topicText.value = topic
  titleLabTab.value = tab
  titleLabGenerating.value = true
  const result = generateTitleLab({
    topic,
    bodyText: getTitleLabBodyText(),
    platform: brief.value.platform,
    locale: currentLocale.value || 'zh'
  })
  titleLabTitles.value = result.titles
  titleLabOpenings.value = result.openings
  titleLabGenerating.value = false
  titleLabOpen.value = true
}

function resetTitleLabSession() {
  titleLabOpen.value = false
  titleLabTab.value = 'titles'
  titleLabTitles.value = []
  titleLabOpenings.value = []
  titleLabGenerating.value = false
}

function applyTitleLabCandidate(candidate) {
  if (!candidate || !candidate.text) return
  if (candidate.type === 'opening') {
    applyTitleLabOpening(candidate)
    return
  }
  useQuickTitle(candidate)
}

function applyTitleLabOpening(candidate) {
  const introIndex = articleBlocks.value.findIndex(block => block && block.type === 'intro')
  const paragraphIndex = introIndex >= 0
    ? introIndex
    : articleBlocks.value.findIndex(block => block && block.type !== 'title' && block.type !== 'heading')
  if (paragraphIndex < 0) {
    uni.showToast({ title: tt('writer.ui.messages.openingBodyRequired'), icon: 'none' })
    return
  }
  const block = articleBlocks.value[paragraphIndex]
  block.text = candidate.text
  syncFullTextFromBlocks()
  saveCurrentVersion({
    silent: true,
    reasonType: 'opening_lab',
    reasonText: tt('writer.ui.messages.reasonOpening', { category: candidate.category }),
    blockId: block.id
  })
  uni.showToast({ title: tt('writer.ui.messages.openingApplied'), icon: 'none' })
}

function useQuickTitle(item) {
  if (articleBlocks.value.length > 0 && articleBlocks.value[0].type === 'title') {
    articleBlocks.value[0].text = item.text
    syncFullTextFromBlocks()
    saveCurrentVersion({ silent: true, reasonType: 'title', reasonText: tt('writer.ui.messages.reasonReplaceTitle'), blockId: articleBlocks.value[0].id })
    uni.showToast({ title: tt('writer.ui.messages.titleReplaced'), icon: 'none' })
  } else {
    topicText.value = item.text
    uni.showToast({ title: tt('writer.ui.messages.topicFilled'), icon: 'none' })
  }
}

function copyQuickTags() {
  if (quickTags.value.length === 0) return
  uni.setClipboardData({
    data: quickTags.value.join(' '),
    success: () => uni.showToast({ title: tt('writer.ui.messages.tagsCopied'), icon: 'none' })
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
  assistantMessages.value = [{ id: `assistant_welcome_${Date.now()}`, role: 'assistant', text: tt('writer.ui.messages.assistantCleared') }]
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
    lang: currentLocale.value || 'zh',
    locale: currentLocale.value || 'zh'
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

function replaceFullText(text) {
  if (!text || !text.trim()) return
  resetAuditSession()
  resetRecallMappings()
  const parts = text.split('\n\n').filter(part => part.trim())
  articleBlocks.value = reuseBlockIds(parts.map((part, index) => ({
    type: index === 0 ? 'title' : (/^(?:一、|二、|三、|四、|五、|六、|七、|八、|九、|十、|\d+\.)/.test(part.trim()) ? 'heading' : 'paragraph'),
    text: part
  })), articleBlocks.value, 'block_assistant')
  syncFullTextFromBlocks()
  isEditMode.value = false
  saveCurrentVersion({ silent: true, reasonType: 'assistant', reasonText: tt('writer.ui.messages.reasonAssistantFull') })
  uni.showToast({ title: tt('writer.ui.messages.assistantFullReplaced'), icon: 'none' })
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
    const newBlock = { id: createUniqueId('block_assistant'), type: 'paragraph', text: message.payload || '' }
    articleBlocks.value.push(newBlock)
    syncFullTextFromBlocks()
    saveCurrentVersion({ silent: true, reasonType: 'assistant', reasonText: tt('writer.ui.messages.reasonAssistantContinue'), blockId: newBlock.id })
    uni.showToast({ title: tt('writer.ui.messages.assistantContinued'), icon: 'none' })
  } else if (message.action === 'rewrite') {
    const block = articleBlocks.value.find(item => item.id === activeBlockId.value) || articleBlocks.value.find(item => item.type === 'paragraph')
    if (block && message.payload) {
      block.text = message.payload
      syncFullTextFromBlocks()
      saveCurrentVersion({ silent: true, reasonType: 'assistant', reasonText: tt('writer.ui.messages.reasonAssistantRewrite'), blockId: block.id })
      uni.showToast({ title: tt('writer.ui.messages.assistantRewriteApplied'), icon: 'none' })
    }
  } else if (message.action === 'risk') {
    showReport.value = false
    uni.showToast({ title: message.payload && message.payload.count ? tt('writer.ui.messages.riskCard') : tt('writer.ui.messages.riskNone'), icon: 'none' })
  } else if (message.action === 'report') {
    showReport.value = true
  } else if (message.action === 'adapt') {
    if (message.payload && message.payload.platform) {
      selectedAdaptPlatform.value = message.payload.platform
    }
    adapterOpen.value = true
    generatePlatformVersion()
  }
}

// ===== 可编辑大纲 =====
function openOutlineEditor() {
  if (quickOutline.value.length === 0) {
    const topic = topicText.value.trim() || currentInspirations.value[0]
    quickOutline.value = generateOutlineDraft(topic, currentLocale.value || 'zh')
  }
  editableOutline.value = JSON.parse(JSON.stringify(quickOutline.value))
  outlineEditorOpen.value = true
}

function closeOutlineEditor() {
  outlineEditorOpen.value = false
}

function addOutlineItem(level = 2) {
  editableOutline.value.push({ level, text: level === 1 ? tt('writer.ui.messages.outlineNewTopic') : tt('writer.ui.messages.outlineNewSection') })
}

function generateOutlineSection(index) {
  const item = editableOutline.value[index]
  if (!item || !item.text.trim()) return
  const topic = topicText.value.trim() || currentInspirations.value[0]
  const result = generateArticleFromOutline({
    topic,
    outline: [{ level: 1, text: topic }, item],
    module: currentModule.value,
    genre: selectedGenre.value,
    tone: selectedTone.value,
    length: selectedLength.value,
    lang: currentLocale.value || 'zh',
    brief: getGenerationBrief()
  })
  const paragraph = result.blocks.find(block => block.type === 'paragraph')
  item.generatedText = paragraph ? paragraph.text : tt('writer.ui.messages.outlineFallbackPreview', { title: item.text })
  outlineNotice.value = tt('writer.ui.messages.outlinePreviewNotice', { title: item.text })
}

function expandOutlineSection(index) {
  const item = editableOutline.value[index]
  if (!item || !item.text.trim()) return
  editableOutline.value.splice(index + 1, 0, {
    level: Math.min(3, Number(item.level || 2) + 1),
    text: `${item.text}：${tt('writer.ui.messages.outlineChildSuffix')}`
  })
  outlineNotice.value = tt('writer.ui.messages.outlineChildAdded')
}

function mergeOutlineSection(index) {
  const current = editableOutline.value[index]
  const next = editableOutline.value[index + 1]
  if (!current || !next) {
    outlineNotice.value = tt('writer.ui.messages.outlineNoMerge')
    return
  }
  current.text = `${current.text}｜${next.text}`
  if (next.generatedText) current.generatedText = [current.generatedText, next.generatedText].filter(Boolean).join('\n\n')
  editableOutline.value.splice(index + 1, 1)
  outlineNotice.value = tt('writer.ui.messages.outlineMerged')
}

function checkOutlineDuplicates() {
  const seen = new Map()
  const duplicates = []
  editableOutline.value.forEach((item, index) => {
    const key = item.text.trim().replace(/[：:，。！？、\s]/g, '')
    if (!key) return
    if (seen.has(key)) duplicates.push(`${seen.get(key) + 1}、${index + 1}`)
    else seen.set(key, index)
  })
  outlineNotice.value = duplicates.length
    ? tt('writer.ui.messages.outlineDuplicateFound', { items: duplicates.join('、') })
    : tt('writer.ui.messages.outlineDuplicateNone')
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
  const outline = editableOutline.value.filter(item => typeof item?.text === 'string' && item.text.trim())
  if (outline.length === 0) {
    outlineNotice.value = tt('writer.ui.messages.outlineRequired')
    return
  }
  const topic = topicText.value.trim() || currentInspirations.value[0]
  resetAuditSession()
  resetRecallMappings()
  const result = generateArticleFromOutline({
    topic,
    outline,
    module: currentModule.value,
    genre: selectedGenre.value,
    tone: selectedTone.value,
    length: selectedLength.value,
    lang: currentLocale.value || 'zh',
    brief: getGenerationBrief()
  })
  articleBlocks.value = result.blocks
  syncFullTextFromBlocks()
  isEditMode.value = false
  saveCurrentVersion({ silent: true, reasonType: 'outline', reasonText: tt('writer.ui.messages.reasonOutline') })
  outlineEditorOpen.value = false
  uni.showToast({ title: tt('writer.ui.messages.outlineRebuilt'), icon: 'none' })
}

// ===== 多平台适配 =====
function openPlatformAdapter() {
  if (!fullTextContent.value) {
    uni.showToast({ title: tt('writer.ui.messages.platformBodyRequired'), icon: 'none' })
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
    topicText.value.trim() || currentInspirations.value[0],
    currentLocale.value || 'zh'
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
    success: () => uni.showToast({ title: tt('writer.ui.messages.platformCopied'), icon: 'none' })
  })
}

function toggleAdaptPlatform(platformKey) {
  selectedAdaptPlatforms.value = selectedAdaptPlatforms.value.includes(platformKey)
    ? selectedAdaptPlatforms.value.filter(key => key !== platformKey)
    : [...selectedAdaptPlatforms.value, platformKey]
}

function generateBatchPlatformVersions() {
  if (!fullTextContent.value) {
    uni.showToast({ title: tt('writer.ui.messages.batchBodyRequired'), icon: 'none' })
    return
  }
  if (selectedAdaptPlatforms.value.length === 0) {
    uni.showToast({ title: tt('writer.ui.messages.platformRequired'), icon: 'none' })
    return
  }
  const topic = topicText.value.trim() || currentInspirations.value[0]
  adaptedResults.value = selectedAdaptPlatforms.value.map(platformKey => {
    const result = adaptForPlatform(fullTextContent.value, platformKey, topic, currentLocale.value || 'zh')
    return { ...result, platformKey, actualLength: result.content.length, overLimit: result.content.length > result.limit }
  })
  batchAdapterOpen.value = true
  uni.showToast({ title: tt('writer.ui.messages.batchGenerated', { count: adaptedResults.value.length }), icon: 'none' })
}

function copySingleBatchResult(result) {
  if (!result || !result.content) return
  uni.setClipboardData({ data: result.content, success: () => uni.showToast({ title: tt('writer.ui.messages.batchVersionCopied', { platform: platformDisplay(result.platform) }), icon: 'none' }) })
}

function copyBatchAdaptedContent() {
  if (!adaptedResults.value.length) {
    uni.showToast({ title: tt('writer.ui.messages.batchRequired'), icon: 'none' })
    return
  }
  const content = adaptedResults.value.map(result => `===== ${result.platform} =====\n${result.content}`).join('\n\n')
  uni.setClipboardData({ data: content, success: () => uni.showToast({ title: tt('writer.ui.messages.allPlatformsCopied'), icon: 'none' }) })
}

function getPublishSourceContent() {
  return (isEditMode.value ? fullTextContent.value : articleBlocks.value.map(block => block.text).join('\n\n')).trim()
}

function generatePublishToolkit() {
  const content = getPublishSourceContent()
  if (!content) {
    uni.showToast({ title: tt('writer.ui.messages.publishBodyRequired'), icon: 'none' })
    return
  }
  const topic = topicText.value.trim() || currentInspirations.value[0] || tt('writer.ui.messages.defaultTopic')
  const title = (seoTitle.value.trim() || articleBlocks.value[0]?.text || topic).replace(/^【[^】]+】\s*/, '').trim()
  const summary = content.replace(/\s+/g, ' ').substring(0, 180)
  const platformLabel = writingPlatformLabel(publishPlatform.value)
  publishToolkit.value = {
    coverTitle: title.substring(0, 24),
    coverSubtitle: summary.substring(0, 46),
    imagePrompt: tt('writer.ui.publish.imagePrompt', { topic, platform: platformLabel, style: briefOptionLabel('style', brief.value.brandStyle) }),
    summary,
    authorBio: tt('writer.ui.publish.authorBio', { module: currentModuleName.value, purpose: briefOptionLabel('purpose', brief.value.purpose) }),
    engagementQuestion: tt('writer.ui.publish.engagementQuestion', { topic }),
    callToAction: brief.value.includeCTA ? tt('writer.ui.publish.ctaEnabled') : tt('writer.ui.publish.ctaDisabled'),
    publishTime: tt('writer.ui.publish.publishTime', { platform: platformLabel })
  }
}

function openPublishToolkit() {
  if (!fullTextContent.value) {
    uni.showToast({ title: tt('writer.ui.messages.publishOpenBodyRequired'), icon: 'none' })
    return
  }
  publishToolOpen.value = true
  generatePublishToolkit()
}

function escapeHtml(text) {
  return String(text || '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]))
}

function copyPublishExport(format) {
  if (!getPublishSourceContent()) {
    uni.showToast({ title: tt('writer.ui.messages.bodyRequired'), icon: 'none' })
    return
  }
  if (!publishToolkit.value.summary) generatePublishToolkit()
  publishExportFormat.value = format
  const content = getPublishSourceContent()
  const title = publishToolkit.value.coverTitle || seoTitle.value || topicText.value || tt('writer.ui.defaultArticleTitle')
  const fields = publishToolkit.value
  const labels = {
    summary: tt('writer.ui.publish.summaryLabel'),
    coverTitle: tt('writer.ui.publish.coverTitleLabel'),
    coverSubtitle: tt('writer.ui.publish.coverSubtitleLabel'),
    imagePrompt: tt('writer.ui.publish.imagePromptLabel'),
    authorBio: tt('writer.ui.publish.authorBioLabel'),
    engagement: tt('writer.ui.publish.engagementLabel'),
    cta: tt('writer.ui.publish.ctaLabel'),
    publishTime: tt('writer.ui.publish.publishTimeLabel'),
    body: tt('writer.ui.publish.bodyLabel')
  }
  let output = ''
  if (format === 'markdown') {
    output = `# ${title}\n\n## ${labels.summary}\n${fields.summary}\n\n## ${labels.coverTitle}\n- ${labels.coverTitle}：${fields.coverTitle}\n- ${labels.coverSubtitle}：${fields.coverSubtitle}\n\n## ${labels.imagePrompt}\n${fields.imagePrompt}\n\n## ${labels.authorBio}\n${fields.authorBio}\n\n## ${labels.engagement} & ${labels.cta}\n- ${labels.engagement}：${fields.engagementQuestion}\n- ${labels.cta}：${fields.callToAction}\n- ${labels.publishTime}：${fields.publishTime}\n\n## ${labels.body}\n${content}`
  } else if (format === 'html') {
    const paragraphs = content.split(/\n\n/).filter(item => item.trim()).map(item => `<p>${escapeHtml(item)}</p>`).join('')
    output = `<article><h1>${escapeHtml(title)}</h1><p>${escapeHtml(fields.summary)}</p><h2>${labels.body}</h2>${paragraphs}<hr><p><strong>${labels.authorBio}：</strong>${escapeHtml(fields.authorBio)}</p><p><strong>${labels.engagement}：</strong>${escapeHtml(fields.engagementQuestion)}</p><p><strong>${labels.cta}：</strong>${escapeHtml(fields.callToAction)}</p></article>`
  } else {
    output = `【${title}】\n\n${labels.summary}：${fields.summary}\n\n${labels.coverTitle}：${fields.coverTitle}\n${labels.coverSubtitle}：${fields.coverSubtitle}\n\n${labels.imagePrompt}：${fields.imagePrompt}\n\n${labels.authorBio}：${fields.authorBio}\n\n${labels.engagement}：${fields.engagementQuestion}\n${labels.cta}：${fields.callToAction}\n${labels.publishTime}：${fields.publishTime}\n\n${labels.body}：\n${content}`
  }
  const formatLabel = format === 'html' ? 'HTML' : format === 'markdown' ? 'Markdown' : tt('writer.ui.messages.formatPlainText')
  uni.setClipboardData({
    data: output,
    success: () => uni.showToast({ title: tt('writer.ui.publish.exportCopied', { format: formatLabel }), icon: 'none' })
  })
}


const writingReport = computed(() => {
  if (!fullTextContent.value) return null
  return getWritingReport(fullTextContent.value, currentLocale.value || 'zh')
})

// 违禁词与风险表述检测
const riskyCheck = computed(() => {
  if (!fullTextContent.value) return null
  return checkRiskyWords(fullTextContent.value, currentLocale.value || 'zh')
})

// 统一规则审计结果，供写作规则自检面板消费；旧风险卡片继续使用 riskyCheck。
const writingAuditIssues = computed(() => {
  if (!fullTextContent.value) return []
  return auditArticle(fullTextContent.value, articleBlocks.value, {
    locale: currentLocale.value || 'zh',
    translate: (key, params) => tt(`writer.audit.${key}`, params),
    topic: topicText.value.trim(),
    platformKey: selectedAdaptPlatform.value,
    platformLabel: key => tt(`writer.options.platform.${key}`),
    brief: memoryInjectionEnabled.value ? getGenerationBrief() : brief.value,
    bannedWords: memoryInjectionEnabled.value ? activeProjectMemory.value.bannedWords : [],
    sourceVerificationHints: sourceVerificationHints.value,
    sources: (workspaceSources.value || []).filter(source => selectedSourceIds.value.includes(source.id))
  })
})

const seoKeywords = computed(() => textAnalysis.value ? textAnalysis.value.seoKeywords : [])
const seoTitleSuggestions = computed(() => {
  const topic = topicText.value.trim() || currentInspirations.value[0] || ''
  return topic ? generateTitleOptions(topic, currentLocale.value || 'zh').slice(0, 3) : []
})
const seoKeywordStats = computed(() => seoKeywords.value.map(keyword => ({
  word: keyword,
  count: getWordCountInText(keyword),
  density: fullTextContent.value ? ((getWordCountInText(keyword) / fullTextContent.value.length) * 100).toFixed(2) : '0.00'
})))
const seoDescriptionPreview = computed(() => {
  if (seoDescription.value.trim()) return seoDescription.value.trim()
  return (fullTextContent.value || '').replace(/\s+/g, ' ').substring(0, 120)
})
const factRiskHints = computed(() => getFactRiskHints(fullTextContent.value, (key, params) => tt(`writer.audit.${key}`, params)))
const publishPlatform = computed(() => WRITING_PLATFORMS.find(item => item.key === selectedAdaptPlatform.value) || WRITING_PLATFORMS[0])
const publishingChecks = computed(() => {
  if (!fullTextContent.value) return []
  const length = fullTextContent.value.length
  const titleLength = (seoTitle.value.trim() || articleBlocks.value[0]?.text || '').length
  const platformLabel = writingPlatformLabel(publishPlatform.value)
  const hasCta = /行动|点击|评论|关注|联系|了解/.test(fullTextContent.value)
  return [
    { key: 'length', label: tt('writer.components.publishCenter.checks.length'), detail: tt('writer.ui.checkDetails.length', { count: length, limit: publishPlatform.value.limit }), ok: length <= publishPlatform.value.limit },
    { key: 'title', label: tt('writer.components.publishCenter.checks.title'), detail: tt('writer.ui.checkDetails.title', { count: titleLength }), ok: titleLength <= 30 },
    { key: 'risk', label: tt('writer.components.publishCenter.checks.risk'), detail: riskyCheck.value && riskyCheck.value.count ? tt('writer.ui.checkDetails.riskFound', { count: riskyCheck.value.count }) : tt('writer.ui.checkDetails.riskNone'), ok: !riskyCheck.value || riskyCheck.value.count === 0 },
    { key: 'facts', label: tt('writer.components.publishCenter.checks.facts'), detail: factRiskHints.value.length ? tt('writer.ui.checkDetails.factsPending', { count: factRiskHints.value.length }) : tt('writer.ui.checkDetails.factsNone'), ok: factRiskHints.value.length === 0 },
    { key: 'sources', label: tt('writer.components.publishCenter.checks.sources'), detail: sourceVerificationHints.value.length ? tt('writer.ui.checkDetails.sourcesPending', { count: sourceVerificationHints.value.length }) : tt('writer.ui.checkDetails.sourcesNone'), ok: sourceVerificationHints.value.length === 0 },
    { key: 'cta', label: tt('writer.components.publishCenter.checks.cta'), detail: brief.value.includeCTA ? (hasCta ? tt('writer.ui.checkDetails.ctaFound') : tt('writer.ui.checkDetails.ctaRecommend')) : tt('writer.ui.checkDetails.ctaDisabled'), ok: !brief.value.includeCTA || hasCta, platformLabel }
  ]
})

function useSeoTitle(title) {
  if (!title) return
  seoTitle.value = title
}

function copySeoPackage() {
  const title = seoTitle.value.trim() || articleBlocks.value[0]?.text || topicText.value
  const description = seoDescriptionPreview.value
  const keywords = seoKeywords.value.join(currentLocale.value === 'ru' ? ', ' : '、')
  const labels = {
    title: tt('writer.components.publishCenter.seoTitle'),
    description: tt('writer.components.publishCenter.meta'),
    keywords: tt('writer.components.publishCenter.keywords')
  }
  uni.setClipboardData({
    data: `${labels.title}: ${title}\n${labels.description}: ${description}\n${labels.keywords}: ${keywords}`,
    success: () => uni.showToast({ title: tt('writer.ui.messages.seoCopied'), icon: 'none' })
  })
}

// 一键替换风险词
function fixRiskyWord(hit) {
  if (!hit || !hit.suggest) return
  articleBlocks.value.forEach(b => {
    b.text = replaceWordInText(b.text, hit.word, hit.suggest)
  })
  syncFullTextFromBlocks()
  saveCurrentVersion({ silent: true, reasonType: 'risk_fix', reasonText: tt('writer.ui.messages.reasonRisk', { word: hit.word }) })
  uni.showToast({ title: tt('writer.ui.messages.riskReplaced', { suggest: hit.suggest }), icon: 'none' })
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
  saveCurrentVersion({ silent: true, reasonType: 'manual_replace', reasonText: tt('writer.ui.messages.reasonFullReplace', { from: baseWord, to: targetWord }) })
  uni.showToast({
    title: tt('writer.ui.messages.replaceApplied', { from: baseWord, to: targetWord }),
    icon: 'none'
  })
}

// 自定义精准替换
function handleCustomReplace() {
  const findW = customFindWord.value.trim()
  const repW = customReplaceWord.value.trim()
  if (!findW) {
    uni.showToast({ title: tt('writer.ui.messages.replaceWordRequired'), icon: 'none' })
    return
  }
  const count = getWordCountInText(findW)
  if (count === 0) {
    uni.showToast({ title: tt('writer.ui.messages.replaceWordNotFound', { word: findW }), icon: 'none' })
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
      uni.showToast({ title: tt('writer.ui.messages.quoteCopied'), icon: 'none' })
    }
  })
}

function startGenerate(requestedVersionType = versionType.value) {
  if (isGenerating.value) return Promise.resolve(null)
  resetAuditSession()
  resetRecallMappings()
  const topic = topicText.value.trim() || currentInspirations.value[0]
  if (!topicText.value.trim()) {
    topicText.value = topic
  }
  versionType.value = requestedVersionType
  const versionConfig = getVersionGenerationConfig(requestedVersionType)

  isGenerating.value = true
  isEditMode.value = false
  updatingBlockId.value = ''
  scrollToAnchor('writer-output')

  return new Promise(resolve => {
    setTimeout(() => {
      const lang = currentLocale.value || 'zh'
      const result = generateArticle({
        topic,
        module: currentModule.value,
        genre: selectedGenre.value,
        tone: versionConfig.tone,
        length: selectedLength.value,
        lang,
        brief: versionConfig.brief
      })

      const blocks = memoryInjectionEnabled.value
        ? applyGlossaryToBlocks(result.blocks, activeProjectMemory.value.glossary || [])
        : result.blocks
      articleBlocks.value = blocks
      seoTitle.value = result.title
      seoDescription.value = result.content.replace(/\s+/g, ' ').substring(0, 120)
      syncFullTextFromBlocks()
      isGenerating.value = false
      kitTitles.value = buildTitleFactory(topic, lang)
      writingStats.value = recordWritingSession(writingStats.value, {
        words: fullTextContent.value.length,
        scene: currentModule.value
      })

      saveCurrentVersion({
        silent: true,
        reasonType: 'generate',
        reasonText: tt('writer.ui.messages.reasonGenerate', { label: getVersionTypeLabel(requestedVersionType) }),
        briefOverride: versionConfig.brief,
        generationConfigOverride: {
          module: currentModule.value,
          genre: selectedGenre.value,
          tone: versionConfig.tone,
          length: selectedLength.value,
          locale: currentLocale.value || '',
          topic: topicText.value.trim()
        }
      })
      resolve(result)
    }, 400)
  })
}

function handleBlockAction(block, bIndex, action) {
  if (isGenerating.value || isBlockTyping.value) return

  const topic = topicText.value.trim() || currentInspirations.value[0]
  const lang = currentLocale.value || 'zh'
  const newText = rewriteBlock(block, action, topic, lang)
  const actionLabelKeys = { polish: 'blockPolish', expand: 'blockExpand', summarize: 'blockSummarize', sharp: 'blockSharp', addData: 'blockData', addCase: 'blockCase', oral: 'blockOral', addQuote: 'blockQuote', random: 'blockRewrite' }
  const actionLabel = actionLabelKeys[action] ? tt(`writer.ui.${actionLabelKeys[action]}`) : action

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
      saveCurrentVersion({ silent: true, reasonType: 'block_action', reasonText: tt('writer.ui.messages.reasonBlockAction', { action: actionLabel }), blockId: block.id })
      uni.showToast({ title: tt('writer.ui.messages.blockActionDone'), icon: 'none' })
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
      resetRecallMappings()
      const parts = fullTextContent.value.split('\n\n').filter(p => p.trim())
      articleBlocks.value = reuseBlockIds(parts.map((p, i) => ({
        type: i === 0 ? 'title' : (/^(?:一、|二、|三、|四、|五、|六、|七、|八、|九、|十、|\d+\.)/.test(p.trim()) ? 'heading' : 'paragraph'),
        text: p
      })), articleBlocks.value, 'block_manual', { preserveType: true })
    }
  }
  isEditMode.value = !isEditMode.value
  if (!isEditMode.value && fullTextContent.value) saveCurrentVersion({ silent: true, reasonType: 'manual', reasonText: tt('writer.ui.messages.reasonExitEdit') })
}

function copyContent() {
  syncFullTextFromBlocks()
  if (!fullTextContent.value) return
  uni.setClipboardData({
    data: fullTextContent.value,
    success: () => {
      uni.showToast({ title: tt('writer.ui.messages.copiedFullText'), icon: 'none' })
    }
  })
}

function exportMarkdown() {
  syncFullTextFromBlocks()
  if (!fullTextContent.value) return
  const md = `# ${articleBlocks.value[0]?.text || tt('writer.ui.defaultArticleTitle')}\n\n` + fullTextContent.value
  uni.setClipboardData({
    data: md,
    success: () => {
      uni.showModal({
        title: tt('writer.ui.messages.markdownCopied'),
        content: md.substring(0, 100) + '...',
        showCancel: false
      })
    }
  })
}

function generateVersion(type) {
  startGenerate(type)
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
  const targetIndex = direction === 'up' ? index - 1 : index + 1
  const changedBlockIds = [articleBlocks.value[index]?.id, articleBlocks.value[targetIndex]?.id].filter(Boolean)
  if (direction === 'up') {
    articleBlocks.value = moveBlockUp(articleBlocks.value, index)
  } else {
    articleBlocks.value = moveBlockDown(articleBlocks.value, index)
  }
  syncFullTextFromBlocks()
  const reasonText = direction === 'up' ? tt('writer.ui.messages.movedUp') : tt('writer.ui.messages.movedDown')
  saveCurrentVersion({
    silent: true,
    reasonType: 'reorder',
    reasonText,
    changedBlockIds,
    changeReason: changedBlockIds.map(blockId => ({ blockId, type: 'reorder', text: reasonText, auditIssueIds: [] }))
  })
  uni.showToast({ title: direction === 'up' ? tt('writer.ui.messages.movedUp') : tt('writer.ui.messages.movedDown'), icon: 'none' })
}

function locateAuditIssue(blockId) {
  if (!blockId) {
    uni.showToast({ title: tt('writer.ui.messages.fullIssueLocation'), icon: 'none' })
    return
  }
  scrollToBlock(blockId)
}

// 定位到指定段落
function scrollToBlock(blockId) {
  activeBlockId.value = blockId
  const selector = `#writer-block-${blockId}`
  if (typeof uni.createSelectorQuery === 'function') {
    try {
      uni.createSelectorQuery()
        .select(selector)
        .boundingClientRect()
        .selectViewport()
        .scrollOffset()
        .exec(result => {
          const rect = result && result[0]
          const viewport = result && result[1]
          if (rect && viewport && typeof uni.pageScrollTo === 'function') {
            uni.pageScrollTo({ scrollTop: Math.max(0, viewport.scrollTop + rect.top - 120), duration: 200 })
          }
        })
    } catch (error) {}
  }
  uni.showToast({ title: tt('writer.ui.messages.locatedParagraph'), icon: 'none' })
}

function goHome() {
  uni.navigateTo({ url: '/pages/cart/index' })
}

function goMine() {
  uni.navigateTo({ url: '/pages/mine/mine' })
}

onMounted(() => {
  loadWorkspaceState()
  loadProjectMemory()
  loadSavedDrafts()
  loadAssetLibrary()
  loadContentIdeas()
  loadSourceLibrary()
  loadCustomTemplates()
  writingStats.value = loadWritingStats()
  if (typeof window !== 'undefined') window.addEventListener('keydown', onWriterKeydown)
})

onUnmounted(() => {
  cancelInstructionBatch()
  saveProjectMemory()
  if (typingTimer) clearInterval(typingTimer)
  if (blockTypingTimer) clearInterval(blockTypingTimer)
  if (typeof window !== 'undefined') window.removeEventListener('keydown', onWriterKeydown)
})

function onWriterKeydown(event) {
  const meta = event.ctrlKey || event.metaKey
  if (!meta || event.isComposing) return
  const key = event.key
  if (key === 'Enter') {
    event.preventDefault()
    startGenerate()
    return
  }
  if (key === 's' || key === 'S') {
    event.preventDefault()
    if (fullTextContent.value) saveCurrentVersion()
    return
  }
  if (key === '/') {
    event.preventDefault()
    focusMode.value = false
    scrollToAnchor('writer-topic')
    const input = typeof document !== 'undefined' ? document.querySelector('#writer-topic textarea') : null
    if (input && typeof input.focus === 'function') input.focus()
  }
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #F5F5F0;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 100vw;
  overflow-x: hidden;
  box-sizing: border-box;
}

.writer-container {
  flex: 1;
  width: 100%;
  max-width: 100%;
  padding: 32rpx 0 60rpx;
  box-sizing: border-box;
  overflow-x: hidden;
}

.writer-inner {
  width: 100%;
  max-width: 1260px;
  margin: 0 auto;
  padding: 0 40rpx;
  box-sizing: border-box;
}

/* 面包屑与产品头部 */
.header-box {
  margin-bottom: 24rpx;
  width: 100%;
  box-sizing: border-box;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 24rpx;
  flex-wrap: wrap;
  width: 100%;
  box-sizing: border-box;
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
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
}

.header-left {
  flex: 1;
  min-width: 0;
}

.header-right {
  flex-shrink: 0;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.focus-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #F0F8DE;
  border: 1px solid #D4E6A8;
  border-radius: 12px;
  padding: 16rpx 24rpx;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
}

.focus-btn:hover,
.focus-btn.active {
  background: #1A1A1A;
  border-color: #1A1A1A;
}

.focus-btn-text {
  font-size: 24rpx;
  font-weight: 700;
  color: #4D7C35;
}

.focus-btn:hover .focus-btn-text,
.focus-btn.active .focus-btn-text {
  color: #C8FF3E;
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

.ai-provider-header-status {
  padding: 6rpx 12rpx;
  border-radius: 20px;
  font-size: 19rpx;
  font-weight: 700;
}
.ai-provider-header-status.ready { background: #EEF8DC; color: #5E7E00; }
.ai-provider-header-status.warning { background: #FFF4D6; color: #966B00; }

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

.workflow-bar {
  display: flex;
  align-items: center;
  gap: 8rpx;
  flex-wrap: wrap;
  margin: 0 0 24rpx;
  padding: 14rpx 18rpx;
  background: #FFFFFF;
  border: 1px solid #E8E8E2;
  border-radius: 14px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
}
.workflow-step {
  display: flex;
  align-items: center;
  gap: 7rpx;
  padding: 9rpx 13rpx;
  border-radius: 9px;
  color: #888888;
  cursor: pointer;
  transition: all 0.2s;
}
.workflow-step:hover,
.workflow-step.active {
  background: #F0F8DE;
  color: #1A1A1A;
}
.workflow-step.done { color: #4D7C35; }
.workflow-step-icon {
  font-size: 20rpx;
  font-weight: 800;
}
.workflow-step-label {
  font-size: 20rpx;
  font-weight: 700;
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
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 16rpx;
}

.hub-title {
  font-size: 24rpx;
  font-weight: 700;
  color: #1A1A1A;
  display: block;
}

.hub-sub {
  display: block;
  margin-top: 4rpx;
  font-size: 18rpx;
  color: #888888;
}

.hub-count {
  flex-shrink: 0;
  font-size: 18rpx;
  font-weight: 700;
  color: #5E7E00;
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

.tmpl-card.recommended {
  background: #F4F8E4;
  border-color: #C8E08A;
}

.tmpl-card:hover {
  background: #F0F8DE;
  border-color: #A6E320;
  transform: translateY(-2rpx);
}

.tmpl-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8rpx;
  margin-bottom: 6rpx;
}

.tmpl-match {
  font-size: 16rpx;
  font-weight: 700;
  color: #5E7E00;
}

.tmpl-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10rpx;
  margin-top: 12rpx;
}

.tmpl-load {
  font-size: 18rpx;
  color: #7A8270;
  font-weight: 600;
}

.tmpl-run {
  font-size: 18rpx;
  font-weight: 800;
  color: #4D7C35;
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
  grid-template-columns: 480rpx minmax(0, 1fr);
  gap: 32rpx;
  align-items: start;
  width: 100%;
  box-sizing: border-box;
}

/* 左侧配置面板 */
.panel-left {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
}

.panel-card {
  background: #FFFFFF;
  border-radius: 20px;
  padding: 32rpx;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.04);
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  min-width: 0;
}

.panel-card-head {
  margin-bottom: 28rpx;
  width: 100%;
  box-sizing: border-box;
}

.card-head-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #1A1A1A;
  display: block;
  margin-bottom: 6rpx;
  word-break: break-word;
}

.card-head-sub {
  font-size: 22rpx;
  color: #999999;
  word-break: break-word;
}

.scene-spec-line {
  display: block;
  margin-top: 8rpx;
  font-size: 20rpx;
  line-height: 1.5;
  color: #5E7E00;
}

.form-item {
  margin-bottom: 28rpx;
  width: 100%;
  box-sizing: border-box;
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
  width: 100%;
  box-sizing: border-box;
}

.tag-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #F5F5F0;
  border: 1px solid transparent;
  border-radius: 10px;
  padding: 10rpx 20rpx;
  cursor: pointer;
  transition: all 0.2s;
  max-width: 100%;
  box-sizing: border-box;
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
  word-break: break-word;
  text-align: center;
}

.tag-pill.active .tag-pill-text {
  color: #C8FF3E;
}

.select-box {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  width: 100%;
  box-sizing: border-box;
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
  flex-wrap: wrap;
  gap: 10rpx;
}

.formula-box {
  margin-top: 14rpx;
  padding: 16rpx;
  border-radius: 10px;
  background: #F7F8F2;
}

.formula-list {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.formula-chip {
  padding: 12rpx 14rpx;
  border-radius: 10px;
  background: #FFFFFF;
  border: 1px solid #ECEDE6;
  cursor: pointer;
}

.formula-chip-title {
  display: block;
  font-size: 20rpx;
  font-weight: 800;
  color: #333333;
}

.formula-chip-text {
  display: block;
  margin-top: 4rpx;
  font-size: 18rpx;
  line-height: 1.4;
  color: #777777;
}

.formula-chip:hover {
  border-color: #C8E08A;
  background: #F4F8E8;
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
  position: sticky;
  bottom: 16px;
  z-index: 8;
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

/* 右侧工作台 */
.panel-right {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.panel-right > .output-card { order: 10; }
.panel-right > .quick-tools-card { order: 20; }
.panel-right > .stage-tool-panel,
.panel-right > .qt-result-card,
.panel-right > .editable-outline-card,
.panel-right > .platform-adapter-card { order: 30; }
.panel-right > .report-card,
.panel-right > .risky-card,
.panel-right > .analysis-card,
.panel-right > .outline-card,
.panel-right > .wordfreq-card { order: 40; }
.panel-right > .assistant-card,
.panel-right > .stage-copilot { order: 50; }
.panel-right > .stage-qc { order: 60; }

.assistant-head-actions {
  display: flex;
  align-items: center;
  gap: 16rpx;
  flex-shrink: 0;
}

.assistant-toggle {
  font-size: 21rpx;
  color: #5A788B;
  font-weight: 700;
  cursor: pointer;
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

.next-actions {
  padding: 16rpx 32rpx 20rpx;
  border-bottom: 1px solid #F0F0EB;
  background: #F7F8F2;
}
.next-actions-title {
  display: block;
  margin-bottom: 10rpx;
  font-size: 20rpx;
  font-weight: 800;
  color: #4A5528;
}
.next-actions-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
}
.next-chip {
  padding: 8rpx 14rpx;
  border-radius: 999rpx;
  background: #FFFFFF;
  border: 1px solid #E4E8D4;
  font-size: 18rpx;
  font-weight: 700;
  color: #3F4A28;
  cursor: pointer;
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
  align-items: stretch;
  gap: 28rpx;
  padding: 12rpx 8rpx 24rpx;
  text-align: left;
}

.empty-hero {
  text-align: center;
  padding: 24rpx 12rpx 8rpx;
}

.empty-icon-large {
  font-size: 64rpx;
  margin-bottom: 12rpx;
  display: inline-block;
  color: #7A8A3A;
}

.empty-headline {
  font-size: 32rpx;
  font-weight: 700;
  color: #1A1A1A;
  margin-bottom: 12rpx;
  display: block;
}

.empty-desc {
  font-size: 24rpx;
  color: #888888;
  max-width: 640rpx;
  margin: 0 auto 24rpx;
  line-height: 1.6;
  display: block;
}

.empty-hero-actions {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12rpx;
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

.empty-outline-btn {
  border: 1px solid #D4E6A8;
  background: #F4F8E4;
  border-radius: 12px;
  padding: 16rpx 24rpx;
  font-size: 22rpx;
  font-weight: 700;
  color: #4D7C35;
  cursor: pointer;
}

.empty-section-title {
  display: block;
  margin-bottom: 12rpx;
  font-size: 22rpx;
  font-weight: 800;
  color: #1A1A1A;
}

.empty-step-list {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.empty-step {
  display: flex;
  align-items: flex-start;
  gap: 14rpx;
  padding: 14rpx 16rpx;
  border-radius: 12px;
  background: #F7F8F2;
  cursor: pointer;
}

.empty-step-num {
  flex-shrink: 0;
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  background: #1A1A1A;
  color: #C8FF3E;
  font-size: 20rpx;
  font-weight: 800;
  text-align: center;
  line-height: 36rpx;
}

.empty-step-title {
  display: block;
  font-size: 22rpx;
  font-weight: 800;
  color: #222222;
}

.empty-step-desc {
  display: block;
  margin-top: 4rpx;
  font-size: 18rpx;
  line-height: 1.45;
  color: #80866F;
}

.empty-playbook-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10rpx;
}

.empty-playbook {
  padding: 14rpx 16rpx;
  border-radius: 12px;
  border: 1px solid #ECEDE6;
  background: #FCFCFA;
  cursor: pointer;
}

.empty-playbook-title {
  display: block;
  font-size: 20rpx;
  font-weight: 800;
  color: #222222;
}

.empty-playbook-desc {
  display: block;
  margin-top: 4rpx;
  font-size: 17rpx;
  line-height: 1.4;
  color: #888888;
}

.empty-playbook-go {
  display: block;
  margin-top: 8rpx;
  font-size: 17rpx;
  font-weight: 800;
  color: #4D7C35;
}

.empty-preview-card {
  padding: 18rpx 20rpx;
  border-radius: 14px;
  background: #FAFAF6;
  border: 1px solid #ECEDE6;
}

.empty-preview-kicker {
  display: block;
  font-size: 16rpx;
  font-weight: 700;
  letter-spacing: 1px;
  color: #7A8A3A;
  margin-bottom: 8rpx;
}

.empty-preview-h {
  display: block;
  font-size: 26rpx;
  font-weight: 800;
  color: #1A1A1A;
  line-height: 1.4;
  margin-bottom: 12rpx;
}

.empty-preview-h2 {
  display: block;
  margin-top: 10rpx;
  font-size: 20rpx;
  font-weight: 800;
  color: #333333;
}

.empty-preview-p {
  display: block;
  margin-top: 4rpx;
  font-size: 18rpx;
  line-height: 1.55;
  color: #666666;
}

.empty-extra {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12rpx;
}

.empty-extra-card {
  padding: 16rpx;
  border-radius: 12px;
  background: #F7F8F2;
}

.empty-extra-text {
  display: block;
  font-size: 18rpx;
  line-height: 1.55;
  color: #555555;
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
.assistant-head {
  cursor: pointer;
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
.brief-material-input {
  width: 100%;
  min-height: 132rpx;
  box-sizing: border-box;
  padding: 14rpx;
  background: #FFFFFF;
  border: 1px solid #E4E4DC;
  border-radius: 8rpx;
  font-size: 21rpx;
  line-height: 1.55;
  color: #333333;
}
.brief-material-count {
  display: block;
  margin-top: 5rpx;
  text-align: right;
  font-size: 18rpx;
  color: #AAAAAA;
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
.editable-outline-item-wrap {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}
.editable-outline-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 9rpx 10rpx;
  border-radius: 9rpx;
  background: #FAFAF7;
}
.outline-section-preview {
  display: block;
  margin: 0 20rpx 4rpx 58rpx;
  padding: 10rpx 14rpx;
  border-left: 3rpx solid #D9E9B2;
  border-radius: 6rpx;
  background: #FCFDF8;
  color: #777777;
  font-size: 19rpx;
  line-height: 1.55;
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
.outline-notice {
  display: block;
  margin-top: 12rpx;
  padding: 10rpx 14rpx;
  border-radius: 8rpx;
  background: #F5F8ED;
  color: #68804B;
  font-size: 19rpx;
  line-height: 1.5;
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

/* ===== 第三阶段：工作区与内容资产模块 ===== */
.source-library-card,
.custom-template-panel {
  background: #FFFFFF;
  border-radius: 16rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}
.source-library-head,
.custom-template-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  cursor: pointer;
}
.source-library-title,
.custom-template-title {
  display: block;
  color: #1A1A1A;
  font-size: 25rpx;
  font-weight: 800;
}
.source-library-sub,
.custom-template-sub {
  display: block;
  margin-top: 6rpx;
  color: #8B938B;
  font-size: 19rpx;
  line-height: 1.45;
}
.custom-template-toggle {
  flex-shrink: 0;
  color: #6A7D61;
  font-size: 20rpx;
}
.source-library-body,
.custom-template-body {
  margin-top: 18rpx;
  padding-top: 18rpx;
  border-top: 2rpx solid #F0F0EC;
}
.custom-template-delete,
.source-action.danger { color: #B45C5C; }
.custom-template-input,
.source-input,
.source-quote-input {
  box-sizing: border-box;
  width: 100%;
  border: 2rpx solid #E6E8DF;
  border-radius: 9rpx;
  background: #FAFAF7;
  color: #333333;
  font-size: 20rpx;
}
.custom-template-create-row,
.source-input-row {
  display: flex;
  align-items: center;
  gap: 10rpx;
  margin-top: 14rpx;
}
.source-save-btn,
.custom-template-save-btn,
.batch-generate-btn,
.batch-copy-btn,
.batch-result-copy {
  padding: 12rpx 16rpx;
  border-radius: 9rpx;
  background: #1A1A1A;
  color: #C8FF3E;
  text-align: center;
  font-size: 20rpx;
  font-weight: 700;
}
.source-library-card {
  margin-bottom: 24rpx;
  padding: 24rpx 26rpx;
}
.batch-platform-options,
.batch-adapter-actions,
.toolbox-export-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
}
.batch-platform-option {
  padding: 8rpx 11rpx;
  border-radius: 100rpx;
  background: #F5F5F0;
  color: #777777;
  font-size: 18rpx;
}
.batch-platform-option.active {
  background: #1A1A1A;
  color: #C8FF3E;
}
.source-save-btn { margin-top: 12rpx; }
.source-list,
.custom-template-list,
.batch-result-list {
  display: flex;
  flex-direction: column;
  gap: 9rpx;
  margin-top: 12rpx;
}
.source-item,
.custom-template-item,
.batch-result-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  padding: 12rpx;
  border-radius: 9rpx;
  background: #FAFAF7;
}
.source-item.selected { background: #F2F8DE; }
.source-item-main,
.custom-template-info {
  flex: 1;
  min-width: 0;
}
.source-item-title,
.custom-template-item-title,
.batch-result-title {
  display: block;
  color: #3A443A;
  font-size: 20rpx;
  font-weight: 700;
}
.source-item-meta,
.custom-template-item-desc,
.batch-result-note {
  display: block;
  margin-top: 5rpx;
  color: #969E96;
  font-size: 18rpx;
  line-height: 1.4;
}
.custom-template-delete,
.source-action {
  flex-shrink: 0;
  font-size: 18rpx;
  font-weight: 700;
}
.source-empty,
.custom-template-empty {
  display: block;
  margin-top: 12rpx;
  color: #A0A8A0;
  font-size: 19rpx;
}
.custom-template-panel {
  margin-top: 18rpx;
  padding: 22rpx 28rpx;
}
.custom-template-create-row { align-items: stretch; }
.custom-template-input { flex: 1; height: 58rpx; padding: 0 12rpx; }
.custom-template-save-btn { display: flex; align-items: center; white-space: nowrap; }
.custom-template-info { cursor: pointer; }
.source-input { height: 58rpx; padding: 0 12rpx; margin-bottom: 9rpx; }
.source-input-row .source-input { flex: 1; margin-bottom: 0; }
.source-quote-input { min-height: 100rpx; padding: 12rpx; line-height: 1.5; }
.source-draft-check {
  display: flex;
  align-items: center;
  gap: 8rpx;
  margin-top: 10rpx;
  color: #6C7C67;
  font-size: 19rpx;
}
.source-item-main { display: flex; align-items: center; gap: 8rpx; }
.source-item-check { color: #648000; font-size: 20rpx; font-weight: 800; }
.source-item-actions { display: flex; flex-wrap: wrap; gap: 10rpx; }
.source-action { color: #5E7E00; }
.batch-adapter-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  margin-top: 16rpx;
  padding-top: 14rpx;
  border-top: 2rpx solid #F0F0EC;
}
.batch-adapter-toggle { color: #5E7E00; font-size: 21rpx; font-weight: 700; }
.batch-adapter-note { color: #999999; font-size: 18rpx; }
.batch-adapter-body { margin-top: 14rpx; }
.batch-platform-option { cursor: pointer; }
.batch-adapter-actions { margin-top: 12rpx; }
.batch-copy-btn { background: #F1F5E7; color: #5E7E00; }
.batch-result-item { display: block; padding: 16rpx; background: #FCFCFA; border: 2rpx solid #ECEDE6; }
.batch-result-head { display: flex; justify-content: space-between; gap: 10rpx; }
.batch-result-count { color: #6A8A00; font-size: 18rpx; }
.batch-result-count.over { color: #B45C5C; }
.batch-result-text { width: 100%; min-height: 150rpx; box-sizing: border-box; margin-top: 10rpx; padding: 10rpx; border: 2rpx solid #E8E8E2; border-radius: 8rpx; background: #FFFFFF; color: #444444; font-size: 19rpx; line-height: 1.55; }
.batch-result-copy { display: inline-block; margin-top: 10rpx; padding: 8rpx 12rpx; font-size: 18rpx; }

@media screen and (max-width: 900px) {
  .workspace-grid {
    display: flex;
    flex-direction: column;
    width: 100%;
    min-width: 0;
    max-width: 100%;
    gap: 24rpx;
  }
  .panel-left,
  .panel-right {
    width: 100%;
    min-width: 0;
    max-width: 100%;
    box-sizing: border-box;
  }
}

@media screen and (max-width: 750px) {
  .writer-container {
    padding: 16rpx 0 40rpx;
  }
  .writer-inner {
    padding: 0 16rpx;
  }
  .breadcrumb {
    margin-bottom: 16rpx;
    gap: 8rpx;
  }
  .header-main {
    flex-direction: column;
    align-items: stretch;
    gap: 20rpx;
    padding: 24rpx 20rpx;
    border-radius: 16px;
  }
  .header-left {
    width: 100%;
  }
  .header-title {
    font-size: 32rpx;
    line-height: 1.35;
  }
  .header-desc {
    font-size: 22rpx;
    line-height: 1.5;
  }
  .header-right {
    display: flex;
    justify-content: flex-start;
  }
  .header-actions {
    width: 100%;
    flex-wrap: wrap;
  }
  .focus-btn,
  .back-btn {
    flex: 1;
    text-align: center;
    justify-content: center;
  }
  .back-btn {
    padding: 12rpx 24rpx;
    border-radius: 10px;
  }
  .app-badge-row {
    gap: 10rpx;
  }
  .scene-tabs-bar {
    display: flex;
    flex-wrap: nowrap;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    gap: 12rpx;
    margin-bottom: 20rpx;
    padding-bottom: 8rpx;
    scrollbar-width: none;
  }
  .scene-tabs-bar::-webkit-scrollbar {
    display: none;
  }
  .scene-tab-item {
    flex-shrink: 0;
    padding: 14rpx 22rpx;
    border-radius: 12px;
  }
  .scene-tab-text {
    font-size: 24rpx;
  }
  .scene-tab-icon {
    font-size: 26rpx;
  }
  .workflow-bar {
    display: flex;
    flex-wrap: nowrap;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    gap: 10rpx;
    padding: 12rpx 14rpx;
    border-radius: 12px;
    margin-bottom: 20rpx;
    scrollbar-width: none;
  }
  .workflow-bar::-webkit-scrollbar {
    display: none;
  }
  .workflow-step {
    flex-shrink: 0;
    padding: 8rpx 14rpx;
  }
  .workflow-step-label {
    font-size: 20rpx;
    white-space: nowrap;
  }
  .templates-hub {
    padding: 20rpx;
    border-radius: 14px;
    margin-bottom: 20rpx;
  }
  .hub-grid {
    grid-template-columns: 1fr;
    gap: 12rpx;
  }
  .empty-playbook-list,
  .empty-extra {
    grid-template-columns: 1fr;
  }
  .tmpl-card {
    padding: 14rpx 16rpx;
    border-radius: 10px;
  }
  .tmpl-card-title {
    font-size: 24rpx;
  }
  .tmpl-card-desc {
    font-size: 20rpx;
  }
  .panel-card {
    padding: 24rpx 20rpx;
    border-radius: 16px;
  }
  .card-head-title {
    font-size: 28rpx;
  }
  .tags-group {
    gap: 10rpx;
    flex-wrap: wrap;
  }
  .tag-pill {
    padding: 10rpx 18rpx;
    font-size: 22rpx;
    border-radius: 8px;
  }
  .select-box {
    display: flex;
    flex-wrap: wrap;
    gap: 10rpx;
  }
  .length-btn {
    flex: 1 1 calc(33.3% - 10rpx);
    padding: 12rpx 6rpx;
    text-align: center;
    justify-content: center;
    font-size: 20rpx;
  }
  .topic-input {
    height: 150rpx;
    font-size: 24rpx;
    padding: 16rpx;
  }
  .inspire-tags {
    gap: 8rpx;
  }
  .inspire-tag {
    padding: 8rpx 14rpx;
    font-size: 20rpx;
  }
  .brief-card {
    padding: 20rpx;
    border-radius: 12px;
  }
  .brief-options {
    gap: 8rpx;
    flex-wrap: wrap;
  }
  .brief-option {
    padding: 8rpx 14rpx;
    font-size: 20rpx;
  }
  .brief-input-row {
    flex-direction: column;
    gap: 12rpx;
  }
  .brief-checks {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10rpx;
  }
  .generate-btn {
    padding: 22rpx 0;
    border-radius: 12px;
  }
  .gen-btn-text {
    font-size: 26rpx;
  }
  .assistant-card {
    padding: 20rpx;
    border-radius: 16px;
  }
  .assistant-messages {
    max-height: 420rpx;
  }
  .assistant-suggestions {
    gap: 8rpx;
    flex-wrap: wrap;
  }
  .assistant-suggestion {
    padding: 8rpx 14rpx;
    font-size: 20rpx;
  }
  .assistant-input-row {
    display: flex;
    gap: 10rpx;
  }
  .assistant-input {
    flex: 1;
    min-width: 0;
    font-size: 22rpx;
    padding: 14rpx;
  }
  .quick-tools-card {
    padding: 20rpx;
    border-radius: 16px;
  }
  .quick-tools-row {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200rpx, 1fr));
    gap: 10rpx;
  }
  .qt-btn {
    padding: 12rpx 10rpx;
    text-align: center;
    justify-content: center;
  }
  .output-card {
    border-radius: 16px;
    min-height: 500rpx;
  }
  .output-header {
    padding: 20rpx;
    flex-direction: column;
    align-items: stretch;
    gap: 14rpx;
  }
  .next-actions {
    padding: 14rpx 20rpx 18rpx;
  }
  .output-status-meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .output-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8rpx;
    justify-content: flex-start;
  }
  .action-btn {
    padding: 10rpx 14rpx;
    font-size: 20rpx;
  }
  .output-body {
    padding: 20rpx;
  }
  .article-block-card {
    padding: 20rpx;
    border-radius: 12px;
  }
  .block-para-text {
    font-size: 26rpx;
    line-height: 1.75;
  }
  .block-toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 8rpx;
    padding: 10rpx;
    margin-top: 12rpx;
    border-radius: 8px;
  }
  .tool-chip {
    padding: 8rpx 12rpx;
    font-size: 19rpx;
    border-radius: 6px;
  }
  .full-text-edit {
    min-height: 500rpx;
    font-size: 26rpx;
    padding: 20rpx;
  }
  .custom-template-create-row,
  .source-input-row {
    align-items: stretch;
    flex-direction: column;
  }
  .custom-template-save-btn {
    justify-content: center;
  }
  .batch-adapter-toolbar {
    align-items: flex-start;
    flex-direction: column;
  }
  .outline-generate-btn {
    margin-left: 0;
  }
  .compare-columns {
    grid-template-columns: 1fr;
  }
  .publish-toolbox-grid {
    grid-template-columns: 1fr;
  }
  .toolbox-field-wide {
    grid-column: auto;
  }
}
.inline-block-sources { display: flex; flex-wrap: wrap; align-items: center; gap: 7rpx; margin-top: 10rpx; padding-top: 8rpx; border-top: 1px dashed #E7ECE3; }
.inline-block-sources-label, .inline-block-sources-empty, .inline-block-source { font-size: 16rpx; }
.inline-block-sources-label { color: #8A9780; }
.inline-block-sources-empty { color: #A6AEA3; }
.inline-block-source { padding: 4rpx 7rpx; border-radius: 6rpx; background: #EEF5E7; color: #5E7E00; }
</style>
