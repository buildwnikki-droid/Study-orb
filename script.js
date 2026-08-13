/* =========================================================================
   STUDYORB — vanilla JS student productivity dashboard
   No backend. No build step. Everything persists via localStorage.
   ========================================================================= */

/* ---------------------------- CONSTANTS ---------------------------- */
const STORAGE_KEY = "studyorb_static_v1";

const THEME_META = {
  pastelDream:  { label: "Pastel Dream",  emoji: "🌸", a: "#FF3EA5", b: "#B14EFF" },
  lavenderGlow: { label: "Lavender Glow", emoji: "💜", a: "#B14EFF", b: "#7B5CFF" },
  cloudyBlue:   { label: "Cloudy Blue",   emoji: "🩵", a: "#00C2E5", b: "#3E8CFF" },
  mintStudy:    { label: "Mint Study",    emoji: "🌿", a: "#22D48C", b: "#39FF88" },
  rainbow:      { label: "Rainbow",       emoji: "🌈", a: "#FF4F9A", b: "#4FD1FF" },
  neonNight:    { label: "Neon Night",    emoji: "💿", a: "#FF3EA5", b: "#00E5FF" },
  darkAcademia: { label: "Dark Academia", emoji: "🌙", a: "#D6A84B", b: "#C1673B" },
  cyberPastel:  { label: "Cyber Pastel",  emoji: "✨", a: "#FFEA3B", b: "#B14EFF" },
};

const PRIORITIES = {
  high:   { label: "High",   emoji: "🔴" },
  medium: { label: "Medium", emoji: "🟡" },
  low:    { label: "Low",    emoji: "🟢" },
};
const CATEGORIES = {
  study: { label: "Study", emoji: "📚" }, homework: { label: "Homework", emoji: "📝" },
  personal: { label: "Personal", emoji: "🎯" }, school: { label: "School", emoji: "🏫" },
  projects: { label: "Projects", emoji: "💻" }, other: { label: "Other", emoji: "✨" },
};
const MOODS = [
  { key: "great", emoji: "😄", label: "Great" }, { key: "good", emoji: "🙂", label: "Good" },
  { key: "okay", emoji: "😐", label: "Okay" }, { key: "low", emoji: "😔", label: "Low" },
  { key: "stressed", emoji: "😣", label: "Stressed" },
];
const EVENT_COLORS = { exam: "#FF4D6D", assignment: "#FFC24B", school: "#3E8CFF", birthday: "#B14EFF", study: "#3DD68C" };
const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const SCHEDULE_TYPES = [{k:"school",label:"School Days"},{k:"weekend",label:"Weekends"},{k:"examprep",label:"Exam Prep"},{k:"holiday",label:"Holidays"}];
const QUOTES = [
  "Small steps every day add up to big results.", "You don't have to be perfect, just consistent.",
  "Future you is already proud of the effort you're putting in today.", "Progress, not perfection.",
  "Rest is part of the process, not a break from it.", "One page, one problem, one step at a time.",
  "Your focus determines your reality — one Pomodoro at a time.", "Done is better than perfect.",
  "You're closer than you were yesterday.",
];
const STUDY_TIPS = [
  "Try the Feynman technique: explain the topic like you're teaching a 10-year-old.",
  "Study in 25-minute sprints with 5-minute breaks — it beats marathon sessions.",
  "Test yourself instead of re-reading — active recall sticks better.",
  "Switch subjects when you feel stuck; interleaving improves memory.",
  "Sleep is when your brain files away what you studied — don't skip it.",
  "Write a one-line summary after each session to lock in the material.",
];
const TRACKS = [
  { title: "Rainy Window", cat: "Rain", icon: "🌧️", len: 165 }, { title: "Deep Focus Drift", cat: "Focus", icon: "🎧", len: 210 },
  { title: "Late Night Lo-fi", cat: "Lo-fi", icon: "💿", len: 148 }, { title: "Ambient Library", cat: "Ambient", icon: "🌌", len: 190 },
  { title: "Soft Study Piano", cat: "Study", icon: "📚", len: 175 }, { title: "Calm Clouds", cat: "Calm", icon: "☁️", len: 200 },
];
const ACHIEVEMENTS = [
  { id: "first_step", emoji: "🌱", name: "First Step", desc: "Complete your first task", check: d => d.tasks.some(t => t.completed) },
  { id: "streak7", emoji: "🔥", name: "7-Day Streak", desc: "Stay productive for 7 days", check: d => computeStudyStreak(d) >= 7 },
  { id: "study_beast", emoji: "📚", name: "Study Beast", desc: "Complete 20 study sessions", check: d => d.pomodoro.sessions.filter(s => s.type === "work").length >= 20 },
  { id: "organized", emoji: "✨", name: "Organized", desc: "Add your first complete schedule", check: d => d.schedule.length > 0 },
  { id: "exam_ready", emoji: "🎯", name: "Exam Ready", desc: "Reach 100% preparation for an exam", check: d => d.exams.some(e => examPrep(e) === 100) },
];
const NAV = [
  { key: "dashboard", label: "Dashboard", emoji: "🏠" }, { key: "todo", label: "To-Do", emoji: "✅" },
  { key: "calendar", label: "Calendar", emoji: "📅" }, { key: "schedule", label: "Schedule", emoji: "🕐" },
  { key: "student", label: "Student Area", emoji: "📚" }, { key: "notes", label: "Notes", emoji: "📝" },
  { key: "exams", label: "Exams", emoji: "🎯" }, { key: "grades", label: "Grades", emoji: "📊" },
  { key: "focus", label: "Focus", emoji: "⏱️" }, { key: "wellness", label: "Wellness", emoji: "🌱" },
  { key: "habits", label: "Habits", emoji: "🔥" }, { key: "music", label: "Music", emoji: "🎵" },
  { key: "analytics", label: "Analytics", emoji: "📈" }, { key: "journal", label: "Journal", emoji: "💭" },
  { key: "themes", label: "Themes", emoji: "🎨" }, { key: "settings", label: "Settings", emoji: "⚙️" },
];
const MOBILE_TABS = ["dashboard", "todo", "calendar", "focus", "habits"];
const HABIT_ICONS = ["📖","💧","🧘","📝","🎨","🌱","😴","🏃","🎧","✏️"];
const SUBJECT_COLORS = ["#FF3EA5","#B14EFF","#00C2E5","#22D48C","#FFC24B","#FF7A59"];

/* ---------------------------- HELPERS ---------------------------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const todayStr = (d = new Date()) => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
const pad2 = n => String(n).padStart(2, "0");
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const esc = s => (s || "").toString().replace(/[&<>"']/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[m]));
function fmtDate(dateStr) { if (!dateStr) return ""; const d = new Date(dateStr + "T00:00:00"); return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }); }
function daysBetween(dateStr) { const d = new Date(dateStr + "T00:00:00"); const t = new Date(todayStr() + "T00:00:00"); return Math.round((d - t) / 86400000); }
function cssVar(name) { return getComputedStyle(document.body).getPropertyValue(name).trim(); }
function isDarkTheme() { return ["neonNight","darkAcademia","cyberPastel"].includes(state.theme); }

function examPrep(exam) {
  if (!exam.chapters || exam.chapters.length === 0) return 0;
  const score = exam.chapters.reduce((s, c) => s + (c.status === "done" ? 1 : c.status === "studying" ? 0.5 : 0), 0);
  return Math.round((score / exam.chapters.length) * 100);
}
function computeStudyStreak(d) {
  const days = new Set(d.pomodoro.sessions.filter(s => s.type === "work").map(s => s.date));
  let streak = 0; let cur = new Date();
  while (days.has(todayStr(cur))) { streak++; cur.setDate(cur.getDate() - 1); }
  return streak;
}
function computeHabitStreak(h) {
  const days = new Set(h.completedDates || []); let streak = 0; let cur = new Date();
  if (!days.has(todayStr(cur))) cur.setDate(cur.getDate() - 1);
  while (days.has(todayStr(cur))) { streak++; cur.setDate(cur.getDate() - 1); }
  return streak;
}

/* ---------------------------- STATE / PERSISTENCE ---------------------------- */
function emptyState() {
  return {
    onboarded: false, profile: { name: "Student", goal: "" }, theme: "pastelDream",
    tasks: [], events: [], schedule: [], exams: [], subjects: [], notes: [], grades: [], habits: [], journal: [],
    wellness: { water: {}, mood: {}, sleep: {} },
    pomodoro: { sessions: [], settings: { work: 25, short: 5, long: 20 } },
    settings: { notifications: true, breakReminders: true, quickNote: "" },
    achievementsSeen: [],
  };
}
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return Object.assign(emptyState(), JSON.parse(raw));
  } catch (e) { console.warn("Could not load saved data", e); }
  return emptyState();
}
let saveTimer = null;
function persist() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { console.warn("save failed", e); } }, 200);
}
let state = loadState();
function mutate(fn) { fn(state); persist(); checkAchievements(); }

