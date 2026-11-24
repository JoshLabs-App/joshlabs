// 01-core-state.js — DOM 绑定、CEFR 词汇门槛、成就规则与存档状态机
// 游戏引擎：状态机 + 渲染 + 回忆闪回复习逻辑

const SAVE_KEY = "eng-rpg-london-day1";

const el = {
  scenePanel: document.querySelector(".scene-panel"),
  sceneTitle: document.getElementById("scene-title"),
  sceneSubtitle: document.getElementById("scene-subtitle"),
  avatar: document.getElementById("avatar"),
  npcEn: document.getElementById("npc-en"),
  npcZh: document.getElementById("npc-zh"),
  npcAudioBtn: document.getElementById("npc-audio-btn"),
  choices: document.getElementById("choices"),
  hint: document.getElementById("hint"),
  skillPanel: document.getElementById("skill-panel"),
  xpTotal: document.getElementById("xp-total"),
  vocabCount: document.getElementById("vocab-count"),
  flashbackOverlay: document.getElementById("flashback-overlay"),
  flashbackLabel: document.getElementById("flashback-label"),
  flashbackZh: document.getElementById("flashback-zh"),
  flashbackChoices: document.getElementById("flashback-choices"),
  flashbackBuild: document.getElementById("flashback-build"),
  flashbackAnswer: document.getElementById("flashback-answer"),
  flashbackWordbank: document.getElementById("flashback-wordbank"),
  flashbackFeedback: document.getElementById("flashback-feedback"),
  sceneProgress: document.getElementById("scene-progress"),
  levelBarMask: document.getElementById("level-bar-mask"),
  levelLabel: document.getElementById("level-label"),
  endScreen: document.getElementById("end-screen"),
  endSummary: document.getElementById("end-summary"),
  gameScreen: document.getElementById("game-screen"),
  resetBtn: document.getElementById("reset-btn"),
  restartBtn: document.getElementById("restart-btn"),
  zhToggleBtn: document.getElementById("zh-toggle-btn"),
  wordPopup: document.getElementById("word-popup"),
  transitionOverlay: document.getElementById("transition-overlay"),
  transitionChapterCard: document.getElementById("transition-chapter-card"),
  transitionChapterNum: document.getElementById("transition-chapter-num"),
  transitionChapterTitle: document.getElementById("transition-chapter-title"),
  transitionEn: document.getElementById("transition-en"),
  transitionZh: document.getElementById("transition-zh"),
  transitionContinueBtn: document.getElementById("transition-continue-btn"),
  historyBanner: document.getElementById("history-banner"),
  historyPrevBtn: document.getElementById("history-prev-btn"),
  historyNextBtn: document.getElementById("history-next-btn"),
  streakBadge: document.getElementById("streak-badge"),
  streakBanner: document.getElementById("streak-banner"),
  heartsDisplay: document.getElementById("hearts-display"),
  dailyGoalCard: document.getElementById("daily-goal-card"),
  dailyGoalFill: document.getElementById("daily-goal-fill"),
  dailyGoalCount: document.getElementById("daily-goal-count"),
  leaderboardSelfXp: document.getElementById("leaderboard-self-xp"),
  leaderboardList: document.getElementById("leaderboard-list"),
  leaderboardEmpty: document.getElementById("leaderboard-empty"),
  userBadge: document.getElementById("user-badge"),
  accountBtn: document.getElementById("account-btn"),
  accountMenu: document.getElementById("account-menu"),
  accountMenuEmail: document.getElementById("account-menu-email"),
  accountLoginBtn: document.getElementById("account-login-btn"),
  accountLoggedOutItem: document.getElementById("account-logged-out-item"),
  accountLoggedInItem: document.getElementById("account-logged-in-item"),
  authOverlay: document.getElementById("auth-overlay"),
  authCloseBtn: document.getElementById("auth-close-btn"),
  authEmailStep: document.getElementById("auth-email-step"),
  authEmailInput: document.getElementById("auth-email-input"),
  authSendLinkBtn: document.getElementById("auth-send-link-btn"),
  authEmailSentStep: document.getElementById("auth-email-sent-step"),
  authSentEmail: document.getElementById("auth-sent-email"),
  authRetryEmailBtn: document.getElementById("auth-retry-email-btn"),
  authGoogleBtn: document.getElementById("auth-google-btn"),
  authError: document.getElementById("auth-error"),
  authSignOutBtn: document.getElementById("auth-sign-out-btn"),
  characterEditBtn: document.getElementById("character-edit-btn"),
  characterOverlay: document.getElementById("character-overlay"),
  characterCloseBtn: document.getElementById("character-close-btn"),
  characterNameInput: document.getElementById("character-name-input"),
  avatarPicker: document.getElementById("avatar-picker"),
  characterSaveBtn: document.getElementById("character-save-btn"),
  achievementsBtn: document.getElementById("achievements-btn"),
  achievementsOverlay: document.getElementById("achievements-overlay"),
  achievementsCloseBtn: document.getElementById("achievements-close-btn"),
  achievementsGrid: document.getElementById("achievements-grid")
};

