# 00JoshLabs · 决定记录

讨论中一达成共识就当场写在这里，不要攒到收尾。每条三行：决定了什么 / 为什么 / 日期。
推翻的标「已作废 + 日期 + 新决定在哪」，不要删。

## 决定

### D-1 首页加「听到」「查到」，三个 App 的安卓下载一律链到各自的下载页（2026-10-01）
- **决定了什么**：原「My Class」磁贴改名「听到」（换成 App 图标，仍链 `class.joshlabs.app`），新增「查到」磁贴（没有网页版，直接链下载页）；
  说明区里 AskBible / 听到 / 查到 的「安卓下载」都链 `https://<桶>.joshlabs.app/download.html`（`askbible-media` / `my-class-media` / `chadao-media`），
  不链 APK 直链，也不把 APK 放进本仓。AskBible 原来链的是 `pub-….r2.dev` 直链，一并换掉。
- **为什么**：Josh「把听到、查到都放上去，并提供下载」「第一个 askbible 也提供下载」。下载页由 `~/bin/deploy_android.py` 每次发版自动更新，
  门户这边链接永远不用改；下载页上有版本号和更新说明，发给别人也用这个地址。
- **日期**：2026-10-01（已上线）

### D-2 发布只用 `node scripts/publish.mjs`，不再直接 `wrangler pages deploy .`（2026-10-01）
- **决定了什么**：发布脚本先把站点拷到临时目录（排除 `.secrets/`、`scripts/`、`docs/`、`.claude/`、`.github/`、`AGENTS.md`、`README.md` 等）再发那个目录；
  `_redirects` 末尾另有一组规则把这些路径跳回首页。
- **为什么**：wrangler 不认 `.cfignore`，直接发当前目录会把本地凭据和内部文档一起发到线上（见 OPEN-ITEMS O-1）。
  Pages 还会把旧部署里的文件保留一周、清缓存清不掉，所以要靠 `_redirects` 挡。
- **日期**：2026-10-01

### D-3 已上架 App Store 的 App，站内一律给真链接，不再写「上架中」（2026-10-01）
- **决定了什么**：Selah / Cabinet X / 截图译 三个产品页的 App Store 徽章从「上架中…」改成真链接；首页 Cabinet X、Selah、查到、
  English Game（= 别学英语）说明区加 App Store 链接，Cabinet X / 截图译 / Selah 磁贴状态点从 review 改 live。
  Cabinet X 的 Google Play 也已上架（`com.cabinetx.app`），同步改成真链接并去掉「Get notified」按钮。
  链接统一用不带地区的短格式 `https://apps.apple.com/app/id<ID>`。ID 表：
  AskBible 6771996188 · JoshMoney 6780067998 · Cabinet-X 6785025926 · Selah 6801122212 · PhotoPorter X 6805702109 ·
  PhotoPorter Desktop 6805962527 · 别学英语 6808794026 · 榴莲英语 6809924643 · 截图译 6812111067 · 查到 6815240486。
- **为什么**：Josh「我们的软件，都已经上架苹果商店了，所以都要更新里面的」。ID 来自 iTunes 查询接口
  （`https://itunes.apple.com/lookup?id=6771996190&entity=software&country=ca`，开发者账号下共 10 个），不是手抄的；以后新上架的也用这条查。
  Selah / 截图译 / 查到 / 别学英语 / 榴莲英语 的 Google Play 查过还是 404，所以那几个安卓徽章保持「上架中…」。
- **日期**：2026-10-01（本机已改，**尚未发布**，见 OPEN-ITEMS O-3）