/* ---------------------------- TOAST ---------------------------- */
let toastTimer = null;
function toast(msg) {
  const el = $("#toast"); el.textContent = msg; el.classList.remove("hidden");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.add("hidden"), 2400);
}
function checkAchievements() {
  const newly = ACHIEVEMENTS.filter(a => a.check(state) && !state.achievementsSeen.includes(a.id));
  if (newly.length) {
    state.achievementsSeen = [...new Set([...state.achievementsSeen, ...newly.map(a => a.id)])];
    persist();
    toast(`${newly[0].emoji} Achievement unlocked: ${newly[0].name}`);
  }
}

/* ---------------------------- RING RENDERER ---------------------------- */
function drawRing(container, percent, label, sub, size) {
  size = size || (container.classList.contains("huge") ? 280 : container.classList.contains("big") ? 220 : 84);
  const stroke = size > 200 ? 15 : 9;
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const off = c - (clamp(percent, 0, 100) / 100) * c;
  const accent = cssVar("--accent"), accent2 = cssVar("--accent2"), track = cssVar("--card-border"), glow = cssVar("--glow");
  const gid = "grad" + Math.random().toString(36).slice(2, 8);
  container.innerHTML = `
    <svg width="${size}" height="${size}">
      <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${track}" stroke-width="${stroke}" />
      <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="url(#${gid})" stroke-width="${stroke}"
        stroke-dasharray="${c}" stroke-dashoffset="${off}" stroke-linecap="round"
        style="transition:stroke-dashoffset .6s ease; filter:drop-shadow(0 0 6px ${glow})" />
      <defs><linearGradient id="${gid}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${accent}" /><stop offset="100%" stop-color="${accent2}" />
      </linearGradient></defs>
    </svg>
    <span class="ring-label">${label}</span>
    ${sub ? `<span class="ring-sub">${sub}</span>` : ""}`;
}

/* ---------------------------- EMPTY STATE ---------------------------- */
function emptyStateHTML(icon, title, sub) {
  return `<div class="empty-state"><div class="icon-circle">${icon}</div><p class="title">${esc(title)}</p>${sub ? `<p class="sub">${esc(sub)}</p>` : ""}</div>`;
}

