# JoshLabs 门户 — AI 交接开发文档

> 完成交付统一遵循 `/Users/joshua/Desktop/APP/AGENTS.md`「完整交付」：修好、验收通过、按已有授权发布并复验后才算完成；必要配套工作持续推进，不等 DD。历史条款与当前授权冲突时以当前授权为准；纯文档无需部署。

> **后续 AI：先读本文件，再动手；动代码前读 `docs/OWNERSHIP.md`（目录归属与并行守则）。**  
> 产品站：https://joshlabs.app  
> 本仓库是**静态门户**，不是各 App 的源码仓。

---

## 1. 一句话

`joshlabs.app` = Cloudflare Pages 上的静态站点：**首屏主推 `JoshBox` 一站式启动器（macOS `.dmg` / Windows `.exe` + 在线软件源 `joshbox/catalog.json`、`apps-mac.json`、`apps-win.json`）** + 旗下全部非信仰工具软件的独立子站、隐私页与单独安装包。

> **⚠️ 2026-11-20 硬性安全红线（物理切割）**：
> 为防止 `joshlabs.app`（及 `JoshBox` 在线模块源）被中国防火墙连坐封杀，**所有信仰类产品（AskBible、听到、查到、TovCore、守望、圣经游戏）已全线剥离至 `askbible.me` / `tovcore.com` / `shouwang.org` 体系**。
> **严禁**在 `joshlabs.app` 任何 HTML/CSS/JS/图标/跳转或 `*.joshlabs.app` DNS/R2/Worker 子域中添加任何信仰类产品链接、字样或二级域名；两边保持 100% 零互链、零子域共用。`Selah.my` 留在 `joshlabs.app`，定位严格保持纯自然白噪音与专注休息计时工具。

无构建步骤（无 Vite/Next）。改 HTML/CSS/JS → 本地预览 → 按已有授权使用下述正式发布脚本。

---

## 2. 启动指令（给其它 AI）

1. 读本文件全文。
2. 遵守 JoshLabs Dev：`/Users/joshua/Desktop/APP/skills/joshlabs-dev/SKILL.md` → `references/core-dev-principles.md`。
3. 持续完成实现和验收；按当前任务及已有授权提交、推送和发布，已有授权不重复询问。
4. 动 My Class → 去 **`../03听到`**，它已是独立站（`class.joshlabs.app`），**与本仓无关**；本仓只保留老地址跳转。
5. 动门户文案/图标/产品页 → 改本仓对应路径，复用 `assets/styles.css` 与现有 page-hero 骨架。

---

## 3. 硬边界（不要做什么）

| 禁止 | 原因 |
|------|------|
| 无发布授权时直接上线 | 先完成验证与发布准备，仅询问缺失授权；已有授权不重复问 |
| 重建 `my-class/` 目录 | 已于 2026-09-08 独立出去；目录一旦存在，静态文件优先于 `_redirects`，老地址跳转会失效 |
| 新建框架、打包器、组件库 | 保持纯静态 |
| 改 AskBible 产品本体 | 首页只链到 `https://askbible.me` |
| 把 `scripts/` 当线上依赖 | 已被 `.gitignore` / `.cfignore` 排除 |

---

## 4. 仓库与线上

| 项 | 值 |
|----|-----|
| 本地路径 | `/Users/joshua/Desktop/APP/00JoshLabs` |
| Git remote | `https://github.com/askbibleme/joshlabs.git` |
| 默认分支 | `main` |
| 线上域名 | `https://joshlabs.app` |
| CF Account ID | `652050e08d4a384c7cbe975ea02fb52c` |
| CF Pages 项目名 | `joshlabs2026` |
| 联系邮箱 | `josh.zeng.ca@gmail.com` |

### 发布方式（只用脚本）

**不要直接 `wrangler pages deploy .`**——wrangler 不认 `.cfignore`，会把 `.secrets/`、`scripts/`、`docs/` 一起发到线上
（原因见 `docs/DECISIONS.md` D-2）。正式发布一律：

```bash
# 在本仓（需已 npx wrangler login）
node scripts/publish.mjs
```

