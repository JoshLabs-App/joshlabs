# 00JoshLabs 全局代码导航地图（自动生成）

> 由 `scripts/gen-code-map.mjs` 自动扫描真实文件与精确行号生成（`npm run map` 刷新，`npm run map:check` 校验）。
> **AI 使用铁律**：先查本表定位文件与行号，严禁盲读大体积词库/音频清单数据，遵守 `docs/ARCHITECTURE.md` 边界契约。

---

## 1. 业务域直达路由表

| 业务域 | 唯一入口 / 真源模块 | 关联样式 / 子模块 | 校验门禁 |
| :--- | :--- | :--- | :--- |
| **全站单一色彩总表** | `assets/theme-palette.mjs` → `assets/tokens.css` | `scripts/sync-theme-tokens.mjs` · `scripts/legacy-color-budgets.json` | `npm run sync:theme:check` · `npm run check:colors` |
| **全端底栏三大标配** | `assets/site-shell-bar.js` · `web-version.json` | `assets/css/05-shell-bar.css`（定位探针 + 版本戳 + `390×844` 手机预览） | `npm test` |
| **门户首页与产品子页** | `index.html` · `assets/home.js` | `assets/styles.css` → `assets/css/01a..04-*.css` | `npm run check` |
| **English +1 课程应用** | `english/index.html` · `english/style.css` | `english/css/01..03b-*.css` · `english/js/01..02-*.js` · `english/data/lessons-data.js` | `npm run check` |
| **十年之约剧情游戏** | `unlearn-english/a-decade-apart/index.html` · `main.js` | `css/01..03-*.css` · `js/01..04-*.js` · `auth.js` · `dialogue.js` | `npm run check` |
| **外置缓存与工程守卫** | `/Users/joshua/Desktop/APP/TEMP/00JoshLabs-TEMP` | `scripts/clean-temp.mjs` · `scripts/pre-commit-fast.mjs` · `.github/workflows/ci.yml` | `npm run check` |

---

## 2. 核心源码模块索引（全部 ≤ 800 行，新拆分子模块 ≤ 450 行）