/* ---------------------------- MODAL SYSTEM ---------------------------- */
function modalOpen(title, bodyHTML, opts) {
  opts = opts || {};
  $("#modalTitle").textContent = title;
  $("#modalBody").innerHTML = bodyHTML;
  $("#modalBox").classList.toggle("wide", !!opts.wide);
  $("#modalOverlay").classList.remove("hidden");
}
function modalClose() { $("#modalOverlay").classList.add("hidden"); }
$("#modalClose").addEventListener("click", modalClose);
$("#modalOverlay").addEventListener("click", e => { if (e.target.id === "modalOverlay") modalClose(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") { modalClose(); } });

/* ============================================================
   NAVIGATION
   ============================================================ */
let currentView = "dashboard";
function buildNav() {
  const build = (container, isBottom) => {
    container.innerHTML = "";
    const items = isBottom ? NAV.filter(n => MOBILE_TABS.includes(n.key)) : NAV;
    items.forEach(n => {
      const btn = document.createElement("button");
      btn.className = "nav-item";
      btn.innerHTML = `<span class="emoji">${n.emoji}</span><span>${n.label}</span>`;
      btn.addEventListener("click", () => { goto(n.key); if (!isBottom) closeDrawer(); });
      btn.dataset.key = n.key;
      container.appendChild(btn);
    });
  };
  build($("#navList"), false);
  build($("#navListMobile"), false);
  build($("#bottomNav"), true);
  updateNavActive();
}
function updateNavActive() {
  $$(".nav-item").forEach(b => b.classList.toggle("active", b.dataset.key === currentView));
}
function goto(view) {
  currentView = view;
  $$(".view").forEach(v => v.classList.add("hidden"));
  $(`#view-${view}`).classList.remove("hidden");
  updateNavActive();
  renderView(view);
  window.scrollTo({ top: 0, behavior: "smooth" });
}
$$("[data-goto]").forEach(b => b.addEventListener("click", () => goto(b.dataset.goto)));

function openDrawer() { $("#drawerOverlay").classList.remove("hidden"); }
function closeDrawer() { $("#drawerOverlay").classList.add("hidden"); }
$("#openDrawer").addEventListener("click", openDrawer);
$("#closeDrawer").addEventListener("click", closeDrawer);
$("#drawerOverlay").addEventListener("click", closeDrawer);

function renderView(view) {
  const map = {
    dashboard: renderDashboard, todo: renderTodo, calendar: renderCalendar, schedule: renderSchedule,
    student: renderStudentArea, notes: renderNotes, exams: renderExams, grades: renderGrades,
    focus: renderTimerView, wellness: renderWellness, habits: renderHabits, music: renderMusic,
    analytics: renderAnalytics, journal: renderJournal, themes: renderThemes, settings: renderSettings,
  };
  (map[view] || function(){})();
}

/* ============================================================
   ONBOARDING
   ============================================================ */
function initOnboarding() {
  if (state.onboarded) { $("#onboarding").classList.add("hidden"); $("#app").classList.remove("hidden"); return; }
  $("#onboarding").classList.remove("hidden");
  $("#app").classList.add("hidden");
  $("#onboardNext").addEventListener("click", () => {
    const name = $("#onboardName").value.trim();
    state.profile.name = name || "Student";
    $("#onboardStep1").classList.add("hidden");
    $("#onboardStep2").classList.remove("hidden");
  });
  let chosenGoal = "";
  $$(".goal-btn").forEach(b => b.addEventListener("click", () => {
    chosenGoal = b.dataset.goal;
    $$(".goal-btn").forEach(x => x.classList.remove("selected"));
    b.classList.add("selected");
  }));
  $("#onboardFinish").addEventListener("click", () => {
    state.profile.goal = chosenGoal || "everything";
    state.onboarded = true;
    persist();
    $("#onboarding").classList.add("hidden");
    $("#app").classList.remove("hidden");
    boot();
  });
}

/* ============================================================
   DASHBOARD
   ============================================================ */
function renderDashboard() {
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  $("#dashDate").textContent = now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }) + " · " + now.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  $("#dashGreeting").textContent = `${greeting}, ${state.profile.name} ✨`;
  $("#dashQuote").textContent = `"${QUOTES[new Date().getDate() % QUOTES.length]}"`;

  const today = todayStr();
  const todayTasks = state.tasks.filter(t => t.dueDate === today);
  const doneToday = todayTasks.filter(t => t.completed).length;
  const progress = todayTasks.length ? Math.round((doneToday / todayTasks.length) * 100) : 0;
  drawRing($("#ringProgress"), progress, progress + "%", "today");
  $("#dashStreak").textContent = computeStudyStreak(state);
  const habitsToday = state.habits.length ? Math.round((state.habits.filter(h => (h.completedDates||[]).includes(today)).length / state.habits.length) * 100) : 0;
  drawRing($("#ringHabits"), habitsToday, habitsToday + "%", "habits", 72);
  $("#dashWater").textContent = state.wellness.water[today] || 0;

  const focusTask = todayTasks.find(t => !t.completed && t.priority === "high") || todayTasks.find(t => !t.completed);
  const banner = $("#focusTaskBanner");
  if (focusTask) {
    banner.classList.remove("hidden");
    banner.innerHTML = `<div class="emoji-box">⚡</div><div style="flex:1;min-width:0"><p class="label">Today's Focus</p><p class="bold-sm">${esc(focusTask.title)}</p></div><button class="btn-neon" id="focusDoneBtn">✓ Done</button>`;
    $("#focusDoneBtn").addEventListener("click", () => mutate(d => { d.tasks.find(t => t.id === focusTask.id).completed = true; renderDashboard(); }));
  } else banner.classList.add("hidden");

  $("#dashTasks").innerHTML = todayTasks.length === 0
    ? emptyStateHTML("✅", "Nothing due today", "Enjoy the calm, or add a task to get ahead.")
    : todayTasks.slice(0, 5).map(t => `
      <div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;background:rgba(120,110,150,0.06);margin-bottom:6px">
        <button class="task-check ${t.completed?'done':''}" data-id="${t.id}" data-quick="1">${t.completed?'✓':''}</button>
        <span style="flex:1;font-size:13.5px" class="${t.completed?'task-title done':''}">${esc(t.title)}</span>
        <span style="font-size:12px">${PRIORITIES[t.priority]?.emoji||''}</span>
      </div>`).join("");
  $$('[data-quick]', $("#dashTasks")).forEach(b => b.addEventListener("click", () => mutate(d => { const t = d.tasks.find(x => x.id === b.dataset.id); t.completed = !t.completed; renderDashboard(); })));

  const upcomingExams = [...state.exams].filter(e => daysBetween(e.date) >= 0).sort((a,b) => a.date.localeCompare(b.date)).slice(0, 3);
  $("#dashExams").innerHTML = upcomingExams.length === 0 ? emptyStateHTML("🎯","No exams scheduled","") :
    upcomingExams.map(e => `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
      <div><p style="font-size:13px;font-weight:600">${esc(e.subject)}</p><p class="muted small">${daysBetween(e.date)} days left</p></div>
      <span class="badge" style="color:var(--accent)">${examPrep(e)}%</span></div>`).join("");

  const todaySchedule = state.schedule.filter(s => s.day === now.toLocaleDateString(undefined,{weekday:"long"})).sort((a,b)=>a.start.localeCompare(b.start));
  $("#dashSchedule").innerHTML = todaySchedule.length === 0 ? emptyStateHTML("🕐","Free day","No classes today.") :
    todaySchedule.map(s => `<div style="display:flex;gap:8px;align-items:center;font-size:13px;margin-bottom:6px"><span class="sched-time">${s.start}</span><span>${esc(s.subject)}</span></div>`).join("");

  const mood = state.wellness.mood[today];
  $("#dashMood").innerHTML = MOODS.map(m => `<button class="mood-btn ${mood===m.key?'selected':''}" data-mood="${m.key}">${m.emoji}</button>`).join("");
  $$('[data-mood]', $("#dashMood")).forEach(b => b.addEventListener("click", () => mutate(d => { d.wellness.mood[today] = b.dataset.mood; renderDashboard(); })));

  const qn = $("#dashQuickNote"); qn.value = state.settings.quickNote || "";
  qn.oneblur = null; qn.onblur = () => mutate(d => { d.settings.quickNote = qn.value; });

  $("#dashStartPomodoro").onclick = () => enterFocusMode();
}

/* ============================================================
   TO-DO
   ============================================================ */
let todoFilter = "all", todoSearch = "", todoSort = "created";
function renderTodo() {
  $("#todoCount").textContent = `${state.tasks.filter(t=>!t.completed).length} tasks pending`;
  let list = state.tasks.filter(t => {
    if (todoSearch && !t.title.toLowerCase().includes(todoSearch.toLowerCase())) return false;
    if (todoFilter === "today") return t.dueDate === todayStr();
    if (todoFilter === "upcoming") return t.dueDate && t.dueDate > todayStr() && !t.completed;
    if (todoFilter === "completed") return t.completed;
    if (todoFilter === "overdue") return t.dueDate && t.dueDate < todayStr() && !t.completed;
    return true;
  });
  if (todoSort === "priority") { const order = {high:0,medium:1,low:2}; list = list.slice().sort((a,b)=>order[a.priority]-order[b.priority]); }
  else if (todoSort === "due") { list = list.slice().sort((a,b)=>(a.dueDate||"9999").localeCompare(b.dueDate||"9999")); }

  const el = $("#todoListEl");
  if (list.length === 0) { el.innerHTML = emptyStateHTML("✅","No tasks here","Add a task to get started — future you will thank you."); return; }
  el.innerHTML = list.map((t, idx) => `
    <div class="glass task-item" draggable="true" data-id="${t.id}">
      <span class="drag-handle">⠿</span>
      <button class="task-check ${t.completed?'done':''}" data-act="toggle" data-id="${t.id}">${t.completed?'✓':''}</button>
      <div style="flex:1;min-width:0">
        <p class="task-title ${t.completed?'done':''}">${esc(t.title)}</p>
        <div class="task-meta">
          <span class="badge">${PRIORITIES[t.priority]?.emoji} ${PRIORITIES[t.priority]?.label}</span>
          <span class="badge">${CATEGORIES[t.category]?.emoji} ${CATEGORIES[t.category]?.label}</span>
          ${t.dueDate ? `<span class="small" style="color:${t.dueDate<todayStr()&&!t.completed?'#FF4D6D':'var(--muted)'};font-weight:600">${fmtDate(t.dueDate)}</span>`:""}
        </div>
        ${(t.subtasks||[]).length ? `<div style="margin-top:6px">${t.subtasks.map(s=>`<div class="subtask-row ${s.done?'done':''}"><input type="checkbox" data-sub="${s.id}" data-task="${t.id}" ${s.done?'checked':''}/><span>${esc(s.title)}</span></div>`).join("")}</div>`:""}
      </div>
      <div class="task-actions">
        <button class="icon-btn" style="width:30px;height:30px" data-act="edit" data-id="${t.id}">✎</button>
        <button class="icon-btn" style="width:30px;height:30px" data-act="del" data-id="${t.id}">🗑</button>
      </div>
    </div>`).join("");

  $$('[data-act="toggle"]', el).forEach(b => b.addEventListener("click", () => mutate(d => { d.tasks.find(x=>x.id===b.dataset.id).completed = !d.tasks.find(x=>x.id===b.dataset.id).completed; renderTodo(); renderDashboardIfActive(); })));
  $$('[data-act="edit"]', el).forEach(b => b.addEventListener("click", () => openTaskModal(state.tasks.find(x=>x.id===b.dataset.id))));
  $$('[data-act="del"]', el).forEach(b => b.addEventListener("click", () => mutate(d => { d.tasks = d.tasks.filter(x=>x.id!==b.dataset.id); renderTodo(); })));
  $$('[data-sub]', el).forEach(cb => cb.addEventListener("change", () => mutate(d => { const t=d.tasks.find(x=>x.id===cb.dataset.task); const s=t.subtasks.find(x=>x.id===cb.dataset.sub); s.done=cb.checked; renderTodo(); })));

  let dragId = null;
  $$('.task-item', el).forEach(item => {
    item.addEventListener("dragstart", () => dragId = item.dataset.id);
    item.addEventListener("dragover", e => e.preventDefault());
    item.addEventListener("drop", () => {
      if (!dragId || dragId === item.dataset.id) return;
      mutate(d => {
        const from = d.tasks.findIndex(x=>x.id===dragId), to = d.tasks.findIndex(x=>x.id===item.dataset.id);
        const [moved] = d.tasks.splice(from,1); d.tasks.splice(to,0,moved);
        renderTodo();
      });
    });
  });
}
function renderDashboardIfActive() { if (currentView === "dashboard") renderDashboard(); }

function openTaskModal(task) {
  const isNew = !task;
  let subtasks = task ? [...(task.subtasks||[])] : [];
  const body = `
    <div class="field"><label>Title</label><input class="input" id="fTitle" value="${esc(task?.title||'')}" placeholder="What needs doing?" /></div>
    <div class="grid2">
      <div class="field"><label>Priority</label><select class="input" id="fPriority">${Object.entries(PRIORITIES).map(([k,v])=>`<option value="${k}" ${task?.priority===k?'selected':''}>${v.emoji} ${v.label}</option>`).join("")}</select></div>
      <div class="field"><label>Category</label><select class="input" id="fCategory">${Object.entries(CATEGORIES).map(([k,v])=>`<option value="${k}" ${task?.category===k?'selected':''}>${v.emoji} ${v.label}</option>`).join("")}</select></div>
    </div>
    <div class="grid2">
      <div class="field"><label>Due Date</label><input type="date" class="input" id="fDue" value="${task?.dueDate||todayStr()}" /></div>
      <div class="field"><label>Recurring</label><select class="input" id="fRecur"><option value="none">None</option><option value="daily">Daily</option><option value="weekly">Weekly</option></select></div>
    </div>
    <div class="field"><label>Subtasks</label>
      <div style="display:flex;gap:8px;margin-bottom:8px"><input class="input" id="fSubInput" placeholder="Add subtask" /></div>
      <div id="fSubList"></div>
    </div>
    <button class="btn-neon full" id="fSaveBtn">✓ Save Task</button>`;
  modalOpen(isNew ? "Add Task" : "Edit Task", body);
  const renderSubs = () => { $("#fSubList").innerHTML = subtasks.map(s=>`<div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px"><span>${esc(s.title)}</span><button data-rm="${s.id}">✕</button></div>`).join(""); $$('[data-rm]').forEach(b=>b.addEventListener("click",()=>{subtasks=subtasks.filter(s=>s.id!==b.dataset.rm);renderSubs();})); };
  renderSubs();
  $("#fSubInput").addEventListener("keydown", e => { if (e.key==="Enter" && e.target.value.trim()) { subtasks.push({id:uid(),title:e.target.value.trim(),done:false}); e.target.value=""; renderSubs(); } });
  if (task?.recurring) $("#fRecur").value = task.recurring;
  $("#fSaveBtn").addEventListener("click", () => {
    const title = $("#fTitle").value.trim(); if (!title) return;
    const form = { title, priority: $("#fPriority").value, category: $("#fCategory").value, dueDate: $("#fDue").value, recurring: $("#fRecur").value, subtasks };
    mutate(d => {
      if (isNew) d.tasks.unshift({ ...form, id: uid(), completed: false, createdAt: Date.now() });
      else Object.assign(d.tasks.find(x=>x.id===task.id), form);
      renderTodo(); renderDashboardIfActive();
    });
    modalClose();
  });
}
$("#addTaskBtn").addEventListener("click", () => openTaskModal(null));
$("#todoSearch").addEventListener("input", e => { todoSearch = e.target.value; renderTodo(); });
$("#todoSort").addEventListener("change", e => { todoSort = e.target.value; renderTodo(); });
$$('#todoFilters .chip').forEach(b => b.addEventListener("click", () => { todoFilter = b.dataset.filter; $$('#todoFilters .chip').forEach(x=>x.classList.remove("active")); b.classList.add("active"); renderTodo(); }));

/* ============================================================
   CALENDAR
   ============================================================ */
let calCursor = new Date(); let calSelDay = null;
function renderCalendar() {
  const year = calCursor.getFullYear(), month = calCursor.getMonth();
  $("#calMonthLabel").textContent = calCursor.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month+1, 0).getDate();
  let html = "";
  for (let i=0;i<firstDay;i++) html += `<div class="cal-cell empty"></div>`;
  for (let d=1; d<=daysInMonth; d++) {
    const dateStr = `${year}-${pad2(month+1)}-${pad2(d)}`;
    const evs = state.events.filter(e => e.date === dateStr);
    const isToday = dateStr === todayStr();
    const isSel = dateStr === calSelDay;
    html += `<button class="cal-cell ${isToday?'today':''} ${isSel?'selected':''}" data-date="${dateStr}">
      <span>${d}</span>
      <div class="cal-dots">${evs.slice(0,3).map(e=>`<span class="cal-dot" style="background:${isSel?'#fff':EVENT_COLORS[e.category]}"></span>`).join("")}</div>
    </button>`;
  }
  $("#calGrid").innerHTML = html;
  $$('.cal-cell[data-date]', $("#calGrid")).forEach(b => b.addEventListener("click", () => { calSelDay = b.dataset.date; renderCalendar(); renderCalDayPanel(); }));
  if (calSelDay) renderCalDayPanel();
}
function renderCalDayPanel() {
  const panel = $("#calDayPanel");
  if (!calSelDay) { panel.style.display = "none"; return; }
  panel.style.display = "block";
  $("#calDayLabel").textContent = fmtDate(calSelDay);
  const evs = state.events.filter(e => e.date === calSelDay);
  $("#calDayEvents").innerHTML = evs.length === 0 ? emptyStateHTML("📅","No events","") :
    evs.map(e => `<div class="event-row"><span class="event-dot" style="background:${EVENT_COLORS[e.category]}"></span>
      <div style="flex:1;min-width:0"><p style="font-size:13.5px;font-weight:600">${esc(e.title)}</p>${e.time?`<p class="muted small">${e.time}</p>`:""}</div>
      <button class="icon-btn" style="width:28px;height:28px" data-edit="${e.id}">✎</button>
      <button class="icon-btn" style="width:28px;height:28px" data-del="${e.id}">🗑</button></div>`).join("");
  $$('[data-edit]', $("#calDayEvents")).forEach(b => b.addEventListener("click", () => openEventModal(state.events.find(x=>x.id===b.dataset.edit))));
  $$('[data-del]', $("#calDayEvents")).forEach(b => b.addEventListener("click", () => mutate(d => { d.events = d.events.filter(x=>x.id!==b.dataset.del); renderCalendar(); renderCalDayPanel(); })));
}
function openEventModal(ev) {
  const isNew = !ev;
  const body = `
    <div class="field"><label>Title</label><input class="input" id="eTitle" value="${esc(ev?.title||'')}" /></div>
    <div class="grid2">
      <div class="field"><label>Date</label><input type="date" class="input" id="eDate" value="${ev?.date||calSelDay||todayStr()}" /></div>
      <div class="field"><label>Time</label><input type="time" class="input" id="eTime" value="${ev?.time||''}" /></div>
    </div>
    <div class="field"><label>Category</label><select class="input" id="eCat">
      <option value="exam" ${ev?.category==='exam'?'selected':''}>Exam</option>
      <option value="assignment" ${ev?.category==='assignment'?'selected':''}>Assignment</option>
      <option value="school" ${ev?.category==='school'?'selected':''}>School Event</option>
      <option value="birthday" ${ev?.category==='birthday'?'selected':''}>Birthday</option>
      <option value="study" ${ev?.category==='study'?'selected':''}>Study Session</option>
    </select></div>
    <div class="field"><label>Notes</label><textarea class="input textarea" id="eNotes" rows="2">${esc(ev?.notes||'')}</textarea></div>
    <button class="btn-neon full" id="eSaveBtn">✓ Save Event</button>`;
  modalOpen(isNew ? "Add Event" : "Edit Event", body);
  $("#eSaveBtn").addEventListener("click", () => {
    const title = $("#eTitle").value.trim(); const date = $("#eDate").value; if (!title || !date) return;
    const form = { title, date, time: $("#eTime").value, category: $("#eCat").value, notes: $("#eNotes").value };
    mutate(d => { if (isNew) d.events.push({...form,id:uid()}); else Object.assign(d.events.find(x=>x.id===ev.id), form); });
    calSelDay = date; renderCalendar(); renderCalDayPanel(); modalClose();
  });
}
$("#addEventBtn").addEventListener("click", () => openEventModal(null));
$("#calDayAdd").addEventListener("click", () => openEventModal(null));
$("#calPrev").addEventListener("click", () => { calCursor = new Date(calCursor.getFullYear(), calCursor.getMonth()-1, 1); renderCalendar(); });
$("#calNext").addEventListener("click", () => { calCursor = new Date(calCursor.getFullYear(), calCursor.getMonth()+1, 1); renderCalendar(); });
$("#calToday").addEventListener("click", () => { calCursor = new Date(); calSelDay = todayStr(); renderCalendar(); renderCalDayPanel(); });