// 每个技能能拿到的经验值上限，从内容里所有场景动态算出——
// 加新场景/新技能只需要改 content 文件，这里不用再手动同步数字。
function computeSkillMax() {
  const max = {};
  for (const key of Object.keys(GAME_CONTENT.skillMeta)) max[key] = 0;
  for (const scene of GAME_CONTENT.scenes) {
    for (const node of Object.values(scene.nodes)) {
      const correct = node.choices.find((c) => c.correct);
      if (correct && correct.xp) {
        max[node.skill] = (max[node.skill] || 0) + correct.xp;
      }
    }
  }
  return max;
}

const SKILL_MAX = computeSkillMax();

// 词汇量进度：按 skills/joshlabs-dev/references/projects/unlearn-english.md 里研究出来的
// CEFR 词族数门槛来算，不是"第几章=第几级"的粗映射。累计到当前场景为止玩家实际读到过
// 的不同词形数量（NPC 台词+两个选项都算，跟 scripts/validate-curriculum.mjs 同一套统计
// 口径），实时对照门槛换算成"当前在哪个级别、这一级走了多少百分比"。
// 门槛改了要同步 style.css 里 .level-bar 渐变的百分比断点（12.5% / 27.5% / 56.25%），
// 两边写死对应 500/1100/2250/4000 这四个数字，不是动态算的。B2 门槛(4000)是研究阶段
// 就定的数字，用来把渐变条延伸出B1，还没有真正写到B2的内容。
const CEFR_VOCAB_THRESHOLDS = [
  { level: "A1", words: 500 },
  { level: "A2", words: 1100 },
  { level: "B1", words: 2250 },
  { level: "B2", words: 4000 }
];

