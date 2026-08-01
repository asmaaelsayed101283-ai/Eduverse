/* =================================================================
   EDUVERSE — LESSON ENGINE SCRIPT
   Vanilla JS, no frameworks. This is a TEMPLATE ENGINE ONLY:
   it contains no real subject content — every string below is a
   placeholder that a future authoring step (manual or auto-generated
   from an uploaded PDF/Word/PPTX file) will replace.

   ===============================================================
   FUTURE CAPABILITY — DOCUMENT-TO-MISSION PIPELINE
   ===============================================================
   The whole engine is built around one data shape: a mission is a
   title + objective + an ordered list of "blocks". A future document
   parser only needs to produce objects shaped like the ones in
   `missionsData` below — nothing in the rendering code
   (`buildMissionCard`, `renderBlock`, `renderMission`) needs to know
   or care whether a mission came from a teacher's manual entry or
   from an automatic PDF/Word/PPTX import. That parser would plug in
   at `loadMissionsFromDocument()` at the bottom of this file, which
   is intentionally left as a documented hook, not implemented here.
   ================================================================= */

/**
 * SUBJECT VISUAL IDENTITY LOOKUP (theming only — no lesson content)
 * Same pattern used on units.js, so a mission opened from any world
 * keeps that world's colors and icon. Falls back to a generic theme
 * when no ?world= param is present.
 */
const subjectsMeta = {
  general: { name: "مادتك الدراسية", icon: "📘", w1: "#3A7BFF", w2: "#8B5CF6" },
  science: { name: "عالم العلوم", icon: "🧪", w1: "#3A7BFF", w2: "#22D3EE" },
  english: { name: "عالم اللغة الإنجليزية", icon: "🇬🇧", w1: "#8B5CF6", w2: "#3A7BFF" },
  math: { name: "عالم الرياضيات", icon: "➗", w1: "#22D3EE", w2: "#8B5CF6" },
  arabic: { name: "عالم اللغة العربية", icon: "📖", w1: "#FF9F45", w2: "#8B5CF6" },
  social: { name: "عالم الدراسات الاجتماعية", icon: "🌍", w1: "#22D3EE", w2: "#FF9F45" },
  ict: { name: "عالم الحاسوب وتقنية المعلومات", icon: "💻", w1: "#3A7BFF", w2: "#8B5CF6" },
};

/**
 * Labels/icons for known block types. `renderBlock()` falls back to a
 * generic label for any type it doesn't recognize, so a future
 * document parser can introduce new block types without this file
 * needing an update for the engine to keep working.
 */
const blockTypeMeta = {
  interactive: { icon: "📖", label: "منطقة المحتوى التفاعلي" },
  activity: { icon: "🎮", label: "منطقة النشاط" },
  challenge: { icon: "🏆", label: "منطقة التحدي" },
};

/**
 * MISSIONS DATA (template placeholders only)
 * `blocks` is an ordered array so the number/order of content areas
 * per mission is flexible — a document-generated mission might have
 * 2 blocks, another might have 4.
 */
const missionsData = [
  {
    number: 1,
    title: "عنوان المهمة الأولى",
    objective: "سيظهر هدف هذه المهمة هنا بعد إضافة محتوى الدرس.",
    icon: "🎯",
    blocks: [
      { type: "interactive", placeholder: "سيتم إنشاء المحتوى التفاعلي تلقائيًا هنا من ملف الدرس المرفوع (PDF / Word / PowerPoint) أو يُضاف يدويًا." },
      { type: "activity", placeholder: "عنصر نائب لنشاط تطبيقي قصير مرتبط بهذه المهمة." },
      { type: "challenge", placeholder: "عنصر نائب لتحدٍّ يختبر فهم الطالب لهذه المهمة." },
    ],
    summary: "سيظهر هنا ملخص لما تعلمه الطالب في هذه المهمة.",
    rewards: { xp: 40, coins: 15, stars: 3, badgeIcon: "🥉", badgeName: "شارة البداية" },
  },
  {
    number: 2,
    title: "عنوان المهمة الثانية",
    objective: "سيظهر هدف هذه المهمة هنا بعد إضافة محتوى الدرس.",
    icon: "🧩",
    blocks: [
      { type: "interactive", placeholder: "عنصر نائب لمحتوى تفاعلي — سيُستبدل بمحتوى حقيقي لاحقًا." },
      { type: "activity", placeholder: "عنصر نائب لنشاط تطبيقي." },
      { type: "challenge", placeholder: "عنصر نائب لتحدٍّ إضافي." },
    ],
    summary: "سيظهر هنا ملخص لما تعلمه الطالب في هذه المهمة.",
    rewards: { xp: 55, coins: 20, stars: 2, badgeIcon: "🥈", badgeName: "شارة الاستمرار" },
  },
  {
    number: 3,
    title: "عنوان المهمة الثالثة",
    objective: "سيظهر هدف هذه المهمة هنا بعد إضافة محتوى الدرس.",
    icon: "🚀",
    blocks: [
      { type: "interactive", placeholder: "عنصر نائب لمحتوى تفاعلي ختامي." },
      { type: "activity", placeholder: "عنصر نائب لنشاط ختامي." },
      { type: "challenge", placeholder: "عنصر نائب للتحدي الأخير في هذا الدرس." },
    ],
    summary: "سيظهر هنا ملخص لما تعلمه الطالب في هذه المهمة.",
    rewards: { xp: 70, coins: 25, stars: 3, badgeIcon: "🥇", badgeName: "شارة إتمام الدرس" },
  },
];