/* ============================================================
   SCHEDULE
   ============================================================ */
let scheduleType = "school";
function renderSchedule() {
  const entries = state.schedule.filter(s => s.type === scheduleType);
  const grid = $("#scheduleGrid");
  if (entries.length === 0) { grid.innerHTML = emptyStateHTML("🕐","No classes yet","Add your first class to build this timetable."); return; }
  grid.innerHTML = DAYS.map(day => {
    const dayEntries = entries.filter(e => e.day === day).sort((a,b)=>a.start.localeCompare(b.start));
    if (!dayEntries.length) return "";
    return `<div class="glass card"><h4 style="font-size:14px;font-weight:700;margin-bottom:10px">${day}</h4>
      ${dayEntries.map(e => `<div class="sched-entry">
        <span class="sched-time">${e.start}-${e.end}</span>
        <div style="flex:1;min-width:0"><p style="font-size:13.5px;font-weight:600">${esc(e.subject)}</p><p class="muted small">${[e.teacher,e.room].filter(Boolean).join(" · ")}</p></div>
        <button class="icon-btn" style="width:26px;height:26px" data-edit="${e.id}">✎</button>
        <button class="icon-btn" style="width:26px;height:26px" data-del="${e.id}">🗑</button>
      </div>`).join("")}</div>`;
  }).join("");
  $$('[data-edit]', grid).forEach(b => b.addEventListener("click", () => openScheduleModal(state.schedule.find(x=>x.id===b.dataset.edit))));
  $$('[data-del]', grid).forEach(b => b.addEventListener("click", () => mutate(d => { d.schedule = d.schedule.filter(x=>x.id!==b.dataset.del); renderSchedule(); })));
}
function openScheduleModal(entry) {
  const isNew = !entry;
  const body = `
    <div class="field"><label>Subject</label><input class="input" id="sSubject" value="${esc(entry?.subject||'')}" /></div>
    <div class="grid2">
      <div class="field"><label>Teacher</label><input class="input" id="sTeacher" value="${esc(entry?.teacher||'')}" /></div>
      <div class="field"><label>Room</label><input class="input" id="sRoom" value="${esc(entry?.room||'')}" /></div>
    </div>
    <div class="field"><label>Day</label><select class="input" id="sDay">${DAYS.map(d=>`<option ${entry?.day===d?'selected':''}>${d}</option>`).join("")}</select></div>
    <div class="grid2">
      <div class="field"><label>Start</label><input type="time" class="input" id="sStart" value="${entry?.start||'09:00'}" /></div>
      <div class="field"><label>End</label><input type="time" class="input" id="sEnd" value="${entry?.end||'10:00'}" /></div>
    </div>
    <button class="btn-neon full" id="sSaveBtn">✓ Save Class</button>`;
  modalOpen(isNew ? "Add Class" : "Edit Class", body);
  $("#sSaveBtn").addEventListener("click", () => {
    const subject = $("#sSubject").value.trim(); if (!subject) return;
    const form = { subject, teacher: $("#sTeacher").value, room: $("#sRoom").value, day: $("#sDay").value, start: $("#sStart").value, end: $("#sEnd").value, type: scheduleType };
    mutate(d => { if (isNew) d.schedule.push({...form,id:uid()}); else Object.assign(d.schedule.find(x=>x.id===entry.id), form); renderSchedule(); });
    modalClose();
  });
}
$("#addScheduleBtn").addEventListener("click", () => openScheduleModal(null));
$$('#scheduleTypeChips .chip').forEach(b => b.addEventListener("click", () => { scheduleType = b.dataset.type; $$('#scheduleTypeChips .chip').forEach(x=>x.classList.remove("active")); b.classList.add("active"); renderSchedule(); }));

/* ============================================================
   STUDENT AREA (subjects)
   ============================================================ */
