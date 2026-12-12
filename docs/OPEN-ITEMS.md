# 00JoshLabs · 待办 / 待 Josh 决定

每条写清三件事：现状 / 影响 / 需要 Josh 决定什么（给推荐选项）。
做完的移到「已关闭」，注明日期，不要直接删。

## 待决

### O-11 /english/ 速度门禁不过，卡住整站发布（2026-12-11 立）
- **现状**：首页改版（D-10，提交 ef606e2）发布时，`scripts/perf-gate.mjs` 首页通过（49KB），但 `/english/` 连续两次超速：电脑整页加载 1681ms、1444ms（上限 750），手机 1588ms（上限 1200）。本次提交对 `english/` 零改动；慢在它从 Google Fonts 拉的 3 套字体（Fraunces 66KB、IBM Plex Sans 40KB、JetBrains Mono 31KB）。
- **影响**：门禁是整站一起量，`/english/` 不过，首页新版就发不上线。
- **需要 Josh 决定什么**：推荐 A——授权改 `/english/`：字体改成自托管 WebFont 子集 + `font-display:swap`，或直接用系统字体，修好后整站一起发。B——按门禁流程放宽 `/english/` 的上限（要 JOSHUA 原话）。C——本次用 `PERF_GATE_SKIP` 跳过一次（这个开关规范上只给紧急修线上故障用，不推荐）。

### O-9 JoshBox 介绍页下载链接仍指向 0.3.0（2026-12-11 立）
- **现状**：`joshbox/catalog.json` 的最新版本是 0.3.2，`joshbox/download/` 里也有 `JoshBox-0.3.2.dmg`；首页已改成直链 0.3.2，但 `/joshbox/` 介绍页的 macOS 下载按钮还是 `JoshBox-0.3.0.dmg`（首页改版这次按要求不动子站）。
- **影响**：从介绍页下载的人拿到旧版，装好后要再自动更新一次。
- **需要 Josh 决定什么**：无产品取舍，推荐下次动 `/joshbox/` 时把链接改成 0.3.2（或改成不带版本号的固定文件名，以后换包不用改页面），顺手清掉 `download/` 里的 0.2.0 / 0.3.0 / 0.3.1 旧包。

### O-10 JoshBox 软件源里好师傅链接 404（2026-12-11 立）
- **现状**：`joshbox/apps-mac.json` 的 `jl-goodpro` 还指向 `https://goodpro-alpha.vercel.app`，现在返回 404；D-6 已决定好师傅入口下线，首页这次已去掉。
- **影响**：JoshBox 里点好师傅会打开 404 页。
- **需要 Josh 决定什么**：推荐从 `apps-mac.json` 删掉这一条（等好师傅正式上线再加回来）。

### O-8 JoshBox 介绍页首屏超过客户页 500KB 标准（存量超标，2026-12-08 立；首页部分已于 2026-12-11 修好，见 D-10）
- **现状**：2026-12-08 接入发布前速度 / 版面门禁（`scripts/perf-gate.mjs`，规范 `APP/skills/joshlabs-dev/references/perf-gate.md`）时实测：首页 `/` 首屏 1111KB（`assets/icons/*.png` 五张图标各 150–260KB），`/joshbox/` 666KB（`joshbox/preview-main.jpg` 468KB + 图标 180KB）。两页已在 `scripts/perf-budgets.json` 标「存量超标: O-8」，只卡水位线（不许再变重），不卡标准。时间都在标准内。
- **影响**：手机 4G 首屏多下 0.6MB；也违反「图片一律 WebP」规则。
- **需要 Josh 决定**：无产品取舍，代理接着做——图标转 WebP 按显示尺寸出图（预计每张 <20KB）、预览图转 WebP ≤300KB，修完删掉两页的 `存量超标` 字段并 `--tighten`。

### ~~O-5~~ 使用分析页 /tj 上线前需要在 Cloudflare 设置两个环境变量（关闭于 2026-10-30）
已在 2026-10-30 完成 Google OAuth 改造并部署。见 O-6。

### ~~O-6~~ /tj 分析页 Google 登录上线 + 旧变量已清理（关闭于 2026-10-30）
- Google OAuth 改造完成，`JL_ADMIN_KEY` 已从 Cloudflare Pages `joshlabs2026` 删除。
- 现有变量：`GOOGLE_CLIENT_ID`（文本）、`SW_ADMIN_KEY`（密钥）。
- OAuth 同意屏幕仍为"测试"状态，只有 `josh.zeng.ca@gmail.com` 可用，自用够，需开放再改。