### D-4 首页加榴莲英语；好师傅改「已上线」；Cabinet X 图标换成商店现行版（2026-10-01）
- **决定了什么**：
  1. 首页新增「榴莲英语 Durian English」磁贴（链官网 `https://durianenglish.joshlabs.app/`）和说明条目（官网 + App Store id6809924643），
     图标 `assets/icons/durian-english.png` 取自 App Store 现行图标。
  2. ~~好师傅 GoodPro：磁贴状态点 review → live，说明里去掉「内部测试版 / Internal test build」，加「网页版」链接。~~（已作废 2026-11-20，见 D-6）
     链接仍是 `https://goodpro-alpha.vercel.app`（GoodPro 项目里只找到这一个地址；App Store / Google Play 上都没查到 `app.joshlabs.goodpro`）。
  3. `assets/icons/cabinet-x.png` 换成 App Store 上的现行图标（和原来那张像素差很大，是旧版）；
     截图译、Selah 的站内图标和商店一致，好师傅的和线上网页版一致，没动。
- **为什么**：Josh「厨房设计 图译 selah 好师傅都已经上线的，所以图标与连接要更新」「榴莲英语 加上」。
  图标一律以商店 / 线上现行版为准，用像素差比对，不靠肉眼。
- **日期**：2026-10-01（本机已改，**尚未发布**，见 OPEN-ITEMS O-3）

### D-5 push 不再自动部署，只留手动触发；仓库补齐到和线上一致（2026-10-01）
- **决定了什么**：`.github/workflows/deploy.yml` 去掉 `push` 触发，只留 `workflow_dispatch`。上线只走本机 `node scripts/publish.mjs`（D-2）。
  同时把本机已上线但没提交的门户文件（首页、样式、图标、Cabinet X / Selah / JoshMoney / PhotoPorter 产品页、整个 `jietuyi/`、`cabinet-x/terms/`）一次提交并推送。
  **没提交的**：`photo-porter/download/` 下 APK 的增删改（别的会话的改动）、`docs/`（仓库公开，含 O-1 密钥细节，等密钥换完再提交）、`README.md` 里指向 docs 的那一行。
- **为什么**：仓库比线上旧一大截，原来任何一次不带 `[skip ci]` 的 push 都会用旧内容覆盖线上。Josh「你决定」。
  注意手动触发那个 workflow 仍是 `pages deploy .`（发整个仓库，不走 publish.mjs 的排除清单），平时别点。
- **日期**：2026-10-01

### D-6 暂时下架「好师傅 GoodPro」门户入口并关停其 Vercel 线上网页（2026-11-20）
- **决定了什么**：从 `00JoshLabs` 首页移除「好师傅 GoodPro」磁贴与说明卡片并重新发布 `joshlabs.app`；备份 Vercel `joshlabs/goodpro` 环境变量到 `GoodPro好师傅/web/.env.vercel-backup.local` 后，删除 Vercel `joshlabs` 团队下的 `goodpro` 项目（使 `https://goodpro-alpha.vercel.app` 下线）。本地源码目录 `GoodPro好师傅/` 保留。
- **为什么**：Josh「好师傅目前我想让它先下掉，包括网页，因为这个没有开发好，然后 Vercel 关停掉」。注：Vercel 另一团队 `joshlabsapp` 下的 `askbibleme` 因仍在承接 `askbible.joshlabs.app` 及刚刚合并的提交（且 `askbible.me` Worker 当前报 500/1101），暂未删除，待 Josh 确认。
- **日期**：2026-11-20（已上线）

### D-7 去掉底部版本戳 / 定位探针 / 1:1 手机预览，仅 Cabinet-X 保留（2026-11-29）
- **决定了什么**：除 `cabinet-x/*` 3 个页面外，其余 30 个 HTML 页面去掉 `assets/site-shell-bar.js` 挂载和 `05-shell-bar.css` 引用（`assets/styles.css`、`english/style.css`、`unlearn-english/a-decade-apart/style.css` 的 `@import` 及 `unlearn-english/index.html`、`tj.html` 的 `<link>` 一并删）；`index.html` / `english/index.html` 上只为探针服务的 `data-jl-src` 属性删掉；`site-shell-bar.js` 去掉 English 侧栏挂载分支和其他页面的探针回退路径。`npm test` 改为断言：只有 Cabinet-X 页面挂底栏，其余页面一律不得挂。
- **为什么**：JOSHUA「全面查所有的软件，都不要这个1:1 定位 版本号，只有X需要」。这条底栏的「新版就绪」只是提示点刷新，不是静默热更新，所以其余页面整条去掉不影响更新（静态页本来每次打开就是最新）。
- **日期**：2026-11-29（已上线）

