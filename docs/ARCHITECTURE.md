# 00JoshLabs 架构与模块边界契约（≤ 60 行）

1. **纯静态零构建底座**：全站保持原生 HTML / CSS / JS 直出，不引入打包器或第三方前端框架；所有工程门禁基于 Node 标准库毫秒级运行。
2. **外置临时目录**：所有本地缓存、预览与构建暂存统一落入 `/Users/joshua/Desktop/APP/TEMP/00JoshLabs-TEMP/`（仓内仅挂 gitignore 软链 `tmp` 与 `.cache`，`npm run clean:temp` 自动清理过期项）。
3. **单一系统色彩真源**：`assets/theme-palette.mjs` 为全站唯一配色定义源，运行 `npm run sync:theme` 自动生成 `assets/tokens.css`（浅/深色双主题）；新增/拆分源码野生色值 0 容忍，历史未改子页由 `scripts/legacy-color-budgets.json` 锁死只减不增。
4. **Cabinet-X 专用底栏三件套**（2026-11-29 起其余页面已去掉，见 DECISIONS D-7）：`assets/site-shell-bar.js` + `assets/css/05-shell-bar.css` 提供常驻版本号戳（静默巡检 `/web-version.json`）、`Alt+Shift+C` 准星源码定位探针（访客态 `data-jl-probe-tier="muted"` 低饱和常驻可见，严禁 `display:none`）与桌面端 `390×844` 1:1 手机预览模型。
5. **单向无环模块拆分契约（单模块 ≤ 450 行，入口 ≤ 800 行）**：
   - **门户全局样式**：`assets/styles.css`（薄入口）→ `tokens.css` + `assets/css/01..05-*.css`；首页脚本独立为 `assets/home.js`。
   - **English +1 课程**：`english/index.html` → 静态课表 `english/data/lessons-data.js`（纯数据白名单）+ `english/style.css`（`english/css/01..03-*.css`）+ `english/js/01-state-markdown.js` → `english/js/02-views-app.js`。
   - **十年之约（Unlearn English）**：`unlearn-english/a-decade-apart/style.css` → `css/01..03-*.css`；引擎按单向依赖 `js/01-core-state.js` → `js/02-vocab-progress-ui.js` → `js/03-audio-scene.js` → `js/04-flashback-account.js` → `main.js`（薄启动入口），静态词典/音频清单（`content/dictionary.js`、`content/audio-manifest.js`）列入纯数据白名单。
