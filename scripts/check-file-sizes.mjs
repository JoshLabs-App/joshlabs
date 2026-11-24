#!/usr/bin/env node
/**
 * 00JoshLabs 文件行数硬门禁（scripts/check-file-sizes.mjs）
 * - 拆解后的入口文件受 scripts/legacy-file-budgets.json 精确水位线锁死（严禁反弹）
 * - 新拆分模块（assets/css/*、english/css/*、english/js/*、unlearn-english/.../css|js/*、scripts/*.mjs）单文件 <= 450 行
 * - 全仓其余非纯数据源码文件（.html / .css / .js / .mjs / .py）单文件 <= 800 行
 * - 纯静态词库与音频清单显式白名单登记（dictionary.js、audio-manifest.js 等）
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'legacy-file-budgets.json'), 'utf8'));
const locked = cfg.lockedBudgets || {};
const subMax = cfg.subModuleMaxLines || 450;
const globalMax = cfg.globalSourceMaxLines || 800;
const dataWhitelist = new Set(cfg.pureDataWhitelist || []);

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

const SUBMODULE_RE =
  /^(?:assets\/(?:css\/|home\.js$|site-shell-bar\.js$|theme-palette\.mjs$|tokens\.css$)|english\/(?:css|js)\/|unlearn-english\/a-decade-apart\/(?:css|js)\/|scripts\/.*\.mjs$)/;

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

const files = walk(root);
// Also enforce ARCHITECTURE.md <= 60 lines
files.push(path.join(root, 'docs', 'ARCHITECTURE.md'));

const violations = [];
let checked = 0;

for (const abs of files) {
  if (!fs.existsSync(abs)) continue;
  const rel = path.relative(root, abs).replaceAll('\\', '/');
  if (dataWhitelist.has(rel)) continue;
  checked += 1;
  const lines = fs.readFileSync(abs, 'utf8').split('\n').length;
  const limit = locked[rel] ?? (SUBMODULE_RE.test(rel) ? subMax : globalMax);
  if (lines > limit) {
    violations.push(`  - ${rel}: ${lines} 行 > 上限 ${limit} 行`);
  }
}

if (violations.length > 0) {
  console.error('❌ 文件行数门禁未通过：\n' + violations.join('\n'));
  process.exit(1);
}

console.log(
  `✅ 文件行数门禁通过（共检查 ${checked} 个源码文件 · 拆分模块 ≤${subMax}行 · 全仓源码 ≤${globalMax}行 · 纯数据白名单 ${dataWhitelist.size} 项）`,
);