function renderStudentArea() {
  const grid = $("#subjectGrid");
  if (state.subjects.length === 0) { grid.innerHTML = emptyStateHTML("📚","No subjects yet","Add a subject to organize notes, assignments and grades."); return; }
  grid.innerHTML = state.subjects.map(s => `<div class="glass card">
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><span style="width:11px;height:11px;border-radius:50%;background:${s.color}"></span><h4 style="font-weight:700">${esc(s.name)}</h4></div>
    ${s.teacher?`<p class="muted small" style="margin-bottom:8px">👩‍🏫 ${esc(s.teacher)}</p>`:""}
    ${s.notes?`<p class="small" style="opacity:.8;margin-bottom:10px">${esc(s.notes)}</p>`:""}
    <div style="display:flex;gap:8px"><button class="chip" data-edit="${s.id}">✎ Edit</button><button class="chip" data-del="${s.id}">🗑 Delete</button></div>
  </div>`).join("");
  $$('[data-edit]', grid).forEach(b => b.addEventListener("click", () => openSubjectModal(state.subjects.find(x=>x.id===b.dataset.edit))));
  $$('[data-del]', grid).forEach(b => b.addEventListener("click", () => mutate(d => { d.subjects = d.subjects.filter(x=>x.id!==b.dataset.del); renderStudentArea(); })));
}
function openSubjectModal(subject) {
  const isNew = !subject;
  let color = subject?.color || SUBJECT_COLORS[0];
  const body = `
    <div class="field"><label>Subject Name</label><input class="input" id="subName" value="${esc(subject?.name||'')}" /></div>
    <div class="field"><label>Teacher</label><input class="input" id="subTeacher" value="${esc(subject?.teacher||'')}" /></div>
    <div class="field"><label>Notes</label><textarea class="input textarea" id="subNotes" rows="3">${esc(subject?.notes||'')}</textarea></div>
    <div class="field"><label>Color</label><div id="subColors" style="display:flex;gap:8px">${SUBJECT_COLORS.map(c=>`<button data-c="${c}" style="width:28px;height:28px;border-radius:50%;background:${c};border:${color===c?'2px solid var(--text)':'2px solid transparent'}"></button>`).join("")}</div></div>
    <button class="btn-neon full" id="subSaveBtn">✓ Save Subject</button>`;
  modalOpen(isNew ? "Add Subject" : "Edit Subject", body);
  $$('#subColors button').forEach(b => b.addEventListener("click", () => { color = b.dataset.c; $$('#subColors button').forEach(x=>x.style.border="2px solid transparent"); b.style.border="2px solid var(--text)"; }));
  $("#subSaveBtn").addEventListener("click", () => {
    const name = $("#subName").value.trim(); if (!name) return;
    const form = { name, teacher: $("#subTeacher").value, notes: $("#subNotes").value, color };
    mutate(d => { if (isNew) d.subjects.push({...form,id:uid()}); else Object.assign(d.subjects.find(x=>x.id===subject.id), form); renderStudentArea(); });
    modalClose();
  });
}
$("#addSubjectBtn").addEventListener("click", () => openSubjectModal(null));

/* ============================================================
   NOTES
   ============================================================ */
let noteSearch = "", noteFolder = "all";
function renderNotes() {
  const folders = ["all", ...new Set(state.notes.map(n=>n.folder).filter(Boolean))];
  $("#noteFolders").innerHTML = folders.map(f => `<button class="chip ${f===noteFolder?'active':''}" data-f="${esc(f)}">${esc(f)}</button>`).join("");
  $$('#noteFolders .chip').forEach(b => b.addEventListener("click", () => { noteFolder = b.dataset.f; renderNotes(); }));
  const filtered = state.notes.filter(n => (noteFolder==="all"||n.folder===noteFolder) && (n.title+n.content).toLowerCase().includes(noteSearch.toLowerCase()));
  const grid = $("#noteGrid");
  grid.innerHTML = filtered.length === 0 ? emptyStateHTML("📝","No notes found","") :
    filtered.map(n => `<div class="glass card">
      <div data-open="${n.id}" style="cursor:pointer">
        <p style="font-weight:700;font-size:13.5px">${esc(n.title||"Untitled")}</p>
        <p class="muted small" style="margin-top:4px;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden">${esc(n.content)}</p>
      </div>
      <div style="display:flex;align-items:center;margin-top:10px;gap:8px">
        ${n.folder?`<span class="badge">${esc(n.folder)}</span>`:""}
        <button class="icon-btn" style="width:26px;height:26px;margin-left:auto" data-del="${n.id}">🗑</button>
      </div></div>`).join("");
  $$('[data-open]', grid).forEach(b => b.addEventListener("click", () => openNoteModal(state.notes.find(x=>x.id===b.dataset.open))));
  $$('[data-del]', grid).forEach(b => b.addEventListener("click", () => mutate(d => { d.notes = d.notes.filter(x=>x.id!==b.dataset.del); renderNotes(); })));
}
function openNoteModal(note) {
  const isNew = !note;
  const body = `
    <div class="field"><label>Title</label><input class="input" id="nTitle" value="${esc(note?.title||'')}" /></div>
    <div class="field"><label>Folder</label><select class="input" id="nFolder">
      ${["Quick Notes","Study Notes","Revision Notes","Important Questions"].map(f=>`<option ${note?.folder===f?'selected':''}>${f}</option>`).join("")}
    </select></div>
    <div class="field"><label>Content</label><textarea class="input textarea" id="nContent" rows="8">${esc(note?.content||'')}</textarea></div>
    <button class="btn-neon full" id="nSaveBtn">✓ Save Note</button>`;
  modalOpen(isNew ? "New Note" : "Edit Note", body, { wide: true });
  $("#nSaveBtn").addEventListener("click", () => {
    const form = { title: $("#nTitle").value.trim(), folder: $("#nFolder").value, content: $("#nContent").value };
    mutate(d => { if (isNew) d.notes.unshift({...form,id:uid(),createdAt:Date.now()}); else Object.assign(d.notes.find(x=>x.id===note.id), form); renderNotes(); });
    modalClose();
  });
}
$("#addNoteBtn").addEventListener("click", () => openNoteModal(null));
$("#noteSearch").addEventListener("input", e => { noteSearch = e.target.value; renderNotes(); });

/* ============================================================
   EXAMS
   ============================================================ */
let examExpanded = null;
function renderExams() {
  const sorted = [...state.exams].sort((a,b)=>a.date.localeCompare(b.date));
  const grid = $("#examGrid");
  if (sorted.length === 0) { grid.innerHTML = emptyStateHTML("🎯","No exams yet","Add an exam to start tracking your preparation."); return; }
  grid.innerHTML = sorted.map(e => {
    const prep = examPrep(e), left = daysBetween(e.date);
    return `<div class="glass exam-card glow">
      <div class="exam-top">
        <div><p class="exam-subject">${esc(e.subject)}</p><p class="exam-days">${left>=0?`${left} DAYS LEFT`:"PAST"}</p></div>
        <div class="ring" id="ring-${e.id}"></div>
      </div>
      <div style="display:flex;gap:8px;margin-bottom:10px">
        <button class="chip" data-edit="${e.id}">✎ Edit</button>
        <button class="chip" data-del="${e.id}">🗑 Delete</button>
        <button class="chip" style="margin-left:auto" data-exp="${e.id}">${examExpanded===e.id?'▲':'▼'} Chapters</button>
      </div>
      ${examExpanded===e.id ? `<div style="padding-top:10px;border-top:1px solid var(--card-border)">
        ${(e.chapters||[]).length===0 ? `<p class="muted small">No chapters added. Edit exam to add some.</p>` :
          e.chapters.map(c => `<div class="chapter-row"><span>${esc(c.name)}</span><button class="badge" data-cyc="${e.id}:${c.id}">${c.status==='done'?'● Completed':c.status==='studying'?'◐ Studying':'○ Not started'}</button></div>`).join("")}
      </div>` : ""}
    </div>`;
  }).join("");
  sorted.forEach(e => drawRing($(`#ring-${e.id}`), examPrep(e), examPrep(e)+"%", "", 64));
  $$('[data-edit]', grid).forEach(b => b.addEventListener("click", () => openExamModal(state.exams.find(x=>x.id===b.dataset.edit))));
  $$('[data-del]', grid).forEach(b => b.addEventListener("click", () => mutate(d => { d.exams = d.exams.filter(x=>x.id!==b.dataset.del); renderExams(); })));
  $$('[data-exp]', grid).forEach(b => b.addEventListener("click", () => { examExpanded = examExpanded===b.dataset.exp ? null : b.dataset.exp; renderExams(); }));
  $$('[data-cyc]', grid).forEach(b => b.addEventListener("click", () => {
    const [examId, chId] = b.dataset.cyc.split(":");
    mutate(d => { const ex = d.exams.find(x=>x.id===examId); const ch = ex.chapters.find(x=>x.id===chId);
      ch.status = ch.status==="notstarted"?"studying":ch.status==="studying"?"done":"notstarted"; renderExams(); });
  }));
}
function openExamModal(exam) {
  const isNew = !exam;
  let chapters = exam ? [...(exam.chapters||[])] : [];
  const body = `
    <div class="field"><label>Subject</label><input class="input" id="exSubject" value="${esc(exam?.subject||'')}" /></div>
    <div class="grid2">
      <div class="field"><label>Date</label><input type="date" class="input" id="exDate" value="${exam?.date||todayStr()}" /></div>
      <div class="field"><label>Time</label><input type="time" class="input" id="exTime" value="${exam?.time||''}" /></div>
    </div>
    <div class="field"><label>Syllabus / notes</label><textarea class="input textarea" id="exSyllabus" rows="2">${esc(exam?.syllabus||'')}</textarea></div>
    <div class="field"><label>Chapters</label>
      <div style="display:flex;gap:8px;margin-bottom:8px"><input class="input" id="exChInput" placeholder="Chapter name" /></div>
      <div id="exChList"></div>
    </div>
    <button class="btn-neon full" id="exSaveBtn">✓ Save Exam</button>`;
  modalOpen(isNew ? "Add Exam" : "Edit Exam", body);
  const renderCh = () => { $("#exChList").innerHTML = chapters.map(c=>`<div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px"><span>${esc(c.name)}</span><button data-rm="${c.id}">✕</button></div>`).join(""); $$('[data-rm]').forEach(b=>b.addEventListener("click",()=>{chapters=chapters.filter(c=>c.id!==b.dataset.rm);renderCh();})); };
  renderCh();
  $("#exChInput").addEventListener("keydown", e => { if (e.key==="Enter" && e.target.value.trim()) { chapters.push({id:uid(),name:e.target.value.trim(),status:"notstarted"}); e.target.value=""; renderCh(); } });
  $("#exSaveBtn").addEventListener("click", () => {
    const subject = $("#exSubject").value.trim(); const date = $("#exDate").value; if (!subject || !date) return;
    const form = { subject, date, time: $("#exTime").value, syllabus: $("#exSyllabus").value, chapters };
    mutate(d => { if (isNew) d.exams.push({...form,id:uid()}); else Object.assign(d.exams.find(x=>x.id===exam.id), form); renderExams(); });
    modalClose();
  });
}
$("#addExamBtn").addEventListener("click", () => openExamModal(null));

