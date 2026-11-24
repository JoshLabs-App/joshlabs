/* ==========================================================================
   assets/site-shell-bar.js — 全端通用底栏三大标配（原生零依赖）
   ① 常驻轻量版本号戳 + /web-version.json 后台静默比对
   ② Alt+Shift+C 准星源码定位探针（访客态低饱和常驻可见，严禁彻底隐藏）
   ③ 桌面端一键切换 390×844 1:1 手机预览模型（Esc 0ms 切回并还原滚动位置）
   ========================================================================== */
(function () {
  "use strict";
  if (window.__JL_SHELL_BAR_MOUNTED__) return;
  window.__JL_SHELL_BAR_MOUNTED__ = true;

  var SITE_VERSION = "v2026.11.24";
  var SITE_BUILD = "20261124-1";
  var params = new URLSearchParams(window.location.search);
  var inPhoneIframe = false;
  try {
    inPhoneIframe = Boolean(
      window.parent !== window &&
        window.frameElement &&
        window.frameElement.id === "jl-mobile-model-iframe"
    );
  } catch (_) {}
  var isMobileEmbed = params.get("embed") === "mobile" || inPhoneIframe;
  if (isMobileEmbed) {
    document.documentElement.setAttribute("data-jl-mobile-embed", "1");
  }

  function detectAdminTier() {
    if (params.get("visitor") === "1") return false;
    if (params.get("admin") === "1") {
      try { localStorage.setItem("jl_admin_probe", "1"); } catch (_) {}
      return true;
    }
    try {
      if (localStorage.getItem("jl_admin_probe") === "1") return true;
    } catch (_) {}
    var host = window.location.hostname;
    return host === "localhost" || host === "127.0.0.1";
  }

  function resolveFallbackSource() {
    var p = window.location.pathname || "/";
    if (p === "/" || p === "/index.html") return "index.html";
    if (p.indexOf("/english/audio/") === 0) return p.slice(1);
    if (p.indexOf("/english/privacy") === 0) return "english/privacy/index.html";
    if (p.indexOf("/english/terms") === 0) return "english/terms/index.html";
    if (p.indexOf("/english") === 0) return "english/index.html <- english/js/02-views-app.js";
    if (p.indexOf("/unlearn-english/a-decade-apart/dialogue") === 0) {
      return "unlearn-english/a-decade-apart/dialogue.html <- dialogue.js";
    }
    if (p.indexOf("/unlearn-english/a-decade-apart") === 0) {
      return "unlearn-english/a-decade-apart/index.html <- main.js";
    }
    if (p === "/tj" || p === "/tj.html") return "tj.html <- assets/tj.js";
    var clean = p.replace(/^\/+/, "").replace(/\/+$/, "");
    return clean.endsWith(".html") ? clean : clean + "/index.html";
  }

  var toastTimer = null;
  function showToast(msg) {
    var el = document.getElementById("jl-copy-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("is-visible");
    }, 2200);
  }

  function copyClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        fallbackCopy(text);
      });
    }
    fallbackCopy(text);
    return Promise.resolve();
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (_) {}
    ta.remove();
  }

  /* ── Mount DOM into existing footer / sidebar / body ── */
  var bar = document.createElement("div");
  bar.className = "jl-utility-bar";
  bar.setAttribute("data-jl-src", "assets/site-shell-bar.js");
  bar.innerHTML =
    '<div class="jl-utility-group">' +
      '<button type="button" class="jl-version-badge" id="jl-version-badge" data-jl-nav-id="footer-version" title="版本 ' + SITE_VERSION + ' · 点击静默检查更新">' +
        '<span>' + SITE_VERSION + '</span>' +
      '</button>' +
      '<button type="button" class="jl-update-pill" id="jl-update-pill" data-jl-nav-id="footer-update-ready" hidden>新版就绪 · 点击切换</button>' +
    '</div>' +
    '<div class="jl-utility-group">' +
      '<button type="button" class="jl-mobile-toggle-btn" id="jl-mobile-toggle-btn" data-jl-nav-id="footer-mobile-model" data-jl-mobile-toggle="" aria-pressed="false" title="桌面端一键切换 390×844 1:1 手机预览模型">' +
        '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="4.2" y="1.5" width="7.6" height="13" rx="1.8" stroke="currentColor" stroke-width="1.4"/><path d="M6.8 3.5h2.4M6.8 12.5h2.4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>' +
        '<span data-jl-mobile-label>1:1 手机预览 (390×844)</span>' +
      '</button>' +
      '<button type="button" class="jl-probe-btn" id="jl-code-probe-btn" data-jl-probe-ui="" data-jl-nav-id="code-probe" aria-pressed="false">' +
        '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="5.1" stroke="currentColor" stroke-width="1.4"/><path d="M8 1.2v2.4M8 12.4v2.4M1.2 8h2.4M12.4 8h2.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="8" cy="8" r="1.4" fill="currentColor"/></svg>' +
        '<span data-jl-probe-label>定位</span>' +
      '</button>' +
    '</div>';

  var hostFooter = document.querySelector(".site-footer") || document.querySelector("footer");
  var englishSidebar = document.getElementById("sidebar");
  if (hostFooter) {
    hostFooter.appendChild(bar);
  } else if (englishSidebar) {
    bar.classList.add("jl-utility-bar--sidebar");
    englishSidebar.appendChild(bar);
  } else {
    var wrapFooter = document.createElement("footer");
    wrapFooter.className = "jl-utility-footer";
    wrapFooter.appendChild(bar);
    document.body.appendChild(wrapFooter);
  }

  var auxWrap = document.createElement("div");
  auxWrap.setAttribute("data-jl-probe-ui", "");
  auxWrap.innerHTML =
    '<div id="jl-code-probe-frame" class="jl-probe-frame" data-jl-probe-ui="" hidden></div>' +
    '<div id="jl-code-probe-hud" class="jl-probe-hud" data-jl-probe-ui="" hidden></div>' +
    '<div id="jl-copy-toast" class="jl-copy-toast" data-jl-probe-ui="" role="status" aria-live="polite"></div>' +
    (isMobileEmbed
      ? ""
      : '<div id="jl-mobile-model-overlay" class="jl-mobile-overlay" hidden>' +
          '<div class="jl-mobile-bar">' +
            '<div class="jl-mobile-bar__info">' +
              '<span class="jl-mobile-pill">390 × 844 · 1:1 手机预览</span>' +
              '<span id="jl-mobile-model-route" class="jl-mobile-route"></span>' +
            '</div>' +
            '<button type="button" id="jl-mobile-model-exit" class="jl-mobile-exit" data-jl-nav-id="mobile-model-exit">电脑视图（Esc）</button>' +
          '</div>' +
          '<div class="jl-mobile-stage">' +
            '<div class="jl-mobile-shell">' +
              '<div class="jl-mobile-earpiece"></div>' +
              '<div class="jl-mobile-screen">' +
                '<iframe id="jl-mobile-model-iframe" class="jl-mobile-iframe" title="390x844 Mobile Preview"></iframe>' +
              '</div>' +
              '<div class="jl-mobile-homebar"></div>' +
            '</div>' +
          '</div>' +
        '</div>');
  document.body.appendChild(auxWrap);

  /* ── ① Version Stamp & Silent Polling ── */
  var versionBadge = document.getElementById("jl-version-badge");
  var updatePill = document.getElementById("jl-update-pill");
  function checkRemoteVersion(manual) {
    if (!manual && document.visibilityState === "hidden") return;
    fetch("/web-version.json?t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data && data.schema === 1 && data.build && data.build !== SITE_BUILD) {
          if (updatePill) updatePill.hidden = false;
          if (manual) showToast("发现新版 " + (data.version || data.build) + "，可点击切换");
        } else if (manual) {
          showToast("当前已是最新版本 " + SITE_VERSION);
        }
      })
      .catch(function () {
        if (manual) showToast("版本 " + SITE_VERSION + "（离线/本地预览）");
      });
  }
  if (versionBadge) {
    versionBadge.addEventListener("click", function () { checkRemoteVersion(true); });
  }
  if (updatePill) {
    updatePill.addEventListener("click", function () { window.location.reload(); });
    setTimeout(function () { checkRemoteVersion(false); }, 18000);
    setInterval(function () { checkRemoteVersion(false); }, 180000);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") checkRemoteVersion(false);
    });
  }

  /* ── ② Alt+Shift+C Source Code Probe ── */
  var probeBtn = document.getElementById("jl-code-probe-btn");
  var probeLabel = probeBtn ? probeBtn.querySelector("[data-jl-probe-label]") : null;
  var probeFrame = document.getElementById("jl-code-probe-frame");
  var probeHud = document.getElementById("jl-code-probe-hud");
  var probeActive = false;
  var isAdmin = detectAdminTier();

  if (probeBtn) {
    probeBtn.setAttribute("data-jl-probe-tier", isAdmin ? "admin" : "muted");
    probeBtn.setAttribute(
      "title",
      isAdmin
        ? "源码定位探针（Alt+Shift+C）· 指哪抓哪复制源码路径"
        : "界面反馈定位（Alt+Shift+C）· 低饱和常驻只读定位"
    );
  }

  function cleanText(raw, max) {
    var s = String(raw || "").replace(/\s+/g, " ").trim();
    return s.length > max ? s.slice(0, max) + "…" : s;
  }

  function collectSrcChain(el) {
    var out = [];
    var cur = el;
    while (cur && out.length < 3) {
      var src = cur.getAttribute && (cur.getAttribute("data-jl-src") || cur.getAttribute("data-cx-src"));
      if (src && out.indexOf(src) === -1) out.push(src);
      cur = cur.parentElement;
    }
    return out;
  }

  function inspectElement(el) {
    if (!el || (el.closest && el.closest("[data-jl-probe-ui]"))) return null;
    var target =
      el.closest("[data-jl-src], [data-jl-nav-id], [data-app], section, article, header, footer, button, a, h1, h2, h3") ||
      el;
    var tag = target.tagName.toLowerCase();
    var navId = target.getAttribute("data-jl-nav-id") || target.getAttribute("data-app") || target.id || "";
    var label = cleanText(target.getAttribute("aria-label") || target.innerText || target.textContent, 26);
    var chain = collectSrcChain(target);
    var srcText = chain.length ? chain.join(" <- ") : resolveFallbackSource();
    var route = window.location.pathname + window.location.hash;
    var meta = ["<" + tag + ">", navId ? "id=" + navId : "", label ? '"' + label + '"' : ""]
      .filter(Boolean)
      .join(" ");
    return {
      title: meta,
      srcText: srcText,
      copyText: "[JoshLabs定位码] route=" + route + " | UI " + meta + " | 源码=" + srcText,
      rect: target.getBoundingClientRect()
    };
  }

  function setProbeActive(next) {
    probeActive = Boolean(next);
    if (probeBtn) probeBtn.setAttribute("aria-pressed", probeActive ? "true" : "false");
    if (probeLabel) probeLabel.textContent = probeActive ? "退出定位" : "定位";
    if (probeActive) {
      document.documentElement.setAttribute("data-jl-code-probe", "1");
    } else {
      document.documentElement.removeAttribute("data-jl-code-probe");
      if (probeFrame) probeFrame.hidden = true;
      if (probeHud) probeHud.hidden = true;
    }
  }

  if (probeBtn) {
    probeBtn.addEventListener("click", function () { setProbeActive(!probeActive); });
  }

  window.addEventListener("pointermove", function (e) {
    if (!probeActive || !probeFrame || !probeHud) return;
    var hit = inspectElement(document.elementFromPoint(e.clientX, e.clientY));
    if (!hit) {
      probeFrame.hidden = true;
      probeHud.hidden = true;
      return;
    }
    probeFrame.hidden = false;
    probeFrame.style.left = Math.round(hit.rect.left) + "px";
    probeFrame.style.top = Math.round(hit.rect.top) + "px";
    probeFrame.style.width = Math.round(hit.rect.width) + "px";
    probeFrame.style.height = Math.round(hit.rect.height) + "px";

    var hudLeft = Math.min(Math.max(12, e.clientX + 14), Math.max(12, window.innerWidth - 420));
    var hudTop = e.clientY > window.innerHeight - 120 ? Math.max(12, e.clientY - 92) : e.clientY + 16;
    probeHud.hidden = false;
    probeHud.style.left = Math.round(hudLeft) + "px";
    probeHud.style.top = Math.round(hudTop) + "px";
    probeHud.innerHTML =
      '<div class="jl-probe-hud__title"></div>' +
      '<div class="jl-probe-hud__src"></div>' +
      '<div class="jl-probe-hud__hint">左键点击复制定位码 · Shift+点击连续复制 · Esc 退出</div>';
    probeHud.querySelector(".jl-probe-hud__title").textContent = hit.title;
    probeHud.querySelector(".jl-probe-hud__src").textContent = "源码: " + hit.srcText;
  }, true);

  function swallowProbePointer(e) {
    if (!probeActive) return;
    if (e.target && e.target.closest && e.target.closest("[data-jl-probe-ui]")) return;
    if (e.type === "pointerdown" && e.button !== 0) {
      setProbeActive(false);
      return;
    }
    e.stopPropagation();
    e.stopImmediatePropagation();
  }
  window.addEventListener("pointerdown", swallowProbePointer, true);
  window.addEventListener("pointerup", swallowProbePointer, true);
  window.addEventListener("click", function (e) {
    if (!probeActive) return;
    if (e.target && e.target.closest && e.target.closest("[data-jl-probe-ui]")) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    var hit = inspectElement(document.elementFromPoint(e.clientX, e.clientY) || e.target);
    if (hit) {
      document.documentElement.setAttribute("data-last-probe-copy", hit.copyText);
      copyClipboard(hit.copyText).then(function () {
        showToast("已复制定位码：" + hit.srcText);
      });
    }
    if (!e.shiftKey) setProbeActive(false);
  }, true);

  /* ── ③ Desktop <-> 390×844 1:1 Mobile Preview Switcher ── */
  var overlay = document.getElementById("jl-mobile-model-overlay");
  var iframe = document.getElementById("jl-mobile-model-iframe");
  var routeLabel = document.getElementById("jl-mobile-model-route");
  var exitBtn = document.getElementById("jl-mobile-model-exit");
  var mobileToggleBtn = document.getElementById("jl-mobile-toggle-btn");
  var mobileOpen = false;
  var savedScrollY = 0;
  var savedRatio = 0;
  var loadedPath = "";

  function syncMobileButtons() {
    if (!mobileToggleBtn) return;
    mobileToggleBtn.setAttribute("aria-pressed", mobileOpen ? "true" : "false");
    var lbl = mobileToggleBtn.querySelector("[data-jl-mobile-label]");
    if (lbl) lbl.textContent = mobileOpen ? "电脑视图（Esc）" : "1:1 手机预览 (390×844)";
  }

  function openMobilePreview() {
    if (!overlay || !iframe || isMobileEmbed || mobileOpen) return;
    savedScrollY = window.scrollY || window.pageYOffset || 0;
    var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    savedRatio = Math.min(1, Math.max(0, savedScrollY / maxScroll));
    mobileOpen = true;
    overlay.hidden = false;
    document.documentElement.setAttribute("data-jl-mobile-active", "1");
    syncMobileButtons();
    if (routeLabel) routeLabel.textContent = document.title;
    var u = new URL(window.location.href);
    u.searchParams.set("embed", "mobile");
    var targetSrc = u.pathname + u.search + u.hash;
    if (loadedPath !== targetSrc) {
      loadedPath = targetSrc;
      iframe.src = targetSrc;
    }
  }

  function closeMobilePreview() {
    if (!overlay || !mobileOpen) return;
    mobileOpen = false;
    overlay.hidden = true;
    document.documentElement.removeAttribute("data-jl-mobile-active");
    syncMobileButtons();
    window.scrollTo(0, savedScrollY);
  }

  window.__JL_CLOSE_MOBILE_PREVIEW__ = closeMobilePreview;

  if (iframe) {
    iframe.addEventListener("load", function () {
      try {
        var iw = iframe.contentWindow;
        var idoc = iframe.contentDocument;
        if (iw && idoc) {
          var maxS = Math.max(0, idoc.documentElement.scrollHeight - iw.innerHeight);
          iw.scrollTo(0, Math.round(savedRatio * maxS));
        }
      } catch (_) {}
    });
  }
  if (mobileToggleBtn) {
    mobileToggleBtn.addEventListener("click", function () {
      if (mobileOpen) closeMobilePreview();
      else openMobilePreview();
    });
  }
  if (exitBtn) exitBtn.addEventListener("click", closeMobilePreview);
  if (overlay) {
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay || e.target.classList.contains("jl-mobile-stage")) closeMobilePreview();
    });
  }

  window.addEventListener("message", function (e) {
    if (e.origin === window.location.origin && e.data && e.data.type === "jl-close-mobile-preview") {
      closeMobilePreview();
    }
  });

  window.addEventListener("keydown", function (e) {
    if (e.altKey && e.shiftKey && e.code === "KeyC") {
      e.preventDefault();
      setProbeActive(!probeActive);
      return;
    }
    if (e.key === "Escape") {
      if (probeActive) {
        e.preventDefault();
        e.stopPropagation();
        setProbeActive(false);
        return;
      }
      if (isMobileEmbed) {
        e.preventDefault();
        try {
          if (window.parent && typeof window.parent.__JL_CLOSE_MOBILE_PREVIEW__ === "function") {
            window.parent.__JL_CLOSE_MOBILE_PREVIEW__();
          } else {
            window.parent.postMessage({ type: "jl-close-mobile-preview" }, window.location.origin);
          }
        } catch (_) {}
        return;
      }
      if (mobileOpen) {
        e.preventDefault();
        e.stopPropagation();
        closeMobilePreview();
      }
    }
  }, true);
})();