脚本会先把要上线的文件拷到临时目录（排除清单在脚本开头 `EXCLUDES`），再发布那个目录。**不要指望 git push 自动上线**：
`.github/workflows/deploy.yml` 自 2026-10-01 起只留手动触发（`workflow_dispatch`），push `main` 不再自动部署；push 只是备份，不等于已上线。

---

## 5. 目录地图

```
00JoshLabs/
├── AGENTS.md                 ← 本交接文档（AI 入口）
├── index.html                ← 首页目录（双语 EN/中文）
├── assets/
│   ├── styles.css            ← 全站共享样式
│   └── icons/                ← 各 App 图标 + joshlabs.*
├── site.webmanifest
├── _redirects                ← Cloudflare Pages 路由（含 My Class SPA）
├── 启动本地预览.command        ← python http.server :8080/8081
├── joshmoney/                ← 产品页 + privacy/ + terms/
├── cabinet-x/                ← 产品页 + privacy/
├── selah-my/                 ← 产品页 + privacy/
├── photo-porter/             ← 产品页 + privacy/ + download/*.apk
├── scripts/                  ← 本地工具（gitignored）：publish.mjs, porkbun_dns_setup.py
└── .github/workflows/deploy.yml
```

### 首页结构（`index.html`，2026-12-11 改版，见 DECISIONS D-10）

白底极简：顶部标题 → JoshBox 主推卡（下载 macOS / Windows，直链最新包，不写版本号）→「全部产品」App 图标网格（圆角图标 + 一行名字，电脑 6 列 / 手机 4 列，样式在 `assets/css/03a-home-launcher.css`）。每款产品只出现一次；图标用 `assets/icons/*.webp`（192px）。

| data-app | 链向 |
|----------|------|
| josh-load | `/josh-load/` |
| photo-porter | `/photo-porter/` |
| joshmoney | `/joshmoney/` |
| cabinet-x | `/cabinet-x/` |
| jietuyi | `/jietuyi/` |
| ai-insider-lab | 外链 `https://ai.joshlabs.app/` |
| durian-english | 外链 `https://durianenglish.joshlabs.app/` |
| unlearn-english | 外链 `https://unlearn.joshlabs.app/` |
| english | `/english/` |
| selah-my | `/selah-my/` |
| teoread | `/teoread/`（样音只许中性句，见 DECISIONS D-9） |

加新产品：图标转 192px WebP 放 `assets/icons/`，在网格里加一个 `<li>`；JoshBox 换包时改主推卡里的 `.dmg` 链接。

双语：元素上 `data-en` / `data-zh`，`localStorage` key `joshlabs-lang`。

产品子页共享：`topbar` + `page-hero` + `../assets/styles.css`。新增产品页时复制现有页骨架，不要另起一套视觉系统。

---

## 6. My Class（已独立，门户只剩跳转）

**2026-09-08 起 My Class 不再是门户的一部分。**

| | |
|--|--|
| 仓库 = 真源 | `/Users/joshua/Desktop/APP/03MyClass`（独立 git 仓库 `JoshLabs-App/my-class`） |
| 线上 | `https://class.joshlabs.app`（Cloudflare Pages 项目 `my-class`） |
| 门户这边留什么 | 首页磁贴外链 + 根 `_redirects` 里的老地址跳转，**没有 `my-class/` 目录** |

根 `_redirects` 里的四条：

```
/my-class            https://class.joshlabs.app/          302
/my-class/           https://class.joshlabs.app/          302
/my-class/index.html https://class.joshlabs.app/          302
/my-class/*          https://class.joshlabs.app/:splat    302
```

⚠️ **不要重建 `my-class/` 目录**。Cloudflare Pages 里静态文件优先于 `_redirects`，
目录一存在，老地址就会命中旧文件、跳转失效。

跳转先用 302，新站跑稳后可改 301（301 会被浏览器长期缓存，回滚困难）。

改 My Class 本身一律去 `03MyClass`，那边有自己的 `npm run build` / `npm run publish`。

---

## 7. PhotoPorter（门户职责）

门户只负责：**介绍页、隐私页、sideload APK**。