/* ============================================================
   GRADES
   ============================================================ */
function renderGrades() {
  const withPct = state.grades.map(g => ({ ...g, pct: g.total ? Math.round((g.obtained/g.total)*100) : 0 }));
  const avg = withPct.length ? Math.round(withPct.reduce((s,g)=>s+g.pct,0)/withPct.length) : 0;
  const high = withPct.length ? Math.max(...withPct.map(g=>g.pct)) : 0;
  const low = withPct.length ? Math.min(...withPct.map(g=>g.pct)) : 0;
  $("#gradeAvg").textContent = avg+"%"; $("#gradeHigh").textContent = high+"%"; $("#gradeLow").textContent = low+"%";

  const bySubject = {};
  withPct.forEach(g => { (bySubject[g.subject] = bySubject[g.subject]||[]).push(g.pct); });
  const chartData = Object.entries(bySubject).map(([subject,arr]) => ({ subject, avg: Math.round(arr.reduce((a,b)=>a+b,0)/arr.length) }));
  $("#gradeChartCard").style.display = chartData.length ? "block" : "none";
  $("#gradeChart").innerHTML = chartData.map(c => `<div class="bar-col"><span class="bar-value">${c.avg}%</span><div class="bar-fill" style="height:${c.avg}%"></div><span class="bar-label">${esc(c.subject)}</span></div>`).join("");

  $("#gradeTableBody").innerHTML = withPct.length === 0 ? `<tr><td colspan="6"><div style="padding:20px 0">${emptyStateHTML("📊","No grades yet","Add a test score to start tracking performance.")}</div></td></tr>` :
    withPct.slice().reverse().map(g => `<tr>
      <td style="font-weight:600">${esc(g.subject)}</td><td>${esc(g.testName)}</td>
      <td style="font-family:'Space Mono',monospace">${g.obtained}/${g.total}</td>
      <td style="font-weight:700;color:${g.pct>=75?'#22D48C':g.pct>=50?'#FFC24B':'#FF4D6D'}">${g.pct}%</td>
      <td class="muted small">${fmtDate(g.date)}</td>
      <td><button data-del="${g.id}">🗑</button></td></tr>`).join("");
  $$('[data-del]', $("#gradeTableBody")).forEach(b => b.addEventListener("click", () => mutate(d => { d.grades = d.grades.filter(x=>x.id!==b.dataset.del); renderGrades(); })));
}
function openGradeModal() {
  const body = `
    <div class="field"><label>Subject</label><input class="input" id="gSubject" /></div>
    <div class="field"><label>Test Name</label><input class="input" id="gTest" /></div>
    <div class="grid2">
      <div class="field"><label>Total Marks</label><input type="number" class="input" id="gTotal" value="100" /></div>
      <div class="field"><label>Marks Obtained</label><input type="number" class="input" id="gObtained" value="0" /></div>
    </div>
    <div class="field"><label>Date</label><input type="date" class="input" id="gDate" value="${todayStr()}" /></div>
    <button class="btn-neon full" id="gSaveBtn">✓ Save Grade</button>`;
  modalOpen("Add Grade", body);
  $("#gSaveBtn").addEventListener("click", () => {
    const subject = $("#gSubject").value.trim(); const testName = $("#gTest").value.trim(); if (!subject||!testName) return;
    mutate(d => { d.grades.push({ subject, testName, total: +$("#gTotal").value, obtained: +$("#gObtained").value, date: $("#gDate").value, id: uid() }); renderGrades(); });
    modalClose();
  });
}
$("#addGradeBtn").addEventListener("click", openGradeModal);

/* ============================================================
   POMODORO TIMER (shared logic, two views: /focus page + focus-mode overlay)
   ============================================================ */
const timerState = { phase: "work", secondsLeft: 25*60, running: false, cyclesDone: 0, tickHandle: null };
function timerTotal() { return state.pomodoro.settings[timerState.phase] * 60; }
function timerReset() { timerState.running = false; clearInterval(timerState.tickHandle); timerState.secondsLeft = timerTotal(); renderTimerWidgets(); }
function timerSetPreset(w, s) { mutate(d => { d.pomodoro.settings.work = w; d.pomodoro.settings.short = s; }); timerState.phase = "work"; timerReset(); renderTimerView(); }
function timerSkip() { timerState.running = false; clearInterval(timerState.tickHandle); timerState.phase = timerState.phase === "work" ? "short" : "work"; timerState.secondsLeft = timerTotal(); renderTimerWidgets(); }
function timerToggle() { timerState.running ? timerPause() : timerStart(); }
function timerStart() {
  timerState.running = true;
  timerState.tickHandle = setInterval(() => {
    timerState.secondsLeft--;
    if (timerState.secondsLeft <= 0) {
      clearInterval(timerState.tickHandle);
      const logType = timerState.phase === "work" ? "work" : "break";
      mutate(d => d.pomodoro.sessions.push({ date: todayStr(), duration: state.pomodoro.settings[timerState.phase], type: logType }));
      if (timerState.phase === "work") {
        timerState.cyclesDone++;
        const next = timerState.cyclesDone % 4 === 0 ? "long" : "short";
        toast(`✅ Session complete! Time for a ${next === "long" ? "long" : "short"} break.`);
        timerState.phase = next;
      } else { toast("🔔 Break's over — ready to focus?"); timerState.phase = "work"; }
      timerState.running = false;
      timerState.secondsLeft = timerTotal();
      renderTimerWidgets(); renderTimerView();
    } else renderTimerWidgets();
  }, 1000);
  renderTimerWidgets();
}
function timerPause() { timerState.running = false; clearInterval(timerState.tickHandle); renderTimerWidgets(); }

function renderTimerWidgets() {
  const total = timerTotal();
  const pct = Math.round(((total - timerState.secondsLeft) / total) * 100);
  const label = `${Math.floor(timerState.secondsLeft/60)}:${pad2(timerState.secondsLeft%60)}`;
  const sub = timerState.phase === "work" ? "focusing" : "on break";
  if ($("#ringTimer")) drawRing($("#ringTimer"), pct, label, "");
  if ($("#ringFocusTimer")) drawRing($("#ringFocusTimer"), pct, label, sub);
  if ($("#timerToggle")) $("#timerToggle").innerHTML = timerState.running ? "⏸ Pause" : "▶ Start";
  if ($("#focusToggle")) $("#focusToggle").innerHTML = timerState.running ? "⏸ Pause" : "▶ Start";
  if ($("#timerPhaseBadge")) $("#timerPhaseBadge").textContent = timerState.phase === "work" ? "🎯 Focus" : timerState.phase === "short" ? "☕ Short Break" : "🌿 Long Break";
}

function renderTimerView() {
  renderTimerWidgets();
  $("#timerToggle").onclick = timerToggle;
  $("#timerReset").onclick = timerReset;
  $("#timerSkip").onclick = timerSkip;
  $$('#timerPresets .chip[data-w]').forEach(b => { b.classList.toggle("active", +b.dataset.w === state.pomodoro.settings.work); b.onclick = () => timerSetPreset(+b.dataset.w, +b.dataset.s); });
  $("#customPresetBtn").onclick = () => $("#customPresetForm").classList.toggle("hidden");
  $("#applyCustomPreset").onclick = () => { timerSetPreset(+$("#customWork").value || 45, +$("#customBreak").value || 15); $("#customPresetForm").classList.add("hidden"); };
  $("#openFocusModeBtn").onclick = enterFocusMode;

  const todaysSessions = state.pomodoro.sessions.filter(s => s.date===todayStr() && s.type==="work");
  $("#timerToday").textContent = todaysSessions.reduce((s,x)=>s+x.duration,0) + "m";
  const weekMins = state.pomodoro.sessions.filter(s => s.type==="work" && daysBetween(s.date) > -7).reduce((s,x)=>s+x.duration,0);
  $("#timerWeek").textContent = weekMins + "m";
  $("#timerStreak").textContent = computeStudyStreak(state);

  const hist = state.pomodoro.sessions.slice().reverse().slice(0,20);
  $("#sessionHistory").innerHTML = hist.length===0 ? emptyStateHTML("⏱️","No sessions yet","") :
    hist.map(s => `<div style="display:flex;justify-content:space-between;font-size:12px;padding:8px 10px;border-radius:10px;background:rgba(120,110,150,0.06)">
      <span>${s.type==="work"?"🎯 Focus":"☕ Break"} — ${s.duration}m</span><span class="muted">${fmtDate(s.date)}</span></div>`).join("");
}

