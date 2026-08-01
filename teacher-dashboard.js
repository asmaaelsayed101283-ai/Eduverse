/* =================================================================
   EDUVERSE — TEACHER DASHBOARD SCRIPT
   Vanilla JS, no frameworks, no backend. Everything here manipulates
   one in-memory content store (mirrored to localStorage) shaped so
   it maps directly onto the rest of the platform's data model:

     Subject  →  a Learning World card (learning-worlds.html)
     Unit     →  a Unit card            (units.html)
     Lesson   →  a Lesson Engine instance, with its own Missions

   This file never hardcodes "Science" or "English" as special
   cases — every manager (Subjects/Units/Lessons) operates on
   whatever data exists, and a teacher can add any subject, in any
   language, with any icon/color.
   ================================================================= */

const STORAGE_KEY = "eduverse:teacher-content";

/* -----------------------------------------------------------------
   REUSABLE PICKER OPTIONS (icons, colors, difficulty levels)
   ----------------------------------------------------------------- */
const ICON_CHOICES = ["🧪", "📖", "➗", "✍️", "🌍", "💻", "🇬🇧", "🇫🇷", "🎨", "🎵", "⚽", "🧬", "🔬", "📐", "🏛️", "🧭"];
const COLOR_PRESETS = [
  { c1: "#3A7BFF", c2: "#22D3EE" },
  { c1: "#8B5CF6", c2: "#3A7BFF" },
  { c1: "#22D3EE", c2: "#8B5CF6" },
  { c1: "#FF9F45", c2: "#8B5CF6" },
  { c1: "#22D3EE", c2: "#FF9F45" },
  { c1: "#3A7BFF", c2: "#8B5CF6" },
];
const DIFFICULTY_LEVELS = ["مبتدئ", "متوسط", "متقدم"];

const UPLOAD_TYPES = [
  { type: "pdf", icon: "📄", label: "PDF", accept: ".pdf" },
  { type: "word", icon: "📝", label: "Word", accept: ".doc,.docx" },
  { type: "ppt", icon: "📊", label: "PowerPoint", accept: ".ppt,.pptx" },
  { type: "image", icon: "🖼️", label: "صورة", accept: "image/*" },
  { type: "video", icon: "🎬", label: "فيديو", accept: "video/*" },
];

const GAME_TOGGLES = [
  { key: "matching", icon: "🔗", label: "Matching Game" },
  { key: "dragDrop", icon: "🧲", label: "Drag & Drop" },
  { key: "flipCards", icon: "🃏", label: "Flip Cards" },
  { key: "puzzle", icon: "🧩", label: "Puzzle" },
  { key: "hotspots", icon: "📍", label: "Hotspots" },
  { key: "timeline", icon: "🕰️", label: "Timeline" },
  { key: "memory", icon: "🧠", label: "Memory Game" },
];

/* -----------------------------------------------------------------
   DEFAULT CONTENT (seed data — a teacher would build on top of this)
   ----------------------------------------------------------------- */
const defaultContent = {
  subjects: [
    { id: "science", name: "العلوم", icon: "🧪", c1: "#3A7BFF", c2: "#22D3EE" },
    { id: "english", name: "اللغة الإنجليزية", icon: "🇬🇧", c1: "#8B5CF6", c2: "#3A7BFF" },
    { id: "math", name: "الرياضيات", icon: "➗", c1: "#22D3EE", c2: "#8B5CF6" },
    { id: "arabic", name: "اللغة العربية", icon: "📖", c1: "#FF9F45", c2: "#8B5CF6" },
    { id: "social", name: "الدراسات الاجتماعية", icon: "🌍", c1: "#22D3EE", c2: "#FF9F45" },
    { id: "ict", name: "الحاسوب وتقنية المعلومات", icon: "💻", c1: "#3A7BFF", c2: "#8B5CF6" },
  ],
  units: [
    { id: "u-science-1", subjectId: "science", title: "الوحدة الأولى: المادة", difficulty: "متوسط" },
  ],
  lessons: [
    {
      id: "l-science-1",
      unitId: "u-science-1",
      title: "الدرس الأول: بنية الذرة",
      xp: 165,
      coins: 60,
      difficulty: "متوسط",
      missions: [
        { id: "m1", order: 1, icon: "⚛️", xp: 40, coins: 15, stars: 3 },
        { id: "m2", order: 2, icon: "🧬", xp: 55, coins: 20, stars: 2 },
        { id: "m3", order: 3, icon: "🌀", xp: 70, coins: 25, stars: 3 },
      ],
      gameSettings: { matching: true, dragDrop: true, flipCards: true, puzzle: true, hotspots: true, timeline: true, memory: false },
    },
  ],
  activities: [],
};

let content = loadContent();
let uploadedFiles = []; // session-only, intentionally not persisted

function loadContent() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultContent);
    return { ...structuredClone(defaultContent), ...JSON.parse(raw) };
  } catch {
    return structuredClone(defaultContent);
  }
}

