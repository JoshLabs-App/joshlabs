#!/usr/bin/env node
/**
 * 00JoshLabs 本地页面加载、拆解无损回归与全端底栏标配冒烟验证（smoke-test.mjs）
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve(import.meta.dirname, '..');

// 1. Verify protected working-tree assets & content remain intact
assert.equal(
  fs.existsSync(path.join(root, 'assets/icons/ai-insider-lab.webp')),
  true,
  'Protected asset assets/icons/ai-insider-lab.webp must exist',
);
const homeHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert.match(homeHtml, /AI 内参实验室/, 'index.html must preserve AI 内参实验室');
assert.match(homeHtml, /assets\/icons\/ai-insider-lab\.webp/, 'index.html must reference ai-insider-lab.webp');

// 2. Verify all client JS & pure data files parse with zero syntax errors
const jsTargets = [
  'assets/home.js',
  'assets/site-shell-bar.js',
  'english/data/lessons-data.js',
  'english/js/01-state-markdown.js',
  'english/js/02-views-app.js',
  'unlearn-english/a-decade-apart/auth.js',
  'unlearn-english/a-decade-apart/dialogue.js',
  'unlearn-english/a-decade-apart/js/01-core-state.js',
  'unlearn-english/a-decade-apart/js/02-vocab-progress-ui.js',
  'unlearn-english/a-decade-apart/js/03-audio-scene.js',
  'unlearn-english/a-decade-apart/js/04-flashback-account.js',
  'unlearn-english/a-decade-apart/main.js',
  'unlearn-english/a-decade-apart/content/dictionary.js',
  'unlearn-english/a-decade-apart/content/audio-manifest.js',
  'unlearn-english/a-decade-apart/content/word-audio-manifest.js',
];

for (const rel of jsTargets) {
  const code = fs.readFileSync(path.join(root, rel), 'utf8');
  new vm.Script(code, { filename: rel });
}

// 3. Verify visitor probe CSS rule never hides #jl-code-probe-btn
const shellCss = fs.readFileSync(path.join(root, 'assets/css/05-shell-bar.css'), 'utf8');
assert.match(shellCss, /data-jl-probe-tier="muted"/, 'Visitor muted probe tier CSS must exist');
assert.doesNotMatch(
  shellCss,
  /data-jl-probe-tier="muted"[^}]*display\s*:\s*none/s,
  'Visitor muted probe button must NEVER be display:none',
);
assert.match(shellCss, /width:\s*390px;\s*\n\s*height:\s*844px;/, 'Mobile preview must enforce 390x844 dimensions');

// 4. 底栏（版本戳/定位/1:1 手机预览）只允许 Cabinet-X 页面挂载（JOSHUA 2026-11-29「只有X需要」）
function collectHtml(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['.git', 'node_modules', '.secrets', '.venv-porkbun', 'tmp', '.cache', '.worktrees'].includes(ent.name)) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) collectHtml(full, out);
    else if (ent.name.endsWith('.html')) out.push(full);
  }
  return out;
}
const htmlFiles = collectHtml(root);
for (const abs of htmlFiles) {
  const rel = path.relative(root, abs).replaceAll('\\', '/');
  const html = fs.readFileSync(abs, 'utf8');
  if (rel.startsWith('cabinet-x/')) {
    assert.match(html, /site-shell-bar\.js/, `${rel} must include site-shell-bar.js (Cabinet-X keeps the utility bar)`);
  } else {
    assert.doesNotMatch(html, /site-shell-bar\.js|05-shell-bar\.css|data-jl-src=/, `${rel} must NOT mount the utility bar (only Cabinet-X keeps it)`);
  }
}

// 5. Ephemeral HTTP server end-to-end static route & sub-module load verification
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  let fsPath = path.join(root, urlPath);
  if (fs.existsSync(fsPath) && fs.statSync(fsPath).isDirectory()) {
    fsPath = path.join(fsPath, 'index.html');
  }
  if (!fs.existsSync(fsPath) || !fs.statSync(fsPath).isFile()) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const ext = path.extname(fsPath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  res.end(fs.readFileSync(fsPath));
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
try {
  const routes = [
    '/',
    '/web-version.json',
    '/assets/styles.css',
    '/assets/tokens.css',
    '/assets/home.js',
    '/assets/site-shell-bar.js',
    '/assets/icons/ai-insider-lab.webp',
    '/english/',
    '/english/style.css',
    '/english/data/lessons-data.js',
    '/english/js/01-state-markdown.js',
    '/english/js/02-views-app.js',
    '/unlearn-english/a-decade-apart/',
    '/unlearn-english/a-decade-apart/style.css',
    '/unlearn-english/a-decade-apart/main.js',
    '/unlearn-english/a-decade-apart/js/01-core-state.js',
    '/unlearn-english/a-decade-apart/js/02-vocab-progress-ui.js',
    '/unlearn-english/a-decade-apart/js/03-audio-scene.js',
    '/unlearn-english/a-decade-apart/js/04-flashback-account.js',
    '/unlearn-english/a-decade-apart/content/dictionary.js',
    '/unlearn-english/a-decade-apart/content/audio-manifest.js',
    '/joshbox/',
    '/tj.html',
  ];
  for (const r of routes) {
    const resp = await fetch(`http://127.0.0.1:${port}${r}`);
    assert.equal(resp.status, 200, `Expected HTTP 200 on ${r}, got ${resp.status}`);
  }
  console.log(`✅ 本地页面与模块化资源冒烟校验通过（HTML 全覆盖 ${htmlFiles.length} 页 · HTTP 探活 ${routes.length} 路由 · JS 语法 ${jsTargets.length} 模块）`);
} finally {
  await new Promise((resolve) => server.close(resolve));
}
