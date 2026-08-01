/* =================================================================
   EDUVERSE — LESSON 1 SCRIPT: "Structure of the Atom"
   (Science World → Unit 1: The Matter → Lesson 1)

   Content source: ONLY the attached lesson PDF pages 9–23.
   No scientific fact below was invented — every explanation,
   example, and question is taken directly from that source. Where
   the source lesson didn't fully specify something needed for a
   placeholder (e.g. exact drag targets), it is left as a generic
   placeholder rather than guessed.

   This file follows the exact same rendering pattern as
   js/lesson-engine.js (buildMissionCard / renderBlock / mission
   state machine), duplicated here rather than imported — ES modules
   don't share scope across files, and the Lesson Engine files are
   not to be modified. Only the DATA is lesson-specific.

   NO ACTIVITY LOGIC IS IMPLEMENTED: every Illustration / Activity /
   Challenge block below is a labeled placeholder container only.
   ================================================================= */

/** This lesson always belongs to the Science World. */
const subject = { name: "عالم العلوم", icon: "🧪", w1: "#3A7BFF", w2: "#22D3EE" };

/**
 * Labels/icons for the base block types used by the Lesson Engine.
 */
const blockTypeMeta = {
  illustration: { icon: "🖼️", label: "عنصر توضيحي" },
  interactive: { icon: "📖", label: "شرح تفاعلي" },
  activity: { icon: "🎮", label: "نشاط" },
  challenge: { icon: "🏆", label: "تحدٍّ" },
};

/**
 * Labels/icons for the specific FUTURE engagement mechanic each
 * activity/challenge block is earmarked for. Purely descriptive in
 * this phase — no drag/drop, matching, etc. logic is built yet.
 */
const engagementMeta = {
  "drag-drop": { icon: "🧲", label: "Drag & Drop" },
  matching: { icon: "🔗", label: "Matching" },
  "click-discover": { icon: "🔍", label: "Click to Discover" },
  "flip-cards": { icon: "🃏", label: "Flip Cards" },
  hotspots: { icon: "📍", label: "Hotspots" },
  "mini-challenge": { icon: "🎯", label: "Mini Challenge" },
  timeline: { icon: "🕰️", label: "Interactive Timeline" },
  puzzle: { icon: "🧩", label: "Puzzle" },
};

/**
 * MISSIONS DATA — real content from Lesson 1, split into 3 missions
 * that follow the source lesson's own structure:
 *   Mission 1 — Matter & The Atom (what matter is, atom as building
 *               unit, history of the atomic model)
 *   Mission 2 — Components of the Atom & Chemical Symbols
 *   Mission 3 — Energy Levels & Isotopes
 */
