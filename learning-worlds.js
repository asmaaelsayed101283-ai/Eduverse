/* =================================================================
   EDUVERSE — LEARNING WORLDS PAGE SCRIPT
   Vanilla JS, no frameworks. Mirrors the data-driven pattern used
   on the Home Page: worlds are DATA, the card markup is generated
   from that data, and the SAME rendering code will later be reused
   by js/data/subjects.js once the real Subjects/Lesson Engine phase
   begins. Adding a new world = adding one object to `worldsData`.
   ================================================================= */

/**
 * WORLDS DATA
 * Each world only changes its VISUAL identity (colors, icon, floating
 * shapes, description). Every world still points to the same lesson
 * engine — that connection is represented here by `startHref`, which
 * all worlds route through in the same way.
 */
const worldsData = [
  {
    id: "science",
    name: "عالم العلوم",
    icon: "🧪",
    desc: "استكشف المختبر، جرّب التجارب، وسافر بين الذرّات والكواكب.",
    w1: "#3A7BFF",
    w2: "#22D3EE",
    difficulty: "متوسط",
    units: 6,
    lessons: 24,
    xp: 320,
    progress: 45,
    locked: false,
    shapes: [
      { icon: "⚛️", top: "14%", left: "12%", delay: "0s" },
      { icon: "🪐", top: "62%", left: "78%", delay: "1.1s" },
      { icon: "🔬", top: "70%", left: "16%", delay: "2s" },
    ],
  },
  {
    id: "english",
    name: "عالم اللغة الإنجليزية",
    icon: "🇬🇧",
    desc: "تجوّل في شوارع لندن، وتحدّث مع شخصيات القصص لتتقن اللغة.",
    w1: "#8B5CF6",
    w2: "#3A7BFF",
    difficulty: "مبتدئ",
    units: 5,
    lessons: 20,
    xp: 210,
    progress: 70,
    locked: false,
    shapes: [
      { icon: "📚", top: "18%", left: "76%", delay: "0.4s" },
      { icon: "💬", top: "60%", left: "14%", delay: "1.4s" },
      { icon: "🎩", top: "68%", left: "80%", delay: "2.2s" },
    ],
  },
  {
    id: "math",
    name: "عالم الرياضيات",
    icon: "➗",
    desc: "ارسم الأشكال، فكّك الألغاز المنطقية، وأتقن الحساب خطوة بخطوة.",
    w1: "#22D3EE",
    w2: "#8B5CF6",
    difficulty: "متقدم",
    units: 8,
    lessons: 32,
    xp: 150,
    progress: 20,
    locked: false,
    shapes: [
      { icon: "📐", top: "16%", left: "14%", delay: "0.6s" },
      { icon: "🔺", top: "64%", left: "78%", delay: "1.6s" },
      { icon: "🔢", top: "70%", left: "18%", delay: "0.2s" },
    ],
  },
  {
    id: "arabic",
    name: "عالم اللغة العربية",
    icon: "📖",
    desc: "تذوّق جمال الخط العربي والشعر، وأبحر في تراث اللغة وثقافتها.",
    w1: "#FF9F45",
    w2: "#8B5CF6",
    difficulty: "متوسط",
    units: 5,
    lessons: 18,
    xp: 90,
    progress: 10,
    locked: false,
    shapes: [
      { icon: "✒️", top: "16%", left: "78%", delay: "0.3s" },
      { icon: "📜", top: "62%", left: "16%", delay: "1.3s" },
      { icon: "🕊️", top: "70%", left: "80%", delay: "2.1s" },
    ],
  },
  {
    id: "social",
    name: "عالم الدراسات الاجتماعية",
    icon: "🌍",
    desc: "ارسم خريطتك الخاصة، واكتشف الحضارات والمعالم عبر التاريخ.",
    w1: "#22D3EE",
    w2: "#FF9F45",
    difficulty: "مبتدئ",
    units: 6,
    lessons: 22,
    xp: 0,
    progress: 0,
    locked: false,
    shapes: [
      { icon: "🗺️", top: "14%", left: "16%", delay: "0.5s" },
      { icon: "🧭", top: "60%", left: "78%", delay: "1.5s" },
      { icon: "🏛️", top: "70%", left: "14%", delay: "2.3s" },
    ],
  },
  {
    id: "ict",
    name: "عالم الحاسوب وتقنية المعلومات",
    icon: "💻",
    desc: "برمج أول مشروع لك، وتعرّف على الروبوتات والذكاء الاصطناعي.",
    w1: "#3A7BFF",
    w2: "#8B5CF6",
    difficulty: "متقدم",
    units: 7,
    lessons: 26,
    xp: 0,
    progress: 0,
    locked: true,
    lockHint: "أكمل عالم الرياضيات أولًا لفتح هذا العالم",
    shapes: [
      { icon: "🤖", top: "16%", left: "78%", delay: "0.2s" },
      { icon: "🧠", top: "62%", left: "16%", delay: "1.2s" },
      { icon: "💾", top: "70%", left: "80%", delay: "2.4s" },
    ],
  },
];

/**
 * Builds the floating decorative icon spans for a world's illustration area.
 */