function saveContent() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
  } catch {
    /* localStorage unavailable — dashboard still works for this session */
  }
}

/** Adds an entry to the top of the recent-activity feed (capped at 8). */
function logActivity(icon, text) {
  content.activities.unshift({ icon, text, time: new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" }) });
  content.activities = content.activities.slice(0, 8);
  saveContent();
  renderActivity();
}

/* -----------------------------------------------------------------
   SMALL ID HELPER (client-side only — a real backend would assign these)
   ----------------------------------------------------------------- */
function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
}

/* ===================================================================
   LOGIN VIEW → DASHBOARD VIEW
   =================================================================== */
function setupLoginForm() {
  const form = document.getElementById("teacherLoginForm");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    document.getElementById("teacherLoginView").hidden = true;
    document.getElementById("teacherDashboardView").hidden = false;
    renderEverything();
  });
}

/* ===================================================================
   SIDEBAR NAVIGATION (panel switching)
   =================================================================== */
const PANEL_TITLES = {
  home: "الرئيسية",
  subjects: "إدارة المواد",
  units: "إدارة الوحدات",
  lessons: "إدارة الدروس",
  uploads: "رفع الملفات",
  missions: "إعدادات المهام",
  games: "إعدادات الألعاب",
};

function setupSidebarNav() {
  const navButtons = document.querySelectorAll(".td-nav__item");
  navButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const panelId = btn.dataset.panel;

      navButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      document.querySelectorAll(".td-panel").forEach((panel) => {
        panel.classList.toggle("is-active", panel.dataset.panel === panelId);
      });

      document.getElementById("tdPanelTitle").textContent = PANEL_TITLES[panelId] || "";
    });
  });
}

/* ===================================================================
   HOME PANEL — stats + recent activity
   =================================================================== */
function renderStats() {
  const grid = document.getElementById("tdStatsGrid");
  if (!grid) return;

  const totalMissions = content.lessons.reduce((sum, l) => sum + l.missions.length, 0);

  const stats = [
    { icon: "🧭", label: "إجمالي المواد", value: content.subjects.length, c1: "#3A7BFF", c2: "#22D3EE" },
    { icon: "📦", label: "إجمالي الوحدات", value: content.units.length, c1: "#8B5CF6", c2: "#3A7BFF" },
    { icon: "📘", label: "إجمالي الدروس", value: content.lessons.length, c1: "#22D3EE", c2: "#8B5CF6" },
    { icon: "🎯", label: "إجمالي المهام", value: totalMissions, c1: "#FF9F45", c2: "#8B5CF6" },
    { icon: "🧑‍🎓", label: "إجمالي الطلاب", value: "—", c1: "#94A3B8", c2: "#CBD5E1", placeholder: true },
  ];

  grid.innerHTML = stats
    .map(
      (s) => `
      <div class="td-stat-card${s.placeholder ? " td-stat-card--placeholder" : ""}">
        <div class="td-stat-card__icon" style="--c1:${s.c1}; --c2:${s.c2}">${s.icon}</div>
        <strong>${s.value}</strong>
        <span>${s.label}${s.placeholder ? " (سيُربط لاحقًا بقاعدة بيانات الطلاب)" : ""}</span>
      </div>
    `
    )
    .join("");
}

function renderActivity() {
  const list = document.getElementById("tdActivityList");
  if (!list) return;

  if (content.activities.length === 0) {
    list.innerHTML = `<li class="td-activity-empty">لا توجد أنشطة بعد — ابدأ بإضافة مادة أو وحدة أو درس</li>`;
    return;
  }

  list.innerHTML = content.activities
    .map(
      (a) => `
      <li class="td-activity-item">
        <span class="td-activity-item__icon">${a.icon}</span>
        <span>${a.text}</span>
        <span class="td-activity-item__time">${a.time}</span>
      </li>
    `
    )
    .join("");
}

/* ===================================================================
   SUBJECT MANAGER
   =================================================================== */
