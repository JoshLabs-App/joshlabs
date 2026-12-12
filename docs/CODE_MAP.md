# 00JoshLabs 全局代码导航地图（自动生成）

> 由 `scripts/gen-code-map.mjs` 自动扫描真实文件生成（不写行数，免并行冲突）（`npm run map` 刷新，`npm run map:check` 校验）。
> **AI 使用铁律**：先查本表定位文件，再 `rg -n` 找行，严禁盲读大体积词库/音频清单数据，遵守 `docs/ARCHITECTURE.md` 边界契约。

---

## 1. 业务域直达路由表

| 业务域 | 唯一入口 / 真源模块 | 关联样式 / 子模块 | 校验门禁 |
| :--- | :--- | :--- | :--- |
| **全站单一色彩总表** | `assets/theme-palette.mjs` → `assets/tokens.css` | `scripts/sync-theme-tokens.mjs` · `scripts/legacy-color-budgets.json` | `npm run sync:theme:check` · `npm run check:colors` |
| **Cabinet-X 专用底栏**（其余页面 2026-11-29 已去掉） | `assets/site-shell-bar.js` · `web-version.json` | `assets/css/05-shell-bar.css`（仅 `cabinet-x/*` 页面单独引用） | `npm test` |
| **门户首页与产品子页** | `index.html` · `assets/home.js` | `assets/styles.css` → `assets/css/01a..04-*.css` | `npm run check` |
| **English +1 课程应用** | `english/index.html` · `english/style.css` | `english/css/01..03b-*.css` · `english/js/01..02-*.js` · `english/data/lessons-data.js` | `npm run check` |
| **十年之约剧情游戏** | `unlearn-english/a-decade-apart/index.html` · `main.js` | `css/01..03-*.css` · `js/01..04-*.js` · `auth.js` · `dialogue.js` | `npm run check` |
| **外置缓存与工程守卫** | `/Users/joshua/Desktop/APP/TEMP/00JoshLabs-TEMP` | `scripts/clean-temp.mjs` · `scripts/pre-commit-fast.mjs` · `.github/workflows/ci.yml` | `npm run check` |

---

## 2. 核心源码模块索引（全部 ≤ 800 行，新拆分子模块 ≤ 450 行）