/** In-memory session state — no backend/storage yet, per platform architecture. */
const state = {
  subject: subjectsMeta.general,
  missionIndex: 0,
  level: 4,
  xp: 0,
  coins: 0,
  achievements: 0,
};

/** Reads ?world=<id> from the URL, falling back to the generic theme. */
function getSelectedSubject() {
  const params = new URLSearchParams(window.location.search);
  const worldId = params.get("world");
  return subjectsMeta[worldId] || subjectsMeta.general;
}

/** Shared count-up animation (ease-out cubic), used for XP/coins in the top bar. */
function countUp(el, from, to, duration = 900) {
  if (!el) return;
  const start = performance.now();
  const step = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(from + (to - from) * eased).toLocaleString("ar");
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/**
 * Scatters a few faint floating shapes behind the mission stage,
 * using the current subject's icon for a subtle themed ambiance.
 */
function renderStageBackground(subject) {
  const bg = document.getElementById("missionStageBg");
  if (!bg) return;
  const positions = [
    { top: "10%", left: "8%" }, { top: "20%", left: "85%" },
    { top: "55%", left: "5%" }, { top: "65%", left: "90%" },
    { top: "85%", left: "15%" },
  ];
  bg.innerHTML = positions
    .map((p, i) => `<span class="mission-stage__shape" style="top:${p.top}; left:${p.left}; animation-delay:${i * 0.6}s">${subject.icon}</span>`)
    .join("");
}

/** Sets the top bar's subject icon/name and the "return to unit" link. */
function renderTopbarIdentity(subject) {
  const iconEl = document.getElementById("topbarSubjectIcon");
  const link = document.getElementById("topbarSubjectLink");
  const returnBtn = document.getElementById("returnToUnitBtn");
  const worldQuery = `units.html?world=${encodeURIComponent(
    Object.keys(subjectsMeta).find((key) => subjectsMeta[key] === subject) || "general"
  )}`;

  if (iconEl) iconEl.textContent = subject.icon;
  if (link) link.href = worldQuery;
  if (returnBtn) returnBtn.href = worldQuery;

  document.querySelectorAll(".mission-topbar, .mission-card, .mission-card__illustration").forEach((el) => {
    el.style.setProperty("--w1", subject.w1);
    el.style.setProperty("--w2", subject.w2);
  });
}

/** Renders the mission-step dots (one per mission) in the top bar. */
function renderMissionDots() {
  const dotsEl = document.getElementById("topbarMissionDots");
  if (!dotsEl) return;
  dotsEl.innerHTML = missionsData
    .map((_, i) => {
      let cls = "mission-topbar__dot";
      if (i < state.missionIndex) cls += " is-done";
      if (i === state.missionIndex) cls += " is-current";
      return `<span class="${cls}"></span>`;
    })
    .join("");
}

/** Updates the top bar's lesson label, progress bar, and stat chips. */
function renderTopbarStatus() {
  const missionLabel = document.getElementById("topbarMissionLabel");
  const progressFill = document.getElementById("topbarProgressFill");
  const levelEl = document.getElementById("topbarLevel");
  const achievementsEl = document.getElementById("topbarAchievements");

  if (missionLabel) missionLabel.textContent = `المهمة ${state.missionIndex + 1} من ${missionsData.length}`;
  if (levelEl) levelEl.textContent = state.level;
  if (achievementsEl) achievementsEl.textContent = state.achievements;

  if (progressFill) {
    const pct = Math.round((state.missionIndex / missionsData.length) * 100);
    requestAnimationFrame(() => (progressFill.style.width = `${pct}%`));
  }

  renderMissionDots();
}

/**
 * Renders one content block (interactive / activity / challenge / or
 * any future type) using the shared placeholder-box treatment.
 */
function renderBlock(block) {
  const meta = blockTypeMeta[block.type] || { icon: "🧩", label: "منطقة محتوى" };
  return `
    <div class="mission-block" data-block-type="${block.type}">
      <h3>${meta.icon} ${meta.label}</h3>
      <div class="placeholder-box">${block.placeholder}</div>
    </div>
  `;
}

/** Builds the full mission card markup for one mission object. */
function buildMissionCard(mission, subject) {
  const stepsMarkup = mission.blocks
    .map((b) => {
      const meta = blockTypeMeta[b.type] || { icon: "🧩", label: "محتوى" };
      return `<span class="mission-step"><span class="mission-step__icon">${meta.icon}</span>${meta.label}</span>`;
    })
    .join("");

  return `
    <article class="mission-card" style="--w1:${subject.w1}; --w2:${subject.w2}">
      <div class="mission-card__header">
        <span class="mission-card__badge">المهمة ${mission.number} من ${missionsData.length}</span>
        <h1 class="mission-card__title">${mission.title}</h1>
        <p class="mission-card__objective"><strong>هدف المهمة:</strong> ${mission.objective}</p>
      </div>

      <div class="mission-card__illustration"><span>${mission.icon}</span></div>

      <div class="mission-steps">${stepsMarkup}</div>

      ${mission.blocks.map(renderBlock).join("")}

      <div class="mission-summary">
        <h3>📋 ملخص المهمة</h3>
        <p>${mission.summary}</p>
      </div>

      <button type="button" class="btn btn--primary btn--lg mission-card__next-inline has-ripple" id="inlineNextMissionBtn">
        إنهاء هذه المهمة ▶
      </button>
    </article>
  `;
}

/** Renders the current mission into the stage and refreshes the top bar. */
function renderMission() {
  const content = document.getElementById("missionContent");
  const mission = missionsData[state.missionIndex];
  if (!content || !mission) return;

  content.innerHTML = buildMissionCard(mission, state.subject);
  renderTopbarStatus();

  // Both the inline button and the bottom-bar button trigger the same action.
  const inlineBtn = document.getElementById("inlineNextMissionBtn");
  if (inlineBtn) inlineBtn.addEventListener("click", handleNextMissionClick);

  updateNavButtonsState();
}

/** Disables the "previous" button on the first mission. */
function updateNavButtonsState() {
  const prevBtn = document.getElementById("prevMissionBtn");
  if (!prevBtn) return;
  prevBtn.disabled = state.missionIndex === 0;
  prevBtn.style.opacity = state.missionIndex === 0 ? "0.45" : "1";
  prevBtn.style.cursor = state.missionIndex === 0 ? "not-allowed" : "pointer";
}

/** Spawns a small confetti burst inside the mission-complete card. */
function playConfetti() {
  const field = document.getElementById("completeConfetti");
  if (!field) return;
  field.innerHTML = "";
  const colors = ["#3A7BFF", "#8B5CF6", "#22D3EE", "#FF9F45"];

  for (let i = 0; i < 18; i++) {
    const dot = document.createElement("span");
    dot.className = "confetti-dot";
    const angle = Math.random() * Math.PI * 2;
    const distance = 80 + Math.random() * 60;
    dot.style.setProperty("--tx", `${Math.cos(angle) * distance}px`);
    dot.style.setProperty("--ty", `${Math.sin(angle) * distance}px`);
    dot.style.setProperty("--rot", `${Math.random() * 360}deg`);
    dot.style.setProperty("--c", colors[i % colors.length]);
    dot.style.animationDelay = `${Math.random() * 0.15}s`;
    field.appendChild(dot);
  }
}

/** Shows the Mission Complete overlay with that mission's rewards. */
function showMissionComplete(mission) {
  const overlay = document.getElementById("missionCompleteOverlay");
  const xpEl = document.getElementById("completeXp");
  const coinsEl = document.getElementById("completeCoins");
  const starsEl = document.getElementById("completeStars");
  const badgeIconEl = document.getElementById("completeBadgeRow");
  const badgeNameEl = document.getElementById("completeBadgeName");
  const continueBtn = document.getElementById("completeContinueBtn");
  const isLastMission = state.missionIndex === missionsData.length - 1;

  if (!overlay) return;

  const prevXp = state.xp;
  const prevCoins = state.coins;
  state.xp += mission.rewards.xp;
  state.coins += mission.rewards.coins;
  state.achievements += 1;

  if (xpEl) countUp(xpEl, 0, mission.rewards.xp);
  if (coinsEl) countUp(coinsEl, 0, mission.rewards.coins);
  if (starsEl) starsEl.textContent = "⭐".repeat(mission.rewards.stars) + "☆".repeat(3 - mission.rewards.stars);
  if (badgeIconEl) badgeIconEl.querySelector(".mission-complete-card__badge-icon").textContent = mission.rewards.badgeIcon;
  if (badgeNameEl) badgeNameEl.textContent = mission.rewards.badgeName;
  if (continueBtn) {
    continueBtn.textContent = isLastMission ? "إنهاء الدرس والانتقال للمكافآت" : "المتابعة إلى المهمة التالية";
  }

  overlay.classList.add("is-active");
  playConfetti();

  // Reflect the new cumulative XP/coins in the top bar behind the overlay.
  const topbarXp = document.getElementById("topbarXp");
  const topbarCoins = document.getElementById("topbarCoins");
  countUp(topbarXp, prevXp, state.xp);
  countUp(topbarCoins, prevCoins, state.coins);
}

/** Hides the Mission Complete overlay. */
function hideMissionComplete() {
  const overlay = document.getElementById("missionCompleteOverlay");
  if (overlay) overlay.classList.remove("is-active");
}

/** Handles both the bottom-bar and inline "next mission" buttons. */
function handleNextMissionClick() {
  const mission = missionsData[state.missionIndex];
  showMissionComplete(mission);
}

/**
 * Handles the overlay's "Continue" button: advances to the next
 * mission (playing its unlock via the dot/progress transitions), or
 * — on the final mission — hands off toward Rewards/Certificate.
 * Those pages are a future phase, so for now this returns to the
 * Units page as the most useful available destination.
 */
function handleCompleteContinue() {
  const isLastMission = state.missionIndex === missionsData.length - 1;
  hideMissionComplete();

  if (isLastMission) {
    // FUTURE HOOK: once built, this should navigate to the Rewards
    // screen and then the Certificate page instead of Units.
    window.location.href = document.getElementById("returnToUnitBtn").href;
    return;
  }

  state.missionIndex += 1;
  renderMission(); // mission-card's entrance animation doubles as the "unlock" effect
}

/** Moves to the previous mission (no celebration, just navigation). */
function handlePrevMissionClick() {
  if (state.missionIndex === 0) return;
  state.missionIndex -= 1;
  renderMission();
}

/** Brief toast acknowledging a manual "Save Progress" click. */
function handleSaveProgressClick() {
  let toast = document.querySelector(".save-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "save-toast";
    toast.textContent = "✅ تم حفظ تقدمك";
    document.body.appendChild(toast);
  }
  toast.classList.add("is-visible");
  window.clearTimeout(handleSaveProgressClick._timer);
  handleSaveProgressClick._timer = window.setTimeout(() => toast.classList.remove("is-visible"), 1800);
}

/** Ripple effect for any `.has-ripple` button (shared visual language with other pages). */
function spawnRipple(button, event) {
  const rect = button.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const ripple = document.createElement("span");
  ripple.className = "ripple";
  ripple.style.width = `${size}px`;
  ripple.style.height = `${size}px`;
  ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
  ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
  button.appendChild(ripple);
  ripple.addEventListener("animationend", () => ripple.remove());
}

function setupRippleDelegation() {
  document.addEventListener("click", (event) => {
    const button = event.target.closest(".has-ripple");
    if (button) spawnRipple(button, event);
  });
}

/** Wires up the bottom bar and overlay controls (static elements, bound once). */
function setupControls() {
  document.getElementById("nextMissionBtn")?.addEventListener("click", handleNextMissionClick);
  document.getElementById("prevMissionBtn")?.addEventListener("click", handlePrevMissionClick);
  document.getElementById("saveProgressBtn")?.addEventListener("click", handleSaveProgressClick);
  document.getElementById("completeContinueBtn")?.addEventListener("click", handleCompleteContinue);
}

/**
 * FUTURE HOOK (not implemented in this phase):
 * A later phase will let a teacher upload a PDF/Word/PPTX file and
 * have a parser generate an array of mission objects shaped exactly
 * like the ones in `missionsData`. That function would end by calling
 * something like `missionsData = parsedMissions; renderMission();` —
 * no other part of this engine would need to change.
 */
function loadMissionsFromDocument(/* file */) {
  // Intentionally left unimplemented for this phase.
}

/** Page entry point. */
function initLessonEngine() {
  state.subject = getSelectedSubject();
  renderStageBackground(state.subject);
  renderTopbarIdentity(state.subject);
  renderMission();
  setupControls();
  setupRippleDelegation();
}

document.addEventListener("DOMContentLoaded", initLessonEngine);
