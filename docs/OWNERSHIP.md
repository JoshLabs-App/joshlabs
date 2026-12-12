# 00JoshLabs 目录归属与并行守则

动代码前先读本文件。门禁：`node scripts/check-boundaries.mjs`（规则在 `scripts/boundaries.config.json`，基线必须保持 0 条）。

## 目录 → 功能线

| 目录 / 文件 | 功能线 | 说明 |
| :--- | :--- | :--- |
| `index.html` · `assets/` | 门户首页与公共层 | 全站令牌 `assets/theme-palette.mjs` → `assets/tokens.css`（生成，不手改） |
| `cabinet-x/` `jietuyi/` `josh-load/` `joshbox/` `joshmoney/` `photo-porter/` `selah-my/` `teoread/` | 各产品子站 | 落地页、隐私、条款；只引 `assets/` 公共层 |
| `english/` | English +1 课程 | 自成一体，不引其它子产品 |
| `unlearn-english/` | 十年之约剧情游戏 | `content/` 为数据（章节、词库、音频清单） |
| `tj.html` · `assets/tj.js` · `functions/api/` | 统计后台 + Pages Functions | Worker 不引前端 |
| `scripts/` | 门禁、生成、发布工具 | 发布脚本 `scripts/publish.mjs` 仅本机（不进库） |
| `docs/` | 文档 | `CODE_MAP.md` 生成（不写行数）；`docs/perf/nightly` 定时产物不进库 |

## 依赖方向

`functions/` ✗→ 前端/脚本；`assets/` ✗→ 子产品/脚本/Worker；`english/` 与 `unlearn-english/` 互不引用，也不引脚本/Worker。单文件 ≤800 行（纯数据白名单见配置 `skip`）。

## 并行守则

1. 一个会话只改一条功能线；跨线改动先在 DECISIONS 写明。
2. 重叠改动用 worktree（`.worktrees/` → `APP/TEMP/00JoshLabs-TEMP`）。
3. 只提交自己的路径：`git commit -m "…" -- <路径>`；不还原、不暂存别人的文件。
4. 生成文件（`docs/CODE_MAP.md`、`assets/tokens.css`）只用脚本刷新，不手改。
5. 不准把新违规写进基线来过门禁。
