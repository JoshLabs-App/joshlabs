/* english/js/02-views-app.js — 侧边栏、总览仪表盘、课文详情与安装引导交互 */
let collapsedState = {};
try {
  const savedCollapsed = localStorage.getItem("englishplus1_collapsed");
  if (savedCollapsed) collapsedState = JSON.parse(savedCollapsed);
} catch (e) {}

let homeCollapsed = {};
try {
  const savedHomeCollapsed = localStorage.getItem("englishplus1_home_collapsed");
  if (savedHomeCollapsed) homeCollapsed = JSON.parse(savedHomeCollapsed);
} catch (e) {}

function renderNav() {
  navEl.innerHTML = "";

  const homeBtn = document.createElement("button");
  homeBtn.className = "nav-home-btn" + (view === "home" ? " active" : "");
  homeBtn.innerHTML = `<span class="ic">⌂</span><span>课程总览</span>`;
  homeBtn.addEventListener("click", goHome);
  navEl.appendChild(homeBtn);

  MODULE_ORDER.forEach(mod => {
    const meta = MODULE_META[mod];
    const stats = moduleStats(mod);
    const group = document.createElement("div");
    group.className = "module-group" + (collapsedState[mod] ? " collapsed" : "");
    group.style.setProperty("--mod-color", meta.color);

    const head = document.createElement("button");
    head.className = "module-head" + (stats.done === stats.total ? " all-done" : "");
    head.innerHTML = `<span class="chev">▾</span><span class="mh-emoji">${meta.emoji}</span><span class="mh-name">${meta.name}</span><span class="mh-count">${stats.done}/${stats.total}</span>`;
    head.addEventListener("click", () => {
      collapsedState[mod] = !collapsedState[mod];
      try { localStorage.setItem("englishplus1_collapsed", JSON.stringify(collapsedState)); } catch (e) {}
      group.classList.toggle("collapsed");
    });
    group.appendChild(head);

    const list = document.createElement("ul");
    list.className = "module-list";
    stats.items.forEach(l => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.className = "lesson-btn" + (l.num === view ? " active" : "") + (completed.has(l.num) ? " done" : "");
      btn.innerHTML = `<span class="lesson-num">${String(l.num).padStart(2,"0")}</span><span class="lesson-check"></span><span class="lesson-title-txt">${escapeHtml(l.title)}</span>`;
      btn.addEventListener("click", () => selectLesson(l.num));
      li.appendChild(btn);
      list.appendChild(li);
    });
    group.appendChild(list);
    navEl.appendChild(group);
  });
}

function updateProgressBar() {
  const pct = Math.round((completed.size / LESSONS.length) * 100);
  document.getElementById("progressFill").style.width = pct + "%";
  document.getElementById("progressCount").textContent = completed.size + "/" + LESSONS.length;
}

function closeMobileSidebar() {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("scrim").classList.remove("show");
}

function goHome() {
  view = "home";
  saveView();
  renderNav();
  renderMain();
  document.getElementById("main").scrollTop = 0;
  closeMobileSidebar();
}

function selectLesson(num) {
  view = num;
  saveView();
  renderNav();
  renderMain();
  document.getElementById("main").scrollTop = 0;
  closeMobileSidebar();
}