/* ---------------- FOCUS MODE OVERLAY ---------------- */
function enterFocusMode() {
  $("#focusOverlay").classList.remove("hidden");
  const today = todayStr();
  const t = state.tasks.find(x => !x.completed && x.dueDate === today);
  const chip = $("#focusOverlayTask");
  if (t) { chip.classList.remove("hidden"); chip.textContent = "🎯 " + t.title; } else chip.classList.add("hidden");
  renderTimerWidgets();
  renderFocusMusicMini();
  $("#focusToggle").onclick = timerToggle;
  $("#focusReset").onclick = timerReset;
  $("#focusSkip").onclick = timerSkip;
}
$("#exitFocusBtn").addEventListener("click", () => $("#focusOverlay").classList.add("hidden"));

/* ============================================================
   WELLNESS
   ============================================================ */
function renderWellness() {
  const today = todayStr();
  const water = state.wellness.water[today] || 0;
  $("#waterCount").innerHTML = `${water} <small>/ 8</small>`;
  $("#waterBar").innerHTML = Array.from({length:8}).map((_,i)=>`<div class="water-seg ${i<water?'filled':''}"></div>`).join("");
  $("#waterMinus").onclick = () => mutate(d => { d.wellness.water[today] = Math.max(0,(d.wellness.water[today]||0)-1); renderWellness(); renderDashboardIfActive(); });
  $("#waterPlus").onclick = () => mutate(d => { d.wellness.water[today] = (d.wellness.water[today]||0)+1; renderWellness(); renderDashboardIfActive(); });

  const mood = state.wellness.mood[today];
  $("#wellnessMood").innerHTML = MOODS.map(m => `<button class="mood-btn ${mood===m.key?'selected':''}" data-mood="${m.key}">${m.emoji}<span class="lbl">${m.label}</span></button>`).join("");
  $$('[data-mood]', $("#wellnessMood")).forEach(b => b.addEventListener("click", () => mutate(d => { d.wellness.mood[today] = b.dataset.mood; renderWellness(); renderDashboardIfActive(); })));

  const sleep = state.wellness.sleep[today] || {};
  $("#sleepBed").value = sleep.bed || "22:30"; $("#sleepWake").value = sleep.wake || "07:00";
  $("#sleepResult").textContent = sleep.hours ? `You slept ${sleep.hours}h last night.` : "";
  $("#saveSleepBtn").onclick = () => {
    const bed = $("#sleepBed").value, wake = $("#sleepWake").value;
    let [bh,bm] = bed.split(":").map(Number), [wh,wm] = wake.split(":").map(Number);
    let mins = (wh*60+wm)-(bh*60+bm); if (mins<0) mins += 24*60;
    mutate(d => { d.wellness.sleep[today] = { bed, wake, hours: +(mins/60).toFixed(1) }; renderWellness(); });
  };
  const breakBtn = $("#breakReminderToggle");
  breakBtn.textContent = state.settings.breakReminders ? "🔔 Reminders On" : "🔕 Reminders Off";
  breakBtn.onclick = () => mutate(d => { d.settings.breakReminders = !d.settings.breakReminders; renderWellness(); });
}

/* ============================================================
   HABITS
   ============================================================ */
function renderHabits() {
  const today = todayStr();
  const last7 = Array.from({length:7}).map((_,i)=>{ const d=new Date(); d.setDate(d.getDate()-(6-i)); return todayStr(d); });
  const list = $("#habitList");
  if (state.habits.length === 0) { list.innerHTML = emptyStateHTML("🔥","No habits yet","Add a habit like reading or drinking water to start building streaks."); return; }
  list.innerHTML = state.habits.map(h => {
    const done = (h.completedDates||[]).includes(today);
    const streak = computeHabitStreak(h);
    const total = (h.completedDates||[]).length;
    return `<div class="glass habit-card">
      <div class="habit-top">
        <span class="habit-icon">${h.icon}</span>
        <div style="flex:1;min-width:0"><p class="habit-name">${esc(h.name)}</p><p class="habit-streak">🔥 ${streak} day streak · ${total} total</p></div>
        <button class="habit-check ${done?'done':''}" data-toggle="${h.id}">${done?'✓':''}</button>
        <button class="icon-btn" style="width:30px;height:30px" data-del="${h.id}">🗑</button>
      </div>
      <div class="week-row">${last7.map(ds=>`<div class="week-seg ${(h.completedDates||[]).includes(ds)?'on':''}" title="${ds}"></div>`).join("")}</div>
    </div>`;
  }).join("");
  $$('[data-toggle]', list).forEach(b => b.addEventListener("click", () => mutate(d => {
    const h = d.habits.find(x=>x.id===b.dataset.toggle); h.completedDates = h.completedDates||[];
    if (h.completedDates.includes(today)) h.completedDates = h.completedDates.filter(x=>x!==today); else h.completedDates.push(today);
    renderHabits(); renderDashboardIfActive();
  })));
  $$('[data-del]', list).forEach(b => b.addEventListener("click", () => mutate(d => { d.habits = d.habits.filter(x=>x.id!==b.dataset.del); renderHabits(); })));
}
function openHabitModal() {
  let icon = HABIT_ICONS[0];
  const body = `
    <div class="field"><label>Habit Name</label><input class="input" id="hName" placeholder="e.g. Read for 20 minutes" /></div>
    <div class="field"><label>Icon</label><div id="hIcons" style="display:flex;flex-wrap:wrap;gap:6px">${HABIT_ICONS.map(ic=>`<button data-ic="${ic}" style="font-size:20px;padding:6px 8px;border-radius:12px;background:${ic===icon?'var(--card)':'transparent'};border:1px solid ${ic===icon?'var(--accent)':'transparent'}">${ic}</button>`).join("")}</div></div>
    <button class="btn-neon full" id="hSaveBtn">✓ Add Habit</button>`;
  modalOpen("Add Habit", body);
  $$('#hIcons button').forEach(b => b.addEventListener("click", () => { icon = b.dataset.ic; $$('#hIcons button').forEach(x=>{x.style.background="transparent";x.style.border="1px solid transparent";}); b.style.background="var(--card)"; b.style.border="1px solid var(--accent)"; }));
  $("#hSaveBtn").addEventListener("click", () => {
    const name = $("#hName").value.trim(); if (!name) return;
    mutate(d => { d.habits.push({ name, icon, id: uid(), completedDates: [] }); renderHabits(); });
    modalClose();
  });
}
$("#addHabitBtn").addEventListener("click", openHabitModal);

/* ============================================================
   MUSIC (mock)
   ============================================================ */
const musicState = { idx: 0, playing: false, pos: 0, tickHandle: null };
function musicPlayPause() {
  musicState.playing = !musicState.playing;
  clearInterval(musicState.tickHandle);
  if (musicState.playing) musicState.tickHandle = setInterval(() => { musicState.pos = (musicState.pos+1) % TRACKS[musicState.idx].len; renderMusicPlayerWidget(); }, 1000);
  renderMusicPlayerWidget(); renderFocusMusicMini();
}
function musicSkip(dir) { musicState.idx = (musicState.idx + dir + TRACKS.length) % TRACKS.length; musicState.pos = 0; renderMusicPlayerWidget(); renderFocusMusicMini(); }
function renderMusicPlayerWidget() {
  const el = $("#musicPlayer"); if (!el) return;
  const t = TRACKS[musicState.idx];
  el.innerHTML = `
    <div class="music-art">${t.icon}</div>
    <div class="music-info">
      <p style="font-weight:700;font-size:14px">${t.title}</p>
      <p class="muted small">${t.cat}</p>
      <div class="music-progress"><div class="music-progress-fill" style="width:${(musicState.pos/t.len)*100}%"></div></div>
      <div class="music-time"><span>${Math.floor(musicState.pos/60)}:${pad2(musicState.pos%60)}</span><span>${Math.floor(t.len/60)}:${pad2(t.len%60)}</span></div>
    </div>
    <div class="music-controls">
      <button class="icon-btn" id="mPrev">⏮</button>
      <button class="play-btn" id="mPlay">${musicState.playing?'⏸':'▶'}</button>
      <button class="icon-btn" id="mNext">⏭</button>
    </div>`;
  $("#mPrev").onclick = () => musicSkip(-1); $("#mNext").onclick = () => musicSkip(1); $("#mPlay").onclick = musicPlayPause;
}
function renderFocusMusicMini() {
  const el = $("#focusMiniPlayer"); if (!el) return;
  const t = TRACKS[musicState.idx];
  el.innerHTML = `<span>${t.icon}</span><span>${t.title}</span><button id="miniPlay">${musicState.playing?'⏸':'▶'}</button>`;
  $("#miniPlay").onclick = musicPlayPause;
}
let musicCat = "All";
function renderMusic() {
  renderMusicPlayerWidget();
  const cats = ["All", ...new Set(TRACKS.map(t=>t.cat))];
  $("#musicCats").innerHTML = cats.map(c => `<button class="chip ${c===musicCat?'active':''}" data-c="${c}">${c}</button>`).join("");
  $$('#musicCats .chip').forEach(b => b.addEventListener("click", () => { musicCat = b.dataset.c; renderMusic(); }));
  const filtered = musicCat==="All" ? TRACKS : TRACKS.filter(t=>t.cat===musicCat);
  $("#trackGrid").innerHTML = filtered.map(t => `<div class="glass track-card"><div class="track-icon">${t.icon}</div><div><p style="font-size:13.5px;font-weight:600">${t.title}</p><p class="muted small">${t.cat} · ${Math.floor(t.len/60)}:${pad2(t.len%60)}</p></div></div>`).join("");
}

