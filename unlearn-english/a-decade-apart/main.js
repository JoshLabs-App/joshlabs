// main.js — 十年之约薄启动入口：账号事件挂载与云端存档收敛后进入游戏

if (window.GameAuth) window.GameAuth.onAuthChange(renderAuthPanel);

el.accountBtn.addEventListener("click", () => {
  el.accountMenu.classList.toggle("hidden");
});
// 点菜单外部的地方，自动收起菜单——左上角的身份标签不算"外部"，
// 不然它自己的点击事件冒泡到这里，会跟它下面的登录逻辑打架。
document.addEventListener("click", (e) => {
  if (
    !el.accountMenu.classList.contains("hidden") &&
    !e.target.closest(".account-wrap") &&
    e.target !== el.userBadge
  ) {
    el.accountMenu.classList.add("hidden");
  }
});
// 左上角身份标签：没登录时点一下直接弹登录框；登录了就只是个花名标签，不做别的——
// 退出登录走右上角菜单里的入口，两边不重复。
el.userBadge.addEventListener("click", () => {
  if (window.GameAuth && window.GameAuth.getUser()) return;
  resetAuthForm();
  el.authOverlay.classList.add("visible");
});
el.accountLoginBtn.addEventListener("click", () => {
  el.accountMenu.classList.add("hidden");
  resetAuthForm();
  el.authOverlay.classList.add("visible");
});
el.authCloseBtn.addEventListener("click", () => {
  el.authOverlay.classList.remove("visible");
});
el.authSendLinkBtn.addEventListener("click", async () => {
  const email = el.authEmailInput.value.trim();
  if (!email) return;
  el.authError.textContent = "";
  el.authSendLinkBtn.disabled = true;
  try {
    await window.GameAuth.sendMagicLink(email);
    el.authSentEmail.textContent = email;
    el.authEmailStep.classList.add("hidden");
    el.authEmailSentStep.classList.remove("hidden");
  } catch (e) {
    el.authError.textContent = "发送失败，请检查邮箱地址后重试";
  } finally {
    el.authSendLinkBtn.disabled = false;
  }
});
el.authRetryEmailBtn.addEventListener("click", resetAuthForm);
el.authGoogleBtn.addEventListener("click", () => {
  el.authError.textContent = "";
  window.GameAuth.signInWithGoogle().catch(() => {
    el.authError.textContent = "Google 登录暂时不可用";
  });
});
el.authSignOutBtn.addEventListener("click", async () => {
  await window.GameAuth.signOut();
  el.accountMenu.classList.add("hidden");
});

applyZhVisibility();

// 进页面直接开始，不额外插入"点击开始"的确认步骤。手机浏览器不允许没有用户
// 手势就自动放声音，所以第一句台词的自动配音在部分设备上可能放不出来——
// 玩家可以点台词旁边的 🔊 按钮手动听，不为了保证自动配音去插一个额外的点击关卡。
function startGame() {
  renderIdentityBadge(); // 不用等 GameAuth 的登录回调，playerName 设置了就先显示出来
  checkAchievements(); // 补一次成就检查——老玩家可能早就摸到某些门槛了，回来这次先算清楚
  if (state.finished) {
    showEndScreen();
  } else if (reconnectGapMs > RECONNECT_GAP_MS) {
    showReconnectWarmup();
  } else {
    renderScene();
  }
}

// 打开页面先看一下有没有已登录账号：有的话拉云端存档，跟本地比谁更新就用谁，
// 两边收敛后再正常进入游戏；没登录/云端不可用时直接跳过，不影响离线单机玩。
async function syncFromCloudThenStart() {
  if (window.GameAuth) {
    try {
      const user = await window.GameAuth.ready;
      if (user) {
        const cloud = await window.GameAuth.pullSave();
        if (cloud && (cloud.lastActiveAt || 0) > (state.lastActiveAt || 0)) {
          state = cloud;
        }
        saveState(); // 落地本地 + 回写云端，确保两边收敛到同一份
      }
    } catch (e) {
      // 云端拉取失败不阻塞游戏，继续用本地存档
    }
  }
  startGame();
}

syncFromCloudThenStart();
