// 04-flashback-account.js — 闪回选择题/拼词题、结局重置、角色定制与成就墙
function showFlashback() {
  const item = pendingFlashback[0];
  el.flashbackOverlay.classList.add("visible");
  el.flashbackFeedback.textContent = "";
  el.flashbackZh.textContent = item.zh;

  // 单个单词没法拆词拼句，pendingFinal 阶段也一直用选择题，不进拼词模式。
  if (item.status === "pendingFinal" && item.kind !== "word") {
    renderFlashbackBuild(item);
  } else {
    renderFlashbackChoices(item);
  }
}

function renderFlashbackChoices(item) {
  el.flashbackChoices.classList.remove("hidden");
  el.flashbackBuild.classList.add("hidden");
  el.flashbackChoices.innerHTML = "";

  const distractors = item.kind === "word"
    ? Object.keys(WORD_DICT)
        .filter((w) => w !== item.en)
        .sort(() => Math.random() - 0.5)
        .slice(0, 2)
    : GAME_CONTENT.vocabBank
        .filter((v) => v.en !== item.en)
        .sort(() => Math.random() - 0.5)
        .slice(0, 2)
        .map((v) => v.en);

  const options = [item.en, ...distractors].sort(() => Math.random() - 0.5);

  options.forEach((text) => {
    const btn = document.createElement("button");
    btn.className = "choice-btn";
    btn.textContent = text;
    btn.addEventListener("click", () => {
      Array.from(el.flashbackChoices.children).forEach((b) => (b.disabled = true));
      const isCorrect = text === item.en;
      btn.classList.add(isCorrect ? "correct" : "wrong");
      const audioDone = playAudio(text, btn);
      resolveFlashback(isCorrect, item, audioDone);
    });
    el.flashbackChoices.appendChild(btn);
  });
}

// 拼词模式：把目标句子的单词打乱放进词库，玩家依次点回答题区拼出原句；
// 点已拼的词可以收回重排。凑齐词数才判定对错。
function renderFlashbackBuild(item) {
  el.flashbackChoices.classList.add("hidden");
  el.flashbackBuild.classList.remove("hidden");
  el.flashbackAnswer.classList.remove("build-correct", "build-wrong");

  const words = item.en.split(" ");
  const bankOrder = words.map((w, i) => i).sort(() => Math.random() - 0.5);
  const placed = [];

  function renderBank() {
    el.flashbackWordbank.innerHTML = "";
    bankOrder.forEach((i) => {
      if (placed.includes(i)) return;
      const chip = document.createElement("button");
      chip.className = "word-chip";
      chip.textContent = words[i];
      chip.addEventListener("click", () => {
        placed.push(i);
        renderAnswer();
        renderBank();
        if (placed.length === words.length) checkBuild();
      });
      el.flashbackWordbank.appendChild(chip);
    });
  }

  function renderAnswer() {
    el.flashbackAnswer.innerHTML = "";
    placed.forEach((i) => {
      const chip = document.createElement("button");
      chip.className = "word-chip placed";
      chip.textContent = words[i];
      chip.addEventListener("click", () => {
        placed.splice(placed.indexOf(i), 1);
        renderAnswer();
        renderBank();
      });
      el.flashbackAnswer.appendChild(chip);
    });
  }

  function checkBuild() {
    Array.from(el.flashbackWordbank.children).forEach((c) => (c.disabled = true));
    Array.from(el.flashbackAnswer.children).forEach((c) => (c.disabled = true));
    const isCorrect = placed.map((i) => words[i]).join(" ") === item.en;
    el.flashbackAnswer.classList.add(isCorrect ? "build-correct" : "build-wrong");
    const audioDone = playAudio(item.en, null);
    resolveFlashback(isCorrect, item, audioDone);
  }

  renderAnswer();
  renderBank();
}

function resolveFlashback(isCorrect, item, audioDone) {
  const target = state.reviewQueue.find((r) => r.en === item.en);
  if (isCorrect) playCorrectSfx();
  else playWrongSfx();

  if (isCorrect) {
    el.flashbackFeedback.textContent = heartRecoveryMode ? "✅ 记住了！回一颗心 ❤️" : "✅ 记住了！";
    if (target) {
      if (target.status === "pendingFinal") {
        // 长间隔之后再考一次也答对了：真正学会，移出队列
        state.reviewQueue = state.reviewQueue.filter((r) => r.en !== item.en);
      } else {
        target.streak += 1;
        if (target.streak >= 2) {
          // 短期内连对2次，先别急着判定"学会"，等够长的间隔再做最终确认
          target.status = "pendingFinal";
          target.queuedAtScene = state.sceneIndex;
        }
      }
    }
    if (heartRecoveryMode) {
      // 心数清零时专门开的复习通道：答对就还一颗心，跟平常场景末尾/断点热身
      // 的闪回（不带这个标记）区分开，不是随便一次复习都送心。
      state.hearts = Math.min(MAX_HEARTS, (state.hearts ?? MAX_HEARTS) + 1);
      renderHeartsDisplay();
    }
  } else {
    el.flashbackFeedback.textContent = `❌ 正确答案：${item.en}`;
    if (target) {
      target.streak = 0;
      target.status = "active";
      target.queuedAtScene = state.sceneIndex;
    }
  }
  saveState();

  // 等配音播完，再留一点时间看反馈文字，才翻页——不是固定 1200ms 硬切
  Promise.resolve(audioDone).then(() => {
    setTimeout(() => {
      pendingFlashback.shift();
      if (pendingFlashback.length > 0) {
        showFlashback();
      } else {
        el.flashbackOverlay.classList.remove("visible");
        flashbackOnComplete();
      }
    }, 500);
  });
}