const missionsData = [
  {
    number: 1,
    title: "Matter & The Atom",
    icon: "⚛️",
    objective: "Understand what matter is, and learn that the atom is the building unit of matter — through the history of how scientists discovered its structure.",
    blocks: [
      {
        type: "illustration",
        caption: "Illustration: planet Earth held in a hand — everything on Earth's surface is matter.",
      },
      {
        type: "interactive",
        engagement: "click-discover",
        content: `<strong>Matter:</strong> Anything that has mass and volume (occupies space). Matter exists in three states: solid, liquid, and gas.
        <br/><br/>Take care: some people believe gases are not matter because they are invisible — but gases ARE matter.`,
      },
      {
        type: "illustration",
        caption: "Illustration: 'Building Units' — a house is built of floors → apartments → walls → bricks, so the brick is the building unit of the house. Similarly, the atom is the building and structural unit of matter.",
      },
      {
        type: "interactive",
        engagement: "timeline",
        content: `A brief history of the atomic model:
        <br/>• <strong>Ancient times:</strong> Greek philosophers believed matter was made up of small, indivisible parts called atoms.
        <br/>• <strong>Early 19th century:</strong> Scientist Dalton proposed the first scientific atomic theory, suggesting atoms are indivisible.
        <br/>• <strong>1909:</strong> Scientist Rutherford developed the first experimental model of the atom.
        <br/><br/><em>Scientist Ernest Rutherford</em> was a New Zealand scientist, born in 1871. He was awarded the Nobel Prize in Chemistry in 1908, and died in 1937. In recognition of his efforts, New Zealand honored him by placing his image on its highest-value banknote.`,
      },
      {
        type: "activity",
        engagement: "hotspots",
        content: "Explore Rutherford's model of the atom: a central nucleus (containing protons and neutrons) surrounded by electrons that revolve around it at high speed in energy levels. Note: the nucleus occupies a very small space in the atom — if the atom were the size of a baseball field, the nucleus would be the size of a pinhead at the center.",
      },
      {
        type: "challenge",
        engagement: "mini-challenge",
        content: "Using the Sphinx example — Limestone rocks → Calcium carbonate substance → Calcium carbonate molecules → Atoms — identify the building unit of the Sphinx statue.",
      },
    ],
    summary: "Matter is anything that has mass and volume, and it exists as a solid, liquid, or gas. The atom is the building and structural unit of all matter. From ancient Greek philosophers to Dalton and Rutherford, scientists gradually discovered that the atom has an internal structure: a central nucleus surrounded by revolving electrons.",
    rewards: { xp: 40, coins: 15, stars: 3, badgeIcon: "🥉", badgeName: "Atom Basics Badge" },
  },
  {
    number: 2,
    title: "Components of the Atom & Chemical Symbols",
    icon: "🧬",
    objective: "Learn the properties of the atom's three subatomic particles, and the rules used to write the chemical symbols of elements.",
    blocks: [
      {
        type: "illustration",
        caption: "Illustration: the proton, neutron, and electron symbols — positively, neutrally, and negatively charged particles.",
      },
      {
        type: "interactive",
        engagement: "matching",
        content: `Protons, neutrons, and electrons are subatomic particles, with these properties:
        <br/>• <strong>Proton (p):</strong> relative electric charge +1, mass ≈ 1 u — positively charged.
        <br/>• <strong>Neutron (n):</strong> relative electric charge 0, mass ≈ 1 u — neutrally charged.
        <br/>• <strong>Electron (e⁻):</strong> relative electric charge −1, mass ≈ 1/1836 u — negatively charged.
        <br/><br/>The charge of a proton is equal to the charge of an electron in quantity, but opposite in type.`,
      },
      {
        type: "interactive",
        engagement: "click-discover",
        content: `Key facts from the lesson:
        <br/>• The nucleus of an atom is positively charged, because it contains positively charged protons and neutrally charged neutrons.
        <br/>• The mass of a proton equals the mass of a neutron.
        <br/>• The mass of electrons is very small compared to the mass of the nucleus's particles — so it is neglected when calculating the mass of an atom. Therefore, the mass of an atom is concentrated in its nucleus.`,
      },
      {
        type: "activity",
        engagement: "flip-cards",
        content: "Rules for element symbols: (1) An element's symbol represents a single atom of that element. (2) If the English name matches the Latin name, use the first capital letter (e.g. Carbon → C, Nitrogen → N) or the first two letters — first capital, second small (e.g. Calcium → Ca). (3) If the English name does not match the Latin name, the symbol follows the Latin name (e.g. Sodium → Na from Natrium, Potassium → K from Kalium, Copper → Cu from Cuprum, Iron → Fe from Ferrum). Flip each card to reveal an element's symbol, using the lesson's table of famous elements (Hydrogen–H, Helium–He, Oxygen–O, Iron–Fe, Sodium–Na, Potassium–K, Copper–Cu, and more).",
      },
      {
        type: "challenge",
        engagement: "mini-challenge",
        content: "Life Application — NPK Fertilizer: Nitrogen (N), Phosphorus (P), and Potassium (K) are the elements essential for plant growth (N greens the leaves, P strengthens the roots, K helps healthy growth). Question: which of these substances contains all three essential elements? (a) H₃PO₄ (b) KNO₃ (c) NH₄K₂PO₄ (d) NH₄NO₃",
      },
    ],
    summary: "An atom is made of three subatomic particles — protons (+), neutrons (neutral), and electrons (−) — and almost all of its mass is concentrated in the nucleus. Elements are represented using chemical symbols, based on either their English or their Latin names.",
    rewards: { xp: 55, coins: 20, stars: 2, badgeIcon: "🥈", badgeName: "Symbols & Particles Badge" },
  },
  {
    number: 3,
    title: "Energy Levels & Isotopes",
    icon: "🌀",
    objective: "Learn how electrons are distributed in energy levels, how to find an element's atomic number, and understand what isotopes are.",
    blocks: [
      {
        type: "illustration",
        caption: "Illustration: the K, L, M, N energy levels around the nucleus, with electrons revolving in each.",
      },
      {
        type: "interactive",
        engagement: "click-discover",
        content: `Electrons revolve around the nucleus in up to seven main energy levels, depending on their energy. Each of the first four levels is saturated with a specific number of electrons, given by <strong>2n²</strong> (n = level number): K (n=1) → 2e⁻, L (n=2) → 8e⁻, M (n=3) → 18e⁻, N (n=4) → 32e⁻.
        <br/><br/>The energy of an electron increases the farther its level is from the nucleus, and the energy difference between consecutive levels decreases as the distance from the nucleus increases.`,
      },
      {
        type: "interactive",
        engagement: "puzzle",
        content: `Rules for electron configuration: (1) The first energy level fills with electrons first, then the higher levels fill successively. (2) The outermost (last) energy level of any atom cannot hold more than 8 electrons, except level K, which cannot hold more than 2.
        <br/><br/><strong>Example — Potassium (atomic number 19, mass number 39):</strong> K fills with 2e⁻ (17 remain) → L fills with 8e⁻ (9 remain) → M can only take 8 (since the outer level caps at 8), so M fills with 8e⁻ (1 remains) → the last electron goes to N. Configuration: 2, 8, 8, 1.`,
      },
      {
        type: "activity",
        engagement: "drag-drop",
        content: "Build an element's electron configuration by dragging electrons into the K, L, M, N levels in order, following the filling rules above. (Reference example from the lesson: Magnesium, 12 electrons, correct configuration 2, 8, 2 — the two incorrect attempts shown in the lesson break the 'fill the outermost level last' and 'max 8 electrons per level' rules.)",
      },
      {
        type: "challenge",
        engagement: "mini-challenge",
        content: "Isotopes are different forms of atoms of the same element that have the same atomic number but differ in mass number. Example — the three isotopes of Hydrogen: Protium (¹H, 0 neutrons), Deuterium (²H, 1 neutron), and Tritium (³H, 2 neutrons) — all share atomic number 1. Given a table of protons/neutrons for five elements, can you identify which two represent isotopes of the same element?",
      },
    ],
    summary: "Electrons fill energy levels starting from the one closest to the nucleus, and the outermost level never holds more than 8 electrons. An element's atomic number equals the total number of electrons in its atom. Isotopes are atoms of the same element that share the same atomic number but differ in mass number, because they have different numbers of neutrons.",
    rewards: { xp: 70, coins: 25, stars: 3, badgeIcon: "🥇", badgeName: "Atomic Structure Master Badge" },
  },
];

