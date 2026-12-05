#!/usr/bin/env node
/**
 * 00JoshLabs 秒级提交前门禁（pre-commit-fast.mjs）
 * 1. 校验色彩总表同步、零野生色值与文件行数预算
 * 2. 校验暂存 JS / MJS 语法（node --check）
 * 3. 自动重扫刷新 docs/CODE_MAP.md 并随本次提交一并暂存
 */
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const t0 = performance.now();
const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const stagedFiles = execFileSync('git', ['diff', '--cached', '--name-only', '--diff-filter=ACMR'], {
  cwd: rootDir,
  encoding: 'utf8',
})
  .split(/\r?\n/)
  .map((s) => s.trim())
  .filter(Boolean);

if (stagedFiles.length === 0) process.exit(0);

for (const gate of [
  ['scripts/sync-theme-tokens.mjs', '--check'],
  ['scripts/check-hardcoded-colors.mjs'],
  ['scripts/check-file-sizes.mjs'],
  ['scripts/check-boundaries.mjs'],
]) {
  const res = spawnSync(process.execPath, gate.map((p, i) => (i === 0 ? path.join(rootDir, p) : p)), {
    cwd: rootDir,
    stdio: 'inherit',
  });
  if ((res.status ?? 1) !== 0) process.exit(res.status ?? 1);
}

const jsFiles = stagedFiles.filter((rel) => /\.(?:js|mjs)$/.test(rel) && fs.existsSync(path.join(rootDir, rel)));
for (const rel of jsFiles) {
  const syn = spawnSync(process.execPath, ['--check', path.join(rootDir, rel)], {
    cwd: rootDir,
    stdio: 'inherit',
  });
  if ((syn.status ?? 1) !== 0) {
    console.error(`❌ [pre-commit] JS 语法校验失败: ${rel}`);
    process.exit(1);
  }
}

const mapRes = spawnSync(process.execPath, [path.join(rootDir, 'scripts/gen-code-map.mjs')], {
  cwd: rootDir,
  stdio: 'inherit',
});
if ((mapRes.status ?? 1) !== 0) process.exit(mapRes.status ?? 1);

if (fs.existsSync(path.join(rootDir, 'docs/CODE_MAP.md'))) {
  execFileSync('git', ['add', '--', 'docs/CODE_MAP.md'], { cwd: rootDir });
}

const ms = Math.round(performance.now() - t0);
console.log(`✅ [pre-commit] 色彩/行数门禁、JS 语法与 CODE_MAP 自动对齐通过（暂存 ${stagedFiles.length} 文件，耗时 ${ms}ms）`);