function showEndScreen() {
  state.finished = true;
  saveState();
  el.choices.innerHTML = "";
  el.gameScreen.classList.add("hidden");
  el.endScreen.classList.remove("hidden");
  renderStreakUI(); // 连续打卡徽章/提醒横幅在 header 里，不属于 game-screen，结局页也要照常显示
  const totalXp = Object.values(state.skills).reduce((a, b) => a + b, 0);
  el.endSummary.innerHTML = `
    <p>你在多伦多安顿了下来——开了账户、租了房、认识了室友——但那张旧照片和地址一直没放下。今晚，你决定明天就去看看。</p>
    <p style="opacity:.7">故事还在继续，敬请期待下一段。</p>
    <p>总经验值：${totalXp} ・ 学会词汇：${state.learnedVocab.length} 个</p>
    <p>${Object.entries(GAME_CONTENT.skillMeta)
      .map(([k, m]) => `${m.icon} ${m.label} ${state.skills[k] || 0}/${SKILL_MAX[k] || 0}`)
      .join(" ・ ")}</p>
  `;
}

function resetGame() {
  localStorage.removeItem(SAVE_KEY);
  state = freshState();
  if (window.GameAuth) window.GameAuth.pushSave(state); // 登录了的话云端存档也一起清空
  pendingFlashback = [];
  el.endScreen.classList.add("hidden");
  el.gameScreen.classList.remove("hidden");
  renderScene();
}

el.resetBtn.addEventListener("click", () => {
  el.accountMenu.classList.add("hidden");
  if (confirm("确定要重新开始吗？当前进度会清空。")) resetGame();
});
el.restartBtn.addEventListener("click", resetGame);
el.npcAudioBtn.addEventListener("click", () => {
  playAudio(currentNode().npcLine.en, el.npcAudioBtn);
});
el.transitionContinueBtn.addEventListener("click", () => {
  el.transitionOverlay.classList.remove("visible");
  renderScene();
});
el.zhToggleBtn.addEventListener("click", () => {
  hideZh = !hideZh;
  localStorage.setItem(ZH_HIDE_KEY, hideZh ? "1" : "0");
  applyZhVisibility();
  el.accountMenu.classList.add("hidden");
});

// 昵称：登录后随机配一个"形容词+蔬果"的花名（比如"奔跑的土豆"），不用邮箱本身，
// 按 user.id 存进 localStorage 只生成一次——同一个账号每次登录看到的都是同一个名字，
// 不会一刷新就换掉。
const NICKNAME_ADJ = [
  "奔跑的", "快乐的", "神秘的", "勇敢的", "淡定的", "机智的", "爱笑的", "闪亮的",
  "悠闲的", "话痨的", "元气满满的", "迷路的", "摸鱼的", "热情的", "安静的", "调皮的",
  "打盹的", "路痴的", "好奇的", "慢悠悠的"
];
const NICKNAME_NOUN = [
  "土豆", "西红柿", "香蕉", "苹果", "菠萝", "南瓜", "西瓜", "橙子",
  "葡萄", "洋葱", "萝卜", "芒果", "椰子", "草莓", "冬瓜", "白菜",
  "玉米", "柠檬", "牛油果", "哈密瓜"
];
const NICKNAME_KEY_PREFIX = "eng-rpg-nickname-";

function getNickname(user) {
  const key = NICKNAME_KEY_PREFIX + (user.id || user.email || "anon");
  let name = localStorage.getItem(key);
  if (!name) {
    const adj = NICKNAME_ADJ[Math.floor(Math.random() * NICKNAME_ADJ.length)];
    const noun = NICKNAME_NOUN[Math.floor(Math.random() * NICKNAME_NOUN.length)];
    name = adj + noun;
    localStorage.setItem(key, name);
  }
  return name;
}