// ---------- main: home dashboard ----------
function renderHome() {
  const mainInner = document.getElementById("mainInner");
  const total = LESSONS.length;
  const pct = Math.round((completed.size / total) * 100);
  const circumference = 2 * Math.PI * 40;
  const offset = circumference * (1 - completed.size / total);

  const next = nextLessonOverall();
  const hasProgress = completed.size > 0;

  let html = `
    <div class="home-hero">
      <div class="ring-wrap">
        <svg width="96" height="96" viewBox="0 0 96 96">
          <circle class="ring-track" cx="48" cy="48" r="40"></circle>
          <circle class="ring-fill" cx="48" cy="48" r="40" stroke-dasharray="${circumference}" stroke-dashoffset="${offset}"></circle>
        </svg>
        <div class="ring-label"><span class="n">${pct}%</span><span class="pct">${completed.size}/${total}</span></div>
      </div>
      <div class="home-hero-text">
        <p class="eyebrow2">English +1 · 雅思 5 分学习路径</p>
        <h1>从核心动词到雅思四项技能</h1>
        <p>118课，九大模块：口语骨架 → 日常行动 → 沟通观点 → 话题词汇 → 语法 → 写作 → 听力 → 阅读 → 口语独白。按顺序学，每课都接着上一课。</p>
      </div>
    </div>

    <div class="continue-card">
      <div>
        <p class="cc-label">${hasProgress ? "继续学习" : "从这里开始"}</p>
        <h3>第${next.num}课 · ${escapeHtml(next.title)}</h3>
      </div>
      <button class="cc-btn" id="continueBtn">${hasProgress ? "继续 →" : "开始学习 →"}</button>
    </div>

    <p class="section-label">九大模块</p>
    <div class="module-grid">
  `;

  MODULE_ORDER.forEach(mod => {
    const meta = MODULE_META[mod];
    const stats = moduleStats(mod);
    const modPct = Math.round((stats.done / stats.total) * 100);
    const allDone = stats.done === stats.total;
    html += `
      <button class="module-card" data-mod="${mod}" style="--mod-color:${meta.color}">
        <div class="mc-top">
          <span class="mc-icon">${meta.emoji}</span>
          ${allDone ? '<span class="mc-check">✓</span>' : `<span class="mc-range">第${meta.range}课</span>`}
        </div>
        <h4>${meta.name}</h4>
        <p style="margin:0;font-size:0.85rem;color:var(--ink-soft);">${meta.blurb}</p>
        <div class="mc-progress-track"><div class="mc-progress-fill" style="width:${modPct}%"></div></div>
        <div class="mc-foot">
          <span>${stats.done}/${stats.total} 完成</span>
          <span class="mc-cta">${stats.done === 0 ? "开始" : allDone ? "复习" : "继续"} →</span>
        </div>
      </button>
    `;
  });

  html += `</div>`;

  html += `<p class="section-label progress-overview-label">全部课程进度 · ${completed.size}/${total}</p><div class="progress-overview">`;
  MODULE_ORDER.forEach(mod => {
    const meta = MODULE_META[mod];
    const stats = moduleStats(mod);
    const isOpen = homeCollapsed[mod] !== true;
    html += `
      <div class="progress-group${isOpen ? " open" : ""}" data-mod="${mod}">
        <button class="progress-head" data-mod="${mod}">
          <span class="chev">▾</span>
          <span class="ph-name">${meta.name}</span>
          <span class="ph-count">${stats.done}/${stats.total}</span>
        </button>
        <ul class="progress-list">
          ${stats.items.map(l => `
            <li>
              <button class="progress-row${completed.has(l.num) ? " done" : ""}${l.num === view ? " active" : ""}" data-num="${l.num}">
                <span class="pr-num">${String(l.num).padStart(2, "0")}</span>
                <span class="pr-check"></span>
                <span class="pr-title">${escapeHtml(l.title)}</span>
              </button>
            </li>
          `).join("")}
        </ul>
      </div>
    `;
  });
  html += `</div>`;

  mainInner.innerHTML = html;

  document.getElementById("continueBtn").addEventListener("click", () => selectLesson(next.num));
  mainInner.querySelectorAll(".module-card").forEach(card => {
    card.addEventListener("click", () => {
      const mod = card.dataset.mod;
      selectLesson(firstIncompleteInModule(mod).num);
    });
  });
  mainInner.querySelectorAll(".progress-head").forEach(head => {
    head.addEventListener("click", () => {
      const mod = head.dataset.mod;
      homeCollapsed[mod] = homeCollapsed[mod] !== true;
      try { localStorage.setItem("englishplus1_home_collapsed", JSON.stringify(homeCollapsed)); } catch (e) {}
      head.closest(".progress-group").classList.toggle("open");
    });
  });
  mainInner.querySelectorAll(".progress-row").forEach(row => {
    row.addEventListener("click", () => selectLesson(parseInt(row.dataset.num, 10)));
  });
}

