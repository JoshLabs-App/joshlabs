#!/usr/bin/env node
/**
 * 00JoshLabs 全站单一系统色彩总表 · 业务层零野生色值硬门禁
 *
 * 规则：
 * 1. 唯一配色真源：assets/theme-palette.mjs → assets/tokens.css（`npm run sync:theme`）
 * 2. 新建/拆分的全部 CSS / JS / HTML 文件野生色值 0 容忍；
 * 3. 历史未改子页受 scripts/legacy-color-budgets.json 冻结水位线约束（只许收编减少，严禁反弹）。
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const budgetPath = path.join(root, 'scripts', 'legacy-color-budgets.json');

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
  'scripts',
]);

const EXEMPT_PREFIXES = [
  'assets/theme-palette.mjs',
  'assets/tokens.css',
  'english/data/',
  'unlearn-english/a-decade-apart/content/',
];

const COLOR_RE = /#[0-9a-fA-F]{3,8}\b|\brgba?\([^)\n]+\)|\bhsla?\([^)\n]+\)/g;

function walk(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(ent.name)) continue;
    if (dir === root && ent.name === 'data') continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, out);
    else if (/\.(?:css|js|mjs|html)$/i.test(ent.name)) out.push(full);
  }
  return out;
}

function findWildColors(filePath) {
  const src = fs.readFileSync(filePath, 'utf8');
  const hits = [];
  const lines = src.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) continue;
    // W3C browser chrome <meta name="theme-color"> requires a literal color string
    if (/<meta\b[^>]*name=["']theme-color["']/i.test(trimmed)) continue;
    const stripped = trimmed
      .replace(/\/\*.*?\*\//g, '')
      .replace(/<!--.*?-->/g, '')
      .replace(/(^|\s)\/\/.*$/, '')
      .replace(/(?:href=|url\(|["'`])#[A-Za-z_][A-Za-z0-9_-]*/g, '');
    const matches = stripped.match(COLOR_RE);
    if (matches) {
      for (const m of matches) hits.push(`L${i + 1}(${m})`);
    }
  }
  return hits;
}

const t0 = performance.now();
const files = walk(root);
const counts = {};
const details = {};
let scanned = 0;

for (const abs of files) {
  const rel = path.relative(root, abs).replaceAll('\\', '/');
  if (EXEMPT_PREFIXES.some((p) => rel === p || rel.startsWith(p))) continue;
  scanned += 1;
  const hits = findWildColors(abs);
  if (hits.length > 0) {
    counts[rel] = hits.length;
    details[rel] = hits;
  }
}

if (process.argv.includes('--update-budgets')) {
  const sorted = Object.fromEntries(Object.entries(counts).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(budgetPath, JSON.stringify(sorted, null, 2) + '\n', 'utf8');
  const total = Object.values(sorted).reduce((a, b) => a + b, 0);
  console.log(`✅ 已生成存量野生色值冻结基线: ${Object.keys(sorted).length} 个历史文件，共 ${total} 处`);
  process.exit(0);
}

const budgets = fs.existsSync(budgetPath) ? JSON.parse(fs.readFileSync(budgetPath, 'utf8')) : {};
const violations = [];
const tightened = [];

for (const [rel, n] of Object.entries(counts)) {
  const max = budgets[rel] ?? 0;
  if (n > max) {
    violations.push(
      max === 0
        ? `  - [禁止新增野生色值] ${rel} 含 ${n} 处 [${details[rel].slice(0, 6).join(', ')}]，请改用 var(--...) 并收编至 assets/theme-palette.mjs`
        : `  - [存量色值反弹] ${rel} 含 ${n} 处 > 冻结上限 ${max} 处（只许收编减少，严禁反弹）`,
    );
  } else if (n < max) {
    tightened.push(`${rel}: ${max}→${n}`);
  }
}

if (violations.length > 0) {
  console.error('❌ 业务层零野生色值门禁未通过：\n' + violations.join('\n'));
  process.exit(1);
}

const ms = (performance.now() - t0).toFixed(1);
const legacyFiles = Object.keys(counts).length;
const legacyTotal = Object.values(counts).reduce((a, b) => a + b, 0);
const bonus = tightened.length ? ` · 已进一步收编 ${tightened.length} 个文件` : '';
console.log(
  `✅ 零野生色值门禁通过（扫描 ${scanned} 个源码文件 · 新/拆模块 0 野生色值 · 历史冻结 ${legacyFiles} 文件/${legacyTotal} 处${bonus}，耗时 ${ms}ms）`,
);