function buildShapesMarkup(shapes = []) {
  return shapes
    .map(
      (s) => `<span class="world-card__shape" style="top:${s.top}; left:${s.left}; animation-delay:${s.delay}">${s.icon}</span>`
    )
    .join("");
}

/**
 * Builds the full markup for a single world card from a world data object.
 */
function buildWorldCard(world) {
  const lockedClass = world.locked ? " world-card--locked" : "";
  const lockBadge = world.locked ? `<span class="world-card__lock-badge">🔒</span>` : "";
  const startLabel = world.locked ? "🔒 مقفل" : "ابدأ المغامرة 🚀";
  const startClass = world.locked ? "world-card__start world-card__start--locked" : "world-card__start";

  return `
    <article class="world-card${lockedClass}" data-world-id="${world.id}" style="--w1:${world.w1}; --w2:${world.w2}">
      <div class="world-card__art">
        <span class="world-card__difficulty">${world.difficulty}</span>
        ${lockBadge}
        ${buildShapesMarkup(world.shapes)}
        <span class="world-card__icon">${world.icon}</span>
      </div>

      <div class="world-card__body">
        <h3 class="world-card__name">${world.name}</h3>
        <p class="world-card__desc">${world.desc}</p>

        <div class="world-card__meta">
          <span>📦 ${world.units} وحدات</span>
          <span>📘 ${world.lessons} درس</span>
          <span>⭐ ${world.xp} XP</span>
        </div>

        <div>
          <div class="world-card__progress-label">
            <span>التقدم</span>
            <span>${world.progress}%</span>
          </div>
          <div class="world-card__bar">
            <span class="world-card__bar-fill" style="width:${world.progress}%"></span>
          </div>
        </div>

        <button type="button" class="${startClass}" data-world-id="${world.id}" ${world.locked ? "aria-disabled=\"true\"" : ""}>
          ${startLabel}
        </button>
        <p class="world-card__hint" data-hint-for="${world.id}">${world.locked ? "" : ""}</p>
      </div>
    </article>
  `;
}

/**
 * Renders every world card, plus one expandable "add a new world"
 * placeholder card at the end — this is the visual promise that the
 * grid supports unlimited future subjects without any layout changes.
 */
function renderWorlds() {
  const grid = document.getElementById("worldsGrid");
  if (!grid) return;

  const cardsMarkup = worldsData.map(buildWorldCard).join("");

  const addWorldMarkup = `
    <article class="world-card world-card--add">
      <span class="world-card--add-icon">➕</span>
      <h3>أضف عالمًا جديدًا</h3>
      <p>يمكن للمعلم إضافة مادة دراسية جديدة كعالم مستقل في أي وقت</p>
    </article>
  `;

  grid.innerHTML = cardsMarkup + addWorldMarkup;
}

/**
 * Plays the full-screen "portal" transition using the clicked world's
 * own colors and icon, giving the feeling of stepping into that world,
 * then hands off to that subject's Units page once the animation has
 * had its moment.
 */
function playPortalTransition(world) {
  const overlay = document.getElementById("portalOverlay");
  const burst = document.getElementById("portalBurst");
  const icon = document.getElementById("portalIcon");
  const nameEl = document.getElementById("portalWorldName");
  if (!overlay || !burst || !icon || !nameEl) return;

  overlay.style.setProperty("--pw1", world.w1);
  overlay.style.setProperty("--pw2", world.w2);
  icon.textContent = world.icon;
  nameEl.textContent = world.name;

  overlay.classList.add("is-active");

  window.setTimeout(() => {
    window.location.href = `units.html?world=${encodeURIComponent(world.id)}`;
  }, 1400);
}

/**
 * Gives a locked world card a quick "shake" and shows its unlock hint
 * instead of starting the portal transition.
 */
function shakeLockedWorld(world, card) {
  const hint = card.querySelector(`[data-hint-for="${world.id}"]`);
  card.classList.add("is-shaking");
  if (hint) hint.textContent = world.lockHint || "أكمل العالم السابق أولًا لفتح هذا العالم";

  window.setTimeout(() => card.classList.remove("is-shaking"), 400);
}

/**
 * Wires up clicks on every "Start Adventure" button via one delegated
 * listener on the grid, so newly rendered/future world cards work
 * automatically without extra listeners.
 */
function setupStartAdventureButtons() {
  const grid = document.getElementById("worldsGrid");
  if (!grid) return;

  grid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-world-id]");
    if (!button || button.tagName !== "BUTTON") return;

    const world = worldsData.find((w) => w.id === button.dataset.worldId);
    if (!world) return;

    const card = button.closest(".world-card");

    if (world.locked) {
      shakeLockedWorld(world, card);
      return;
    }

    playPortalTransition(world);
  });
}

/**
 * Page entry point.
 */
function initLearningWorldsPage() {
  renderWorlds();
  setupStartAdventureButtons();

  // Re-run the shared scroll-reveal observer on this page's own
  // .reveal elements (hero eyebrow/title/subtitle) — main.js already
  // registers one on DOMContentLoaded, so nothing extra is needed here.
}

document.addEventListener("DOMContentLoaded", initLearningWorldsPage);