// ---------- main: lesson ----------
function renderLesson(lessonNum) {
  const lesson = LESSONS.find(l => l.num === lessonNum);
  const mainInner = document.getElementById("mainInner");
  const meta = MODULE_META[lesson.module];
  const isDone = completed.has(lesson.num);

  const audioUrl = MODULE_AUDIO_URL[lesson.module] + "#lesson-" + lesson.num;
  const audioHtml = `<div class="audio-box"><a class="audio-link-btn" href="${audioUrl}" target="_blank" rel="noopener">🔊 播放本课音频</a><span class="hint">在新页面打开，本地语音合成朗读</span></div>`;

  const TAG_LEGEND_ITEMS = [
    ["degree", "程度"], ["time", "时间"], ["place", "地点"],
    ["reason", "原因"], ["detail", "补充"], ["natural", "更地道"],
  ];
  const usedTags = TAG_LEGEND_ITEMS.filter(([key]) => lesson.body.includes(`{{${key}:`));
  const legendHtml = usedTags.length
    ? `<div class="tag-legend">` + usedTags.map(([key, label]) =>
        `<span><i style="background:var(--tag-${key})"></i>${label}</span>`
      ).join("") + `</div>`
    : "";

  mainInner.style.setProperty("--mod-color", meta.color);
  mainInner.innerHTML = `
    <div class="breadcrumb">
      <button id="crumbHome">课程总览</button>
      <span class="sep">/</span>
      <button id="crumbModule">${meta.name}</button>
      <span class="sep">/</span>
      <span class="current">第${lesson.num}课</span>
    </div>
    <p class="lesson-eyebrow"><span class="mh-emoji">${meta.emoji}</span>${meta.name}<span class="dot">·</span>第${lesson.num}课 / ${LESSONS.length}</p>
    <div class="lesson-header">
      <h2>${escapeHtml(lesson.title)}</h2>
      <button class="mark-done-btn ${isDone ? "done" : ""}" id="markDoneBtn">${isDone ? "✓ 已完成" : "标记完成"}</button>
    </div>
    ${audioHtml}
    ${legendHtml}
    <div class="lesson-body">${mdToHtml(lesson.body)}</div>
    <div class="nav-footer" id="navFooter"></div>
  `;

  document.getElementById("crumbHome").addEventListener("click", goHome);
  document.getElementById("crumbModule").addEventListener("click", () => selectLesson(firstIncompleteInModule(lesson.module).num));

  document.getElementById("markDoneBtn").addEventListener("click", () => {
    const wasDone = completed.has(lesson.num);
    if (wasDone) completed.delete(lesson.num);
    else completed.add(lesson.num);
    saveProgress();
    renderLesson(lesson.num);
    renderNav();
    updateProgressBar();
    if (!wasDone) {
      const btn = document.getElementById("markDoneBtn");
      if (btn) { btn.classList.add("bounce"); setTimeout(() => btn.classList.remove("bounce"), 400); }
    }
  });

  const idx = LESSONS.findIndex(l => l.num === lesson.num);
  const prev = idx > 0 ? LESSONS[idx - 1] : null;
  const next = idx < LESSONS.length - 1 ? LESSONS[idx + 1] : null;
  const footer = document.getElementById("navFooter");
  const prevBtn = document.createElement("button");
  prevBtn.disabled = !prev;
  prevBtn.innerHTML = prev ? `<span class="nf-label">← 上一课</span><span class="nf-title">${escapeHtml(prev.title)}</span>` : `<span class="nf-label">← 上一课</span>`;
  if (prev) prevBtn.addEventListener("click", () => selectLesson(prev.num));
  const nextBtn = document.createElement("button");
  nextBtn.className = "next-btn";
  nextBtn.disabled = !next;
  nextBtn.innerHTML = next ? `<span class="nf-label">下一课 →</span><span class="nf-title">${escapeHtml(next.title)}</span>` : `<span class="nf-label">下一课 →</span>`;
  if (next) nextBtn.addEventListener("click", () => selectLesson(next.num));
  footer.appendChild(prevBtn);
  footer.appendChild(nextBtn);
}

function renderMain() {
  if (view === "home") renderHome();
  else renderLesson(view);
  updateProgressBar();
  updateScrollProgress();
}