function renderSubjectsTable() {
  const body = document.getElementById("subjectsTableBody");
  if (!body) return;

  if (content.subjects.length === 0) {
    body.innerHTML = `<tr class="td-empty-row"><td colspan="5">لا توجد مواد بعد</td></tr>`;
    return;
  }

  body.innerHTML = content.subjects
    .map((s) => {
      const unitsCount = content.units.filter((u) => u.subjectId === s.id).length;
      const lessonsCount = content.lessons.filter((l) => {
        const unit = content.units.find((u) => u.id === l.unitId);
        return unit && unit.subjectId === s.id;
      }).length;

      return `
        <tr>
          <td>
            <div class="td-table__name">
              <span class="td-table__icon" style="background: linear-gradient(135deg, ${s.c1}, ${s.c2})">${s.icon}</span>
              ${s.name}
            </div>
          </td>
          <td><span class="td-color-dot" style="background: linear-gradient(135deg, ${s.c1}, ${s.c2})"></span></td>
          <td>${unitsCount}</td>
          <td>${lessonsCount}</td>
          <td>
            <div class="td-row-actions">
              <button type="button" class="td-row-btn" data-action="edit-subject" data-id="${s.id}" title="تعديل">✏️</button>
              <button type="button" class="td-row-btn td-row-btn--danger" data-action="delete-subject" data-id="${s.id}" title="حذف">🗑️</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

/** Builds the Add/Edit Subject modal form. */
function openSubjectModal(subjectId = null) {
  const existing = subjectId ? content.subjects.find((s) => s.id === subjectId) : null;
  const selectedColor = existing ? { c1: existing.c1, c2: existing.c2 } : COLOR_PRESETS[0];

  const bodyHtml = `
    <label class="td-field">
      <span>اسم المادة</span>
      <input type="text" id="subjectNameInput" value="${existing?.name || ""}" placeholder="مثال: الفرنسية" />
    </label>

    <label class="td-field">
      <span>أيقونة المادة</span>
      <div class="td-emoji-picker" id="subjectIconPicker">
        ${ICON_CHOICES.map((icon) => `<button type="button" class="td-emoji-btn${existing?.icon === icon ? " is-selected" : ""}" data-icon="${icon}">${icon}</button>`).join("")}
      </div>
    </label>

    <label class="td-field">
      <span>لون المادة</span>
      <div class="td-swatches" id="subjectColorPicker">
        ${COLOR_PRESETS.map(
          (c) => `<span class="td-swatch${c.c1 === selectedColor.c1 && c.c2 === selectedColor.c2 ? " is-selected" : ""}" data-c1="${c.c1}" data-c2="${c.c2}" style="background: linear-gradient(135deg, ${c.c1}, ${c.c2})"></span>`
        ).join("")}
      </div>
    </label>

    <div class="td-form-grid">
      <label class="td-field">
        <span>أيقونة المادة (رفع صورة)</span>
        <input type="file" accept="image/*" id="subjectIconUpload" />
        <div class="td-upload-preview" id="subjectIconPreview">لا توجد صورة</div>
      </label>
      <label class="td-field">
        <span>بانر المادة (رفع صورة)</span>
        <input type="file" accept="image/*" id="subjectBannerUpload" />
        <div class="td-upload-preview" id="subjectBannerPreview">لا توجد صورة</div>
      </label>
    </div>

    <p style="font-size:0.8rem; color:var(--ink-soft)">💡 حفظ هذه المادة سيُنشئ تلقائيًا "عالم تعلّم" جديدًا لها على صفحة عوالم التعلّم.</p>

    <div class="td-form-actions">
      <button type="button" class="btn btn--ghost btn--sm" id="modalCancelBtn">إلغاء</button>
      <button type="button" class="btn btn--primary btn--sm has-ripple" id="modalSubmitBtn">${existing ? "حفظ التعديلات" : "إضافة المادة"}</button>
    </div>
  `;

  openModal(existing ? "تعديل مادة" : "إضافة مادة جديدة", bodyHtml);

  let selectedIcon = existing?.icon || ICON_CHOICES[0];
  let selectedC1 = selectedColor.c1;
  let selectedC2 = selectedColor.c2;

  document.getElementById("subjectIconPicker").addEventListener("click", (e) => {
    const btn = e.target.closest(".td-emoji-btn");
    if (!btn) return;
    document.querySelectorAll("#subjectIconPicker .td-emoji-btn").forEach((b) => b.classList.remove("is-selected"));
    btn.classList.add("is-selected");
    selectedIcon = btn.dataset.icon;
  });

  document.getElementById("subjectColorPicker").addEventListener("click", (e) => {
    const swatch = e.target.closest(".td-swatch");
    if (!swatch) return;
    document.querySelectorAll("#subjectColorPicker .td-swatch").forEach((s) => s.classList.remove("is-selected"));
    swatch.classList.add("is-selected");
    selectedC1 = swatch.dataset.c1;
    selectedC2 = swatch.dataset.c2;
  });

  setupImagePreview("subjectIconUpload", "subjectIconPreview");
  setupImagePreview("subjectBannerUpload", "subjectBannerPreview");

  document.getElementById("modalCancelBtn").addEventListener("click", closeModal);
  document.getElementById("modalSubmitBtn").addEventListener("click", () => {
    const name = document.getElementById("subjectNameInput").value.trim();
    if (!name) return;

    if (existing) {
      Object.assign(existing, { name, icon: selectedIcon, c1: selectedC1, c2: selectedC2 });
      logActivity("✏️", `تم تعديل مادة "${name}"`);
    } else {
      content.subjects.push({ id: makeId("subject"), name, icon: selectedIcon, c1: selectedC1, c2: selectedC2 });
      logActivity("➕", `تمت إضافة مادة جديدة: "${name}" (تم إنشاء عالم تعلّم جديد لها تلقائيًا)`);
    }

    saveContent();
    closeModal();
    renderSubjectsTable();
    renderUnitsSubjectFilter();
    renderStats();
  });
}

function deleteSubject(subjectId) {
  const subject = content.subjects.find((s) => s.id === subjectId);
  if (!subject) return;
  if (!window.confirm(`هل تريد حذف مادة "${subject.name}"؟ سيتم حذف وحداتها ودروسها أيضًا.`)) return;

  const unitIds = content.units.filter((u) => u.subjectId === subjectId).map((u) => u.id);
  content.units = content.units.filter((u) => u.subjectId !== subjectId);
  content.lessons = content.lessons.filter((l) => !unitIds.includes(l.unitId));
  content.subjects = content.subjects.filter((s) => s.id !== subjectId);

  saveContent();
  logActivity("🗑️", `تم حذف مادة "${subject.name}"`);
  renderSubjectsTable();
  renderUnitsSubjectFilter();
  renderStats();
}

/* ===================================================================
   UNIT MANAGER
   =================================================================== */
function renderUnitsSubjectFilter() {
  const select = document.getElementById("unitsSubjectFilter");
  if (!select) return;
  const currentValue = select.value;

  select.innerHTML = content.subjects.map((s) => `<option value="${s.id}">${s.icon} ${s.name}</option>`).join("");
  if (content.subjects.some((s) => s.id === currentValue)) select.value = currentValue;

  renderUnitsTable();
}

function renderUnitsTable() {
  const body = document.getElementById("unitsTableBody");
  const subjectId = document.getElementById("unitsSubjectFilter")?.value;
  if (!body) return;

  const units = content.units.filter((u) => u.subjectId === subjectId);

  if (units.length === 0) {
    body.innerHTML = `<tr class="td-empty-row"><td colspan="4">لا توجد وحدات لهذه المادة بعد</td></tr>`;
    return;
  }

  body.innerHTML = units
    .map((u) => {
      const lessonsCount = content.lessons.filter((l) => l.unitId === u.id).length;
      return `
        <tr>
          <td>${u.title}</td>
          <td><span class="td-difficulty-tag">${u.difficulty}</span></td>
          <td>${lessonsCount}</td>
          <td>
            <div class="td-row-actions">
              <button type="button" class="td-row-btn" data-action="edit-unit" data-id="${u.id}" title="تعديل">✏️</button>
              <button type="button" class="td-row-btn td-row-btn--danger" data-action="delete-unit" data-id="${u.id}" title="حذف">🗑️</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

function openUnitModal(unitId = null) {
  const existing = unitId ? content.units.find((u) => u.id === unitId) : null;
  const defaultSubjectId = existing?.subjectId || document.getElementById("unitsSubjectFilter")?.value || content.subjects[0]?.id;

  const bodyHtml = `
    <label class="td-field">
      <span>المادة</span>
      <select id="unitSubjectSelect">
        ${content.subjects.map((s) => `<option value="${s.id}" ${s.id === defaultSubjectId ? "selected" : ""}>${s.icon} ${s.name}</option>`).join("")}
      </select>
    </label>

    <label class="td-field">
      <span>عنوان الوحدة</span>
      <input type="text" id="unitTitleInput" value="${existing?.title || ""}" placeholder="مثال: الوحدة الثانية: القوى والحركة" />
    </label>

    <label class="td-field">
      <span>صورة الوحدة</span>
      <input type="file" accept="image/*" id="unitImageUpload" />
      <div class="td-upload-preview" id="unitImagePreview">لا توجد صورة</div>
    </label>

    <label class="td-field">
      <span>مستوى الصعوبة</span>
      <select id="unitDifficultySelect">
        ${DIFFICULTY_LEVELS.map((d) => `<option value="${d}" ${existing?.difficulty === d ? "selected" : ""}>${d}</option>`).join("")}
      </select>
    </label>

    <div class="td-form-actions">
      <button type="button" class="btn btn--ghost btn--sm" id="modalCancelBtn">إلغاء</button>
      <button type="button" class="btn btn--primary btn--sm has-ripple" id="modalSubmitBtn">${existing ? "حفظ التعديلات" : "إضافة الوحدة"}</button>
    </div>
  `;

  openModal(existing ? "تعديل وحدة" : "إضافة وحدة جديدة", bodyHtml);
  setupImagePreview("unitImageUpload", "unitImagePreview");

  document.getElementById("modalCancelBtn").addEventListener("click", closeModal);
  document.getElementById("modalSubmitBtn").addEventListener("click", () => {
    const title = document.getElementById("unitTitleInput").value.trim();
    const subjectId = document.getElementById("unitSubjectSelect").value;
    const difficulty = document.getElementById("unitDifficultySelect").value;
    if (!title) return;

    if (existing) {
      Object.assign(existing, { title, subjectId, difficulty });
      logActivity("✏️", `تم تعديل وحدة "${title}"`);
    } else {
      content.units.push({ id: makeId("unit"), title, subjectId, difficulty });
      logActivity("➕", `تمت إضافة وحدة جديدة: "${title}"`);
    }

    saveContent();
    closeModal();
    document.getElementById("unitsSubjectFilter").value = subjectId;
    renderUnitsTable();
    renderLessonsUnitFilter();
    renderStats();
  });
}

function deleteUnit(unitId) {
  const unit = content.units.find((u) => u.id === unitId);
  if (!unit) return;
  if (!window.confirm(`هل تريد حذف وحدة "${unit.title}"؟ سيتم حذف دروسها أيضًا.`)) return;

  content.lessons = content.lessons.filter((l) => l.unitId !== unitId);
  content.units = content.units.filter((u) => u.id !== unitId);

  saveContent();
  logActivity("🗑️", `تم حذف وحدة "${unit.title}"`);
  renderUnitsTable();
  renderLessonsUnitFilter();
  renderStats();
}

/* ===================================================================
   LESSON MANAGER
   =================================================================== */
function renderLessonsUnitFilter() {
  const select = document.getElementById("lessonsUnitFilter");
  if (!select) return;
  const currentValue = select.value;

  select.innerHTML = content.units
    .map((u) => {
      const subject = content.subjects.find((s) => s.id === u.subjectId);
      return `<option value="${u.id}">${subject?.icon || "📦"} ${u.title}</option>`;
    })
    .join("");
  if (content.units.some((u) => u.id === currentValue)) select.value = currentValue;

  renderLessonsTable();
}

function renderLessonsTable() {
  const body = document.getElementById("lessonsTableBody");
  const unitId = document.getElementById("lessonsUnitFilter")?.value;
  if (!body) return;

  const lessons = content.lessons.filter((l) => l.unitId === unitId);

  if (lessons.length === 0) {
    body.innerHTML = `<tr class="td-empty-row"><td colspan="5">لا توجد دروس لهذه الوحدة بعد</td></tr>`;
    return;
  }

  body.innerHTML = lessons
    .map(
      (l) => `
      <tr>
        <td>${l.title}</td>
        <td>⭐ ${l.xp}</td>
        <td>🪙 ${l.coins}</td>
        <td><span class="td-difficulty-tag">${l.difficulty}</span></td>
        <td>
          <div class="td-row-actions">
            <button type="button" class="td-row-btn" data-action="edit-lesson" data-id="${l.id}" title="تعديل">✏️</button>
            <button type="button" class="td-row-btn td-row-btn--danger" data-action="delete-lesson" data-id="${l.id}" title="حذف">🗑️</button>
          </div>
        </td>
      </tr>
    `
    )
    .join("");
}

function openLessonModal(lessonId = null) {
  const existing = lessonId ? content.lessons.find((l) => l.id === lessonId) : null;
  const defaultUnitId = existing?.unitId || document.getElementById("lessonsUnitFilter")?.value || content.units[0]?.id;

  const bodyHtml = `
    <label class="td-field">
      <span>الوحدة</span>
      <select id="lessonUnitSelect">
        ${content.units.map((u) => `<option value="${u.id}" ${u.id === defaultUnitId ? "selected" : ""}>${u.title}</option>`).join("")}
      </select>
    </label>

    <label class="td-field">
      <span>عنوان الدرس</span>
      <input type="text" id="lessonTitleInput" value="${existing?.title || ""}" placeholder="مثال: الدرس الثاني: تفاعلات المادة" />
    </label>

    <label class="td-field">
      <span>غلاف الدرس</span>
      <input type="file" accept="image/*" id="lessonCoverUpload" />
      <div class="td-upload-preview" id="lessonCoverPreview">لا توجد صورة</div>
    </label>

    <div class="td-form-grid">
      <label class="td-field">
        <span>نقاط الخبرة (XP)</span>
        <input type="number" id="lessonXpInput" min="0" value="${existing?.xp ?? 100}" />
      </label>
      <label class="td-field">
        <span>مكافأة EduGems</span>
        <input type="number" id="lessonCoinsInput" min="0" value="${existing?.coins ?? 30}" />
      </label>
    </div>

    <label class="td-field">
      <span>مستوى الصعوبة</span>
      <select id="lessonDifficultySelect">
        ${DIFFICULTY_LEVELS.map((d) => `<option value="${d}" ${existing?.difficulty === d ? "selected" : ""}>${d}</option>`).join("")}
      </select>
    </label>

    <div class="td-form-actions">
      <button type="button" class="btn btn--ghost btn--sm" id="modalCancelBtn">إلغاء</button>
      <button type="button" class="btn btn--primary btn--sm has-ripple" id="modalSubmitBtn">${existing ? "حفظ التعديلات" : "إضافة الدرس"}</button>
    </div>
  `;

  openModal(existing ? "تعديل درس" : "إضافة درس جديد", bodyHtml);
  setupImagePreview("lessonCoverUpload", "lessonCoverPreview");

  document.getElementById("modalCancelBtn").addEventListener("click", closeModal);
  document.getElementById("modalSubmitBtn").addEventListener("click", () => {
    const title = document.getElementById("lessonTitleInput").value.trim();
    const unitId = document.getElementById("lessonUnitSelect").value;
    const xp = parseInt(document.getElementById("lessonXpInput").value, 10) || 0;
    const coins = parseInt(document.getElementById("lessonCoinsInput").value, 10) || 0;
    const difficulty = document.getElementById("lessonDifficultySelect").value;
    if (!title) return;

    if (existing) {
      Object.assign(existing, { title, unitId, xp, coins, difficulty });
      logActivity("✏️", `تم تعديل درس "${title}"`);
    } else {
      content.lessons.push({
        id: makeId("lesson"),
        unitId,
        title,
        xp,
        coins,
        difficulty,
        missions: [{ id: makeId("mission"), order: 1, icon: "🎯", xp: 20, coins: 10, stars: 3 }],
        gameSettings: { matching: false, dragDrop: false, flipCards: false, puzzle: false, hotspots: false, timeline: false, memory: false },
      });
      logActivity("➕", `تمت إضافة درس جديد: "${title}"`);
    }

    saveContent();
    closeModal();
    document.getElementById("lessonsUnitFilter").value = unitId;
    renderLessonsTable();
    renderMissionsLessonFilter();
    renderGamesLessonFilter();
    renderStats();
  });
}

function deleteLesson(lessonId) {
  const lesson = content.lessons.find((l) => l.id === lessonId);
  if (!lesson) return;
  if (!window.confirm(`هل تريد حذف درس "${lesson.title}"؟`)) return;

  content.lessons = content.lessons.filter((l) => l.id !== lessonId);
  saveContent();
  logActivity("🗑️", `تم حذف درس "${lesson.title}"`);
  renderLessonsTable();
  renderMissionsLessonFilter();
  renderGamesLessonFilter();
  renderStats();
}

/* ===================================================================
   FILE UPLOAD PANEL (interface only — no file processing)
   =================================================================== */
function renderUploadGrid() {
  const grid = document.getElementById("uploadGrid");
  if (!grid) return;

  grid.innerHTML = UPLOAD_TYPES.map(
    (u) => `
      <label class="upload-dropzone" data-type="${u.type}">
        <input type="file" accept="${u.accept}" />
        <span class="upload-dropzone__icon">${u.icon}</span>
        <span class="upload-dropzone__label">${u.label}</span>
        <span class="upload-dropzone__hint">اسحب الملف هنا أو انقر للاختيار</span>
      </label>
    `
  ).join("");

  grid.querySelectorAll(".upload-dropzone").forEach((zone) => {
    const input = zone.querySelector("input[type='file']");

    input.addEventListener("change", () => {
      if (input.files[0]) addUploadedFile(input.files[0], zone.dataset.type);
    });

    ["dragover", "dragleave", "drop"].forEach((evtName) => {
      zone.addEventListener(evtName, (e) => {
        e.preventDefault();
        zone.classList.toggle("is-dragover", evtName === "dragover");
        if (evtName === "drop" && e.dataTransfer.files[0]) {
          addUploadedFile(e.dataTransfer.files[0], zone.dataset.type);
        }
      });
    });
  });
}

function addUploadedFile(file, type) {
  uploadedFiles.unshift({
    name: file.name,
    size: (file.size / 1024).toFixed(1) + " KB",
    type,
  });
  renderUploadFileList();
  logActivity("📤", `تم اختيار ملف "${file.name}" (لم تتم معالجته بعد)`);
}

function renderUploadFileList() {
  const list = document.getElementById("uploadFileList");
  if (!list) return;

  if (uploadedFiles.length === 0) {
    list.innerHTML = `<li class="upload-file-list__empty">لم يتم رفع أي ملفات بعد</li>`;
    return;
  }

  const iconFor = (type) => UPLOAD_TYPES.find((u) => u.type === type)?.icon || "📁";

  list.innerHTML = uploadedFiles
    .map(
      (f) => `
      <li class="upload-file-item">
        <span class="upload-file-item__icon">${iconFor(f.type)}</span>
        <span>${f.name}</span>
        <span class="upload-file-item__meta">${f.size}</span>
      </li>
    `
    )
    .join("");
}

/* ===================================================================
   MISSION SETTINGS PANEL
   =================================================================== */
function renderMissionsLessonFilter() {
  const select = document.getElementById("missionsLessonFilter");
  if (!select) return;
  const currentValue = select.value;

  select.innerHTML = content.lessons.map((l) => `<option value="${l.id}">${l.title}</option>`).join("");
  if (content.lessons.some((l) => l.id === currentValue)) select.value = currentValue;

  renderMissionsEditor();
}

function getSelectedLesson(selectId) {
  const id = document.getElementById(selectId)?.value;
  return content.lessons.find((l) => l.id === id) || null;
}

function renderMissionsEditor() {
  const lesson = getSelectedLesson("missionsLessonFilter");
  const list = document.getElementById("missionsEditorList");
  const countLabel = document.getElementById("missionCountLabel");
  if (!list) return;

  if (!lesson) {
    list.innerHTML = `<p style="color:var(--ink-soft); font-size:0.9rem">لا يوجد درس محدد بعد</p>`;
    if (countLabel) countLabel.textContent = "عدد المهام: 0";
    return;
  }

  const missions = [...lesson.missions].sort((a, b) => a.order - b.order);
  if (countLabel) countLabel.textContent = `عدد المهام: ${missions.length}`;

  list.innerHTML = missions
    .map(
      (m, i) => `
      <div class="mission-editor-row" data-mission-id="${m.id}">
        <div class="mission-editor-row__order">
          <button type="button" data-move="up" data-id="${m.id}" ${i === 0 ? "disabled" : ""}>▲</button>
          <button type="button" data-move="down" data-id="${m.id}" ${i === missions.length - 1 ? "disabled" : ""}>▼</button>
        </div>
        <input type="text" value="المهمة ${m.order}" disabled />
        <input type="text" class="mission-icon-input" data-id="${m.id}" value="${m.icon}" maxlength="2" title="أيقونة المهمة" />
        <input type="number" class="mission-xp-input" data-id="${m.id}" value="${m.xp}" min="0" title="XP" />
        <input type="number" class="mission-coins-input" data-id="${m.id}" value="${m.coins}" min="0" title="EduGems" />
        <button type="button" class="mission-editor-row__remove" data-remove="${m.id}" title="حذف المهمة">🗑️</button>
      </div>
    `
    )
    .join("");

  // Reorder buttons
  list.querySelectorAll("[data-move]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      const dir = btn.dataset.move;
      const sorted = [...lesson.missions].sort((a, b) => a.order - b.order);
      const idx = sorted.findIndex((m) => m.id === id);
      const swapWith = dir === "up" ? idx - 1 : idx + 1;
      if (swapWith < 0 || swapWith >= sorted.length) return;

      [sorted[idx].order, sorted[swapWith].order] = [sorted[swapWith].order, sorted[idx].order];
      renderMissionsEditor();
    });
  });

  // Remove mission
  list.querySelectorAll("[data-remove]").forEach((btn) => {
    btn.addEventListener("click", () => {
      lesson.missions = lesson.missions.filter((m) => m.id !== btn.dataset.remove);
      lesson.missions.forEach((m, i) => (m.order = i + 1));
      renderMissionsEditor();
    });
  });
}