/* ============================================================
   ANALYTICS
   ============================================================ */
function renderAnalytics() {
  const tasksCompleted = state.tasks.filter(t=>t.completed).length;
  const studyMins = state.pomodoro.sessions.filter(s=>s.type==="work").reduce((s,x)=>s+x.duration,0);
  const habitsCompleted = state.habits.reduce((s,h)=>s+(h.completedDates||[]).length,0);
  const streak = computeStudyStreak(state);
  $("#analyticsStats").innerHTML = [
    ["Tasks Completed", tasksCompleted, "✅"], ["Study Hours", (studyMins/60).toFixed(1), "⏱️"],
    ["Study Streak", streak, "🔥"], ["Habits Logged", habitsCompleted, "🎯"],
  ].map(([label,val,icon]) => `<div class="glass stat-card"><span style="font-size:18px">${icon}</span><span class="big-num" style="font-size:20px">${val}</span><span class="stat-label">${label}</span></div>`).join("");

  const last7 = Array.from({length:7}).map((_,i)=>{ const d=new Date(); d.setDate(d.getDate()-(6-i)); return d; });
  const weekly = last7.map(d => { const ds = todayStr(d); return { day: d.toLocaleDateString(undefined,{weekday:"short"}), mins: state.pomodoro.sessions.filter(s=>s.date===ds&&s.type==="work").reduce((s,x)=>s+x.duration,0), tasks: state.tasks.filter(t=>t.completed&&t.dueDate===ds).length }; });
  const maxMins = Math.max(1, ...weekly.map(w=>w.mins));
  $("#weeklyChart").innerHTML = weekly.map(w => `<div class="bar-col"><span class="bar-value">${w.mins}</span><div class="bar-fill" style="height:${(w.mins/maxMins)*100}%"></div><span class="bar-label">${w.day}</span></div>`).join("");

  const strongestDay = weekly.reduce((a,b)=>b.mins>a.mins?b:a, weekly[0]);
  const thisWeekTasks = weekly.reduce((s,w)=>s+w.tasks,0);
  const examsPassed = state.exams.filter(e=>daysBetween(e.date)<0).length;
  const insights = [`✨ You completed <b>${thisWeekTasks}</b> tasks this week!`];
  if (strongestDay.mins>0) insights.push(`📈 Your strongest study day was <b>${strongestDay.day}</b>.`);
  if (streak>0) insights.push(`🔥 You're on a <b>${streak}-day</b> study streak — keep it going!`);
  if (examsPassed>0) insights.push(`🎯 You've made it through <b>${examsPassed}</b> exam${examsPassed>1?'s':''} so far.`);
  $("#insightsList").innerHTML = insights.map(i=>`<li>${i}</li>`).join("");

  $("#achievementGrid").innerHTML = ACHIEVEMENTS.map(a => { const unlocked = a.check(state);
    return `<div class="achievement-item ${unlocked?'':'locked'}"><span class="a-emoji">${a.emoji}</span><span class="a-name">${a.name}</span><span class="a-desc">${a.desc}</span></div>`; }).join("");
}

/* ============================================================
   JOURNAL
   ============================================================ */
let journalSearch = "";
function renderJournal() {
  const filtered = state.journal.filter(j => j.content.toLowerCase().includes(journalSearch.toLowerCase()));
  const list = $("#journalList");
  if (filtered.length === 0) { list.innerHTML = emptyStateHTML("💭","Your journal is empty","Write your first entry to start reflecting on your days."); return; }
  list.innerHTML = filtered.slice().reverse().map(j => `<div class="glass journal-entry">
    <div class="journal-top"><div style="display:flex;align-items:center;gap:8px"><span style="font-size:18px">${MOODS.find(m=>m.key===j.mood)?.emoji||''}</span><span class="journal-date">${fmtDate(j.date)}</span></div><button data-del="${j.id}">🗑</button></div>
    <p class="journal-content">${esc(j.content)}</p></div>`).join("");
  $$('[data-del]', list).forEach(b => b.addEventListener("click", () => mutate(d => { d.journal = d.journal.filter(x=>x.id!==b.dataset.del); renderJournal(); })));
}
function openJournalModal() {
  let mood = "good";
  const body = `
    <div class="field"><label>Mood</label><div class="mood-row" id="jMoodRow">${MOODS.map(m=>`<button class="mood-btn ${m.key==='good'?'selected':''}" data-mood="${m.key}">${m.emoji}</button>`).join("")}</div></div>
    <div class="field"><label>What's on your mind?</label><textarea class="input textarea" id="jContent" rows="6"></textarea></div>
    <button class="btn-neon full" id="jSaveBtn">✓ Save Entry</button>`;
  modalOpen("New Journal Entry", body);
  $$('[data-mood]', $("#jMoodRow")).forEach(b => b.addEventListener("click", () => { mood = b.dataset.mood; $$('[data-mood]', $("#jMoodRow")).forEach(x=>x.classList.remove("selected")); b.classList.add("selected"); }));
  $("#jSaveBtn").addEventListener("click", () => {
    const content = $("#jContent").value.trim(); if (!content) return;
    mutate(d => { d.journal.push({ content, mood, date: todayStr(), id: uid() }); renderJournal(); });
    modalClose();
  });
}
$("#addJournalBtn").addEventListener("click", openJournalModal);
$("#journalSearch").addEventListener("input", e => { journalSearch = e.target.value; renderJournal(); });

/* ============================================================
   THEMES
   ============================================================ */
function applyTheme(key) { document.body.setAttribute("data-theme", key); }
function renderThemes() {
  const grid = $("#themeGrid");
  grid.innerHTML = Object.entries(THEME_META).map(([key, meta]) => {
    const active = state.theme === key;
    return `<button class="theme-card glass" data-theme-key="${key}" style="${active?`border-color:${meta.a}`:''}">
      <span class="theme-emoji">${meta.emoji}</span>
      <p class="theme-name">${meta.label}</p>
      <div class="theme-dots"><span class="theme-dot" style="background:${meta.a}"></span><span class="theme-dot" style="background:${meta.b}"></span></div>
      ${active?`<p class="theme-active-label" style="color:${meta.a}">✓ Active</p>`:""}
    </button>`;
  }).join("");
  $$('[data-theme-key]', grid).forEach(b => b.addEventListener("click", () => {
    mutate(d => { d.theme = b.dataset.themeKey; });
    applyTheme(b.dataset.themeKey);
    renderThemes(); renderAllRings();
  }));
}
function renderAllRings() { renderView(currentView); }

/* ============================================================
   SETTINGS
   ============================================================ */
function renderSettings() {
  $("#settingsName").value = state.profile.name;
  $("#settingsName").oninput = e => mutate(d => { d.profile.name = e.target.value; });
  const nToggle = $("#notifToggle");
  nToggle.classList.toggle("on", state.settings.notifications);
  $("#notifStatus").textContent = state.settings.notifications ? "You'll see reminders for tasks and exams." : "Reminders are muted.";
  nToggle.onclick = () => mutate(d => { d.settings.notifications = !d.settings.notifications; renderSettings(); });
  $("#studyTip").textContent = STUDY_TIPS[new Date().getDate() % STUDY_TIPS.length];
  $("#resetDataBtn").onclick = () => { if (confirm("This will erase all StudyOrb data on this device. Continue?")) { localStorage.removeItem(STORAGE_KEY); location.reload(); } };
}

/* ============================================================
   BOOT
   ============================================================ */
function updateClock() { if (currentView === "dashboard") renderDashboard(); }

function boot() {
  applyTheme(state.theme);
  buildNav();
  renderMusicPlayerWidget();
  goto("dashboard");
  setInterval(updateClock, 30000);
  $("#enterFocusBtn").addEventListener("click", enterFocusMode);
  $("#focusBtnMobile").addEventListener("click", enterFocusMode);
}

document.addEventListener("DOMContentLoaded", () => {
  initOnboarding();
  if (state.onboarded) boot();
});
