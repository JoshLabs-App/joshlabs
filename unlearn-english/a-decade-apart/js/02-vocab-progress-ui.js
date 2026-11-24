// 02-vocab-progress-ui.js — 点词查词、历史回看、每日打卡、心数恢复与排行榜
// 点过的词会记进 reviewQueue，跟错题走同一套间隔重复机制——查过的词不是查完就算，
// 之后还会在闪回复习里再考一次。
const WORD_POPUP_MS = 2500;
let wordPopupTimer = null;

function wrapWordsHTML(text) {
  return text.replace(/[A-Za-zÀ-ÿ']+/g, (word) => `<span class="word" data-word="${word.toLowerCase()}">${word}</span>`);
}

function queueWordForReview(word, meaning) {
  // 已经在复习队列里的话不重复加、不重置进度——只是又查了一下不代表没学会，
  // 只有故事里真答错才算"没学会"，重置进度这件事只归 handleChoice 管。
  const existing = state.reviewQueue.find((r) => r.en === word && r.kind === "word");
  if (existing) return;
  state.reviewQueue.push({ en: word, zh: meaning, kind: "word", streak: 0, status: "active", queuedAtScene: state.sceneIndex });
  saveState();
}

function showWordPopup(wordEl) {
  const word = wordEl.dataset.word;
  const meaning = typeof WORD_DICT !== "undefined" ? WORD_DICT[word] : null;
  if (!meaning) return;
  el.wordPopup.textContent = `${wordEl.textContent} ${meaning}`;
  el.wordPopup.classList.remove("hidden");

  const rect = wordEl.getBoundingClientRect();
  const popRect = el.wordPopup.getBoundingClientRect();
  let left = rect.left + rect.width / 2 - popRect.width / 2;
  left = Math.max(8, Math.min(left, window.innerWidth - popRect.width - 8));
  // 手指点的地方会挡住紧贴单词上方的位置，隔远一点（不是10px那种贴着），
  // 弹出层才不会被指尖本身盖住。
  const CLEARANCE = 36;
  let top = rect.top - popRect.height - CLEARANCE;
  if (top < 8) top = rect.bottom + CLEARANCE;
  el.wordPopup.style.left = left + "px";
  el.wordPopup.style.top = top + "px";

  document.querySelectorAll(".word.word-active").forEach((w) => w.classList.remove("word-active"));
  wordEl.classList.add("word-active");

  // 单词发音走独立的 WORD_AUDIO_MANIFEST（按 WORD_DICT 的 key 合成），
  // 跟整句配音的 AUDIO_MANIFEST 分开维护——查词弹出解释的同时读一遍这个词。
  if (typeof WORD_AUDIO_MANIFEST !== "undefined") {
    playAudio(word, null, WORD_AUDIO_MANIFEST);
  }

  clearTimeout(wordPopupTimer);
  wordPopupTimer = setTimeout(hideWordPopup, WORD_POPUP_MS);

  queueWordForReview(word, meaning);
}

function hideWordPopup() {
  clearTimeout(wordPopupTimer);
  el.wordPopup.classList.add("hidden");
  document.querySelectorAll(".word.word-active").forEach((w) => w.classList.remove("word-active"));
}

// 点查词范围：不只是台词本身，场景大标题（英文）、小标题也能点单词查释义——
// 都走同一套 showWordPopup，查过的词照样存进 reviewQueue 参与复习。
function attachWordLookup(container) {
  container.addEventListener("click", (e) => {
    const wordEl = e.target.closest(".word");
    if (!wordEl) return;
    showWordPopup(wordEl);
  });
}
[el.npcEn, el.sceneTitle, el.sceneSubtitle].forEach(attachWordLookup);

function currentScene() {
  return GAME_CONTENT.scenes[state.sceneIndex];
}

function currentNode() {
  return currentScene().nodes[state.nodeId];
}

// 翻页回看历史：游戏永远只有"答对才能往前走"这一条路径，所以玩家已经走过的
// 每一句，都能从 GAME_CONTENT 按 scene.startNode → node.next 重新推导出来，
// 不用另外维护一份 history 存档字段——省得旧存档没有这个字段还要迁移。
// 算到当前 state.sceneIndex/state.nodeId（还没作答的那一句）为止，不包含它本身。
function buildHistory() {
  const history = [];
  for (let s = 0; s <= state.sceneIndex && s < GAME_CONTENT.scenes.length; s++) {
    const scene = GAME_CONTENT.scenes[s];
    let nodeId = scene.startNode;
    let guard = 0;
    while (nodeId && scene.nodes[nodeId] && guard++ < 50) {
      if (s === state.sceneIndex && nodeId === state.nodeId) break;
      const node = scene.nodes[nodeId];
      const correct = node.choices.find((c) => c.correct);
      history.push({ sceneIndex: s, nodeId, node, correct });
      nodeId = node.next;
    }
  }
  return history;
}

// null = 在当前直播（可互动）的节点；否则是 buildHistory() 数组的下标，
// 表示正在翻看第几条已经答对过的历史记录。只是个 UI 状态，不落存档，
// 刷新页面就回到直播位置，符合"翻页只是回看，不是切换游戏进度"的预期。
let browseIndex = null;

function updateHistoryNavUI() {
  const history = buildHistory();
  const browsing = browseIndex !== null;
  el.historyBanner.classList.toggle("hidden", !browsing);
  el.historyPrevBtn.disabled = history.length === 0 || (browsing && browseIndex === 0);
  el.historyNextBtn.disabled = !browsing;
}

function renderHistoryView(entry) {
  const scene = GAME_CONTENT.scenes[entry.sceneIndex];
  const node = entry.node;

  hideWordPopup();
  el.sceneTitle.innerHTML = wrapWordsHTML(scene.title);
  el.sceneSubtitle.innerHTML = wrapWordsHTML(scene.subtitle);
  el.avatar.textContent = node.avatar || scene.avatar;
  el.npcEn.innerHTML = wrapWordsHTML(node.npcLine.en);
  el.npcZh.textContent = node.npcLine.zh;
  playAudio(node.npcLine.en, el.npcAudioBtn);
  el.hint.textContent = "";
  el.hint.classList.remove("visible");

  // 回看模式只读：只展示当时选对的那句，禁用点击，不能重新作答。
  el.choices.innerHTML = "";
  const btn = document.createElement("button");
  btn.className = "choice-btn correct";
  btn.textContent = entry.correct ? entry.correct.text : "";
  btn.disabled = true;
  el.choices.appendChild(btn);

  updateHistoryNavUI();
}

function goToPrevHistory() {
  const history = buildHistory();
  if (history.length === 0) return;
  browseIndex = browseIndex === null ? history.length - 1 : Math.max(0, browseIndex - 1);
  renderHistoryView(history[browseIndex]);
}

function goToNextHistory() {
  if (browseIndex === null) return;
  const history = buildHistory();
  if (browseIndex < history.length - 1) {
    browseIndex++;
    renderHistoryView(history[browseIndex]);
  } else {
    // 已经翻到最新一条历史记录，再往前一步就是回到当前直播、可以正常作答的节点
    browseIndex = null;
    renderScene();
  }
}

el.historyPrevBtn.addEventListener("click", goToPrevHistory);
el.historyNextBtn.addEventListener("click", goToNextHistory);

// 连续打卡 + 每日目标：同一次"今天第一次答对"的判定里一起结算，
// 避免分别读一遍"今天是几号"却因为跨了午夜边界得出不一致的结果。
// 只在 handleChoice 的答对分支调用——回忆闪回答对不算"今天打卡"，
// 不然玩家光靠复习旧词条就能刷连续记录，跟"今天有没有学新内容"这件事脱节了。
function registerDailyProgress() {
  const today = localDateStr();

  if (state.lastStreakDate !== today) {
    const yesterday = localDateStr(new Date(Date.now() - 24 * 60 * 60 * 1000));
    state.streak = state.lastStreakDate === yesterday ? (state.streak || 0) + 1 : 1;
    state.lastStreakDate = today;
  }

  if (state.dailyCorrectDate !== today) {
    state.dailyCorrectDate = today;
    state.dailyCorrectCount = 0;
  }
  const wasComplete = (state.dailyCorrectCount || 0) >= DAILY_GOAL;
  state.dailyCorrectCount = (state.dailyCorrectCount || 0) + 1;
  const nowComplete = state.dailyCorrectCount >= DAILY_GOAL;
  return { justHitGoal: nowComplete && !wasComplete };
}

function renderStreakUI() {
  el.streakBadge.textContent = `🔥 ${state.streak || 0}`;
  const checkedInToday = state.lastStreakDate === localDateStr();
  el.streakBanner.classList.toggle("hidden", checkedInToday);
  if (!checkedInToday) updateStreakCountdown();
}

// 倒计时到本地零点——玩家今天还没打卡时才会用到，答对一次横幅立刻消失，
// 不用等这个定时器下一轮才刷新。
function updateStreakCountdown() {
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  const msLeft = Math.max(0, midnight - now);
  const hours = Math.floor(msLeft / 3600000);
  const mins = Math.floor((msLeft % 3600000) / 60000);
  el.streakBanner.textContent = `🔥 今天还没打卡，还剩 ${hours} 小时 ${mins} 分钟，别断了连续记录！`;
}
// 横幅一直挂着的时候每半分钟刷新一次倒计时文字就够了，没必要按秒跳。
setInterval(() => {
  if (!el.streakBanner.classList.contains("hidden")) updateStreakCountdown();
}, 30000);

function renderDailyGoal() {
  const today = localDateStr();
  const count = state.dailyCorrectDate === today ? state.dailyCorrectCount || 0 : 0;
  const pct = Math.min(100, Math.round((count / DAILY_GOAL) * 100));
  el.dailyGoalFill.style.width = pct + "%";
  el.dailyGoalCount.textContent = `${Math.min(count, DAILY_GOAL)}/${DAILY_GOAL}`;
  el.dailyGoalCard.classList.toggle("goal-complete", count >= DAILY_GOAL);
}

// 达成今日目标的庆祝动画：纯 CSS/JS 生成的彩纸屑，不引入任何图片/音频素材。
// 只在"刚好这一次跨过目标线"时调用一次（见 handleChoice），renderDailyGoal 本身
// 之后每次重渲染只是维持 goal-complete 这个 class，不会重复放这段动画。
const CONFETTI_COLORS = ["var(--accent)", "var(--correct)", "var(--accent-soft)"];
function celebrateDailyGoal() {
  // 强制重排一下再重新加 class，保证动画能重新触发（万一这个 class 已经在上面了）
  el.dailyGoalCard.classList.remove("goal-complete");
  void el.dailyGoalCard.offsetWidth;
  el.dailyGoalCard.classList.add("goal-complete");

  const originX = window.innerWidth / 2;
  for (let i = 0; i < 24; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = originX + (Math.random() - 0.5) * 280 + "px";
    piece.style.top = "110px";
    piece.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    piece.style.animationDelay = Math.random() * 0.25 + "s";
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 1600);
  }
}

// 心数：不用定时器实时刷新，而是每次要用到时按"过了几个 4 小时"来补——
// 补满几颗心，lastHeartAt 就往前推进对应的整段时间，剩下不足一个周期的零头
// 留着继续累积，不会因为"看了一眼"就被偷走进度。满心状态下 lastHeartAt
// 持续贴着"现在"走，这样从满心掉血的那一刻起，下一颗心才重新开始计时。
function syncHearts() {
  const prevHearts = state.hearts;
  const prevAt = state.lastHeartAt;
  let hearts = state.hearts ?? MAX_HEARTS;
  let lastHeartAt = state.lastHeartAt ?? state.lastActiveAt ?? Date.now();

  if (hearts < MAX_HEARTS) {
    const elapsed = Date.now() - lastHeartAt;
    const regen = Math.floor(elapsed / HEART_REGEN_MS);
    if (regen > 0) {
      hearts = Math.min(MAX_HEARTS, hearts + regen);
      lastHeartAt += regen * HEART_REGEN_MS;
    }
  } else {
    lastHeartAt = Date.now();
  }

  state.hearts = hearts;
  state.lastHeartAt = lastHeartAt;
  if (hearts !== prevHearts || lastHeartAt !== prevAt) saveState();
  return hearts;
}

function loseHeart() {
  syncHearts(); // 扣血前先把该回的心补上，不然扣血这一刻可能刚好卡在回复点之后
  state.hearts = Math.max(0, (state.hearts ?? MAX_HEARTS) - 1);
}

function renderHeartsDisplay() {
  const hearts = syncHearts();
  let text = "❤️".repeat(hearts) + "🖤".repeat(Math.max(0, MAX_HEARTS - hearts));
  if (hearts < MAX_HEARTS) {
    const msLeft = Math.max(0, state.lastHeartAt + HEART_REGEN_MS - Date.now());
    const mins = Math.ceil(msLeft / 60000);
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    text += h > 0 ? `　下一颗 ${h}小时${m}分钟后` : `　下一颗 ${m}分钟后`;
  }
  el.heartsDisplay.textContent = text;
}

// 心数清零时不硬卡关：不让玩家点新的选项，但给一条出路——去复习队列里
// 挑一条清掉，答对就还一颗心。复习队列本来就空的话说明没东西能清，
// 这种边缘情况直接放行，不然会真的卡死（见 renderSceneContent 里的判断）。
function renderHeartGate() {
  const msg = document.createElement("p");
  msg.className = "heart-gate-msg";
  msg.textContent = "💔 心数用完了，先复习一条已学内容赚回一颗心，才能继续对话。";
  const btn = document.createElement("button");
  btn.className = "primary-btn";
  btn.type = "button";
  btn.textContent = "🎬 开始复习";
  btn.addEventListener("click", startHeartRecoveryFlashback);
  el.choices.appendChild(msg);
  el.choices.appendChild(btn);
}

function startHeartRecoveryFlashback() {
  if (state.reviewQueue.length === 0) {
    renderScene();
    return;
  }
  heartRecoveryMode = true;
  el.flashbackLabel.textContent = "❤️ 复习赚心 · 答对就能回一颗心";
  flashbackOnComplete = () => {
    heartRecoveryMode = false;
    renderScene();
  };
  pendingFlashback = [state.reviewQueue[0]];
  showFlashback();
}

function renderSkillPanel() {
  el.skillPanel.innerHTML = "";
  for (const [key, meta] of Object.entries(GAME_CONTENT.skillMeta)) {
    const xp = state.skills[key] || 0;
    const max = SKILL_MAX[key] || 1;
    const pct = Math.min(100, Math.round((xp / max) * 100));
    const row = document.createElement("div");
    row.className = "skill-row";
    row.innerHTML = `
      <div class="skill-label">${meta.icon} ${meta.labelEn} <span class="zh-inline">${meta.label}</span></div>
      <div class="skill-bar"><div class="skill-bar-fill" style="width:${pct}%"></div></div>
      <div class="skill-xp">${xp}/${max}</div>
    `;
    el.skillPanel.appendChild(row);
  }
  const totalXp = Object.values(state.skills).reduce((a, b) => a + b, 0);
  el.xpTotal.textContent = totalXp;
  el.vocabCount.textContent = state.learnedVocab.length;
  if (el.leaderboardSelfXp) el.leaderboardSelfXp.textContent = totalXp;

  // 每次总分变化顺手推一次排行榜（哪怕没登录也调用，pushLeaderboard 内部会自己判断
  // currentUser 存不存在再决定要不要真的发请求，这里不用重复判断登录状态）。
  const user = window.GameAuth && window.GameAuth.getUser();
  if (user) {
    window.GameAuth.pushLeaderboard({ nickname: getNickname(user), totalXp });
  }
}

// 排行榜：谁都能查（未登录也看得到榜），自己那一行按 user_id 对比高亮，
// 不用额外发一次"查我的排名"请求。
async function renderLeaderboard() {
  if (!window.GameAuth || !el.leaderboardList) return;
  const rows = await window.GameAuth.fetchLeaderboard(10);
  el.leaderboardList.innerHTML = "";
  if (rows.length === 0) {
    el.leaderboardEmpty.classList.remove("hidden");
    return;
  }
  el.leaderboardEmpty.classList.add("hidden");
  const myId = window.GameAuth.getUser() ? window.GameAuth.getUser().id : null;
  rows.forEach((row, i) => {
    const li = document.createElement("li");
    li.className = "leaderboard-row" + (row.user_id === myId ? " leaderboard-row-self" : "");
    li.innerHTML = `
      <span class="leaderboard-rank">${i + 1}</span>
      <span class="leaderboard-name">${row.nickname}</span>
      <span class="leaderboard-xp">${row.total_xp}</span>
    `;
    el.leaderboardList.appendChild(li);
  });
}

function renderProgress() {
  el.sceneProgress.innerHTML = "";
  GAME_CONTENT.scenes.forEach((_, idx) => {
    const dot = document.createElement("div");
    dot.className = "dot";
    if (idx < state.sceneIndex) dot.classList.add("done");
    else if (idx === state.sceneIndex) dot.classList.add("active");
    el.sceneProgress.appendChild(dot);
  });

  const wordCount = computeVocabExposure(state.sceneIndex);
  const { level, globalPct, target } = computeLevelProgress(wordCount);
  el.levelBarMask.style.width = 100 - globalPct + "%";
  el.levelLabel.textContent = `${level} · ${wordCount}/${target} 词`;
}

// 配音播放：按台词原文去 AUDIO_MANIFEST 里查对应的音频文件。