function setupMissionCountControls() {
  document.getElementById("addMissionBtn")?.addEventListener("click", () => {
    const lesson = getSelectedLesson("missionsLessonFilter");
    if (!lesson) return;
    lesson.missions.push({ id: makeId("mission"), order: lesson.missions.length + 1, icon: "🎯", xp: 20, coins: 10, stars: 3 });
    renderMissionsEditor();
  });

  document.getElementById("removeMissionBtn")?.addEventListener("click", () => {
    const lesson = getSelectedLesson("missionsLessonFilter");
    if (!lesson || lesson.missions.length === 0) return;
    const last = [...lesson.missions].sort((a, b) => a.order - b.order).pop();
    lesson.missions = lesson.missions.filter((m) => m.id !== last.id);
    renderMissionsEditor();
  });

  document.getElementById("saveMissionsBtn")?.addEventListener("click", () => {
    const lesson = getSelectedLesson("missionsLessonFilter");
    if (!lesson) return;

    document.querySelectorAll(".mission-icon-input").forEach((input) => {
      const m = lesson.missions.find((mm) => mm.id === input.dataset.id);
      if (m) m.icon = input.value || "🎯";
    });
    document.querySelectorAll(".mission-xp-input").forEach((input) => {
      const m = lesson.missions.find((mm) => mm.id === input.dataset.id);
      if (m) m.xp = parseInt(input.value, 10) || 0;
    });
    document.querySelectorAll(".mission-coins-input").forEach((input) => {
      const m = lesson.missions.find((mm) => mm.id === input.dataset.id);
      if (m) m.coins = parseInt(input.value, 10) || 0;
    });

    saveContent();
    logActivity("🎯", `تم تحديث إعدادات مهام درس "${lesson.title}"`);
    showToast("✅ تم حفظ إعدادات المهام");
    renderStats();
  });
}