| 项 | 说明 |
|----|------|
| 介绍 | `/photo-porter/` |
| 隐私 | `/photo-porter/privacy/` |
| 完整功能 APK | `/photo-porter/download/PhotoPorter-1.0.4.apk`（以目录内最新为准） |
| 说明 | `photo-porter/download/README.txt` |
| Play | `app.joshlabs.phonexfer` |
| iPhone | App Store id `6805702109` |
| Mac | App Store id `6805962527` |

Play 版权限更少；sideload APK 含 foreground transfer + 可选 ACK 后自动删除。换包时：放入 `download/`、改首页与产品页链接、更新 `README.txt` 版本号。

App 源码不在本仓（见本机 `手机传输` / PhotoPorter 工程）。

---

## 8. 本地预览

```bash
# 方式 A
open ./启动本地预览.command
# 方式 B
python3 -m http.server 8080
# 然后打开 http://localhost:8080
```

My Class 开发预览优先在 `03MyClass`：`npm run dev`。

---

## 9. 交接时工作区状态（2026-08-27）

**务必先跑 `git status`。** 交接时大致情况：

- **已推远程 / 已 commit 的 HEAD**：约 `e758914` — PhotoPorter **1.0.3** APK 等。
- **工作区有大量未提交改动**（勿假设等于线上），常见包括：
  - `index.html`、`assets/styles.css`、Cabinet X 图标
  - `joshmoney/` 文案页
  - `photo-porter/` → 链到 **1.0.4** APK（未跟踪的 `PhotoPorter-1.0.4.apk`）
  - 未跟踪：`selah-my/`、`assets/icons/selah.png`、根 `_redirects`
  - `my-class/` 目录已于 2026-09-08 **整个删除**（My Class 独立到 class.joshlabs.app）；根 `_redirects` 改为老地址 302 跳转
- 产品页 eyebrow 可能仍写 `v1.0.3`，下载链已是 `1.0.4` — 改文案时对齐版本。

上线前：确认要发布的是**工作区当前文件**还是**干净 commit**；`wrangler pages deploy .` 会部署**磁盘上的当前目录**（含未 commit 文件）。

---

## 10. 常见任务怎么做

| 任务 | 做法 |
|------|------|
| 改首页简介/磁贴/双语 | 改 `index.html`（+ 必要时 `assets/styles.css`） |
| 改某 App 商店链/隐私文案 | 改对应 `*/index.html` 或 `*/privacy/` |
| 更新 My Class 功能或讲道数据 | 在 `03MyClass` 改 → `npm run deploy` 或 `publish` |
| 换 PhotoPorter APK | 放 `photo-porter/download/`，改链接与 README |
| 加新 App 入口 | 复制现有产品页骨架 + 首页磁贴 + `assets/icons/` 图标；状态用 `data-status` |
| 上线 | 用户明确要求后 `node scripts/publish.mjs`（见 §4） |
| 备份到 GitHub | 用户要求 commit/push 时再做 |

---

## 11. 关联工程（不要搞混）

| 产品 | 真源工程（约） | 门户角色 |
|------|----------------|----------|
| AskBible | `01AskBible` / `01AskBible3` | 外链 |
| JoshMoney | `05JoshMoney` | 介绍 + 隐私 + 条款 |
| Cabinet X | `06Cabinet-X` | 介绍 + 隐私 |
| Selah | `02selah.my`（原生 `apps/selah-ios`） | 介绍 + 隐私 |
| My Class | `03MyClass` | **完整托管** Web App |
| PhotoPorter | `手机传输` 等 | 介绍 + 隐私 + APK |

跨项目记忆（人读，非代码真源）：`/Users/joshua/Documents/Cursor-Memory/项目/00JoshLabs.md`

---

## 12. 自检清单（改完再交）

- [ ] 只动了请求范围内的文件  
- [ ] My Class 改动是否应回 `03MyClass`？  
- [ ] 本地 `python3 -m http.server` 打开相关路径可看  
- [ ] 已按授权完成提交、发布和线上复验；缺授权时已备齐可审阅结果
- [ ] 版本号、APK 文件名、商店链接一致  

---

*文档生成：2026-08-27。若与用户最新口头指令冲突，以用户指令为准。*
