#!/usr/bin/env node
// 模块边界 + 文件体积门禁（零依赖，JoshLabs 通用模板，样板 01AskBible D-303）。
// 每个项目的规则写在 scripts/boundaries.config.json：{ maxLines, scan[], skip(正则字符串), aliases{前缀:替换}, rules[[来源前缀,[禁止目标前缀],说明]] }
// 已有违规记在 scripts/boundaries-baseline.json，只拦「新增」违规；修掉的会提示从基线删除。
// 用法：node scripts/check-boundaries.mjs           检查
//       node scripts/check-boundaries.mjs --update  把当前违规写成新基线（只在确认后用）
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const baselinePath = join(root, 'scripts/boundaries-baseline.json');
const cfg = JSON.parse(readFileSync(join(root, 'scripts/boundaries.config.json'), 'utf8'));
const MAX_LINES = cfg.maxLines ?? 800;
const SCAN = cfg.scan;
const SKIP = new RegExp(cfg.skip ?? '(^|/)(node_modules|\.next|dist|build|generated|__tests__)(/|$)|\.test\.|\.d\.ts$');
const EXT = new RegExp(cfg.ext ?? '\\.(ts|tsx|mjs|js|jsx)$');

const RULES = cfg.rules ?? [];
const ALIASES = cfg.aliases ?? { '@/': '' };

function walk(p, out) {
  const abs = join(root, p);
  if (!existsSync(abs) || SKIP.test(p)) return;
  const st = statSync(abs);
  if (st.isFile()) { if (EXT.test(p)) out.push(p); return; }
  for (const n of readdirSync(abs)) walk(p === '' ? n : `${p}/${n}`, out);
}

function resolveSpec(from, spec) {
  for (const [a, to] of Object.entries(ALIASES)) if (spec.startsWith(a)) return to + spec.slice(a.length);
  if (spec.startsWith('.')) return relative(root, resolve(root, dirname(from), spec));
  return null; // 第三方包
}

const files = [];
for (const s of SCAN) walk(s, files);

const violations = [];
const importRe = /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)|require\(\s*['"]([^'"]+)['"]\s*\)/g;
for (const f of files) {
  const src = readFileSync(join(root, f), 'utf8');
  const n = src.split('\n').length;
  if (n > MAX_LINES) violations.push(`size ${f}`);
  const rule = RULES.find(([pre]) => f.startsWith(pre));
  if (!rule) continue;
  for (const m of src.matchAll(importRe)) {
    const target = resolveSpec(f, m[1] || m[2] || m[3]);
    if (target && rule[1].some((t) => target.startsWith(t))) violations.push(`import ${f} -> ${target}`);
  }
}

const uniq = [...new Set(violations)].sort();
if (process.argv.includes('--update')) {
  writeFileSync(baselinePath, JSON.stringify(uniq, null, 2) + '\n');
  console.log(`[boundaries] 基线已更新：${uniq.length} 条`);
  process.exit(0);
}
const base = new Set(existsSync(baselinePath) ? JSON.parse(readFileSync(baselinePath, 'utf8')) : []);
const added = uniq.filter((v) => !base.has(v));
const fixed = [...base].filter((v) => !uniq.includes(v));
if (fixed.length) console.log(`[boundaries] 已修好 ${fixed.length} 条，可跑 --update 从基线移除`);
if (added.length) {
  console.error(`[boundaries] 新增 ${added.length} 条违规（规则见 docs/OWNERSHIP.md）：`);
  for (const v of added) {
    const rule = v.startsWith('size') ? `单文件超过 ${MAX_LINES} 行，请拆分` : RULES.find(([p]) => v.split(' ')[1].startsWith(p))?.[2];
    console.error(`  ${v}  —— ${rule}`);
  }
  process.exit(1);
}
console.log(`[boundaries] 通过（${files.length} 个文件，基线遗留 ${base.size - fixed.length} 条）`);
