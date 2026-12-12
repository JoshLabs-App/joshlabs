#!/usr/bin/env node
/**
 * 发布整个 JoshLabs 站点到 Cloudflare Pages（joshlabs.app）
 *
 *   node scripts/publish.mjs
 *
 * 需要本机已登录 wrangler（npx wrangler login）。
 *
 * ⚠️ 不要直接 `wrangler pages deploy .`：wrangler 不认 `.cfignore`，
 * 会把 `.secrets/`、`scripts/`、`docs/` 这些本地文件一起发到线上（2026-10-01 发现）。
 * 这里先把要上线的文件拷到临时目录（排除 EXCLUDES），再发布那个目录。
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EXT_STAGE_ROOT = '/Users/joshua/Desktop/APP/TEMP/00JoshLabs-TEMP/publish-stage';
const CF_ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID || '652050e08d4a384c7cbe975ea02fb52c';
const CF_PAGES_PROJECT = process.env.CLOUDFLARE_PAGES_PROJECT || 'joshlabs2026';
const CF_TOKEN_PATH = path.join(os.homedir(), '.config/cloudflare/token');
const CF_API_TOKEN =
  process.env.CLOUDFLARE_API_TOKEN ||
  (fs.existsSync(CF_TOKEN_PATH) ? fs.readFileSync(CF_TOKEN_PATH, 'utf8').trim() : '');

// 只在本机用、不该出现在线上的东西
const EXCLUDES = [
  '.git/',
  '.github/',
  '.claude/',
  '.cursor/',
  '.agents/',
  '.secrets/',
  '.venv-porkbun/',
  '.worktrees',
  '.worktrees/',
  '.cache',
  '.cache/',
  'tmp',
  'tmp/',
  'node_modules',
  'node_modules/',
  'scripts/',
  'docs/',
  'data/',
  'AGENTS.md',
  'README.md',
  'package.json',
  'package-lock.json',
  '.gitignore',
  '.cfignore',
  '.rgignore',
  '.no-clean',
  '.DS_Store',
  '*.command',
  '*.log',
  '*.tmp',
];

const run = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { stdio: 'inherit', ...opts });
  if (r.error || r.status !== 0) {
    const error = r.error || new Error(`${cmd} failed (${r.status ?? r.signal})`);
    error.exitCode = r.status || 1;
    throw error;
  }
};

run(process.execPath, [path.join(ROOT, 'scripts/check-boundaries.mjs')]);

const stageParent = fs.existsSync(path.dirname(EXT_STAGE_ROOT)) ? EXT_STAGE_ROOT : os.tmpdir();
fs.mkdirSync(stageParent, { recursive: true });
const stage = fs.mkdtempSync(path.join(stageParent, 'joshlabs-publish-'));
// Exit cleanup also covers explicit exits and ordinary interrupt/termination.
process.once('exit', () => fs.rmSync(stage, { recursive: true, force: true }));
process.once('SIGINT', () => process.exit(130));
process.once('SIGTERM', () => process.exit(143));
try {
  run('rsync', ['-a', ...EXCLUDES.map((e) => `--exclude=${e}`), `${ROOT}/`, `${stage}/`]);

  for (const leaked of ['.secrets', 'scripts', 'docs', 'AGENTS.md', 'package.json']) {
    if (fs.existsSync(path.join(stage, leaked))) {
      console.error(`[publish] 中止：${leaked} 不该出现在发布目录里`);
      throw new Error(`Unsafe publish stage: ${leaked}`);
    }
  }

  // 发布前速度 / 版面门禁（JOSHUA 2026-12-08）：量要上传的这份 stage，超速或横向溢出就不发
  run(process.execPath, [path.join(ROOT, 'scripts/perf-gate.mjs'), `--web-dir=${stage}`]);

  const sharedPatch = path.join(os.homedir(), 'bin', 'cf-wrangler-net.mjs');
  const patchFlag = fs.existsSync(sharedPatch) ? `--import=${pathToFileURL(sharedPatch).href}` : '';
  let lastErr = null;
  for (let pass = 1; pass <= 3; pass++) {
    const dnsFlag = pass === 2 ? '--dns-result-order=ipv4first' : '';
    const netFlag = `${patchFlag} --no-network-family-autoselection ${dnsFlag}`.trim();
    try {
      run(
        'npx',
        [
          '--yes',
          'wrangler@latest',
          'pages',
          'deploy',
          stage,
          `--project-name=${CF_PAGES_PROJECT}`,
          '--branch=main',
          '--commit-dirty=true',
        ],
        {
          cwd: ROOT,
          env: {
            ...process.env,
            CLOUDFLARE_ACCOUNT_ID: CF_ACCOUNT_ID,
            WRANGLER_SEND_METRICS: 'false',
            ...(CF_API_TOKEN ? { CLOUDFLARE_API_TOKEN: CF_API_TOKEN } : {}),
            NODE_OPTIONS: [
              process.env.NODE_OPTIONS,
              netFlag,
              fs.existsSync('/tmp/undici-timeout-patch.cjs') ? '--require=/tmp/undici-timeout-patch.cjs' : '',
            ]
              .filter(Boolean)
              .join(' '),
          },
        },
      );
      lastErr = null;
      break;
    } catch (err) {
      lastErr = err;
      if (pass < 3) console.log(`[publish] 第 ${pass} 轮上传未完成，自动切换双栈策略重试（${pass + 1}/3）…`);
    }
  }
  if (lastErr) throw lastErr;
} catch (error) {
  console.error('[publish]', error.message);
  process.exitCode = error.exitCode || 1;
} finally {
  fs.rmSync(stage, { recursive: true, force: true });
}

if (!process.exitCode) console.log('[publish] 完成 → https://joshlabs.app');