// ---------- scroll progress ----------
function updateScrollProgress() {
  const main = document.getElementById("main");
  const bar = document.getElementById("scrollProgress");
  const scrollable = main.scrollHeight - main.clientHeight;
  const pct = scrollable > 0 ? (main.scrollTop / scrollable) * 100 : 0;
  bar.style.width = pct + "%";
}
document.getElementById("main").addEventListener("scroll", updateScrollProgress);

// ---------- keyboard navigation ----------
document.addEventListener("keydown", (e) => {
  if (typeof view !== "number") return;
  if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
  const idx = LESSONS.findIndex(l => l.num === view);
  if (e.key === "ArrowRight" && idx < LESSONS.length - 1) selectLesson(LESSONS[idx + 1].num);
  if (e.key === "ArrowLeft" && idx > 0) selectLesson(LESSONS[idx - 1].num);
  if (e.key === "Escape") closeMobileSidebar();
});

// ---------- wiring ----------
document.getElementById("brandHome").addEventListener("click", goHome);
document.getElementById("sidebarToggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.add("open");
  document.getElementById("scrim").classList.add("show");
});
document.getElementById("scrim").addEventListener("click", closeMobileSidebar);

// ---------- install guide ---------- //
const INSTALL_STEPS = {
  ios: [
    `点击 Safari 底部工具栏的<span class="install-icon-inline">⬆️</span><b>分享</b>按钮`,
    `在弹出菜单里向下滑，找到<b>添加到主屏幕</b>`,
    `右上角点<b>添加</b>，完成`,
  ],
  android: [
    `点击 Chrome 右上角的<span class="install-icon-inline">⋮</span>菜单按钮`,
    `选择<b>添加到主屏幕</b>（或"安装应用"）`,
    `确认<b>添加</b>，完成`,
  ],
  desktop: [
    `点击地址栏右侧的<b>安装</b>图标（如果显示的话）`,
    `或者直接把这个页面加入书签，方便随时回来`,
  ],
};

function detectPlatform() {
  const ua = navigator.userAgent || "";
  if (/iPhone|iPad|iPod/.test(ua)) return "ios";
  if (/Android/.test(ua)) return "android";
  return "desktop";
}

let currentInstallTab = detectPlatform();

function renderInstallSteps() {
  const stepsEl = document.getElementById("installSteps");
  stepsEl.innerHTML = INSTALL_STEPS[currentInstallTab]
    .map(text => `<li><span class="install-num"></span><span class="install-step-text">${text}</span></li>`)
    .join("");
  document.querySelectorAll(".install-tab").forEach(tab => {
    tab.classList.toggle("active", tab.dataset.platform === currentInstallTab);
  });
}

function openInstallGuide() {
  renderInstallSteps();
  document.getElementById("installOverlay").classList.add("show");
}
function closeInstallGuide() {
  document.getElementById("installOverlay").classList.remove("show");
  if (document.getElementById("installDontRemind").checked) {
    try { localStorage.setItem("englishplus1_install_dismissed", "1"); } catch (e) {}
  }
}

document.getElementById("installBtn").addEventListener("click", openInstallGuide);
document.getElementById("installClose").addEventListener("click", closeInstallGuide);
document.getElementById("installOverlay").addEventListener("click", (e) => {
  if (e.target.id === "installOverlay") closeInstallGuide();
});
document.querySelectorAll(".install-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    currentInstallTab = tab.dataset.platform;
    renderInstallSteps();
  });
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && document.getElementById("installOverlay").classList.contains("show")) {
    closeInstallGuide();
  }
});

// auto-show once for mobile visitors who haven't dismissed it
(function autoShowInstallGuide() {
  const platform = detectPlatform();
  if (platform === "desktop") return;
  let dismissed = false;
  try { dismissed = localStorage.getItem("englishplus1_install_dismissed") === "1"; } catch (e) {}
  if (dismissed) return;
  const isStandalone = window.matchMedia && (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches
  );
  if (isStandalone || navigator.standalone) return;
  setTimeout(openInstallGuide, 1500);
})();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/english/sw.js").catch(() => {});
  });
}

renderNav();
renderMain();