### ~~O-7~~ /tj 分析页接入所有 JoshLabs 产品（关闭于 2026-10-30）
- **已完成**：
  - Cabinet-X tab 代码已写好并部署（`da66300`）。
  - 听到 / AskBible / JoshMoney 三个 tab 代码已写好并推送（`d5eed61`）。
  - SQL migration：`05JoshMoney/supabase/migrations/021_joshlabs_tj_stats.sql`
    创建了 `my_class_tj_stats_srv` / `askbible_tj_stats_srv` / `joshmoney_tj_stats_srv`
    三个函数（听到 / AskBible / JoshMoney 共用同一 Supabase 项目 `tgobadhdylarhssudplc`）。

- **JOSHUA 还需做以下两步后才能生效**：

  **步骤 1 — 跑 SQL migration（只需跑一次）**
  ```
  cd ~/Desktop/APP/05JoshMoney && ~/bin/db_migrate.sh 021_joshlabs_tj_stats.sql
  ```
  这会在 `tgobadhdylarhssudplc.supabase.co` 数据库建三个 stats 函数。
  （Cabinet-X 的 `cx_admin_stats_srv` 早已存在，不需要重新跑）

  **步骤 2 — 在 Cloudflare Pages 加两组 Secret**
  去 [Cloudflare Pages → joshlabs2026 → Settings → 变量和秘密](https://dash.cloudflare.com/652050e08d4a384c7cbe975ea02fb52c/pages/view/joshlabs2026/settings/environment-variables)：

  a) 加 Secret: 名称 `CX_SUPABASE_SERVICE_KEY`
     值：从 `07Cabinet-X/apps/web/.dev.vars` 里的 `SUPABASE_SERVICE_ROLE_KEY=...` 这行复制
     （Cabinet-X 专用，Supabase 项目 `copbrwcrdxvxjvpnyavo`）

  b) 加 Secret: 名称 `JOSHLABS_SUPABASE_URL`
     值：`https://tgobadhdylarhssudplc.supabase.co`
     （可以是纯文本变量，不必是 Secret）

  c) 加 Secret: 名称 `JOSHLABS_SUPABASE_SERVICE_KEY`
     值：去 [Supabase 控制台 → tgobadhdylarhssudplc → Settings → API](https://supabase.com/dashboard/project/tgobadhdylarhssudplc/settings/api)
     复制 `service_role` 那个 key（`eyJ…` 开头的长串）

  加完后 Cloudflare Pages 会自动重新部署。

## 已关闭

### O-4 好师傅的链接还是 vercel 临时地址（关闭于 2026-11-20）
- 按 D-6 处理：Josh 决定因好师傅尚未开发完成，先将门户入口及 Vercel 线上网页（`goodpro-alpha.vercel.app`）一并下线。

### O-3 首页 / 产品页的上架更新发布（关闭于 2026-10-01）
- D-3、D-4 的改动已用 `node scripts/publish.mjs` 发布上线并核对；截图译的首页说明条目也已补上（Josh「1发布 3补」）。
- 改动已随 D-5 一起提交。

### O-2 仓库和线上不一致（关闭于 2026-10-01）
- 按 D-5 处理：自动部署关掉、门户文件补提交并推送。遗留：`photo-porter/download/` 的 APK 改动和 `docs/` 仍未提交（原因见 D-5），
  `docs/` 等 O-1 密钥换完再提交。

### O-1 Google 服务账号密钥曾公开在线上（关闭于 2026-10-01）
- 泄露的旧密钥（ID `2ecac331…`）已由 Josh 用 `gcloud` 删除，新密钥（ID `64e12009…`）已换到四处：
  `00JoshLabs/.secrets/`、`02JoshKitchen/.secrets/`、GitHub `JoshLabs-App/joshlabs` 与 `JoshLabs-App/joshkitchen` 的 Secret `GSC_SERVICE_ACCOUNT_JSON`。
- 核对：服务账号下只剩新密钥；`node scripts/seo/gsc-probe.mjs` 用新密钥能读 `sc-domain:joshlabs.app`。
- 旧部署地址上残留的那份文件已是废密钥，没再删旧部署。发布脚本的排除清单和 `_redirects` 拦截保留（D-2）。