/* ===================================================================
   GAME SETTINGS PANEL
   =================================================================== */
function renderGamesLessonFilter() {
  const select = document.getElementById("gamesLessonFilter");
  if (!select) return;
  const currentValue = select.value;

  select.innerHTML = content.lessons.map((l) => `<option value="${l.id}">${l.title}</option>`).join("");
  if (content.lessons.some((l) => l.id === currentValue)) select.value = currentValue;

  renderGameToggles();
}

function renderGameToggles() {
  const grid = document.getElementById("gameTogglesGrid");
  const lesson = getSelectedLesson("gamesLessonFilter");
  if (!grid) return;

  if (!lesson) {
    grid.innerHTML = `<p style="color:var(--ink-soft); font-size:0.9rem">لا يوجد درس محدد بعد</p>`;
    return;
  }

  grid.innerHTML = GAME_TOGGLES.map(
    (g) => `
      <label class="game-toggle">
        <span class="game-toggle__info"><span class="game-toggle__icon">${g.icon}</span>${g.label}</span>
        <span class="toggle-switch">
          <input type="checkbox" data-game-key="${g.key}" ${lesson.gameSettings[g.key] ? "checked" : ""} />
          <span class="toggle-switch__track"></span>
        </span>
      </label>
    `
  ).join("");
}