/** In-memory session state — no backend/storage yet, per platform architecture. */
const state = {
  missionIndex: 0,
  level: 4,
  xp: 0,
  coins: 0,
  achievements: 0,
};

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

/** Scatters a few faint floating shapes behind the mission stage. */
function renderStageBackground() {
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

/** Sets the top bar's subject colors (Science theme, fixed for this lesson). */
function renderTopbarIdentity() {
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
 * Renders one content block. Illustration blocks get the dashed
 * "image placeholder" treatment; interactive/activity/challenge
 * blocks get the standard mission-block card, with an engagement-type
 * badge shown when the block is earmarked for a specific future
 * mechanic (Drag & Drop, Matching, Flip Cards, etc.).
 */
function renderBlock(block) {
  if (block.type === "illustration") {
    return `
      <div class="illustration-placeholder">
        <span class="illustration-placeholder__icon">🖼️</span>
        <p class="illustration-placeholder__caption">${block.caption}</p>
      </div>
    `;
  }

  const meta = blockTypeMeta[block.type] || { icon: "🧩", label: "محتوى" };
  const engagement = block.engagement ? engagementMeta[block.engagement] : null;
  const engagementBadge = engagement
    ? `<span class="engagement-badge engagement-badge--${block.engagement}">${engagement.icon} ${engagement.label}</span>`
    : "";
  const engagementBoxClass = block.engagement ? ` placeholder-box--${block.engagement}` : "";

  // A few decorative hotspot dots for hotspot-type activities only.
  const hotspotDots =
    block.engagement === "hotspots"
      ? `<span class="hotspot-dot" style="top:20%; left:30%"></span>
         <span class="hotspot-dot" style="top:55%; left:70%; animation-delay:0.6s"></span>
         <span class="hotspot-dot" style="top:75%; left:20%; animation-delay:1.2s"></span>`
      : "";

  return `
    <div class="mission-block" data-block-type="${block.type}">
      <h3>${meta.icon} ${meta.label}</h3>
      ${engagementBadge}
      <div class="placeholder-box placeholder-box--content${engagementBoxClass}">
        ${hotspotDots}
        ${block.content}
      </div>
    </div>
  `;
}

/** Builds the full mission card markup for one mission object. */
function buildMissionCard(mission) {
  const stepsMarkup = mission.blocks
    .filter((b) => b.type !== "illustration")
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
        <p class="mission-card__objective"><strong>Learning objective:</strong> ${mission.objective}</p>
      </div>

      <div class="mission-card__illustration"><span>${mission.icon}</span></div>

      <div class="mission-steps">${stepsMarkup}</div>

      ${mission.blocks.map(renderBlock).join("")}

      <div class="mission-summary">
        <h3>📋 Mission Summary</h3>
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

  content.innerHTML = buildMissionCard(mission);
  renderTopbarIdentity();
  renderTopbarStatus();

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
 * mission, or — after Mission 3 — hands off toward Rewards/Certificate.
 * Those pages are a future phase, so for now this returns to the
 * Units page (Science World) as the most useful available destination.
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
  renderMission();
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

/** Page entry point. */
function initLesson1() {
  renderStageBackground();
  renderMission();
  setupControls();
  setupRippleDelegation();
}

document.addEventListener("DOMContentLoaded", initLesson1);
