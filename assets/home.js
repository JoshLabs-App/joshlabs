/* assets/home.js — JoshLabs 门户首页双语切换、平台下载按钮优选与顶栏滚动描边 */
(function () {
  document.getElementById("year").textContent = new Date().getFullYear();

  const ua = (navigator.userAgent || navigator.platform || "").toLowerCase();
  if (ua.includes("win")) {
    const macBtn = document.getElementById("jb-dl-mac");
    const winBtn = document.getElementById("jb-dl-win");
    if (macBtn && winBtn) {
      macBtn.classList.replace("btn--solid", "btn--outline");
      winBtn.classList.replace("btn--outline", "btn--solid");
    }
  }

  const topbar = document.getElementById("topbar");
  const toggleTopbar = () => {
    topbar.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  toggleTopbar();
  window.addEventListener("scroll", toggleTopbar, { passive: true });

  const LANG_KEY = "joshlabs-lang";
  const btnLabel = document.querySelector("[data-lang-btn]");
  const applyLang = (lang) => {
    const zh = lang === "zh";
    document.documentElement.lang = zh ? "zh-Hans" : "en";
    document.querySelectorAll("[data-en]").forEach((el) => {
      const val = zh ? el.getAttribute("data-zh") : el.getAttribute("data-en");
      if (val !== null) el.innerHTML = val;
    });
    if (btnLabel) btnLabel.textContent = zh ? "EN" : "中文";
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch (e) {}
  };

  let current = "en";
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "zh" || saved === "en") {
      current = saved;
    } else if ((navigator.language || "").toLowerCase().startsWith("zh")) {
      current = "zh";
    }
  } catch (e) {}
  applyLang(current);

  document.getElementById("lang-toggle").addEventListener("click", () => {
    current = current === "zh" ? "en" : "zh";
    applyLang(current);
  });
})();