| 文件路径 | 用途与导出符号 |
| :--- | :--- |
| `assets/css/01a-base-topbar.css` | 01a-base-topbar.css — 基础排版、容器与顶栏导航 |
| `assets/css/01b-catalog-cards.css` | 01b-catalog-cards.css — 目录卡片、状态徽章与页脚基础 |
| `assets/css/02-detail-legal.css` | 02-detail-legal.css — 子产品详情页与隐私/条款页 |
| `assets/css/03a-home-launcher.css` | 03a-home-launcher.css — 首页：白底极简 + JoshBox 主推卡 + 手机桌面式 App 图标网格（2026-12-11 样稿 |
| `assets/css/04-product-landing.css` | 04-product-landing.css — 独立产品落地页、下载货架与商店徽章 |
| `assets/css/05-shell-bar.css` | 静态模块 |
| `assets/home.js` | assets/home.js — JoshLabs 门户首页双语切换、平台下载按钮优选与顶栏滚动描边 |
| `assets/site-shell-bar.js` | 静态模块 |
| `assets/styles.css` | assets/styles.css — JoshLabs 全站样式薄入口（色彩总表令牌 + 分层模块） |
| `assets/theme-palette.mjs` | 00JoshLabs 全站唯一系统配色总表（Single Source of Truth） · `LIGHT_THEME_TOKENS` `DARK_THEME_TOKENS` `renderTokensCss()` |
| `assets/tj.js` | JoshLabs unified analytics dashboard · /tj (admin only) |
| `assets/tokens.css` | AUTO-GENERATED FROM assets/theme-palette.mjs — DO NOT EDIT DIRECTLY (`npm ru |
| `cabinet-x/index.html` | HTML 页面：Cabinet X — AI Kitchen Design · JoshLabs |
| `cabinet-x/privacy/index.html` | HTML 页面：Cabinet X Privacy Policy · JoshLabs |
| `cabinet-x/terms/index.html` | HTML 页面：Cabinet X Terms of Service · JoshLabs |
| `english/audio/core20.html` | HTML 页面：Core 20 生存口语 Audio |
| `english/audio/grammar.html` | HTML 页面：语法模块 Audio |
| `english/audio/levelb.html` | HTML 页面：Level B 日常行动 Audio |
| `english/audio/levelc.html` | HTML 页面：Level C 沟通观点 Audio |
| `english/audio/listening.html` | HTML 页面：听力专项 Audio |
| `english/audio/reading.html` | HTML 页面：阅读专项 Audio |
| `english/audio/speaking2.html` | HTML 页面：口语Part2独白 Audio |
| `english/audio/topics.html` | HTML 页面：话题词汇 Audio |
| `english/audio/writing.html` | HTML 页面：写作模块 Audio |
| `english/css/01-base-sidebar.css` | 01-base-sidebar.css — English +1 令牌映射（源自 assets/tokens.css）与侧栏导航 |
| `english/css/02-lesson-ladder.css` | 02-lesson-ladder.css — 课文主视图、阶梯句与语法高亮标签 |
| `english/css/03a-home-dashboard.css` | 03a-home-dashboard.css — 课程总览环形进度、九大模块卡与折叠清单 |
| `english/css/03b-responsive-modal.css` | 03b-responsive-modal.css — 移动端抽屉适配与安装引导弹窗 |
| `english/fonts/fonts.css` | english/fonts/fonts.css — 自托管 Google Fonts 同款字体（latin + latin-ext 子集，woff2，f |
| `english/index.html` | HTML 页面：English +1 Course |
| `english/js/01-state-markdown.js` | english/js/01-state-markdown.js — 课程状态存储、主题切换与轻量 Markdown 编译器 · `b64ToUtf8()` `saveProgress()` `saveView()` `applyTheme()` `escapeHtml()` `inlineMd()` `renderHeading()` `mdToHtml()` |
| `english/js/02-views-app.js` | english/js/02-views-app.js — 侧边栏、总览仪表盘、课文详情与安装引导交互 · `renderNav()` `updateProgressBar()` `closeMobileSidebar()` `goHome()` `selectLesson()` `renderHome()` `renderLesson()` `renderMain()` |
| `english/privacy/index.html` | HTML 页面：English150 Privacy Policy · JoshLabs |
| `english/style.css` | english/style.css — English +1 样式薄入口 |
| `english/sw.js` | App shell version — bumped on deploy to trigger silent auto-update |
| `english/terms/index.html` | HTML 页面：English150 Terms of Service · JoshLabs |
| `functions/api/stats.js` | JoshLabs Pages Function: proxy admin stats for each product. · `onRequest()` `handleCabinetX()` `handleJoshlabsSupabase()` `fetchGeo()` `verifyGoogleToken()` `corsHeaders()` |
| `index.html` | HTML 页面：JoshLabs — JoshBox 一站式工具箱与实用软件工作室 |
| `jietuyi/index.html` | HTML 页面：截图译 — 截图翻译，查词并积累 · JoshLabs |
| `jietuyi/privacy/index.html` | HTML 页面：截图译 隐私政策 Privacy Policy · JoshLabs |
| `josh-load/index.html` | HTML 页面：JOSH本机资源负载 — Mac 实时硬件大屏与全球网络管控 · JoshLabs |
| `josh-load/privacy/index.html` | HTML 页面：JOSH本机资源负载 隐私政策 Privacy Policy · JoshLabs |
| `joshbox/download/404.html` | HTML 页面：安装包不存在 · JoshBox |
| `joshbox/index.html` | HTML 页面：JoshBox — 一站式极轻启动器与模块化工具箱 · JoshLabs |
| `joshbox/privacy/index.html` | HTML 页面：JoshBox 隐私政策 · JoshLabs |
| `joshmoney/index.html` | HTML 页面：JoshMoney — Free Bookkeeping for the Self-Employed · JoshLabs |
| `joshmoney/privacy/index.html` | HTML 页面：JoshMoney Privacy Policy · JoshLabs |
| `joshmoney/terms/index.html` | HTML 页面：JoshMoney Terms of Service · JoshLabs |
| `photo-porter/index.html` | HTML 页面：PhotoPorter — LAN album transfer · JoshLabs |
| `photo-porter/privacy/index.html` | HTML 页面：PhotoPorter Privacy Policy · JoshLabs |
| `scripts/check-boundaries.mjs` | 模块边界 + 文件体积门禁（零依赖，JoshLabs 通用模板，样板 01AskBible D-303）。 · `walk()` `resolveSpec()` |
| `scripts/check-file-sizes.mjs` | 00JoshLabs 文件行数硬门禁（scripts/check-file-sizes.mjs） · `walk()` |
| `scripts/check-hardcoded-colors.mjs` | 00JoshLabs 全站单一系统色彩总表 · 业务层零野生色值硬门禁 · `walk()` `findWildColors()` |
| `scripts/clean-temp.mjs` | 00JoshLabs 外置临时目录清理脚本（统一外置至 /Users/joshua/Desktop/APP/TEMP/00JoshLabs-TEMP/） · `getActiveWorktrees()` `removeItem()` |
| `scripts/gen-code-map.mjs` | 自动生成 docs/CODE_MAP.md（00JoshLabs 零盲搜全局代码导航地图） · `walk()` `summarizeFile()` `extractSymbols()` `scanProbeAnchors()` |
| `scripts/install-git-hooks.mjs` | 静态模块 |
| `scripts/perf-gate.mjs` | 发布前速度 / 版面门禁（JOSHUA 2026-12-08，全系规范 APP/skills/joshlabs-dev/references/perf- |
| `scripts/pre-commit-fast.mjs` | 00JoshLabs 秒级提交前门禁（pre-commit-fast.mjs） |
| `scripts/seo/candidates.mjs` | Find "striking distance" keywords: queries where the site already ranks 2–15 |
| `scripts/seo/gsc-client.mjs` | Minimal Google Search Console client (no npm deps). · `PROJECT_ROOT` `SITE_URL` `loadCredentials()` `b64url()` `getAccessToken()` `searchAnalytics()` `isoDate()` `daysAgo()` |
| `scripts/seo/gsc-probe.mjs` | Quick connectivity check: prints how many rows GSC returns for the last 28 d |
| `scripts/seo/measure.mjs` | Measure current Google rankings for every watchword and append to rank-histo |
| `scripts/smoke-test.mjs` | 00JoshLabs 本地页面加载、拆解无损回归与全端底栏标配冒烟验证（smoke-test.mjs） · `collectHtml()` |
| `scripts/speed-check.mjs` | 每晚速度体检（JOSHUA 2026-12-04）：由 ~/bin/speed-nightly.mjs 调用；只读线上正式站。 |
| `scripts/sync-theme-tokens.mjs` | 将唯一系统配色真源 `assets/theme-palette.mjs` 自动同步至 `assets/tokens.css`。 |
| `selah-my/index.html` | HTML 页面：Selah.my — Quiet rest · JoshLabs |
| `selah-my/privacy/index.html` | HTML 页面：Selah.my Privacy Policy · JoshLabs |
| `teoread/index.html` | HTML 页面：潮读 TeoRead TTS — 潮州话语音合成开源模型 · JoshLabs |
| `tj.html` | HTML 页面：使用分析 · JoshLabs |
| `unlearn-english/a-decade-apart/auth.js` | 账号登录 + 云端存档同步。复用 JoshLabs 共享 Supabase 项目 |
| `unlearn-english/a-decade-apart/content/chapter-index.js` | 章节索引：每章第一个场景的全局 sceneIndex，用来判断"要不要在这里插一张章节卡"。 |
| `unlearn-english/a-decade-apart/css/01-base-header.css` | 01-base-header.css — 十年之约色彩令牌映射（源自 assets/tokens.css）、顶栏、连续打卡与词典浮层 |
| `unlearn-english/a-decade-apart/css/02-scene-gameplay.css` | 02-scene-gameplay.css — 场景选项、心数、XP 飘字、每日目标与排行榜 |
| `unlearn-english/a-decade-apart/css/03-overlays-dialogue.css` | 03-overlays-dialogue.css — 章节转场、闪回拼词、角色/成就弹层与对话总览页 |
| `unlearn-english/a-decade-apart/dialogue.html` | HTML 页面：全部对话 · A Decade Apart |
| `unlearn-english/a-decade-apart/dialogue.js` | 对话总览页：把所有场景的台词（NPC 台词 + 玩家的正确回答）按剧情顺序摊平列出来， · `buildLines()` `freshGameState()` `loadGameState()` `saveGameState()` `queueWordForReview()` `applyZhVisibility()` `escapeHtml()` `wrapWordsHTML()` |
| `unlearn-english/a-decade-apart/index.html` | HTML 页面：十年之约 · 别学英语 |
| `unlearn-english/a-decade-apart/js/01-core-state.js` | 01-core-state.js — DOM 绑定、CEFR 词汇门槛、成就规则与存档状态机 · `computeSkillMax()` `localDateStr()` `tokenizeWords()` `computeVocabExposure()` `computeLevelProgress()` `checkAchievements()` `showAchievementToast()` `freshState()` |
| `unlearn-english/a-decade-apart/js/02-vocab-progress-ui.js` | 02-vocab-progress-ui.js — 点词查词、历史回看、每日打卡、心数恢复与排行榜 · `wrapWordsHTML()` `queueWordForReview()` `showWordPopup()` `hideWordPopup()` `attachWordLookup()` `currentScene()` `currentNode()` `buildHistory()` |
| `unlearn-english/a-decade-apart/js/03-audio-scene.js` | 03-audio-scene.js — 配音与 WebAudio 音效合成、主线场景渲染与选项判定 · `playAudio()` `getSfxCtx()` `playTone()` `playCorrectSfx()` `playWrongSfx()` `playXpSfx()` `playBonusXpSfx()` `spawnXpFloat()` |
| `unlearn-english/a-decade-apart/js/04-flashback-account.js` | 04-flashback-account.js — 闪回选择题/拼词题、结局重置、角色定制与成就墙 · `showFlashback()` `renderFlashbackChoices()` `renderFlashbackBuild()` `resolveFlashback()` `showEndScreen()` `resetGame()` `getNickname()` `renderIdentityBadge()` |
| `unlearn-english/a-decade-apart/main.js` | main.js — 十年之约薄启动入口：账号事件挂载与云端存档收敛后进入游戏 · `startGame()` `syncFromCloudThenStart()` |
| `unlearn-english/a-decade-apart/style.css` | unlearn-english/a-decade-apart/style.css — 十年之约样式薄入口 |
| `unlearn-english/a-decade-apart/sw.js` | App shell version — bumped on deploy to trigger silent auto-update |
| `unlearn-english/index.html` | HTML 页面：英语书架 · JoshLabs |
| `unlearn-english/library.css` | 静态模块 |
| `unlearn-english/a-decade-apart/content/chapter1..94.js` | 十年之约第 1–94 章静态对话节点与选项脚本 |

---

## 3. 纯静态数据白名单（豁免拆分，保持原位零回归加载）

| 文件路径 | 白名单说明 |
| :--- | :--- |
| `english/data/lessons-data.js` | 纯静态词库 / 音频映射 / 课程数据（白名单豁免拆分） |
| `unlearn-english/a-decade-apart/content/audio-manifest.js` | 纯静态词库 / 音频映射 / 课程数据（白名单豁免拆分） |
| `unlearn-english/a-decade-apart/content/dictionary.js` | 纯静态词库 / 音频映射 / 课程数据（白名单豁免拆分） |
| `unlearn-english/a-decade-apart/content/word-audio-manifest.js` | 纯静态词库 / 音频映射 / 课程数据（白名单豁免拆分） |

---

## 4. Cabinet-X 底栏交互锚点（`data-jl-nav-id`）与探针定位源（`data-jl-src`）

- **`data-jl-nav-id`**：`footer-version` → `assets/site-shell-bar.js` · `footer-update-ready` → `assets/site-shell-bar.js` · `footer-mobile-model` → `assets/site-shell-bar.js` · `code-probe` → `assets/site-shell-bar.js` · `mobile-model-exit` → `assets/site-shell-bar.js`
- **`data-jl-src`**：

---

## 5. 防踩坑对照表

| 场景 | 正确做法 | 严禁操作 |
| :--- | :--- | :--- |
| **新增或修改颜色** | 修改 `assets/theme-palette.mjs` 后执行 `npm run sync:theme` | 严禁在业务 CSS/JS/HTML 硬编码 `#hex` / `rgb()` / `hsl()` |
| **底栏挂载范围** | 只在 `cabinet-x/*` 页面挂 `site-shell-bar.js` + `05-shell-bar.css`；Cabinet-X 内访客态定位键保持低饱和常驻可见 | 严禁在其他页面重新挂底栏；严禁对访客态设置 `display: none` 或 `hidden` |
| **修改源码行数水位** | 单模块严控 `≤ 450` 行，入口受 `scripts/legacy-file-budgets.json` 锁死 | 严禁突破预算或回退成 >800 行巨石文件 |
| **本地缓存与临时产物** | 统一落入 `/Users/joshua/Desktop/APP/TEMP/00JoshLabs-TEMP/` | 严禁往 Git 仓库根目录堆放临时截图、日志或未忽略缓存 |
