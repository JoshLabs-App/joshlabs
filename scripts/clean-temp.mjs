#!/usr/bin/env node
/**
 * 00JoshLabs 外置临时目录清理脚本（统一外置至 /Users/joshua/Desktop/APP/TEMP/00JoshLabs-TEMP/）
 *
 * 原则：
 * - 绝不触碰用户业务资产（.no-clean 保护的 APK/DMG 安装包、.secrets/、源码）与活跃 git worktree
 * - 清理超过 7 天的旧 .worktrees/、构建/调试日志（*.log）与临时文件（*.tmp / tmp-*）
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const EXT_TEMP = '/Users/joshua/Desktop/APP/TEMP/00JoshLabs-TEMP';
const dryRun = process.argv.includes('--dry-run');
const daysArg = process.argv.find((a) => a.startsWith('--days='));
const MAX_AGE_DAYS = daysArg ? Math.max(0, Number(daysArg.slice('--days='.length)) || 7) : 7;
const CUTOFF_MS = Date.now() - MAX_AGE_DAYS * 24 * 60 * 60 * 1000;

const removed = [];

function getActiveWorktrees() {
  const set = new Set();
  try {
    const out = execFileSync('git', ['worktree', 'list', '--porcelain'], {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    for (const line of out.split('\n')) {
      if (line.startsWith('worktree ')) {
        const p = line.slice('worktree '.length).trim();
        set.add(path.resolve(p));
        try { set.add(fs.realpathSync(p)); } catch {}
      }
    }
  } catch {}
  return set;
}

function removeItem(full, label) {
  if (dryRun) {
    removed.push(`[dry-run] ${label}`);
    return;
  }
  try {
    fs.rmSync(full, { recursive: true, force: true });
    removed.push(label);
  } catch {}
}

try {
  if (!dryRun) execFileSync('git', ['worktree', 'prune'], { cwd: ROOT, stdio: 'ignore' });
} catch {}

const activeWt = getActiveWorktrees();
for (const wtBase of [path.join(ROOT, '.worktrees'), path.join(EXT_TEMP, '.worktrees')]) {
  if (!fs.existsSync(wtBase)) continue;
  for (const ent of fs.readdirSync(wtBase, { withFileTypes: true })) {
    const full = path.join(wtBase, ent.name);
    if (activeWt.has(path.resolve(full))) continue;
    try {
      if (fs.lstatSync(full).mtimeMs < CUTOFF_MS) removeItem(full, `worktrees/${ent.name}`);
    } catch {}
  }
}

const TEMP_FILE_RE = /^(?:npm-debug\.log.*|tmp-.*|.*\.(?:log|tmp))$/i;
for (const dir of [ROOT, EXT_TEMP, path.join(EXT_TEMP, 'repo-tmp'), path.join(EXT_TEMP, 'publish-stage')]) {
  if (!fs.existsSync(dir)) continue;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['.cache', '.worktrees', 'repo-tmp', 'publish-stage', 'node_modules'].includes(ent.name)) continue;
    const full = path.join(dir, ent.name);
    try {
      const st = fs.lstatSync(full);
      if (TEMP_FILE_RE.test(ent.name) || (dir !== ROOT && st.mtimeMs < CUTOFF_MS)) {
        removeItem(full, path.relative(EXT_TEMP, full) || ent.name);
      }
    } catch {}
  }
}

console.log(
  removed.length
    ? `🧹 clean-temp: 已清理 ${removed.length} 项 (${removed.join(', ')})`
    : `🧹 clean-temp: 干净无过期项（外置缓存 ${EXT_TEMP}，阈值 ${MAX_AGE_DAYS}d）`,
);
