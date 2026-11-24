/* english/js/01-state-markdown.js — 课程状态存储、主题切换与轻量 Markdown 编译器 */
function b64ToUtf8(b64) {
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
  return new TextDecoder("utf-8").decode(bytes);
}
const LESSONS = JSON.parse(b64ToUtf8(LESSONS_B64));

const MODULE_ORDER = ["core20", "levelb", "levelc", "topics", "grammar", "writing", "listening", "reading", "speaking2"];
const MODULE_META = {
  core20: { name: "Core 20 生存口语", range: "01–20", blurb: "20个核心动词，从零到能应付日常对话。", emoji: "🌱", color: "var(--jl-en-mod-core20)" },
  levelb: { name: "Level B 日常行动", range: "21–40", blurb: "20个高频行动动词，把口语推到 A2。", emoji: "🏃", color: "var(--jl-en-mod-levelb)" },
  levelc: { name: "Level C 沟通观点", range: "41–55", blurb: "15个沟通/观点动词，达到 B1，能解释理由。", emoji: "💬", color: "var(--jl-en-mod-levelc)" },
  topics: { name: "话题词汇", range: "56–62", blurb: "雅思7大高频话题的核心词汇和句型。", emoji: "🌍", color: "var(--jl-en-mod-topics)" },
  grammar: { name: "语法模块", range: "63–71", blurb: "时态、比较级、被动语态、条件句等9课。", emoji: "📐", color: "var(--jl-en-mod-grammar)" },
  writing: { name: "写作模块", range: "72–80", blurb: "Task1五种图表 + Task2四种议论文结构。", emoji: "✍️", color: "var(--jl-en-mod-writing)" },
  listening: { name: "听力专项", range: "81–92", blurb: "5种题型技巧 + 8篇分Section听力练习。", emoji: "🎧", color: "var(--jl-en-mod-listening)" },
  reading: { name: "阅读专项", range: "93–104", blurb: "4种题型技巧 + 6篇分主题阅读练习。", emoji: "📖", color: "var(--jl-en-mod-reading)" },
  speaking2: { name: "口语Part2独白", range: "105–118", blurb: "PEED结构 + 10个高频话题卡 + Part3追问。", emoji: "🎤", color: "var(--jl-en-mod-speaking2)" },
};
const MODULE_AUDIO_URL = {
  core20: "audio/core20.html",
  levelb: "audio/levelb.html",
  levelc: "audio/levelc.html",
  topics: "audio/topics.html",
  grammar: "audio/grammar.html",
  writing: "audio/writing.html",
  listening: "audio/listening.html",
  reading: "audio/reading.html",
  speaking2: "audio/speaking2.html",
};

let completed = new Set();
try {
  const stored = localStorage.getItem("englishplus1_progress");
  if (stored) completed = new Set(JSON.parse(stored));
} catch (e) {}

function saveProgress() {
  try { localStorage.setItem("englishplus1_progress", JSON.stringify([...completed])); } catch (e) {}
}

// view: "home" | lesson number
let view = "home";
try {
  const savedView = localStorage.getItem("englishplus1_view");
  if (savedView) view = savedView === "home" ? "home" : (parseInt(savedView, 10) || "home");
} catch (e) {}

function saveView() {
  try { localStorage.setItem("englishplus1_view", String(view)); } catch (e) {}
}

