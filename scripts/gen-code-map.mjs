#!/usr/bin/env node
/**
 * 自动生成 docs/CODE_MAP.md（00JoshLabs 零盲搜全局代码导航地图）
 * 用法：
 *   npm run map        # 扫描当前源码刷新 docs/CODE_MAP.md
 *   npm run map:check  # 校验 docs/CODE_MAP.md 是否与最新代码 100% 同步
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const budgetCfg = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'legacy-file-budgets.json'), 'utf8'));
const pureDataSet = new Set(budgetCfg.pureDataWhitelist || []);

const SKIP_DIRS = new Set([
  '.git',
  '.github',
  '.claude',
  '.cursor',
  '.agents',
  '.secrets',
  '.venv-porkbun',
  'node_modules',
  '.cache',
  'tmp',
  '.worktrees',
]);

function walk(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(ent.name)) continue;
    if (dir === root && ent.name === 'data') continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, out);
    else if (/\.(?:html|css|js|mjs|py)$/i.test(ent.name)) out.push(full);
  }
  return out;
}

function summarizeFile(rel, lines) {
  for (let i = 0; i < Math.min(8, lines.length); i++) {
    const l = lines[i].trim();
    const m1 = l.match(/^\/\*\s*=*\s*(.+?)\s*=*\s*\*\/$/);
    if (m1 && !m1[1].startsWith('=')) return m1[1].slice(0, 76);
    const mDoc = l.match(/^\*\s+([^@/*].+)$/);
    if (mDoc) return mDoc[1].trim().slice(0, 76);
    const m2 = l.match(/^\/\/\s*(.+)$/);
    if (m2 && !m2[1].startsWith('#!')) return m2[1].slice(0, 76);
    const m3 = l.match(/^<title>([^<]+)<\/title>/i);
    if (m3) return `HTML 页面：${m3[1].trim()}`;
  }
  for (let i = 0; i < Math.min(25, lines.length); i++) {
    const mt = lines[i].match(/<title>([^<]+)<\/title>/i);
    if (mt) return `HTML 页面：${mt[1].trim()}`;
  }
  if (rel.startsWith('unlearn-english/a-decade-apart/content/chapter')) return '十年之约剧情章节数据';
  return '静态模块';
}

function extractSymbols(rel, lines) {
  if (pureDataSet.has(rel) || rel.includes('/content/chapter')) return [];
  const syms = [];
  for (let i = 0; i < lines.length; i++) {
    const fn = lines[i].match(/^(?:export\s+)?(?:async\s+)?function\s+([A-Za-z0-9_]+)\s*\(/);
    if (fn) syms.push(`\`${fn[1]}()\`(L${i + 1})`);
    const ex = lines[i].match(/^export\s+const\s+([A-Za-z0-9_]+)\b/);
    if (ex) syms.push(`\`${ex[1]}\`(L${i + 1})`);
    if (syms.length >= 8) break;
  }
  return syms;
}

function scanProbeAnchors(allFiles) {
  const navIds = [];
  const srcTags = [];
  for (const abs of allFiles) {
    const rel = path.relative(root, abs).replaceAll('\\', '/');
    if (pureDataSet.has(rel) || rel.includes('/content/')) continue;
    const lines = fs.readFileSync(abs, 'utf8').split('\n');
    lines.forEach((line, idx) => {
      for (const m of line.matchAll(/data-jl-nav-id=["']([^"']+)["']/g)) {
        navIds.push(`\`${m[1]}\` → \`${rel}\`(L${idx + 1})`);
      }
      for (const m of line.matchAll(/data-jl-src=["']([^"']+)["']/g)) {
        srcTags.push(`\`${m[1]}\` → \`${rel}\`(L${idx + 1})`);
      }
    });
  }
  return { navIds, srcTags };
}

const allAbs = walk(root).sort((a, b) => a.localeCompare(b));
const coreRows = [];
const dataRows = [];
let chapterCount = 0;
let chapterMin = Infinity;
let chapterMax = 0;

for (const abs of allAbs) {
  const rel = path.relative(root, abs).replaceAll('\\', '/');
  // Skip local-only gitignored scripts (publish.mjs, porkbun_dns_setup.py) so CI & local produce identical map
  if (rel === 'scripts/publish.mjs' || rel === 'scripts/porkbun_dns_setup.py') continue;

  const lines = fs.readFileSync(abs, 'utf8').split('\n');
  const count = lines.length;

  if (/^unlearn-english\/a-decade-apart\/content\/chapter\d+\.js$/.test(rel)) {
    chapterCount += 1;
    chapterMin = Math.min(chapterMin, count);
    chapterMax = Math.max(chapterMax, count);
    continue;
  }

  if (pureDataSet.has(rel)) {
    dataRows.push(`| \`${rel}\` | ${count} | 纯静态词库 / 音频映射 / 课程数据（白名单豁免拆分） |`);
    continue;
  }

  const desc = summarizeFile(rel, lines);
  const syms = extractSymbols(rel, lines);
  const detail = syms.length > 0 ? `${desc} · ${syms.join(' ')}` : desc;
  coreRows.push(`| \`${rel}\` | ${count} | ${detail} |`);
}

const anchors = scanProbeAnchors(allAbs);

const md = `# 00JoshLabs 全局代码导航地图（自动生成）

> 由 \`scripts/gen-code-map.mjs\` 自动扫描真实文件与精确行号生成（\`npm run map\` 刷新，\`npm run map:check\` 校验）。
> **AI 使用铁律**：先查本表定位文件与行号，严禁盲读大体积词库/音频清单数据，遵守 \`docs/ARCHITECTURE.md\` 边界契约。

---

## 1. 业务域直达路由表

| 业务域 | 唯一入口 / 真源模块 | 关联样式 / 子模块 | 校验门禁 |
| :--- | :--- | :--- | :--- |
| **全站单一色彩总表** | \`assets/theme-palette.mjs\` → \`assets/tokens.css\` | \`scripts/sync-theme-tokens.mjs\` · \`scripts/legacy-color-budgets.json\` | \`npm run sync:theme:check\` · \`npm run check:colors\` |
| **Cabinet-X 专用底栏**（其余页面 2026-11-29 已去掉） | \`assets/site-shell-bar.js\` · \`web-version.json\` | \`assets/css/05-shell-bar.css\`（仅 \`cabinet-x/*\` 页面单独引用） | \`npm test\` |
| **门户首页与产品子页** | \`index.html\` · \`assets/home.js\` | \`assets/styles.css\` → \`assets/css/01a..04-*.css\` | \`npm run check\` |
| **English +1 课程应用** | \`english/index.html\` · \`english/style.css\` | \`english/css/01..03b-*.css\` · \`english/js/01..02-*.js\` · \`english/data/lessons-data.js\` | \`npm run check\` |
| **十年之约剧情游戏** | \`unlearn-english/a-decade-apart/index.html\` · \`main.js\` | \`css/01..03-*.css\` · \`js/01..04-*.js\` · \`auth.js\` · \`dialogue.js\` | \`npm run check\` |
| **外置缓存与工程守卫** | \`/Users/joshua/Desktop/APP/TEMP/00JoshLabs-TEMP\` | \`scripts/clean-temp.mjs\` · \`scripts/pre-commit-fast.mjs\` · \`.github/workflows/ci.yml\` | \`npm run check\` |

---

## 2. 核心源码模块索引（全部 ≤ 800 行，新拆分子模块 ≤ 450 行）

| 文件路径 | 行数 | 用途与导出符号（精确行号） |
| :--- | :---: | :--- |
${coreRows.join('\n')}
| \`unlearn-english/a-decade-apart/content/chapter1..94.js\` | ${chapterMin}–${chapterMax} (${chapterCount} 文件) | 十年之约第 1–94 章静态对话节点与选项脚本 |

---

## 3. 纯静态数据白名单（豁免拆分，保持原位零回归加载）

| 文件路径 | 行数 | 白名单说明 |
| :--- | :---: | :--- |
${dataRows.join('\n')}

---

## 4. Cabinet-X 底栏交互锚点（\`data-jl-nav-id\`）与探针定位源（\`data-jl-src\`）

- **\`data-jl-nav-id\`**：${anchors.navIds.join(' · ')}
- **\`data-jl-src\`**：${anchors.srcTags.join(' · ')}

---

## 5. 防踩坑对照表

| 场景 | 正确做法 | 严禁操作 |
| :--- | :--- | :--- |
| **新增或修改颜色** | 修改 \`assets/theme-palette.mjs\` 后执行 \`npm run sync:theme\` | 严禁在业务 CSS/JS/HTML 硬编码 \`#hex\` / \`rgb()\` / \`hsl()\` |
| **底栏挂载范围** | 只在 \`cabinet-x/*\` 页面挂 \`site-shell-bar.js\` + \`05-shell-bar.css\`；Cabinet-X 内访客态定位键保持低饱和常驻可见 | 严禁在其他页面重新挂底栏；严禁对访客态设置 \`display: none\` 或 \`hidden\` |
| **修改源码行数水位** | 单模块严控 \`≤ 450\` 行，入口受 \`scripts/legacy-file-budgets.json\` 锁死 | 严禁突破预算或回退成 >800 行巨石文件 |
| **本地缓存与临时产物** | 统一落入 \`/Users/joshua/Desktop/APP/TEMP/00JoshLabs-TEMP/\` | 严禁往 Git 仓库根目录堆放临时截图、日志或未忽略缓存 |
`;

const outPath = path.join(root, 'docs', 'CODE_MAP.md');
if (process.argv.includes('--check')) {
  const cur = fs.existsSync(outPath) ? fs.readFileSync(outPath, 'utf8') : '';
  if (cur !== md) {
    console.error('❌ docs/CODE_MAP.md 与最新代码不一致，请运行 `npm run map` 刷新！');
    process.exit(1);
  }
  console.log(`✅ docs/CODE_MAP.md 与最新代码 100% 同步（${md.split('\n').length} 行）`);
} else {
  fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
  fs.writeFileSync(outPath, md, 'utf8');
  console.log(`✅ 已自动刷新 docs/CODE_MAP.md（${md.split('\n').length} 行）`);
}