function setupGameSettingsSave() {
  document.getElementById("saveGamesBtn")?.addEventListener("click", () => {
    const lesson = getSelectedLesson("gamesLessonFilter");
    if (!lesson) return;

    document.querySelectorAll("#gameTogglesGrid input[data-game-key]").forEach((input) => {
      lesson.gameSettings[input.dataset.gameKey] = input.checked;
    });

    saveContent();
    logActivity("🕹️", `تم تحديث إعدادات الألعاب لدرس "${lesson.title}"`);
    showToast("✅ تم حفظ إعدادات الألعاب");
  });
}

/* ===================================================================
   SHARED: MODAL, IMAGE PREVIEW, TOAST, RIPPLE
   =================================================================== */
function openModal(title, bodyHtml) {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalBody").innerHTML = bodyHtml;
  document.getElementById("teacherModal").hidden = false;
}

function closeModal() {
  document.getElementById("teacherModal").hidden = true;
  document.getElementById("modalBody").innerHTML = "";
}

function setupModalDismiss() {
  document.getElementById("modalCloseBtn")?.addEventListener("click", closeModal);
  document.getElementById("modalBackdrop")?.addEventListener("click", closeModal);
}

/** Live image preview using an object URL — no upload/processing occurs. */
function setupImagePreview(inputId, previewId) {
  const input = document.getElementById(inputId);
  const preview = document.getElementById(previewId);
  if (!input || !preview) return;

  input.addEventListener("change", () => {
    const file = input.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    preview.innerHTML = `<img src="${url}" alt="معاينة" />`;
  });
}