| 文件路径 | 行数 | 用途与导出符号（精确行号） |
| :--- | :---: | :--- |
| `assets/css/01a-base-topbar.css` | 302 | 01a-base-topbar.css — 基础排版、容器与顶栏导航 |
| `assets/css/01b-catalog-cards.css` | 355 | 01b-catalog-cards.css — 目录卡片、状态徽章与页脚基础 |
| `assets/css/02-detail-legal.css` | 210 | 02-detail-legal.css — 子产品详情页与隐私/条款页 |
| `assets/css/03a-home-launcher.css` | 288 | 03a-home-launcher.css — 首页应用图标矩阵与双语说明列表 |
| `assets/css/03b-home-flagship.css` | 221 | 03b-home-flagship.css — 首页 JoshBox 旗舰主推卡片与套件标签 |
| `assets/css/04-product-landing.css` | 332 | 04-product-landing.css — 独立产品落地页、下载货架与商店徽章 |
| `assets/css/05-shell-bar.css` | 398 | 静态模块 |
| `assets/home.js` | 72 | assets/home.js — JoshLabs 门户首页双语切换、平台按钮优选与滚动显隐逻辑 |
| `assets/site-shell-bar.js` | 425 | 静态模块 |
| `assets/styles.css` | 10 | assets/styles.css — JoshLabs 全站样式薄入口（色彩总表令牌 + 分层模块） |
| `assets/theme-palette.mjs` | 288 | 00JoshLabs 全站唯一系统配色总表（Single Source of Truth） · `LIGHT_THEME_TOKENS`(L9) `DARK_THEME_TOKENS`(L184) `renderTokensCss()`(L263) |
| `assets/tj.js` | 444 | JoshLabs unified analytics dashboard · /tj (admin only) |
| `assets/tokens.css` | 318 | AUTO-GENERATED FROM assets/theme-palette.mjs — DO NOT EDIT DIRECTLY (`npm ru |
| `cabinet-x/index.html` | 199 | HTML 页面：Cabinet X — AI Kitchen Design · JoshLabs |
| `cabinet-x/privacy/index.html` | 199 | HTML 页面：Cabinet X Privacy Policy · JoshLabs |
| `cabinet-x/terms/index.html` | 284 | HTML 页面：Cabinet X Terms of Service · JoshLabs |
| `english/audio/core20.html` | 104 | HTML 页面：Core 20 生存口语 Audio |
| `english/audio/grammar.html` | 104 | HTML 页面：语法模块 Audio |
| `english/audio/levelb.html` | 104 | HTML 页面：Level B 日常行动 Audio |
| `english/audio/levelc.html` | 104 | HTML 页面：Level C 沟通观点 Audio |
| `english/audio/listening.html` | 102 | HTML 页面：听力专项 Audio |
| `english/audio/reading.html` | 102 | HTML 页面：阅读专项 Audio |
| `english/audio/speaking2.html` | 102 | HTML 页面：口语Part2独白 Audio |
| `english/audio/topics.html` | 104 | HTML 页面：话题词汇 Audio |
| `english/audio/writing.html` | 104 | HTML 页面：写作模块 Audio |
| `english/css/01-base-sidebar.css` | 274 | 01-base-sidebar.css — English +1 令牌映射（源自 assets/tokens.css）与侧栏导航 |
| `english/css/02-lesson-ladder.css` | 327 | 02-lesson-ladder.css — 课文主视图、阶梯句与语法高亮标签 |
| `english/css/03a-home-dashboard.css` | 236 | 03a-home-dashboard.css — 课程总览环形进度、九大模块卡与折叠清单 |
| `english/css/03b-responsive-modal.css` | 211 | 03b-responsive-modal.css — 移动端抽屉适配与安装引导弹窗 |
| `english/index.html` | 79 | HTML 页面：English +1 Course |
| `english/js/01-state-markdown.js` | 186 | english/js/01-state-markdown.js — 课程状态存储、主题切换与轻量 Markdown 编译器 · `b64ToUtf8()`(L2) `saveProgress()`(L39) `saveView()`(L50) `applyTheme()`(L55) `escapeHtml()`(L74) `inlineMd()`(L77) `renderHeading()`(L85) `mdToHtml()`(L92) |
| `english/js/02-views-app.js` | 396 | english/js/02-views-app.js — 侧边栏、总览仪表盘、课文详情与安装引导交互 · `renderNav()`(L14) `updateProgressBar()`(L56) `closeMobileSidebar()`(L62) `goHome()`(L67) `selectLesson()`(L76) `renderHome()`(L86) `renderLesson()`(L199) `renderMain()`(L273) |
| `english/privacy/index.html` | 130 | HTML 页面：English150 Privacy Policy · JoshLabs |
| `english/style.css` | 8 | english/style.css — English +1 样式薄入口 |
| `english/sw.js` | 16 | App shell version — bumped on deploy to trigger silent auto-update |
| `english/terms/index.html` | 134 | HTML 页面：English150 Terms of Service · JoshLabs |
| `functions/api/stats.js` | 184 | JoshLabs Pages Function: proxy admin stats for each product. · `onRequest()`(L11) `handleCabinetX()`(L56) `handleJoshlabsSupabase()`(L100) `fetchGeo()`(L142) `verifyGoogleToken()`(L164) `corsHeaders()`(L177) |
| `index.html` | 527 | HTML 页面：JoshLabs — JoshBox 一站式工具箱与实用软件工作室 |
| `jietuyi/index.html` | 164 | HTML 页面：截图译 — 截图翻译，查词并积累 · JoshLabs |
| `jietuyi/privacy/index.html` | 115 | HTML 页面：截图译 隐私政策 Privacy Policy · JoshLabs |
| `josh-load/index.html` | 204 | HTML 页面：JOSH本机资源负载 — Mac 实时硬件大屏与全球网络管控 · JoshLabs |
| `josh-load/privacy/index.html` | 92 | HTML 页面：JOSH本机资源负载 隐私政策 Privacy Policy · JoshLabs |
| `joshbox/index.html` | 220 | HTML 页面：JoshBox — 一站式极轻启动器与模块化工具箱 · JoshLabs |
| `joshbox/privacy/index.html` | 35 | HTML 页面：JoshBox 隐私政策 · JoshLabs |
| `joshmoney/index.html` | 251 | HTML 页面：JoshMoney — Free Bookkeeping for the Self-Employed · JoshLabs |
| `joshmoney/privacy/index.html` | 172 | HTML 页面：JoshMoney Privacy Policy · JoshLabs |
| `joshmoney/terms/index.html` | 137 | HTML 页面：JoshMoney Terms of Service · JoshLabs |
| `photo-porter/index.html` | 330 | HTML 页面：PhotoPorter — LAN album transfer · JoshLabs |
| `photo-porter/privacy/index.html` | 189 | HTML 页面：PhotoPorter Privacy Policy · JoshLabs |
| `scripts/check-file-sizes.mjs` | 74 | 00JoshLabs 文件行数硬门禁（scripts/check-file-sizes.mjs） · `walk()`(L36) |
| `scripts/check-hardcoded-colors.mjs` | 127 | 00JoshLabs 全站单一系统色彩总表 · 业务层零野生色值硬门禁 · `walk()`(L40) `findWildColors()`(L51) |
| `scripts/clean-temp.mjs` | 88 | 00JoshLabs 外置临时目录清理脚本（统一外置至 /Users/joshua/Desktop/APP/TEMP/00JoshLabs-TEMP/） · `getActiveWorktrees()`(L22) `removeItem()`(L41) |
| `scripts/gen-code-map.mjs` | 194 | 自动生成 docs/CODE_MAP.md（00JoshLabs 零盲搜全局代码导航地图） · `walk()`(L29) `summarizeFile()`(L40) `extractSymbols()`(L60) `scanProbeAnchors()`(L73) |
| `scripts/install-git-hooks.mjs` | 21 | 静态模块 |
| `scripts/pre-commit-fast.mjs` | 62 | 00JoshLabs 秒级提交前门禁（pre-commit-fast.mjs） |
| `scripts/seo/candidates.mjs` | 75 | Find "striking distance" keywords: queries where the site already ranks 2–15 |
| `scripts/seo/gsc-client.mjs` | 101 | Minimal Google Search Console client (no npm deps). · `PROJECT_ROOT`(L17) `SITE_URL`(L18) `loadCredentials()`(L20) `b64url()`(L36) `getAccessToken()`(L42) `searchAnalytics()`(L79) `isoDate()`(L92) `daysAgo()`(L96) |
| `scripts/seo/gsc-probe.mjs` | 20 | Quick connectivity check: prints how many rows GSC returns for the last 28 d |
| `scripts/seo/measure.mjs` | 106 | Measure current Google rankings for every watchword and append to rank-histo |
| `scripts/smoke-test.mjs` | 135 | 00JoshLabs 本地页面加载、拆解无损回归与全端底栏标配冒烟验证（smoke-test.mjs） · `collectHtml()`(L58) |
| `scripts/sync-theme-tokens.mjs` | 30 | 将唯一系统配色真源 `assets/theme-palette.mjs` 自动同步至 `assets/tokens.css`。 |
| `selah-my/index.html` | 193 | HTML 页面：Selah.my — Quiet rest · JoshLabs |
| `selah-my/privacy/index.html` | 166 | HTML 页面：Selah.my Privacy Policy · JoshLabs |
| `tj.html` | 212 | HTML 页面：使用分析 · JoshLabs |
| `unlearn-english/a-decade-apart/auth.js` | 153 | 账号登录 + 云端存档同步。复用 JoshLabs 共享 Supabase 项目 |
| `unlearn-english/a-decade-apart/content/chapter-index.js` | 100 | 章节索引：每章第一个场景的全局 sceneIndex，用来判断"要不要在这里插一张章节卡"。 |
| `unlearn-english/a-decade-apart/css/01-base-header.css` | 329 | 01-base-header.css — 十年之约色彩令牌映射（源自 assets/tokens.css）、顶栏、连续打卡与词典浮层 |
| `unlearn-english/a-decade-apart/css/02-scene-gameplay.css` | 269 | 02-scene-gameplay.css — 场景选项、心数、XP 飘字、每日目标与排行榜 |
| `unlearn-english/a-decade-apart/css/03-overlays-dialogue.css` | 352 | 03-overlays-dialogue.css — 章节转场、闪回拼词、角色/成就弹层与对话总览页 |
| `unlearn-english/a-decade-apart/dialogue.html` | 103 | HTML 页面：全部对话 · A Decade Apart |
| `unlearn-english/a-decade-apart/dialogue.js` | 407 | 对话总览页：把所有场景的台词（NPC 台词 + 玩家的正确回答）按剧情顺序摊平列出来， · `buildLines()`(L13) `freshGameState()`(L64) `loadGameState()`(L78) `saveGameState()`(L92) `queueWordForReview()`(L97) `applyZhVisibility()`(L116) `escapeHtml()`(L135) `wrapWordsHTML()`(L141) |
| `unlearn-english/a-decade-apart/index.html` | 310 | HTML 页面：十年之约 · 别学英语 |
| `unlearn-english/a-decade-apart/js/01-core-state.js` | 310 | 01-core-state.js — DOM 绑定、CEFR 词汇门槛、成就规则与存档状态机 · `computeSkillMax()`(L88) `localDateStr()`(L120) `tokenizeWords()`(L127) `computeVocabExposure()`(L134) `computeLevelProgress()`(L145) `checkAchievements()`(L203) `showAchievementToast()`(L218) `freshState()`(L237) |
| `unlearn-english/a-decade-apart/js/02-vocab-progress-ui.js` | 383 | 02-vocab-progress-ui.js — 点词查词、历史回看、每日打卡、心数恢复与排行榜 · `wrapWordsHTML()`(L7) `queueWordForReview()`(L11) `showWordPopup()`(L20) `hideWordPopup()`(L54) `attachWordLookup()`(L62) `currentScene()`(L71) `currentNode()`(L75) `buildHistory()`(L83) |
| `unlearn-english/a-decade-apart/js/03-audio-scene.js` | 330 | 03-audio-scene.js — 配音与 WebAudio 音效合成、主线场景渲染与选项判定 · `playAudio()`(L6) `getSfxCtx()`(L31) `playTone()`(L40) `playCorrectSfx()`(L54) `playWrongSfx()`(L63) `playXpSfx()`(L72) `playBonusXpSfx()`(L83) `spawnXpFloat()`(L93) |
| `unlearn-english/a-decade-apart/js/04-flashback-account.js` | 345 | 04-flashback-account.js — 闪回选择题/拼词题、结局重置、角色定制与成就墙 · `showFlashback()`(L2) `renderFlashbackChoices()`(L16) `renderFlashbackBuild()`(L51) `resolveFlashback()`(L105) `showEndScreen()`(L155) `resetGame()`(L173) `getNickname()`(L217) `renderIdentityBadge()`(L233) |
| `unlearn-english/a-decade-apart/main.js` | 100 | main.js — 十年之约薄启动入口：账号事件挂载与云端存档收敛后进入游戏 · `startGame()`(L67) `syncFromCloudThenStart()`(L81) |
| `unlearn-english/a-decade-apart/style.css` | 7 | unlearn-english/a-decade-apart/style.css — 十年之约样式薄入口 |
| `unlearn-english/a-decade-apart/sw.js` | 16 | App shell version — bumped on deploy to trigger silent auto-update |
| `unlearn-english/index.html` | 52 | HTML 页面：英语书架 · JoshLabs |
| `unlearn-english/library.css` | 173 | 静态模块 |
| `unlearn-english/a-decade-apart/content/chapter1..94.js` | 441–544 (94 文件) | 十年之约第 1–94 章静态对话节点与选项脚本 |

---

## 3. 纯静态数据白名单（豁免拆分，保持原位零回归加载）

| 文件路径 | 行数 | 白名单说明 |
| :--- | :---: | :--- |
| `english/data/lessons-data.js` | 3 | 纯静态词库 / 音频映射 / 课程数据（白名单豁免拆分） |
| `unlearn-english/a-decade-apart/content/audio-manifest.js` | 3799 | 纯静态词库 / 音频映射 / 课程数据（白名单豁免拆分） |
| `unlearn-english/a-decade-apart/content/dictionary.js` | 4292 | 纯静态词库 / 音频映射 / 课程数据（白名单豁免拆分） |
| `unlearn-english/a-decade-apart/content/word-audio-manifest.js` | 701 | 纯静态词库 / 音频映射 / 课程数据（白名单豁免拆分） |

---

## 4. 全端底栏交互锚点（`data-jl-nav-id`）与探针定位源（`data-jl-src`）

- **`data-jl-nav-id`**：`footer-version` → `assets/site-shell-bar.js`(L97) · `footer-update-ready` → `assets/site-shell-bar.js`(L100) · `footer-mobile-model` → `assets/site-shell-bar.js`(L103) · `code-probe` → `assets/site-shell-bar.js`(L107) · `mobile-model-exit` → `assets/site-shell-bar.js`(L141)
- **`data-jl-src`**：`english/index.html <- english/js/02-views-app.js` → `english/index.html`(L25) · `english/index.html <- english/js/02-views-app.js` → `english/index.html`(L46) · `index.html` → `index.html`(L26) · `index.html <- assets/css/03b-home-flagship.css` → `index.html`(L57) · `index.html <- assets/css/03a-home-launcher.css` → `index.html`(L133) · `index.html <- assets/home.js` → `index.html`(L246) · `index.html` → `index.html`(L518)

---

## 5. 防踩坑对照表

| 场景 | 正确做法 | 严禁操作 |
| :--- | :--- | :--- |
| **新增或修改颜色** | 修改 `assets/theme-palette.mjs` 后执行 `npm run sync:theme` | 严禁在业务 CSS/JS/HTML 硬编码 `#hex` / `rgb()` / `hsl()` |
| **未登录 / 访客态定位键** | 保持 `#jl-code-probe-btn[data-jl-probe-tier="muted"]` 低饱和常驻可见 | 严禁对访客态设置 `display: none` 或 `hidden` |
| **修改源码行数水位** | 单模块严控 `≤ 450` 行，入口受 `scripts/legacy-file-budgets.json` 锁死 | 严禁突破预算或回退成 >800 行巨石文件 |
| **本地缓存与临时产物** | 统一落入 `/Users/joshua/Desktop/APP/TEMP/00JoshLabs-TEMP/` | 严禁往 Git 仓库根目录堆放临时截图、日志或未忽略缓存 |
