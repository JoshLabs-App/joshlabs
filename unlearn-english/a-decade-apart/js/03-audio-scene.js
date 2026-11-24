// 03-audio-scene.js — 配音与 WebAudio 音效合成、主线场景渲染与选项判定
// 找不到就静默跳过（内容没配到音也不影响游戏本身）。
// 返回一个 Promise，在这段音频真正播完（或没有音频/播放失败）时 resolve——
// 调用方可以用它来"等配音说完再翻页"，而不是猜一个固定延迟。
let currentAudio = null;
function playAudio(text, btnEl, manifest) {
  const activeManifest = manifest || (typeof AUDIO_MANIFEST !== "undefined" ? AUDIO_MANIFEST : null);
  const src = activeManifest ? activeManifest[text] : null;
  if (!src) return Promise.resolve();
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }
  const audio = new Audio(src);
  currentAudio = audio;
  if (btnEl) btnEl.classList.add("playing");

  return new Promise((resolve) => {
    const done = () => {
      if (btnEl) btnEl.classList.remove("playing");
      resolve();
    };
    audio.addEventListener("ended", done, { once: true });
    audio.addEventListener("error", done, { once: true });
    audio.play().catch(done);
  });
}

// 音效：用 Web Audio API 合成，不依赖外部音频文件。
let sfxCtx = null;
function getSfxCtx() {
  if (!sfxCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    sfxCtx = new Ctx();
  }
  if (sfxCtx.state === "suspended") sfxCtx.resume();
  return sfxCtx;
}