function showToast(message) {
  const toast = document.getElementById("tdToast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast._timer);
  showToast._timer = window.setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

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

/* ===================================================================
   TABLE ACTION DELEGATION (edit/delete buttons rendered dynamically)
   =================================================================== */
function setupTableActionDelegation() {
  document.body.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-action]");
    if (!btn) return;
    const id = btn.dataset.id;

    switch (btn.dataset.action) {
      case "edit-subject": openSubjectModal(id); break;
      case "delete-subject": deleteSubject(id); break;
      case "edit-unit": openUnitModal(id); break;
      case "delete-unit": deleteUnit(id); break;
      case "edit-lesson": openLessonModal(id); break;
      case "delete-lesson": deleteLesson(id); break;
      default: break;
    }
  });
}

/* ===================================================================
   FILTER + "ADD" BUTTON WIRING
   =================================================================== */
function setupFiltersAndAddButtons() {
  document.getElementById("unitsSubjectFilter")?.addEventListener("change", renderUnitsTable);
  document.getElementById("lessonsUnitFilter")?.addEventListener("change", renderLessonsTable);
  document.getElementById("missionsLessonFilter")?.addEventListener("change", renderMissionsEditor);
  document.getElementById("gamesLessonFilter")?.addEventListener("change", renderGameToggles);

  document.getElementById("addSubjectBtn")?.addEventListener("click", () => openSubjectModal());
  document.getElementById("addUnitBtn")?.addEventListener("click", () => openUnitModal());
  document.getElementById("addLessonBtn")?.addEventListener("click", () => openLessonModal());
}

/* ===================================================================
   PAGE ENTRY POINT
   =================================================================== */
function renderEverything() {
  renderStats();
  renderActivity();
  renderSubjectsTable();
  renderUnitsSubjectFilter();
  renderLessonsUnitFilter();
  renderUploadGrid();
  renderUploadFileList();
  renderMissionsLessonFilter();
  renderGamesLessonFilter();
}

function initTeacherDashboard() {
  setupLoginForm();
  setupSidebarNav();
  setupFiltersAndAddButtons();
  setupTableActionDelegation();
  setupModalDismiss();
  setupMissionCountControls();
  setupGameSettingsSave();
  setupRippleDelegation();
}

document.addEventListener("DOMContentLoaded", initTeacherDashboard);