// 按本地时区拼"今天是几号"——不能用 toISOString()，那是 UTC，会在时区边界
// （比如晚上八九点后，UTC 已经跨到第二天）把"今天"算错，连续打卡就会莫名其妙断掉。
function localDateStr(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function tokenizeWords(text) {
  if (!text) return [];
  return text.toLowerCase().match(/[a-z]+'?[a-z]*/g) || [];
}

// 只统计玩家实际会读到的文字（NPC 台词 + 场景里出现过的选项），不算 vocabBank——
// 那是复习用的干扰项池，不是"读过的内容"。
function computeVocabExposure(upToSceneIndex) {
  const seen = new Set();
  for (let i = 0; i <= upToSceneIndex && i < GAME_CONTENT.scenes.length; i++) {
    for (const node of Object.values(GAME_CONTENT.scenes[i].nodes)) {
      tokenizeWords(node.npcLine.en).forEach((w) => seen.add(w));
      for (const c of node.choices) tokenizeWords(c.text).forEach((w) => seen.add(w));
    }
  }
  return seen.size;
}

function computeLevelProgress(wordCount) {
  // globalPct 是在"整条到 B1 的路"上的位置，用来算进度条该露出多少——
  // 露出比例要对得上 CSS 渐变里色带的绝对位置，不能只按当前级别内部的比例算，
  // 不然词汇量还远没到 A2，条却已经露到黄色那段去了。
  const finalTarget = CEFR_VOCAB_THRESHOLDS[CEFR_VOCAB_THRESHOLDS.length - 1].words;
  const globalPct = Math.max(0, Math.min(100, Math.round((wordCount / finalTarget) * 100)));

  let prevThreshold = 0;
  for (const tier of CEFR_VOCAB_THRESHOLDS) {
    if (wordCount < tier.words) {
      return { level: tier.level, globalPct, wordCount, target: tier.words };
    }
    prevThreshold = tier.words;
  }
  const last = CEFR_VOCAB_THRESHOLDS[CEFR_VOCAB_THRESHOLDS.length - 1];
  return { level: last.level + "+", globalPct, wordCount, target: last.words };
}

// 复习间隔规则（见 skills/joshlabs-dev/references/projects/unlearn-english.md）：
// 答错入队时 status="active"，短期内连对 2 次后不直接移出，改成 status="pendingFinal"，
// 等场景数间隔 ≥ REVIEW_GAP_SCENES 后再抽考一次做最终确认，通过才真正移出队列。
const REVIEW_GAP_SCENES = 5;
// 玩家中断超过这个时长再打开，判定为"回访"而非同一次的场景切换，触发断点热身。
const RECONNECT_GAP_MS = 20 * 60 * 1000;

// —— 留存/激励机制参数 ——
// 每天要答对几次算"打卡完成"；心数上限与回复速度；随机双倍经验的概率与倍数。
// 都是可调数字，不影响存档结构，改这几个常量就能重新平衡数值。
const DAILY_GOAL = 3;
const MAX_HEARTS = 5;
const HEART_REGEN_MS = 4 * 60 * 60 * 1000; // 每 4 小时回 1 颗心
const BONUS_XP_CHANCE = 0.2; // 变量奖励：约 20% 概率触发双倍经验，制造"随机惊喜"而非可预测的节奏
const BONUS_XP_MULTIPLIER = 2;

// 成就/称号：解锁的成就同时也是可以佩戴、显示在左上角身份标签上的称号。
// 内容层（chapter*.js）一直在自动增长、章节边界在引擎侧不可靠推算，所以不做
// "每章一个成就"，改成基于三类引擎侧已经在可靠实时算的数据：词汇量里程碑
// （复用 CEFR_VOCAB_THRESHOLDS 的门槛，两处口径保持一致）、技能精通（点满某个
// 技能的 XP）、连续打卡天数。技能精通那组是从 GAME_CONTENT.skillMeta 动态生成的，
// 跟 computeSkillMax() 一样的思路——以后内容层加新技能，成就自动跟上，不用手动同步。
const ACHIEVEMENTS = [
  { id: "vocab-a1", icon: "📖", title: "词汇破500 · A1达成", check: (s, vocab) => vocab >= 500 },
  { id: "vocab-a2", icon: "📚", title: "词汇破1100 · A2达成", check: (s, vocab) => vocab >= 1100 },
  { id: "vocab-b1", icon: "🎓", title: "词汇破2250 · B1达成", check: (s, vocab) => vocab >= 2250 },
  { id: "vocab-b2", icon: "🏆", title: "词汇破4000 · B2达成", check: (s, vocab) => vocab >= 4000 },
  ...Object.entries(GAME_CONTENT.skillMeta).map(([key, meta]) => ({
    id: "skill-" + key,
    icon: meta.icon,
    title: meta.label + "达人",
    check: (s) => (s.skills[key] || 0) >= (SKILL_MAX[key] || Infinity)
  })),
  { id: "streak-3", icon: "🔥", title: "连续学习3天", check: (s) => (s.streak || 0) >= 3 },
  { id: "streak-7", icon: "🔥", title: "连续学习7天", check: (s) => (s.streak || 0) >= 7 },
  { id: "streak-30", icon: "🔥", title: "连续学习30天", check: (s) => (s.streak || 0) >= 30 }
];

// 找出这次新解锁的成就（跟上次存的 unlockedAchievements 比对），记下来 + 逐个弹庆祝提示。
// 调用时机：答对一题之后（技能XP/词汇量可能变了）、每日打卡结算之后（streak可能变了）。
function checkAchievements() {
  const vocab = computeVocabExposure(state.sceneIndex);
  const unlocked = state.unlockedAchievements || (state.unlockedAchievements = []);
  const newlyUnlocked = ACHIEVEMENTS.filter(
    (a) => !unlocked.includes(a.id) && a.check(state, vocab)
  );
  if (newlyUnlocked.length === 0) return;
  newlyUnlocked.forEach((a) => unlocked.push(a.id));
  saveState();
  newlyUnlocked.forEach((a, i) => setTimeout(() => showAchievementToast(a), i * 2600));
}

// 成就解锁提示：居中卡片，比 spawnXpFloat 那种飘字更醒目、停留更久，
// 点一下可以提前关掉，不用干等自动消失。
let achievementToastTimer = null;
function showAchievementToast(achievement) {
  const toast = document.createElement("div");
  toast.className = "achievement-toast";
  toast.innerHTML = `
    <div class="achievement-toast-icon">${achievement.icon}</div>
    <div class="achievement-toast-body">
      <div class="achievement-toast-label zh-inline">解锁成就</div>
      <div class="achievement-toast-title">${achievement.title}</div>
    </div>
  `;
  const dismiss = () => {
    toast.classList.add("achievement-toast-out");
    setTimeout(() => toast.remove(), 250);
  };
  toast.addEventListener("click", dismiss);
  document.body.appendChild(toast);
  setTimeout(dismiss, 3800);
}

function freshState() {
  const skills = {};
  for (const key of Object.keys(GAME_CONTENT.skillMeta)) skills[key] = 0;
  return {
    sceneIndex: 0,
    nodeId: GAME_CONTENT.scenes[0].startNode,
    skills,
    learnedVocab: [], // [{en, zh, skill}]
    reviewQueue: [], // [{en, zh, streak, status: "active"|"pendingFinal", queuedAtScene}]
    finished: false,
    lastActiveAt: Date.now(),
    // 旧存档没有下面这些字段——不做迁移，读取方一律用 ?? / || 兜底默认值，
    // 新开一局才会真的用到这里写的初始值。
    streak: 0,
    lastStreakDate: null, // 本地日期字符串 "YYYY-MM-DD"，null 表示还没打过卡
    dailyCorrectCount: 0,
    dailyCorrectDate: null,
    hearts: MAX_HEARTS,
    lastHeartAt: Date.now(),
    // 角色定制 + 成就/称号，同样不做旧存档迁移，读取方一律兜底默认值。
    playerName: null,
    playerAvatar: "👨",
    equippedTitle: null,
    unlockedAchievements: []
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.skills) return freshState();
    return parsed;
  } catch (e) {
    return freshState();
  }
}

function saveState() {
  state.lastActiveAt = Date.now();
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  if (window.GameAuth) window.GameAuth.pushSave(state); // 登录了才会真的发请求，见 auth.js
}

let state = loadState();
// 上次存档时间到这次打开的间隔——loadState() 读到的是上一次会话留下的旧值，
// 必须在第一次 saveState() 覆盖掉它之前算出来，才能判断这次是不是"回访"。
const reconnectGapMs = state.lastActiveAt ? Date.now() - state.lastActiveAt : 0;
let pendingFlashback = []; // queue of items to review before advancing scene
let flashbackOnComplete = () => goToNextScene(); // 闪回队列清空后要做什么：正常翻页，或断点热身后继续当前场景
let wrongButtonsThisNode = new Set();
// 当前这次闪回是不是"心数清零后，靠复习赚回一颗心"触发的——是的话，
// resolveFlashback 答对时要额外加一颗心；跟场景末尾/断点热身的闪回复用同一套 UI，
// 不用另开一个弹层，只是这个标记决定结算方式不一样。
let heartRecoveryMode = false;

// 中文翻译显隐：全局开关，存在 localStorage 里跨场景/跨次打开都记得。
// 只影响台词下方的中文翻译（.npc-zh），不影响回忆闪回的中文提示——那是游戏机制本身要考的。
const ZH_HIDE_KEY = "eng-rpg-hide-zh";
let hideZh = localStorage.getItem(ZH_HIDE_KEY) === "1";

const TITLE_ZH = "十年之约 · Unlearn";
const TITLE_EN = "A Decade Apart · Unlearn";

function applyZhVisibility() {
  document.body.classList.toggle("hide-zh", hideZh);
  el.zhToggleBtn.textContent = hideZh ? "显示中文" : "隐藏中文";
  el.zhToggleBtn.setAttribute("aria-pressed", String(!hideZh));
  document.title = hideZh ? TITLE_EN : TITLE_ZH;
}

// 点词查词：把英文台词拆成单词 span，点一下弹出中文释义，几秒后自动收起。