function playTone(freq, startTime, duration, { type = "sine", gain = 0.2, ctx } = {}) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, startTime);
  g.gain.exponentialRampToValueAtTime(gain, startTime + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

function playCorrectSfx() {
  try {
    const ctx = getSfxCtx();
    const now = ctx.currentTime;
    playTone(660, now, 0.12, { ctx });
    playTone(880, now + 0.1, 0.16, { ctx });
  } catch (e) {}
}

function playWrongSfx() {
  try {
    const ctx = getSfxCtx();
    const now = ctx.currentTime;
    playTone(220, now, 0.18, { type: "sawtooth", gain: 0.15, ctx });
    playTone(160, now + 0.08, 0.2, { type: "sawtooth", gain: 0.15, ctx });
  } catch (e) {}
}

function playXpSfx() {
  try {
    const ctx = getSfxCtx();
    const now = ctx.currentTime;
    playTone(988, now, 0.08, { type: "triangle", gain: 0.18, ctx });
    playTone(1319, now + 0.06, 0.12, { type: "triangle", gain: 0.18, ctx });
  } catch (e) {}
}

// 变量奖励命中时用的音效：比普通 +XP 多一层上扬的音，跟视觉上的"双倍"一起，
// 听感也要跟平时不一样，不只是加个视觉标签。
function playBonusXpSfx() {
  try {
    const ctx = getSfxCtx();
    const now = ctx.currentTime;
    playTone(988, now, 0.08, { type: "triangle", gain: 0.2, ctx });
    playTone(1319, now + 0.07, 0.1, { type: "triangle", gain: 0.2, ctx });
    playTone(1760, now + 0.14, 0.16, { type: "triangle", gain: 0.22, ctx });
  } catch (e) {}
}

function spawnXpFloat(fromEl, amount, isBonus) {
  const rect = fromEl.getBoundingClientRect();
  const float = document.createElement("span");
  float.className = isBonus ? "xp-float xp-float-bonus" : "xp-float";
  float.textContent = isBonus ? `🎉 双倍 XP! +${amount}` : `+${amount} XP`;
  float.style.left = rect.right - (isBonus ? 100 : 60) + "px";
  float.style.top = rect.top - 6 + "px";
  document.body.appendChild(float);
  setTimeout(() => float.remove(), isBonus ? 1400 : 900);
}

const SCENE_TRANSITION_MS = 450;

// renderScene() 是外部统一入口：先把当前场景淡出+轻微上移，
// 等动画放完再真正换内容（renderSceneContent），然后淡入。
// 放慢、加动画就是这一层做的，实际渲染逻辑还在 renderSceneContent 里没变。
function renderScene() {
  const panel = el.scenePanel;
  if (!panel || panel.dataset.rendered !== "true") {
    // 第一次渲染（刚打开页面）不用等淡出，直接进淡入
    renderSceneContent();
    if (panel) {
      panel.dataset.rendered = "true";
      panel.classList.add("scene-fade-in-prep");
      void panel.offsetWidth;
      panel.classList.remove("scene-fade-in-prep");
    }
    return;
  }

  panel.classList.add("scene-fade-out");
  setTimeout(() => {
    renderSceneContent();
    panel.classList.remove("scene-fade-out");
    panel.classList.add("scene-fade-in-prep");
    void panel.offsetWidth; // 强制重排，让下一步的 class 切换能触发过渡动画
    panel.classList.remove("scene-fade-in-prep");
  }, SCENE_TRANSITION_MS);
}

function renderSceneContent() {
  const scene = currentScene();
  const node = currentNode();

  browseIndex = null; // 任何一次正常的直播渲染，都代表玩家不在翻页回看状态
  hideWordPopup();
  renderProgress();
  el.sceneTitle.innerHTML = wrapWordsHTML(scene.title);
  el.sceneSubtitle.innerHTML = wrapWordsHTML(scene.subtitle);
  el.avatar.textContent = node.avatar || scene.avatar;
  el.npcEn.innerHTML = wrapWordsHTML(node.npcLine.en);
  el.npcZh.textContent = node.npcLine.zh;
  // 进节点自动放一遍就够了，不再循环提醒——想再听就点对话框空白处（见下面的监听器）。
  playAudio(node.npcLine.en, el.npcAudioBtn);
  el.hint.textContent = "";
  el.hint.classList.remove("visible");
  wrongButtonsThisNode = new Set();

  renderHeartsDisplay();
  el.choices.innerHTML = "";
  const hearts = state.hearts ?? MAX_HEARTS;
  if (hearts <= 0 && state.reviewQueue.length > 0) {
    // 心数清零：不让开新选项，先去复习赚回一颗心（见 renderHeartGate）。
    renderHeartGate();
  } else {
    // 内容里为了方便写作，正确选项总是排第一个——渲染时打乱顺序，
    // 不然正确答案永远在同一个位置，玩家不用看台词也能蒙对。
    const shuffled = node.choices.map((choice, idx) => ({ choice, idx })).sort(() => Math.random() - 0.5);
    shuffled.forEach(({ choice, idx }) => {
      const btn = document.createElement("button");
      btn.className = "choice-btn";
      btn.textContent = choice.text;
      btn.addEventListener("click", () => handleChoice(idx, btn));
      el.choices.appendChild(btn);
    });
  }

  renderSkillPanel();
  renderDailyGoal();
  renderStreakUI();
  updateHistoryNavUI();
}

function handleChoice(idx, btnEl) {
  const node = currentNode();
  const choice = node.choices[idx];
  playAudio(choice.text, btnEl);

  if (choice.correct) {
    Array.from(el.choices.children).forEach((b) => (b.disabled = true));
    // 变量奖励：小概率双倍经验，每次都要重新掷一次骰子，不能按固定节奏出现，
    // 不然玩家会摸出规律，"随机惊喜"就失效了。
    const isBonus = !!choice.xp && Math.random() < BONUS_XP_CHANCE;
    const awardedXp = isBonus ? choice.xp * BONUS_XP_MULTIPLIER : choice.xp || 0;
    state.skills[node.skill] = (state.skills[node.skill] || 0) + awardedXp;
    const already = state.learnedVocab.some((v) => v.en === choice.text);
    if (!already) {
      state.learnedVocab.push({ en: choice.text, zh: choice.zh || node.npcLine.zh, skill: node.skill });
    }
    playCorrectSfx();
    if (choice.xp) {
      spawnXpFloat(btnEl, awardedXp, isBonus);
      setTimeout(isBonus ? playBonusXpSfx : playXpSfx, 150);
    }
    // 连续打卡 + 每日目标只在故事主线答对时结算（不含闪回复习），
    // 见 registerDailyProgress 顶部注释。
    const { justHitGoal } = registerDailyProgress();
    saveState();
    renderStreakUI();
    renderDailyGoal();
    if (justHitGoal) celebrateDailyGoal();
    checkAchievements(); // 技能XP/词汇量刚变，可能刚好摸到某个成就门槛
    // 答对先亮出中文确认理解，不管当前是不是"隐藏中文"模式，停留2秒再翻页，
    // 翻页前把隐藏状态还原，不影响用户原本的显示偏好。
    document.body.classList.remove("hide-zh");
    setTimeout(() => {
      if (hideZh) document.body.classList.add("hide-zh");
      advance(node.next);
    }, 2000);
  } else {
    playWrongSfx();
    btnEl.classList.add("wrong", "shake");
    btnEl.addEventListener("animationend", () => btnEl.classList.remove("shake"), { once: true });
    btnEl.disabled = true;
    wrongButtonsThisNode.add(idx);
    el.hint.textContent = "💡 " + node.hintOnWrong;
    el.hint.classList.add("visible");

    const targetEn = node.choices.find((c) => c.correct).text;
    const targetZh = node.choices.find((c) => c.correct).zh || node.npcLine.zh;
    const existing = state.reviewQueue.find((r) => r.en === targetEn);
    if (existing) {
      // 答错说明还没学会（哪怕之前已经进入"待最终确认"阶段）：退回重新学，间隔重新计时
      existing.streak = 0;
      existing.status = "active";
      existing.queuedAtScene = state.sceneIndex;
    } else {
      state.reviewQueue.push({ en: targetEn, zh: targetZh, kind: "sentence", streak: 0, status: "active", queuedAtScene: state.sceneIndex });
    }
    // 答错额外扣一颗心——跟上面进复习队列的逻辑各管各的，互不影响
    // （心数只影响"能不能开下一个节点的新选项"，不影响复习队列本身怎么记）。
    loseHeart();
    saveState();
    renderHeartsDisplay();
  }
}

function advance(nextNodeId) {
  if (nextNodeId) {
    state.nodeId = nextNodeId;
    saveState();
    renderScene();
    return;
  }
  // scene finished -> maybe show flashback review, then move to next scene
  el.flashbackLabel.textContent = "🧳 回忆闪回 · 这个词是？";
  flashbackOnComplete = goToNextScene;
  pendingFlashback = pickFlashbackItems();
  if (pendingFlashback.length > 0) {
    showFlashback();
  } else {
    goToNextScene();
  }
}

// 场景切换时最多复习 2 条：优先短期错题（还在 active 阶段），
// 剩余名额才补"待最终确认"里间隔已经够长、可以抽考的老词条。
function pickFlashbackItems() {
  const active = state.reviewQueue.filter((r) => r.status !== "pendingFinal");
  const eligibleFinal = state.reviewQueue.filter(
    (r) => r.status === "pendingFinal" && state.sceneIndex - r.queuedAtScene >= REVIEW_GAP_SCENES
  );
  return [...active, ...eligibleFinal].slice(0, 2);
}

// 断点热身：玩家隔了一段时间才回来（不是同一次场景切换），
// 继续当前场景前先抽一条复习queue里最老的词条考一下。
// 隔了至少一整天再回来，换成 Emma 口吻的挽留提醒（带实际天数）——
// 20分钟到1天这种短间隔还用"欢迎回来"就够了，天天都说"好几天没等到你"会显得假。
function showReconnectWarmup() {
  if (state.reviewQueue.length === 0) {
    renderScene();
    return;
  }
  const daysAway = Math.floor(reconnectGapMs / (24 * 60 * 60 * 1000));
  el.flashbackLabel.textContent =
    daysAway >= 1
      ? `💌 Emma 已经 ${daysAway} 天没等到你了，快回去见她吧`
      : "👋 欢迎回来，先复习一下";
  flashbackOnComplete = renderScene;
  pendingFlashback = [state.reviewQueue[0]];
  showFlashback();
}

function goToNextScene() {
  const nextIndex = state.sceneIndex + 1;
  if (nextIndex >= GAME_CONTENT.scenes.length) {
    showEndScreen();
    return;
  }
  state.sceneIndex = nextIndex;
  state.nodeId = GAME_CONTENT.scenes[nextIndex].startNode;
  saveState();
  // 场景之间如果隔了一段时间/换了地方，先过一下"一天过去了"这种简短的转场，
  // 不直接硬切——只有明确定义了 transition 的场景才会停一下，大多数场景之间还是直接接着走。
  const transition = GAME_CONTENT.scenes[nextIndex].transition;
  // 跨章节（不只是跨场景）再叠加一张更醒目的"章节卡"——不然银行办完事直接
  // 切到在家吃饭这种跨生活领域的跳转，读起来跟普通场景切换没区别，容易让人
  // 没意识到"这其实是全新的一段故事"。CHAPTER_INDEX 是静态数据（见
  // content/chapter-index.js），按 sceneIndex 查有没有对应章节即可，不用猜。
  const chapterEntry =
    typeof CHAPTER_INDEX !== "undefined" ? CHAPTER_INDEX.find((c) => c.sceneIndex === nextIndex) : null;
  if (transition || chapterEntry) {
    showTransition(transition, chapterEntry);
  } else {
    renderScene();
  }
}

function showTransition(transition, chapterEntry) {
  el.transitionChapterCard.classList.toggle("hidden", !chapterEntry);
  if (chapterEntry) {
    el.transitionChapterNum.textContent = `第 ${chapterEntry.chapter} 章`;
    el.transitionChapterTitle.textContent = chapterEntry.title;
  }
  el.transitionEn.classList.toggle("hidden", !transition);
  el.transitionZh.classList.toggle("hidden", !transition);
  if (transition) {
    el.transitionEn.textContent = transition.en;
    el.transitionZh.textContent = transition.zh;
  }
  el.transitionOverlay.classList.add("visible");
}

// 检索难度随熟练度升级：还在 active 阶段（第一次见到 / 之前答错过）用选择题，
// 门槛低；进了 pendingFinal（短期已连对2次，等长间隔做最终确认）就换成拼词，
// 逼玩家真正拼出整句，而不是靠排除法认出来。
