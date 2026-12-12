# 00JoshLabs · 交接文档

写给一个完全没看过之前对话的新线程：它只会读这个文件。
阶段任务完成、要换线程时更新（可以直接用 `/handoff` 命令）。

## 当前状态

- 2026-12-11 官网首页改版上线（D-10）：白底极简 + JoshBox 主推卡 + App 图标网格，首页图标改 WebP，首屏从 1170KB 降到约 80KB；`--jb-*` 深色旗舰令牌与 `03b-home-flagship.css` 已删，圆角 / 字体 / 版心令牌并入 `assets/theme-palette.mjs`。只给首页用的原 PNG 图标移到 `~/素材备份待移/00JoshLabs/assets-icons-png-20261211/`。`/english/` 字体改自托管（D-11），整站速度门禁全过。O-9、O-10 已随 JoshBox 0.3.3 发布关闭（首页与 /joshbox/ 下载链指向 0.3.3，软件源已无好师傅）。
- 2026-12-11 新增 `/teoread/` 潮读 TeoRead TTS 开源模型介绍页（试听 6 句中性样音，首页磁贴 + 说明卡），见 D-9；换样音只用中性句，重新转 64k m4a 放 `teoread/audio/`。
- 2026-12-05 已接入边界门禁 `check-boundaries`（基线 0）与 `docs/OWNERSHIP.md`，见 D-8；动代码前先读 OWNERSHIP。

已完成 `00JoshLabs` 全仓工程治理看齐、>800 行巨石文件无损拆解及阶段 3 反方审查独立实机验收 `PASS`（本地干净提交至 `HEAD`，未推送线上部署）：

1. **在途业务改动保护**：完整保留首页 `AI 内参实验室 / AI Insider Lab` 全链路入口与 `assets/icons/ai-insider-lab.png`。
2. **外置缓存与自动代码地图门禁**：
   - 建立 `/Users/joshua/Desktop/APP/TEMP/00JoshLabs-TEMP` 外置缓存目录，`tmp` 与 `.cache` 软链指向外置区；`npm run clean:temp` 自动安全清扫过期项。
   - `scripts/gen-code-map.mjs` 自动扫描生成 `docs/CODE_MAP.md`（`npm run map` / `npm run map:check`），接入 `.git/hooks/pre-commit`（`npm install` 自动安装）与 `.github/workflows/ci.yml`。
3. **单一系统色彩总表 + 零野生色值门禁 + 暗色 OS `color-scheme` 防护**：
   - `assets/theme-palette.mjs` 成对维护浅色（163 项）与深色（71 项）令牌，`npm run sync:theme` 生成零特异性 `:where(...)` `assets/tokens.css`，并为 `[data-theme="light"]` / `[data-theme="dark"]` 显式对齐 `color-scheme: light` / `dark`，杜绝暗色系统下浅色页 `<button>` 继承浏览器白字导致白底白字（WCAG 对比度实测 `15.26:1`）。
   - `scripts/check-hardcoded-colors.mjs` 对全部新建/拆分模块实行野生色值 `0` 容忍；历史未动子页由 `scripts/legacy-color-budgets.json` 冻结水位线约束（只减不增）。
4. **底栏三件套（2026-11-29 起只剩 Cabinet-X 3 页挂载，见 D-7；以下为原始描述）**：
   - `assets/site-shell-bar.js` + `assets/css/05-shell-bar.css` + `web-version.json`：常驻轻量版本号戳（`v2026.11.24`）+ 后台静默探活、`Alt+Shift+C` 准星源码定位探针（管理员态醒目；访客态 `data-jl-probe-tier="muted"` 低饱和常驻可见，绝不隐藏）、桌面端一键切换 `390×844` 1:1 手机预览模型（`Esc` 0ms 切回并还原滚动位置）。
5. **5 个 >800 行巨石源码无损拆解（全仓源码 ≤800 行，新拆分子模块 ≤450 行）**：
   - `index.html`：816 → 527 行（抽离 `assets/home.js`、`assets/css/03b-home-flagship.css`）
   - `assets/styles.css`：1549 → 10 行薄入口（拆分 `assets/css/01a..05-*.css` 共 7 个分层子模块）
   - `english/index.html`：1715 → 79 行（拆分 `english/style.css`、`english/css/01..03b-*.css`、`english/js/01..02-*.js`；纯静态课表 `english/data/lessons-data.js` 白名单登记）
   - `unlearn-english/a-decade-apart/style.css`：945 → 7 行薄入口（拆分 `css/01..03-*.css`）
   - `unlearn-english/a-decade-apart/main.js`：1459 → 100 行薄入口（拆分 `js/01..04-*.js`；`dictionary.js` / `audio-manifest.js` / `word-audio-manifest.js` 纯数据白名单零回归保留）

### 一键验证命令

```bash
npm run map          # 刷新 docs/CODE_MAP.md
npm run check        # 运行配色同步 + 零野生色值 + 行数预算 + 代码地图同步 + 33页HTTP冒烟
npm run clean:temp   # 安全清理外置缓存过期项
```

## 关键决定

见 `docs/ARCHITECTURE.md` 与 `docs/CODE_MAP.md`。

## 下一步

1. 阶段 3 独立反方审查已全部 `PASS`，待负责人拍板需要上线时再运行 `node scripts/publish.mjs`。
2. 后续迭代历史子页（如 `english/audio/*.html`、`tj.html`）时，顺手将其硬编码色值收编至 `assets/theme-palette.mjs` 并运行 `node scripts/check-hardcoded-colors.mjs --update-budgets` 收紧冻结水位线。

## 别踩的坑

- **严禁直接手改 `assets/tokens.css` 或 `docs/CODE_MAP.md`**：必须改 `assets/theme-palette.mjs` 后跑 `npm run sync:theme`，以及源码变动后跑 `npm run map`。
- **`tokens.css` 必须保持 `:where(:root)` 零特异性且对齐 `color-scheme`**：否则系统暗色模式下会覆盖子应用语义色或导致原生 `<button>` 继承白字。
- **底栏只给 Cabinet-X**：其余页面不得再挂 `site-shell-bar.js` / `05-shell-bar.css`（`npm test` 会拦）。Cabinet-X 内**访客态定位键严禁隐藏**：`#jl-code-probe-btn[data-jl-probe-tier="muted"]` 必须保持低饱和常驻可见，禁止写 `display: none` 或 `hidden`。

更新于 2026-11-24

- 每晚速度体检（2026-12-04）：`scripts/speed-check.mjs`（公用 `~/bin/speed-lib.mjs`）由 `~/bin/speed-nightly.mjs` 每晚 02:30 调用，结果在 `docs/perf/nightly/`。
- 发布前速度 / 版面门禁（2026-12-08）：`scripts/publish.mjs`（本机专用、不进库）在 rsync 出 stage 后跑 `scripts/perf-gate.mjs --web-dir=<stage>`（公用 `~/bin/perf-gate-lib.mjs`），超速或横向溢出就不发；上限在 `scripts/perf-budgets.json`，水位线只降不升，调高要有 JOSHUA 原话。首页和 `/joshbox/` 是存量超标（O-8）。