### D-8 AI 友好架构与防互窜治理（2026-12-05）
- **决定了什么**：接入 `scripts/check-boundaries.mjs`（依赖方向 + 单文件 ≤800 行，规则 `scripts/boundaries.config.json`，基线 0 条），挂进 `npm run fast/check`、提交前钩子与 `scripts/publish.mjs` 开头；新增 `docs/OWNERSHIP.md`；`docs/perf/nightly` 等定时产物出库；`docs/CODE_MAP.md` 去掉行数与 `(L数字)` 行号。
- **为什么**：JOSHUA 全系统一（样板 01AskBible D-303）：AI 精准定位、并行会话不互窜、工作区干净；生成文件写行数会让每次编辑都出改动引发冲突。
- **日期**：2026-12-05

### D-9 潮读 TeoRead TTS 介绍页放 joshlabs.app，只用中性样音（2026-12-11）
- **决定了什么**：新增 `/teoread/`（开源潮州话语音合成模型介绍 + 6 句试听 + 首页磁贴与说明卡）。试听只用中性日常句（男女声各 3 句，`teoread/audio/*.m4a`，64k AAC），不用经文 / 讲道 / 「教会」类句子；路线图最后一项写「长篇朗读与讲演配音」；页面不写训练数据来源、时长、朗读者。
- **为什么**：§1 红线（joshlabs.app 零信仰字样）；协调方按 JOSHUA 方向选 A（中性样音 + 改写路线图）。
- **日期**：2026-12-11

### D-10 官网首页改版：白底极简 + 手机桌面式 App 图标网格（2026-12-11）
- **决定了什么**：首页按样稿 A（白底、大留白、窄版心）重做，产品区改成手机桌面那样的圆角 App 图标 + 一行名字（电脑 6 列 / 平板 5 列 / 手机 4 列），点图标进产品页，不放描述。JoshBox 只在顶部一张浅色描边主推卡里出现，下载按钮直链最新包 `JoshBox-0.3.2.dmg`，主页不写版本号。去掉深色霓虹旗舰卡（`03b-home-flagship.css` 与 30 个 `--jb-*` 令牌删除）、套件标签条和底部说明卡，每款产品只出现一次。首页图标全部改用 192px WebP（每张 1–6KB）。圆角 / 字体 / 版心 / 新增 `--radius-pill`、`--gutter` 并入令牌真源 `assets/theme-palette.mjs`。好师傅入口按 D-6 继续下线（外链 404）。
- **为什么**：JOSHUA 要「清爽专业」，三份样稿里选 A，并指定产品「一个一个，像 App 一样排放」；首页原 1170KB 超客户页 500KB 标准（O-8）。
- **日期**：2026-12-11

### D-11 /english/ 字体改自托管，不再外链 Google Fonts（2026-12-11）
- **决定了什么**：`english/index.html` 去掉 `fonts.googleapis.com` / `fonts.gstatic.com`，改用 `english/fonts/fonts.css` + 8 个 woff2（Fraunces、IBM Plex Sans、JetBrains Mono、Nunito 同款，latin 与 latin-ext 子集，`font-display: swap`）。不加 `<link rel="preload">`：门禁的本地服务器是 `no-store`，预加载的字体会被重复下载、重复计入首屏体积（实测 312KB 超 230 上限）；`fonts.css` 在 head 里加载，字体照样很早被发现。`english/audio/*.html` 几个子页仍外链 Google Fonts（不在门禁里），以后动它们时一并改。
- **为什么**：O-11，外链字体让 `/english/` 超速卡住整站发布；JOSHUA 经协调方选 A「自托管同款字体子集，保持外观，不改系统字体，不用 PERF_GATE_SKIP」。
- **日期**：2026-12-11

## 已作废