// ---------- theme ----------
function applyTheme(t) {
  if (t === "dark" || t === "light") document.documentElement.setAttribute("data-theme", t);
  else document.documentElement.removeAttribute("data-theme");
}
let savedTheme = null;
try { savedTheme = localStorage.getItem("englishplus1_theme"); } catch (e) {}
applyTheme(savedTheme);
document.getElementById("themeToggle").addEventListener("click", () => {
  const cur = document.documentElement.getAttribute("data-theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  let next;
  if (!cur) next = prefersDark ? "light" : "dark";
  else if (cur === "dark") next = "light";
  else next = "dark";
  applyTheme(next);
  try { localStorage.setItem("englishplus1_theme", next); } catch (e) {}
});

// ---------- tiny markdown renderer ----------
function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function inlineMd(s) {
  s = escapeHtml(s);
  s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/\{\{(\w+):([^}]+)\}\}/g, '<mark class="tag-$1">$2</mark>');
  s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  return s;
}
function renderHeading(text) {
  const stepMatch = text.match(/^Step\s+(\d+)\s*[—-]\s*(.*)$/);
  if (stepMatch) {
    return `<h3><span class="step-badge">${stepMatch[1]}</span>${inlineMd(stepMatch[2])}</h3>`;
  }
  return `<h3>${inlineMd(text)}</h3>`;
}
function mdToHtml(md) {
  const lines = md.split("\n");
  let html = "";
  let i = 0;
  while (i < lines.length) {
    let line = lines[i];

    if (line.trim() === "") { i++; continue; }
    if (line.trim() === "---") { html += "<hr>"; i++; continue; }

    if (/^###\s+/.test(line)) { html += renderHeading(line.replace(/^###\s+/, "")); i++; continue; }
    if (/^##\s+/.test(line)) { html += renderHeading(line.replace(/^##\s+/, "")); i++; continue; }
    if (/^#\s+/.test(line)) { html += renderHeading(line.replace(/^#\s+/, "")); i++; continue; }

    if (/^```/.test(line)) {
      const fenceMatch = line.match(/^```(\w*)/);
      const lang = fenceMatch ? fenceMatch[1] : "";
      i++;
      let code = [];
      while (i < lines.length && !/^```/.test(lines[i])) { code.push(lines[i]); i++; }
      i++;
      if (lang === "ladder" || lang === "variants") {
        const codeLines = code.filter(l => l.trim() !== "");
        const cls = lang === "ladder" ? "sentence-ladder" : "sentence-variants";
        html += `<div class="${cls}">` + codeLines.map(l =>
          `<div class="step-card"><span class="step-text">${inlineMd(l.trim())}</span></div>`
        ).join("") + `</div>`;
        continue;
      }
      const codeText = code.join("\n");
      const isPlus1 = /↓\s*\+1/.test(codeText);
      html += `<pre class="${isPlus1 ? "plus1-block" : ""}"><code>${escapeHtml(codeText)}</code></pre>`;
      continue;
    }

    if (/^\|/.test(line.trim())) {
      let rows = [];
      while (i < lines.length && /^\|/.test(lines[i].trim())) { rows.push(lines[i].trim()); i++; }
      const cellsOf = r => r.slice(1, -1).split("|").map(c => c.trim());
      const isSep = r => /^:?-+:?$/.test(r.replace(/\s/g, ""));
      const dataRows = rows.filter(r => { const cells = cellsOf(r); return !cells.every(isSep); });
      if (dataRows.length) {
        const head = cellsOf(dataRows[0]);
        html += '<div class="table-wrap"><table><thead><tr>' + head.map(h => `<th>${inlineMd(h)}</th>`).join("") + "</tr></thead><tbody>";
        for (let r = 1; r < dataRows.length; r++) {
          const cells = cellsOf(dataRows[r]);
          html += "<tr>" + cells.map(c => `<td>${inlineMd(c)}</td>`).join("") + "</tr>";
        }
        html += "</tbody></table></div>";
      }
      continue;
    }

    if (/^-\s+/.test(line)) {
      let items = [];
      while (i < lines.length && /^-\s+/.test(lines[i])) { items.push(lines[i].replace(/^-\s+/, "")); i++; }
      html += "<ul>" + items.map(it => `<li>${inlineMd(it)}</li>`).join("") + "</ul>";
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      let items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) { items.push(lines[i].replace(/^\d+\.\s+/, "")); i++; }
      html += "<ol>" + items.map(it => `<li>${inlineMd(it)}</li>`).join("") + "</ol>";
      continue;
    }

    let para = [line];
    i++;
    while (i < lines.length && lines[i].trim() !== "" && !/^(#{1,3}\s|```|\||-\s|\d+\.\s|---)/.test(lines[i])) {
      para.push(lines[i]); i++;
    }
    html += `<p>${inlineMd(para.join(" "))}</p>`;
  }
  return html;
}

// ---------- progress helpers ----------
function moduleStats(mod) {
  const items = LESSONS.filter(l => l.module === mod);
  const done = items.filter(l => completed.has(l.num)).length;
  return { total: items.length, done, items };
}
function firstIncompleteInModule(mod) {
  const items = LESSONS.filter(l => l.module === mod);
  return items.find(l => !completed.has(l.num)) || items[0];
}
function nextLessonOverall() {
  const found = LESSONS.find(l => !completed.has(l.num));
  return found || LESSONS[0];
}

// ---------- sidebar ----------
const navEl = document.getElementById("nav");