// 顶部左边的身份标签：优先显示玩家自己起的名字（state.playerName，不需要登录也能设置），
// 没设置名字才退回"登录了显示花名 / 没登录显示请登录"这套原逻辑。命名跟登录状态解耦——
// 登录只管跨设备同步存档，不是"能不能给角色起名"的前提，上手门槛更低。
// 佩戴了称号（state.equippedTitle）的话，名字前面会带上成就的 icon+标题。
function renderIdentityBadge() {
  const loggedIn = !!(window.GameAuth && window.GameAuth.getUser());
  const name = state.playerName || (loggedIn ? getNickname(window.GameAuth.getUser()) : null);
  if (!name) {
    el.userBadge.textContent = "请登录";
    el.userBadge.classList.remove("logged-in");
    return;
  }
  const titleObj = ACHIEVEMENTS.find((a) => a.id === state.equippedTitle);
  el.userBadge.textContent = titleObj ? `${titleObj.icon}${titleObj.title} · ${name}` : name;
  el.userBadge.classList.add("logged-in");
}

// 右上角 ☰ 菜单是两回事：☰ 一直只是"打开菜单"，不再随登录状态换文字。显示中文/重新开始
// 常驻菜单里；账号区随登录状态在"登录账号"入口和"邮箱 + 退出登录"之间切换。
// 登录状态变化由 auth.js 的 onAuthChange 驱动。
function renderAuthPanel(user) {
  const loggedIn = !!user;
  renderIdentityBadge();
  el.accountLoggedOutItem.classList.toggle("hidden", loggedIn);
  el.accountLoggedInItem.classList.toggle("hidden", !loggedIn);
  if (loggedIn) {
    el.accountMenuEmail.textContent = user.email || "";
    // 刚登录：把当前总分立刻推一次，不用等下一次答对题才上榜。
    const totalXp = Object.values(state.skills).reduce((a, b) => a + b, 0);
    window.GameAuth.pushLeaderboard({ nickname: getNickname(user), totalXp });
  }
  renderLeaderboard();
}

// 头像可选项固定这几个——都是清楚男性形象的 emoji，跟"主角是男性"这条项目约束保持一致，
// 不引入女性/中性选项。
const AVATAR_OPTIONS = ["👨", "🧑‍🦱", "🧔", "👨‍🦰", "🧑‍🦲", "👨‍🦳"];

function renderAvatarPicker() {
  el.avatarPicker.innerHTML = "";
  AVATAR_OPTIONS.forEach((emoji) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "avatar-option";
    btn.textContent = emoji;
    if ((state.playerAvatar || "👨") === emoji) btn.classList.add("selected");
    btn.addEventListener("click", () => {
      el.avatarPicker.querySelectorAll(".avatar-option").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      el.avatarPicker.dataset.selected = emoji;
    });
    el.avatarPicker.appendChild(btn);
  });
  el.avatarPicker.dataset.selected = state.playerAvatar || "👨";
}

el.characterEditBtn.addEventListener("click", () => {
  el.accountMenu.classList.add("hidden");
  el.characterNameInput.value = state.playerName || "";
  renderAvatarPicker();
  el.characterOverlay.classList.add("visible");
});
el.characterCloseBtn.addEventListener("click", () => {
  el.characterOverlay.classList.remove("visible");
});
el.characterSaveBtn.addEventListener("click", () => {
  const name = el.characterNameInput.value.trim();
  state.playerName = name || null;
  state.playerAvatar = el.avatarPicker.dataset.selected || "👨";
  saveState();
  renderIdentityBadge();
  el.characterOverlay.classList.remove("visible");
});

// 成就墙：网格列出全部 ACHIEVEMENTS，未解锁的灰置+锁图标；已解锁的点一下佩戴/取消佩戴。
function renderAchievementsGrid() {
  const unlocked = state.unlockedAchievements || [];
  el.achievementsGrid.innerHTML = "";
  ACHIEVEMENTS.forEach((a) => {
    const isUnlocked = unlocked.includes(a.id);
    const isEquipped = state.equippedTitle === a.id;
    const card = document.createElement("button");
    card.type = "button";
    card.className = "achievement-card" + (isUnlocked ? " unlocked" : " locked") + (isEquipped ? " equipped" : "");
    card.innerHTML = `
      <div class="achievement-card-icon">${isUnlocked ? a.icon : "🔒"}</div>
      <div class="achievement-card-title">${isUnlocked ? a.title : "？？？"}</div>
    `;
    if (isUnlocked) {
      card.addEventListener("click", () => {
        state.equippedTitle = isEquipped ? null : a.id;
        saveState();
        renderIdentityBadge();
        renderAchievementsGrid();
      });
    } else {
      card.disabled = true;
    }
    el.achievementsGrid.appendChild(card);
  });
}

el.achievementsBtn.addEventListener("click", () => {
  el.accountMenu.classList.add("hidden");
  renderAchievementsGrid();
  el.achievementsOverlay.classList.add("visible");
});
el.achievementsCloseBtn.addEventListener("click", () => {
  el.achievementsOverlay.classList.remove("visible");
});

function resetAuthForm() {
  el.authEmailStep.classList.remove("hidden");
  el.authEmailSentStep.classList.add("hidden");
  el.authError.textContent = "";
}
