/* ============================================================
   Project SparkL — Educator Portal (Head-only) + Transfer Review
   Powered by live Supabase Auth, PostgreSQL & atomic RPCs.
   ============================================================ */
(function () {
  const PROFICIENCY_CRITERIA = ["Grammar", "Diction", "Voice Quality"];
  const EVAL_CRITERIA = [
    { key: "creativity", label: "Creativity in Teaching" },
    { key: "mediaQuality", label: "Quality of Photos and Videos" },
    { key: "remarksQuality", label: "Quality of Writing Remarks" }
  ];
  const STAGE_NAMES = [
    "Stage 1 · Onboarding & Baseline",
    "Stage 2 · Classroom Planning",
    "Stage 3 · Core Delivery",
    "Stage 4 · Student Assessments",
    "Stage 5 · Documentation & Journey",
    "Stage 6 · Year-End Review"
  ];
  const RATING_LABELS = { 1: "Needs Support", 2: "Developing", 3: "Good", 4: "Strong", 5: "Excellent" };
  const STAGE_STATUSES = ["Pending", "In Progress", "Completed"];
  const ACADEMIC_MONTH_CYCLE = ["June","July","August","September","October","November","December","January","February","March","April","May"];

  const EDU_SECTIONS = [
    { id: "overview", label: "Profile", usesYear: false },
    { id: "attendance", label: "Attendance", usesYear: true },
    { id: "proficiency", label: "Proficiency", usesYear: true },
    { id: "evaluation", label: "Evaluation", usesYear: true }
  ];

  const eduState = {
    id: null,
    section: "overview",
    year: "2025-26",
    transferFilter: "pending",
    loaded: false,
    loading: false
  };

  let educators = [];
  let transferRequests = [];
  const eduPhotoUrlCache = new Map();

  /* ---- Auth Helpers (backed by shared Supabase Auth profile) ---- */
  function getProfile() {
    return typeof window.getAuthProfile === "function" ? window.getAuthProfile() : null;
  }

  function isHeadSignedIn() {
    const p = getProfile();
    return Boolean(p && p.rawRole === "head");
  }

  window.isHeadActiveSession = isHeadSignedIn;
  window.clearHeadMemorySession = () => {
    eduState.loaded = false;
    educators = [];
    transferRequests = [];
    eduPhotoUrlCache.clear();
  };  

  /* ---- Helpers ---- */
  function ensureYearData(edu, year) {
    if (!edu.records) edu.records = {};
    if (!edu.records[year]) {
      edu.records[year] = {
        attendance: [],
        kannada: { Grammar: { rating: 0, note: "" }, Diction: { rating: 0, note: "" }, "Voice Quality": { rating: 0, note: "" } },
        english: { Grammar: { rating: 0, note: "" }, Diction: { rating: 0, note: "" }, "Voice Quality": { rating: 0, note: "" } },
        evaluation: {
          creativity: { rating: 0, note: "" },
          mediaQuality: { rating: 0, note: "" },
          remarksQuality: { rating: 0, note: "" }
        },
        targets: STAGE_NAMES.map((name, i) => ({ stage: i + 1, name, status: "Pending", updatedDate: "", note: "" }))
      };
    }
    return edu.records[year];
  }

  function getEducatorYears(edu) {
    const set = new Set(["2025-26", "2026-27"]);
    Object.keys(edu.records || {}).forEach(y => set.add(y));
    return [...set].sort();
  }

  function summarizeEduAttendance(rows) {
    const list = Array.isArray(rows) ? rows : [];
    const conducted = list.reduce((s, r) => s + Number(r.conducted || 0), 0);
    const present = list.reduce((s, r) => s + Number(r.present || 0), 0);
    const pct = conducted > 0 ? Math.round((present / conducted) * 1000) / 10 : null;
    return { conducted, present, pct };
  }

  function getCompletedStages(targets) {
    return Array.isArray(targets) ? targets.filter(t => t.status === "Completed").length : 0;
  }

  function getCurrentEducator() {
    return educators.find(e => e.id === eduState.id) || null;
  }
  async function resolveEducatorPhotoUrl(photoPath) {
    if (!photoPath) return null;
    if (String(photoPath).startsWith("offline:") && window.SparklOffline) {
      return window.SparklOffline.getOfflinePreviewUrl(photoPath.slice("offline:".length));
    }
    if (!window.SparklAPI) return null;
    const cached = eduPhotoUrlCache.get(photoPath);
    if (cached && cached.expiresAt > Date.now()) return cached.url;
    const url = await window.SparklAPI.getEducatorPhotoSignedUrl(photoPath, 3600);
    eduPhotoUrlCache.set(photoPath, { url, expiresAt: Date.now() + 50 * 60 * 1000 });
    return url;
  }

  function educatorAvatarHTML(edu, extraClass = "") {
    const init = escapeHTML(initials(edu && edu.name));
    const cls = `avatar avatar-edu${extraClass ? ` ${extraClass}` : ""}`;
    if (edu && edu.photoPath) {
      const cached = eduPhotoUrlCache.get(edu.photoPath);
      if (cached && cached.expiresAt > Date.now()) {
        return `<span class="${cls} has-photo" aria-hidden="true" data-educator-photo="${escapeHTML(edu.photoPath)}" data-initials="${init}"><img class="avatar-photo" src="${escapeHTML(cached.url)}" alt=""></span>`;
      }
      return `<span class="${cls}" aria-hidden="true" data-educator-photo="${escapeHTML(edu.photoPath)}" data-initials="${init}">${init}</span>`;
    }
    return `<span class="${cls}" aria-hidden="true">${init}</span>`;
  }

  function hydrateEducatorAvatars(root = document) {
    if (!root) return;
    root.querySelectorAll("[data-educator-photo]").forEach(el => {
      const path = el.dataset.educatorPhoto;
      if (!path) return;
      const existingImg = el.querySelector("img.avatar-photo");
      if (existingImg) {
        existingImg.addEventListener("error", () => {
          el.classList.remove("has-photo");
          el.textContent = el.dataset.initials || "?";
        }, { once: true });
        return;
      }
      resolveEducatorPhotoUrl(path).then(url => {
        if (!url || !document.contains(el) || el.dataset.educatorPhoto !== path) return;
        const img = document.createElement("img");
        img.className = "avatar-photo";
        img.alt = "";
        img.loading = "lazy";
        img.src = url;
        img.addEventListener("error", () => {
          if (el.dataset.educatorPhoto === path) {
            el.classList.remove("has-photo");
            el.textContent = el.dataset.initials || "?";
          }
        }, { once: true });
        el.textContent = "";
        el.appendChild(img);
        el.classList.add("has-photo");
      }).catch(() => {});
    });
  }
  function ratingDotsHTML(rating) {
    const r = Number(rating || 0);
    if (!r) return `<span class="na">Not rated</span>`;
    return `<span class="rating-display" title="${r}/5 · ${RATING_LABELS[r] || ""}">
      <span class="rating-dots" aria-hidden="true">
        ${[1,2,3,4,5].map(n => `<i class="${n <= r ? "on" : ""}"></i>`).join("")}
      </span>
      <span class="rating-label">${r}/5 · ${escapeHTML(RATING_LABELS[r] || "")}</span>
    </span>`;
  }

  function stageStatusPill(status) {
    const cls = status === "Completed" ? "present" : (status === "In Progress" ? "in-progress" : "pending-gray");
    return `<span class="status ${cls}">${escapeHTML(status)}</span>`;
  }

  function formatDateTimeShort(iso) {
    const dt = new Date(iso);
    if (isNaN(dt.getTime())) return String(iso || "");
    return dt.toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true });
  }

  function generateEducatorId() {
    let max = 0;
    educators.forEach(e => {
      const m = /^ED(\d+)$/.exec(e.id || "");
      if (m) max = Math.max(max, Number(m[1]));
    });
    return "ED" + String(max + 1).padStart(3, "0");
  }

  function updatePendingBadge() {
    const badge = document.getElementById("eduPendingBadge");
    if (!badge) return;
    const count = transferRequests.filter(r => r.status === "pending").length;
    badge.textContent = count;
    badge.hidden = count === 0;
  }

  function updateEduTopbarUser() {
    const p = getProfile();
    const menuHead = document.querySelector("#eduProfileMenu .profile-dropdown-head");
    if (menuHead && p) {
      menuHead.innerHTML = `
        <strong>${escapeHTML(p.name)}</strong>
        <span class="profile-dropdown-meta">${escapeHTML(p.email)}</span>
        <span class="profile-dropdown-meta">All Centres · Admin</span>`;
    }
    if (typeof updateNetworkStatus === "function") updateNetworkStatus();
  }

  function persistEduSnapshot() {
    if (!window.SparklOffline) return;
    const p = getProfile();
    window.SparklOffline.saveEduSnapshot({ educators, transferRequests }, p && p.email);
  }

  async function ensureEducatorDataLoaded(force = false) {
    if (eduState.loaded && !force) return;
    if (eduState.loading) return;
    eduState.loading = true;
    const p = getProfile();
    const loadOffline = () => {
      const snap = window.SparklOffline ? window.SparklOffline.loadEduSnapshot(p && p.email) : null;
      if (!snap) return false;
      educators = snap.educators || [];
      transferRequests = snap.transferRequests || [];
      eduState.loaded = true;
      updatePendingBadge();
      return true;
    };
    try {
      if (navigator.onLine === false || !window.SparklAPI) throw new Error("offline");
      const live = window.SparklOffline ? await window.SparklOffline.hasLiveSession() : true;
      if (!live && loadOffline()) {
        return;
      }
      if (window.SparklOffline && window.SparklOffline.getPendingCount() > 0 && loadOffline()) {
        return;
      }
      const [eduList, trList] = await Promise.all([
        window.SparklAPI.loadEducatorsFull(),
        window.SparklAPI.fetchTransferRequests()
      ]);
      educators = eduList;
      transferRequests = trList;
      eduState.loaded = true;
      persistEduSnapshot();
      updatePendingBadge();
    } catch (err) {
      const ok = loadOffline();
      if (!ok && navigator.onLine !== false && window.SparklAPI) {
        showToast(err && err.message ? err.message : "Could not load educator data.", true);
      } else if (ok && navigator.onLine === false) {
        showToast("Offline mode — showing last synced educator data.");
      }
    } finally {
      eduState.loading = false;
    }
  }

  window.reloadEducatorPortalData = async () => {
    eduState.loaded = false;
    await ensureEducatorDataLoaded(true);
    populateEduCentreFilter();
    filterEducators();
    if (eduProfileView && !eduProfileView.hidden && eduState.id) renderEduProfile();
    if (eduTransfersView && !eduTransfersView.hidden) renderTransfersView();
  };

  /* ---- DOM References ---- */
  const eduLoginView = document.getElementById("eduLoginView");
  const eduShell = document.getElementById("eduShell");
  const eduDirectoryView = document.getElementById("eduDirectoryView");
  const eduProfileView = document.getElementById("eduProfileView");
  const eduTransfersView = document.getElementById("eduTransfersView");
  const eduNavDir = document.getElementById("eduNavDir");
  const eduNavTransfers = document.getElementById("eduNavTransfers");
  const eduSearchInput = document.getElementById("eduSearchInput");
  const eduClearSearch = document.getElementById("eduClearSearch");
  const eduCentreFilter = document.getElementById("eduCentreFilter");
  const eduRows = document.getElementById("eduRows");

  /* ---- View Switching ---- */
  function hideEducatorViews() {
    if (eduLoginView) eduLoginView.hidden = true;
    if (eduShell) eduShell.hidden = true;
  }

  function showOnlyEduShell(subView) {
    document.getElementById("homeView").hidden = true;
    document.getElementById("placeholderView").hidden = true;
    document.querySelector(".app-shell").hidden = true;
    eduLoginView.hidden = true;
    const sl = document.getElementById("studentLoginView");
    if (sl) sl.hidden = true;
    const rp = document.getElementById("resetPasswordView");
    if (rp) rp.hidden = true;
    eduShell.hidden = false;
    eduDirectoryView.hidden = subView !== "dir";
    eduProfileView.hidden = subView !== "profile";
    eduTransfersView.hidden = subView !== "transfers";

    const isTransfers = subView === "transfers";
    eduNavDir.classList.toggle("active", !isTransfers);
    eduNavTransfers.classList.toggle("active", isTransfers);
    if (isTransfers) {
      eduNavTransfers.setAttribute("aria-current", "page");
      eduNavDir.removeAttribute("aria-current");
    } else {
      eduNavDir.setAttribute("aria-current", "page");
      eduNavTransfers.removeAttribute("aria-current");
    }
    updateEduTopbarUser();
    updatePendingBadge();
  }

  function showEduLogin() {
    document.getElementById("homeView").hidden = true;
    document.getElementById("placeholderView").hidden = true;
    document.querySelector(".app-shell").hidden = true;
    eduShell.hidden = true;
    eduLoginView.hidden = false;
    const sl = document.getElementById("studentLoginView");
    if (sl) sl.hidden = true;
    const rp = document.getElementById("resetPasswordView");
    if (rp) rp.hidden = true;
    document.title = "Educator Login | Project SparkL";
    const err = document.getElementById("eduLoginError");
    if (err) err.hidden = true;
    const email = document.getElementById("eduLoginEmail");
    if (email) email.focus();
  }

  function populateEduCentreFilter() {
    const centres = [...new Set([...CENTRE_NAMES, ...educators.map(e => e.centre).filter(Boolean)])].sort();
    eduCentreFilter.innerHTML = `<option value="">All Centres</option>` +
      centres.map(c => `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join("");
  }

  /* ---- Educator Directory ---- */
  function filterEducators() {
    const q = eduSearchInput.value.trim().toLocaleLowerCase();
    const centre = eduCentreFilter.value;
    eduClearSearch.hidden = q.length === 0;
    const matches = educators.filter(e => {
      const matchQ = !q || e.name.toLocaleLowerCase().includes(q) || e.id.toLocaleLowerCase().includes(q) || e.centre.toLocaleLowerCase().includes(q);
      const matchC = !centre || e.centre === centre;
      return matchQ && matchC;
    });

    eduRows.innerHTML = matches.map(e => {
      hydrateEducatorAvatars(eduRows);
      const yrs = getEducatorYears(e);
      const latestYear = Object.keys(e.records || {}).sort().pop() || yrs[0];
      const rec = (e.records || {})[latestYear] || {};
      const att = summarizeEduAttendance(rec.attendance);
      const done = getCompletedStages(rec.targets);
      return `
        <tr class="student-row" tabindex="0" data-edu-id="${escapeHTML(e.id)}" aria-label="Open profile for ${escapeHTML(e.name)}">
          <td>
            <div class="student-cell">
              <span class="avatar avatar-edu" aria-hidden="true">${educatorAvatarHTML(e)}</span>
              <a class="student-name student-link" href="#/educator/${encodeURIComponent(e.id)}">${escapeHTML(e.name)}</a>
            </div>
          </td>
          <td><span class="uid-pill">${escapeHTML(e.id)}</span></td>
          <td>${escapeHTML(e.centre || NOT_AVAILABLE)}</td>
          <td>${e.dateOfJoining ? escapeHTML(formatDate(e.dateOfJoining)) : `<span class="na">${NOT_AVAILABLE}</span>`}</td>
          <td class="num">${att.pct === null ? `<span class="na">—</span>` : `<strong>${att.pct}%</strong>`}</td>
          <td><span class="stage-mini-pill">${done}/6 stages</span></td>
        </tr>`;
        
    }).join("");

    document.getElementById("eduCount").textContent = matches.length;
    document.getElementById("eduRecordLabel").textContent = `${matches.length} ${matches.length === 1 ? "educator" : "educators"}`;
    document.getElementById("eduFooterCount").textContent = `Showing ${matches.length} of ${educators.length} educators`;
    document.getElementById("eduTableWrap").hidden = matches.length === 0;
    document.getElementById("eduEmptyState").hidden = matches.length > 0;
  }

  /* ---- Individual Educator Profile ---- */
  function renderEduOverview(edu) {
    return `
      <div class="panel-card">
        <div class="panel-header-row">
          <h3 class="panel-title">Educator Details</h3>
          <button type="button" class="row-action row-action-edit" data-edu-action="edit-profile">Edit Profile</button>
        </div>
        <dl class="field-grid">
          <div class="field"><dt>Educator ID</dt><dd>${escapeHTML(edu.id)}</dd></div>
          <div class="field"><dt>Full Name</dt><dd>${escapeHTML(edu.name)}</dd></div>
          <div class="field"><dt>Centre</dt><dd>${valueOrNA(edu.centre)}</dd></div>
          <div class="field"><dt>Date of Joining</dt><dd>${edu.dateOfJoining ? escapeHTML(formatDate(edu.dateOfJoining)) : `<span class="na">${NOT_AVAILABLE}</span>`}</dd></div>
          <div class="field"><dt>Email</dt><dd>${valueOrNA(edu.email)}</dd></div>
          <div class="field"><dt>Phone</dt><dd>${valueOrNA(edu.phone)}</dd></div>
          <div class="field"><dt>Portal Login</dt><dd>${edu.hasLogin ? `<span class="status present">Active</span>` : `<span class="status pending-gray">Not created yet</span>`}</dd></div>
        </dl>
      </div>`;
  }

  function renderEduAttendance(edu, year) {
    const rec = ensureYearData(edu, year);
    const att = summarizeEduAttendance(rec.attendance);
    const rows = [...rec.attendance].sort((a, b) => ACADEMIC_MONTH_CYCLE.indexOf(a.month) - ACADEMIC_MONTH_CYCLE.indexOf(b.month));
    return `
      <div class="panel-card">
        <div class="panel-header-row">
          <h3 class="panel-title">Attendance <span class="year-badge">${escapeHTML(year)}</span></h3>
          <button type="button" class="crud-add-btn" data-edu-action="add-attendance">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
            <span>Add Month</span>
          </button>
        </div>
        <div class="year-summary">
          <p class="year-summary-main">Yearly Attendance Percentage <strong>${att.pct === null ? "—" : `${att.pct}%`}</strong></p>
          <dl class="year-summary-totals">
            <div><dt>Conducted</dt><dd>${att.conducted}</dd></div>
            <div><dt>Present</dt><dd>${att.present}</dd></div>
          </dl>
        </div>
        ${!rows.length ? `<div class="year-empty">No monthly attendance recorded for ${escapeHTML(year)} yet.</div>` : `
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th scope="col">Month</th>
                <th scope="col" class="num">Conducted (0–15)</th>
                <th scope="col" class="num">Present (0–15)</th>
                <th scope="col">Monthly %</th>
                <th scope="col" class="actions-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map(r => {
                const pct = r.conducted > 0 ? Math.round((r.present / r.conducted) * 1000) / 10 : null;
                return `
                  <tr>
                    <td><strong>${escapeHTML(r.month)}</strong></td>
                    <td class="num">${r.conducted}</td>
                    <td class="num">${r.present}</td>
                    <td>${pct === null ? `<span class="na">—</span>` : `<div class="pct-cell"><span class="pct-bar"><span style="width:${Math.min(100, pct)}%"></span></span><span class="pct-text">${pct}%</span></div>`}</td>
                    <td class="actions-col">
                      <div class="action-group">
                        <button type="button" class="row-action row-action-edit" data-edu-action="edit-attendance" data-month="${escapeHTML(r.month)}">Edit</button>
                        <button type="button" class="row-action row-action-delete" data-edu-action="delete-attendance" data-month="${escapeHTML(r.month)}">Delete</button>
                      </div>
                    </td>
                  </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>`}
        <p class="scale-note">Monthly sessions are recorded between 0 and 15. Academic year runs June to May.</p>
      </div>`;
  }

  function renderEduProficiency(edu, year) {
    const rec = ensureYearData(edu, year);
    const langs = [
      { key: "kannada", title: "Kannada Language Proficiency" },
      { key: "english", title: "English Language Proficiency" }
    ];
    return `
      <div class="subject-stack">
        ${langs.map(lang => `
          <div class="panel-card">
            <div class="panel-header-row">
              <h3 class="panel-title">${escapeHTML(lang.title)} <span class="year-badge">${escapeHTML(year)}</span></h3>
              <button type="button" class="row-action row-action-edit" data-edu-action="edit-proficiency" data-lang="${lang.key}">Edit Ratings</button>
            </div>
            <div class="edu-criteria-list">
              ${PROFICIENCY_CRITERIA.map(c => {
                const entry = (rec[lang.key] && rec[lang.key][c]) || { rating: 0, note: "" };
                return `
                  <div class="edu-criterion-row">
                    <div class="edu-criterion-head">
                      <strong>${escapeHTML(c)}</strong>
                      ${ratingDotsHTML(entry.rating)}
                    </div>
                    ${entry.note ? `<p class="edu-criterion-note">${escapeHTML(entry.note)}</p>` : ""}
                  </div>`;
              }).join("")}
            </div>
          </div>`).join("")}
      </div>`;
  }

  function renderEduEvaluation(edu, year) {
    const rec = ensureYearData(edu, year);
    const done = getCompletedStages(rec.targets);
    return `
      <div class="subject-stack">
        <div class="panel-card">
          <div class="panel-header-row">
            <h3 class="panel-title">Teaching Evaluation <span class="year-badge">${escapeHTML(year)}</span></h3>
            <button type="button" class="row-action row-action-edit" data-edu-action="edit-evaluation">Edit Evaluation</button>
          </div>
          <div class="edu-criteria-list">
            ${EVAL_CRITERIA.map(item => {
              const entry = (rec.evaluation && rec.evaluation[item.key]) || { rating: 0, note: "" };
              return `
                <div class="edu-criterion-row">
                  <div class="edu-criterion-head">
                    <strong>${escapeHTML(item.label)}</strong>
                    ${ratingDotsHTML(entry.rating)}
                  </div>
                  ${entry.note ? `<p class="edu-criterion-note">${escapeHTML(entry.note)}</p>` : ""}
                </div>`;
            }).join("")}
          </div>
        </div>

        <div class="panel-card">
          <div class="panel-header-row">
            <h3 class="panel-title">Achieving Targets · 6 Stages <span class="year-badge">${escapeHTML(year)}</span></h3>
            <span class="stage-mini-pill">${done}/6 completed</span>
          </div>
          <div class="stage-progress-track" aria-hidden="true">
            <span style="width:${Math.round((done / 6) * 100)}%"></span>
          </div>
          <div class="stage-list">
            ${rec.targets.map(t => `
              <div class="stage-row stage-${t.status.toLowerCase().replace(/\s+/g, "-")}">
                <div class="stage-num">${t.stage}</div>
                <div class="stage-body">
                  <div class="stage-top">
                    <strong>${escapeHTML(t.name)}</strong>
                    ${stageStatusPill(t.status)}
                  </div>
                  ${t.updatedDate || t.note ? `<p class="stage-meta">${t.updatedDate ? `Updated ${escapeHTML(formatDate(t.updatedDate))}` : ""}${t.updatedDate && t.note ? " · " : ""}${escapeHTML(t.note || "")}</p>` : ""}
                </div>
                <button type="button" class="row-action row-action-edit" data-edu-action="edit-stage" data-stage="${t.stage}">Update</button>
              </div>`).join("")}
          </div>
        </div>
      </div>`;
  }

  function renderEduSnapshot(edu, year) {
    const rec = ensureYearData(edu, year);
    const att = summarizeEduAttendance(rec.attendance);
    const done = getCompletedStages(rec.targets);
    const kVals = PROFICIENCY_CRITERIA.map(c => (rec.kannada && rec.kannada[c] ? rec.kannada[c].rating : 0)).filter(Boolean);
    const eVals = PROFICIENCY_CRITERIA.map(c => (rec.english && rec.english[c] ? rec.english[c].rating : 0)).filter(Boolean);
    const kAvg = kVals.length ? (kVals.reduce((a, b) => a + b, 0) / kVals.length).toFixed(1) : "—";
    const eAvg = eVals.length ? (eVals.reduce((a, b) => a + b, 0) / eVals.length).toFixed(1) : "—";

    document.getElementById("eduProfileSnapshot").innerHTML = `
      <div class="snapshot-card">
        <div class="snapshot-head">
          <span class="snapshot-eyebrow">Snapshot</span>
          <span class="snapshot-year">${escapeHTML(year)}</span>
        </div>
        <div class="snapshot-metric">
          <span class="snapshot-label">Yearly Attendance</span>
          <strong class="snapshot-value">${att.pct === null ? "—" : `${att.pct}%`}</strong>
          <div class="snapshot-bar"><span style="width:${att.pct || 0}%"></span></div>
          <span class="snapshot-sub">${att.conducted > 0 ? `${att.present} of ${att.conducted} sessions present` : "No attendance yet"}</span>
        </div>
        <div class="snapshot-divider"></div>
        <div class="snapshot-stats-row">
          <div><span>Kannada Avg</span><strong>${kAvg}${kAvg !== "—" ? "/5" : ""}</strong></div>
          <div><span>English Avg</span><strong>${eAvg}${eAvg !== "—" ? "/5" : ""}</strong></div>
        </div>
        <div class="snapshot-divider"></div>
        <div class="snapshot-metric">
          <span class="snapshot-label">Achieving Targets</span>
          <strong style="font:800 20px 'Manrope',sans-serif">${done} / 6 Stages</strong>
          <div class="snapshot-bar"><span style="width:${Math.round((done / 6) * 100)}%;background:var(--green-dot)"></span></div>
        </div>
        <div class="snapshot-divider"></div>
        <dl class="snapshot-details">
          <div><dt>Centre</dt><dd>${escapeHTML(edu.centre || "—")}</dd></div>
          <div><dt>Joined</dt><dd>${edu.dateOfJoining ? escapeHTML(formatDate(edu.dateOfJoining)) : "—"}</dd></div>
        </dl>
      </div>`;
  }

  function renderEduProfile() {
    const edu = getCurrentEducator();
    if (!edu) return;
    const years = getEducatorYears(edu);
    if (!years.includes(eduState.year)) eduState.year = years[0];
    const section = EDU_SECTIONS.find(s => s.id === eduState.section) || EDU_SECTIONS[0];

    document.getElementById("eduProfileHeader").innerHTML = `
      <div class="profile-header-left">
        ${educatorAvatarHTML(edu, "avatar-lg")}
        <div class="profile-id">
          <h1>${escapeHTML(edu.name)}</h1>
          <div class="profile-meta">
            <span class="uid-pill">${escapeHTML(edu.id)}</span>
            <span class="profile-meta-sep">·</span>
            <span>${escapeHTML(edu.centre || NOT_AVAILABLE)}</span>
            <span class="profile-meta-sep">·</span>
            <span>Joined ${edu.dateOfJoining ? escapeHTML(formatDate(edu.dateOfJoining)) : NOT_AVAILABLE}</span>
          </div>
        </div>
      </div>
      <div class="profile-header-actions">
        <button type="button" class="secondary-button" data-edu-action="manage-login">${edu.hasLogin ? "Reset Password" : "Create Login"}</button>
      </div>`;

    hydrateEducatorAvatars(document.getElementById("eduProfileHeader"));

    document.getElementById("eduSectionTabs").innerHTML = EDU_SECTIONS.map(s => `
      <button type="button" role="tab" class="tab${s.id === eduState.section ? " active" : ""}" data-edu-section="${s.id}" aria-selected="${s.id === eduState.section}">${s.label}</button>`).join("");

    const yearBar = document.getElementById("eduYearBar");
    yearBar.hidden = !section.usesYear;
    document.getElementById("eduYearTabs").innerHTML = years.map(y => `
      <button type="button" class="year-tab${y === eduState.year ? " active" : ""}" data-edu-year="${escapeHTML(y)}" aria-pressed="${y === eduState.year}">${escapeHTML(y)}</button>`).join("");

    const panel = document.getElementById("eduProfilePanel");
    if (section.id === "overview") panel.innerHTML = renderEduOverview(edu);
    else if (section.id === "attendance") panel.innerHTML = renderEduAttendance(edu, eduState.year);
    else if (section.id === "proficiency") panel.innerHTML = renderEduProficiency(edu, eduState.year);
    else panel.innerHTML = renderEduEvaluation(edu, eduState.year);

    renderEduSnapshot(edu, eduState.year);
  }

  /* ---- Admin Transfer Requests Review ---- */
  function renderTransfersView() {
    const panel = document.getElementById("eduTransfersPanel");
    if (!panel) return;
    const f = eduState.transferFilter;
    const counts = {
      pending: transferRequests.filter(r => r.status === "pending").length,
      approved: transferRequests.filter(r => r.status === "approved").length,
      rejected: transferRequests.filter(r => r.status === "rejected").length,
      all: transferRequests.length
    };
    const list = transferRequests
      .filter(r => f === "all" || r.status === f)
      .sort((a, b) => String(b.requestedAt).localeCompare(String(a.requestedAt)));

    const bar = `
      <div class="feedback-section-bar">
        <span class="year-bar-label">Status</span>
        <div class="year-tabs">
          ${[
            ["pending", `Pending (${counts.pending})`],
            ["approved", `Approved (${counts.approved})`],
            ["rejected", `Rejected (${counts.rejected})`],
            ["all", `All (${counts.all})`]
          ].map(([k, lbl]) => `<button type="button" class="year-tab${f === k ? " active" : ""}" data-transfer-filter="${k}">${lbl}</button>`).join("")}
        </div>
      </div>`;

    if (!list.length) {
      panel.innerHTML = `${bar}<div class="year-empty">No ${f === "all" ? "" : f + " "}transfer requests found.</div>`;
      return;
    }

    panel.innerHTML = `${bar}<div class="transfer-card-list">
      ${list.map(req => {
        const isPending = req.status === "pending";
        const cls = req.status === "approved" ? "present" : (req.status === "rejected" ? "absent" : "in-progress");
        const label = req.status === "approved" ? "Approved" : (req.status === "rejected" ? "Rejected" : "Pending Approval");
        return `
          <article class="panel-card transfer-card">
            <div class="panel-header-row">
              <div>
                <h3 class="panel-title" style="margin-bottom:4px">${escapeHTML(req.studentName)} <span class="uid-pill">${escapeHTML(req.newUid || req.previousUid)}</span></h3>
                <p class="transfer-route">${escapeHTML(req.fromCentre)} → ${escapeHTML(req.toCentre)}</p>
              </div>
              <span class="status ${cls}">${label}</span>
            </div>
            <div class="transfer-dates-grid">
              <div><span>Requested On</span><strong>${escapeHTML(formatDateTimeShort(req.requestedAt))}</strong></div>
              <div><span>Transfer Date</span><strong>${escapeHTML(formatDate(req.transferDate))}</strong></div>
              <div><span>${req.status === "rejected" ? "Rejected On" : "Accepted On"}</span><strong>${req.reviewedAt ? escapeHTML(formatDateTimeShort(req.reviewedAt)) : "Pending"}</strong></div>
            </div>
            ${req.reason ? `<p class="edu-criterion-note" style="margin-top:10px"><strong>Reason:</strong> ${escapeHTML(req.reason)}</p>` : ""}
            ${req.adminNote ? `<p class="edu-criterion-note" style="margin-top:6px"><strong>Admin Note:</strong> ${escapeHTML(req.adminNote)}</p>` : ""}
            ${isPending ? `
              <div class="transfer-actions">
                <button type="button" class="row-action row-action-delete" data-transfer-action="reject" data-id="${escapeHTML(req.id)}">Reject</button>
                <button type="button" class="primary-button" style="height:32px;font-size:12.5px" data-transfer-action="approve" data-id="${escapeHTML(req.id)}">Approve Transfer</button>
              </div>` : ""}
          </article>`;
      }).join("")}
    </div>`;
  }

  /* ---- Modal Builders ---- */
  function openEducatorForm(mode, existing) {
    const centreOpts = CENTRE_NAMES.map(c => `<option value="${escapeHTML(c)}"${existing && existing.centre === c ? " selected" : ""}>${escapeHTML(c)}</option>`).join("");
    openModal(
      mode === "edit" ? "Edit Educator Profile" : "Add New Educator",
      `<form class="crud-form" id="crudForm" novalidate>
        <p id="crudFormError" class="form-error" role="alert" hidden></p>
        ${window.profilePhotoPickerHTML(existing, mode === "edit", { kind: "educator", hint: "JPG, PNG or WEBP · Max 5 MB. Shown on the educator directory and profile." })}
        <div class="form-row">
          <div class="form-group"><label for="eduName">Full Name *</label><input id="eduName" name="name" required maxlength="120" value="${escapeHTML(existing ? existing.name : "")}"></div>
          <div class="form-group"><label for="eduCentre">Centre *</label><select id="eduCentre" name="centre" required><option value="">Select centre</option>${centreOpts}</select></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label for="eduJoinDate">Date of Joining *</label><input id="eduJoinDate" name="dateOfJoining" type="date" required value="${escapeHTML(existing ? existing.dateOfJoining || "" : todayISO())}"></div>
          <div class="form-group"><label for="eduPhone">Phone (optional)</label><input id="eduPhone" name="phone" maxlength="30" value="${escapeHTML(existing ? existing.phone || "" : "")}"></div>
        </div>
        <div class="form-group"><label for="eduEmail">Email *</label><input id="eduEmail" name="email" type="email" required maxlength="120" value="${escapeHTML(existing ? existing.email || "" : "")}"></div>
        ${mode === "add" ? `
        <div class="form-group">
          <label for="eduPassword">Initial Login Password *</label>
          <input id="eduPassword" name="password" type="password" autocomplete="new-password" minlength="8" placeholder="Minimum 8 characters" required>
          <p class="form-hint">Creates both the educator profile and portal login automatically (requires internet).</p>
        </div>` : `<p class="form-hint">Use <strong>Reset Password</strong> / <strong>Create Login</strong> on the educator profile to manage sign-in credentials.</p>`}
        <div class="modal-actions">
          <button type="button" class="secondary-button" data-modal-cancel>Cancel</button>
          <button type="submit" class="primary-button">${mode === "edit" ? "Save Profile" : "Add Educator"}</button>
        </div>
      </form>`,
      { entity: "edu-profile", mode, id: existing ? existing.id : null }
    );
    if (mode === "edit" && existing && existing.photoPath) {
      hydrateEducatorAvatars(document.getElementById("crudModalBody"));
    }
  }
  function openEduLoginAccessModal(edu) {
    if (!edu) return;
    if (navigator.onLine === false || !window.SparklAPI) {
      showToast("Managing login passwords requires an internet connection.", { variant: "warning", prominent: true });
      return;
    }
    const isReset = Boolean(edu.hasLogin);
    openModal(
      isReset ? `Reset Password · ${edu.name}` : `Create Login · ${edu.name}`,
      `<form class="crud-form" id="crudForm" novalidate>
        <p class="form-hint">${isReset
          ? `Set a new password for <strong>${escapeHTML(edu.email)}</strong>. They can use it immediately on their next online sign-in.`
          : `Create login credentials for <strong>${escapeHTML(edu.email)}</strong> so they can sign into the Student Portal.`}</p>
        <p id="crudFormError" class="form-error" role="alert" hidden></p>
        <div class="form-row">
          <div class="form-group"><label for="eduNewPass">New Password *</label><input id="eduNewPass" name="password" type="password" autocomplete="new-password" minlength="8" placeholder="Min 8 characters" required></div>
          <div class="form-group"><label for="eduConfirmPass">Confirm Password *</label><input id="eduConfirmPass" name="confirmPassword" type="password" autocomplete="new-password" minlength="8" placeholder="Re-enter password" required></div>
        </div>
        <div class="modal-actions">
          <button type="button" class="secondary-button" data-modal-cancel>Cancel</button>
          <button type="submit" class="primary-button">${isReset ? "Update Password" : "Create Login"}</button>
        </div>
      </form>`,
      { entity: "edu-login-access", mode: isReset ? "set-password" : "provision", id: edu.id }
    );
  }

  function openEduAttendanceForm(mode, existingMonth) {
    const edu = getCurrentEducator();
    if (!edu) return;
    const rec = ensureYearData(edu, eduState.year);
    const existing = mode === "edit" ? rec.attendance.find(r => r.month === existingMonth) : null;
    const monthOpts = ACADEMIC_MONTH_CYCLE
      .map(m => `<option value="${m}"${existing && existing.month === m ? " selected" : ""}>${m}</option>`).join("");
    openModal(
      mode === "edit" ? "Edit Educator Attendance" : "Add Educator Attendance",
      `<form class="crud-form" id="crudForm" novalidate>
        <p class="form-hint">${escapeHTML(edu.name)} · Academic year <strong>${escapeHTML(eduState.year)}</strong>. Sessions must be between 0 and 15.</p>
        <p id="crudFormError" class="form-error" role="alert" hidden></p>
        <div class="form-group"><label for="eduAttMonth">Month *</label><select id="eduAttMonth" name="month"${mode === "edit" ? " disabled" : ""}>${monthOpts}</select></div>
        <div class="form-row">
          <div class="form-group"><label for="eduAttCond">Sessions Conducted (0–15) *</label><input id="eduAttCond" name="conducted" type="number" min="0" max="15" step="1" required value="${existing ? existing.conducted : 14}"></div>
          <div class="form-group"><label for="eduAttPres">Sessions Present (0–15) *</label><input id="eduAttPres" name="present" type="number" min="0" max="15" step="1" required value="${existing ? existing.present : 13}"></div>
        </div>
        <div class="modal-actions">
          <button type="button" class="secondary-button" data-modal-cancel>Cancel</button>
          <button type="submit" class="primary-button">${mode === "edit" ? "Save Changes" : "Add Attendance"}</button>
        </div>
      </form>`,
      { entity: "edu-attendance", mode, month: existing ? existing.month : null }
    );
  }

  function openEduProficiencyForm(langKey) {
    const edu = getCurrentEducator();
    if (!edu) return;
    const rec = ensureYearData(edu, eduState.year);
    const data = rec[langKey] || {};
    const title = langKey === "kannada" ? "Kannada Language Proficiency" : "English Language Proficiency";
    openModal(
      `Edit ${title}`,
      `<form class="crud-form" id="crudForm" novalidate>
        <p class="form-hint">${escapeHTML(edu.name)} · <strong>${escapeHTML(eduState.year)}</strong> (1 = Needs Support, 5 = Excellent)</p>
        <p id="crudFormError" class="form-error" role="alert" hidden></p>
        ${PROFICIENCY_CRITERIA.map((c, i) => {
          const item = data[c] || { rating: 3, note: "" };
          return `
            <div class="form-section-title" style="margin-top:2px">${escapeHTML(c)}</div>
            <div class="form-row">
              <div class="form-group"><label for="profR${i}">Rating</label><select id="profR${i}" name="rating_${i}">
                ${[1,2,3,4,5].map(n => `<option value="${n}"${Number(item.rating) === n ? " selected" : ""}>${n} – ${RATING_LABELS[n]}</option>`).join("")}
              </select></div>
              <div class="form-group"><label for="profN${i}">Note (optional)</label><input id="profN${i}" name="note_${i}" maxlength="300" value="${escapeHTML(item.note || "")}"></div>
            </div>`;
        }).join("")}
        <div class="modal-actions">
          <button type="button" class="secondary-button" data-modal-cancel>Cancel</button>
          <button type="submit" class="primary-button">Save Ratings</button>
        </div>
      </form>`,
      { entity: "edu-proficiency", langKey },
      true
    );
  }

  function openEduEvaluationForm() {
    const edu = getCurrentEducator();
    if (!edu) return;
    const rec = ensureYearData(edu, eduState.year);
    openModal(
      "Edit Teaching Evaluation",
      `<form class="crud-form" id="crudForm" novalidate>
        <p class="form-hint">${escapeHTML(edu.name)} · <strong>${escapeHTML(eduState.year)}</strong></p>
        <p id="crudFormError" class="form-error" role="alert" hidden></p>
        ${EVAL_CRITERIA.map(item => {
          const val = (rec.evaluation && rec.evaluation[item.key]) || { rating: 3, note: "" };
          return `
            <div class="form-section-title" style="margin-top:2px">${escapeHTML(item.label)}</div>
            <div class="form-row">
              <div class="form-group"><label for="evR_${item.key}">Rating</label><select id="evR_${item.key}" name="rating_${item.key}">
                ${[1,2,3,4,5].map(n => `<option value="${n}"${Number(val.rating) === n ? " selected" : ""}>${n} – ${RATING_LABELS[n]}</option>`).join("")}
              </select></div>
              <div class="form-group"><label for="evN_${item.key}">Note (optional)</label><input id="evN_${item.key}" name="note_${item.key}" maxlength="300" value="${escapeHTML(val.note || "")}"></div>
            </div>`;
        }).join("")}
        <div class="modal-actions">
          <button type="button" class="secondary-button" data-modal-cancel>Cancel</button>
          <button type="submit" class="primary-button">Save Evaluation</button>
        </div>
      </form>`,
      { entity: "edu-evaluation" },
      true
    );
  }

  function openEduStageForm(stageNum) {
    const edu = getCurrentEducator();
    if (!edu) return;
    const rec = ensureYearData(edu, eduState.year);
    const stage = rec.targets.find(t => t.stage === Number(stageNum));
    if (!stage) return;
    openModal(
      `Update Stage ${stage.stage}`,
      `<form class="crud-form" id="crudForm" novalidate>
        <p class="form-hint"><strong>${escapeHTML(stage.name)}</strong> · ${escapeHTML(edu.name)} (${escapeHTML(eduState.year)})</p>
        <p id="crudFormError" class="form-error" role="alert" hidden></p>
        <div class="form-row">
          <div class="form-group"><label for="stgStatus">Status</label><select id="stgStatus" name="status">
            ${STAGE_STATUSES.map(s => `<option value="${s}"${stage.status === s ? " selected" : ""}>${s}</option>`).join("")}
          </select></div>
          <div class="form-group"><label for="stgDate">Updated Date</label><input id="stgDate" name="updatedDate" type="date" value="${escapeHTML(stage.updatedDate || todayISO())}"></div>
        </div>
        <div class="form-group"><label for="stgNote">Notes (optional)</label><textarea id="stgNote" name="note" maxlength="500">${escapeHTML(stage.note || "")}</textarea></div>
        <div class="modal-actions">
          <button type="button" class="secondary-button" data-modal-cancel>Cancel</button>
          <button type="submit" class="primary-button">Save Stage</button>
        </div>
      </form>`,
      { entity: "edu-stage", stage: stage.stage }
    );
  }

  function openTransferRequestForm() {
    const student = currentStudent();
    if (!student) return;
    const existing = typeof window.getPendingTransferForStudent === "function"
      ? window.getPendingTransferForStudent(student)
      : transferRequests.find(r => r.studentKey === student.dbId && r.status === "pending");
    if (existing) {
      showToast(`Transfer already pending to ${existing.toCentre}. Awaiting NGO Head approval.`, true);
      return;
    }
    const opts = CENTRE_NAMES.filter(c => c !== student.centre).map(c => `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join("");
    openModal(
      "Request Centre Transfer",
      `<form class="crud-form" id="crudForm" novalidate>
        <p class="form-hint"><strong>${escapeHTML(student.name)}</strong> (${escapeHTML(student.uid)}) · Current centre: <strong>${escapeHTML(student.centre)}</strong>. Requests are reviewed inside the <strong>Educator Portal (Head-only)</strong>.</p>
        <p id="crudFormError" class="form-error" role="alert" hidden></p>
        <div class="form-row">
          <div class="form-group"><label for="trNewCentre">Transfer To *</label><select id="trNewCentre" name="newCentre" required><option value="">Select centre</option>${opts}</select></div>
          <div class="form-group"><label for="trDate">Transfer Date *</label><input id="trDate" name="transferDate" type="date" required value="${todayISO()}"></div>
        </div>
        <div class="form-group"><label for="trReason">Reason (optional)</label><textarea id="trReason" name="reason" maxlength="500" placeholder="Reason for centre transfer..."></textarea></div>
        <div class="modal-actions">
          <button type="button" class="secondary-button" data-modal-cancel>Cancel</button>
          <button type="submit" class="primary-button">Submit Request</button>
        </div>
      </form>`,
      { entity: "edu-transfer-request" }
    );
  }

  function openTransferReviewModal(reqId, decision) {
    const req = transferRequests.find(r => r.id === reqId && r.status === "pending");
    if (!req) return;
    const isApprove = decision === "approve";
    openModal(
      isApprove ? "Approve Centre Transfer" : "Reject Centre Transfer",
      `<form class="crud-form" id="crudForm" novalidate>
        <div class="form-summary-box" style="border-left-color:${isApprove ? "#22a06b" : "#bd3434"}">
          <strong>${escapeHTML(req.studentName)}</strong> (${escapeHTML(req.previousUid)})<br>
          <strong>${escapeHTML(req.fromCentre)} → ${escapeHTML(req.toCentre)}</strong><br>
          Requested on: ${escapeHTML(formatDateTimeShort(req.requestedAt))}<br>
          Transfer date: ${escapeHTML(formatDate(req.transferDate))}
          ${req.reason ? `<br>Reason: ${escapeHTML(req.reason)}` : ""}
        </div>
        <div class="form-group"><label for="trAdminNote">Admin Note (optional)</label><textarea id="trAdminNote" name="adminNote" maxlength="500"></textarea></div>
        <div class="modal-actions">
          <button type="button" class="secondary-button" data-modal-cancel>Cancel</button>
          <button type="submit" class="${isApprove ? "primary-button" : "danger-button"}">${isApprove ? "Confirm Approval" : "Confirm Rejection"}</button>
        </div>
      </form>`,
      { entity: "edu-transfer-review", mode: decision, id: reqId }
    );
  }

  /* ---- Global Hooks for script.js ---- */
  window.hideEducatorViews = hideEducatorViews;
  window.openTransferRequestForm = openTransferRequestForm;
  window.syncEducatorTransfers = list => {
    transferRequests = Array.isArray(list) ? list : [];
    updatePendingBadge();
  };

  window.handleEducatorRoute = function (hash) {
    const eduMatch = /^#\/educator\/([^/]+)$/.exec(hash);
    if (hash === "#/educator") {
      if (isHeadSignedIn()) { location.hash = "#/educators"; return true; }
      showEduLogin();
      return true;
    }
    if (hash === "#/educators") {
      if (!isHeadSignedIn()) { showEduLogin(); return true; }
      showOnlyEduShell("dir");
      document.title = "Educator Directory | Project SparkL";
      window.scrollTo(0, 0);
      ensureEducatorDataLoaded().then(() => {
        populateEduCentreFilter();
        filterEducators();
      });
      return true;
    }
    if (hash === "#/educator-transfers") {
      if (!isHeadSignedIn()) { showEduLogin(); return true; }
      showOnlyEduShell("transfers");
      document.title = "Transfer Requests | Project SparkL";
      window.scrollTo(0, 0);
      ensureEducatorDataLoaded(true).then(() => {
        renderTransfersView();
      });
      return true;
    }
    if (eduMatch) {
      if (!isHeadSignedIn()) { showEduLogin(); return true; }
      const targetId = decodeURIComponent(eduMatch[1]);
      showOnlyEduShell("profile");
      window.scrollTo(0, 0);
      ensureEducatorDataLoaded().then(() => {
        const found = educators.find(e => e.id === targetId);
        if (!found) { location.hash = "#/educators"; return; }
        if (eduState.id !== targetId) {
          eduState.id = targetId;
          eduState.section = "overview";
          eduState.year = "2025-26";
        }
        renderEduProfile();
        document.title = `${found.name} | Educator Portal`;
      });
      return true;
    }
    return false;
  };

  window.handleEducatorModalSubmit = function (form, state) {
    if (!state || !String(state.entity || "").startsWith("edu-")) return false;
    const { entity, mode } = state;
    const submitBtn = form.querySelector('button[type="submit"]');
    const setBusy = flag => { if (submitBtn) submitBtn.disabled = flag; };

    if (!window.SparklAPI && !window.SparklOffline) {
      showFormError("	Unable to connect right now. Please refresh or contact your administrator.");
      return true;
    }

    const isOffline = () => navigator.onLine === false || !window.SparklAPI;
    const queueIfNetworkErr = (err, type, payload, label) => {
      if (window.SparklOffline && (isOffline() || window.SparklOffline.isNetworkError(err))) {
        window.SparklOffline.enqueue(type, payload, label);
        return true;
      }
      return false;
    };

    if (entity === "edu-transfer-request") {
      if (isOffline()) {
        showFormError("Transfer requests require an internet connection.");
        return true;
      }
      const student = currentStudent();
      const newCentre = form.elements.newCentre.value;
      const transferDate = form.elements.transferDate.value;
      const reason = form.elements.reason.value.trim();
      if (!student || !CENTRE_NAMES.includes(newCentre) || newCentre === student.centre) {
        showFormError("Select a different valid centre.");
        return true;
      }
      if (!isValidISODate(transferDate)) {
        showFormError("Select a valid transfer date.");
        return true;
      }
      setBusy(true);
      window.SparklAPI.createTransferRequest(student, { toCentre: newCentre, transferDate, reason })
        .then(async created => {
          transferRequests.unshift(created);
          if (typeof window.logStudentChange === "function") {
            await window.logStudentChange(student, {
              kind: "transfer-requested",
              title: "Centre Transfer Requested",
              summary: `${student.centre} → ${newCentre}`,
              transfer: { requestedAt: created.requestedAt, transferDate, reviewedAt: null },
              note: reason
            });
          }
          if (typeof window.reloadStudentPortalData === "function") {
            await window.reloadStudentPortalData();
          }
          persistEduSnapshot();
          updatePendingBadge();
          closeModal();
          if (typeof renderProfile === "function" && !document.getElementById("profileView").hidden) renderProfile();
          showToast("Transfer request sent for NGO Head approval.");
        })
        .catch(err => showFormError(err && err.message ? err.message : "Could not submit transfer request."))
        .finally(() => setBusy(false));
      return true;
    }

    if (entity === "edu-transfer-review") {
      if (isOffline()) {
        showFormError("Reviewing transfers requires an internet connection.");
        return true;
      }
      const adminNote = form.elements.adminNote.value.trim();
      setBusy(true);
      window.SparklAPI.reviewTransferRequest(state.id, mode, adminNote)
        .then(async updatedReq => {
          transferRequests = await window.SparklAPI.fetchTransferRequests();
          if (typeof window.reloadStudentPortalData === "function") {
            await window.reloadStudentPortalData();
          }
          persistEduSnapshot();
          updatePendingBadge();
          closeModal();
          renderTransfersView();
          if (mode === "reject") showToast("Transfer request rejected.");
          else showToast(`Transfer approved. New UID: ${updatedReq.new_uid || ""}`);
        })
        .catch(err => showFormError(err && err.message ? err.message : "Could not process transfer decision."))
        .finally(() => setBusy(false));
      return true;
    }

    if (entity === "edu-login-access") {
      if (isOffline()) {
        showFormError("Internet connection is required to update login credentials.");
        return true;
      }
      const password = form.elements.password.value;
      const confirmPassword = form.elements.confirmPassword.value;
      if (password.length < 8) { showFormError("Password must be at least 8 characters."); return true; }
      if (password !== confirmPassword) { showFormError("Passwords do not match."); return true; }
      const eduTarget = educators.find(e => e.id === state.id);
      if (!eduTarget) { showFormError("Educator not found."); return true; }

      setBusy(true);
      window.SparklAPI.manageEducatorAuth({
        action: mode,
        id: eduTarget.id,
        email: eduTarget.email,
        password
      })
        .then(() => {
          eduTarget.hasLogin = true;
          persistEduSnapshot();
          closeModal();
          renderEduProfile();
          showToast(mode === "set-password" ? "Educator password updated." : "Educator login created!", {
            variant: "success",
            prominent: true
          });
        })
        .catch(err => showFormError(err && err.message ? err.message : "Could not update login credentials."))
        .finally(() => setBusy(false));
      return true;
    }

    if (entity === "edu-profile") {
      const name = form.elements.name.value.trim();
      const centre = form.elements.centre.value;
      const dateOfJoining = form.elements.dateOfJoining.value;
      const phone = form.elements.phone.value.trim();
      const email = form.elements.email.value.trim().toLowerCase();
      const photoFile = form.elements.profilePhoto && form.elements.profilePhoto.files[0]
        ? form.elements.profilePhoto.files[0]
        : null;
      const removePhoto = Boolean(form.elements.removePhoto && form.elements.removePhoto.value === "1");

      if (!name) { showFormError("Enter educator name."); return true; }
      if (!CENTRE_NAMES.includes(centre)) { showFormError("Select a valid centre."); return true; }
      if (!isValidISODate(dateOfJoining)) { showFormError("Enter a valid joining date."); return true; }
      if (!email || !email.includes("@")) { showFormError("Enter a valid email address."); return true; }
      if (photoFile && typeof window.validateProfilePhotoFile === "function") {
        const photoErr = window.validateProfilePhotoFile(photoFile);
        if (photoErr) { showFormError(photoErr); return true; }
      }

      const id = mode === "edit" ? state.id : generateEducatorId();

      // Creating a brand-new educator creates their login automatically online
      if (mode === "add") {
        const password = form.elements.password ? form.elements.password.value : "";
        if (isOffline()) {
          showFormError("Creating a new educator with login credentials requires an internet connection.");
          return true;
        }
        if (password.length < 8) {
          showFormError("Initial login password must be at least 8 characters.");
          return true;
        }
        const centreCode = window.SparklAPI.toCentreCode(centre);
        setBusy(true);
        window.SparklAPI.manageEducatorAuth({
          action: "create",
          id,
          name,
          email,
          phone,
          centreCode,
          dateOfJoining,
          password
        })
          .then(async () => {
            let photoPath = null;
            let photoFailed = false;
            if (photoFile) {
              try {
                const uploadedPath = await window.SparklAPI.uploadEducatorPhoto(id, photoFile);
                try {
                  await window.SparklAPI.setEducatorPhotoPath(id, uploadedPath);
                  photoPath = uploadedPath;
                } catch (dbErr) {
                  await window.SparklAPI.deleteEducatorPhoto(uploadedPath).catch(() => {});
                  throw dbErr;
                }
              } catch (photoErr) {
                photoFailed = true;
                console.warn("Educator created, photo upload failed:", photoErr);
              }
            }
            educators.push({ id, name, centre, dateOfJoining, phone, email, photoPath, hasLogin: true, records: {} });
            persistEduSnapshot();
            closeModal();
            populateEduCentreFilter();
            filterEducators();
            if (photoFailed) {
              showToast(`Educator ${name} (${id}) created, but photo upload failed. You can add it in Edit Profile.`, {
                variant: "warning",
                prominent: true,
                duration: 6500
              });
            } else {
              showToast(`Educator ${name} (${id}) & login created!`, { variant: "success", prominent: true });
            }
          })
          .catch(err => showFormError(err && err.message ? err.message : "Could not create educator account."))
          .finally(() => setBusy(false));
        return true;
      }

      // Editing profile details (email changes sync to Auth login online)
      const currentEdu = educators.find(e => e.id === state.id);
      const emailChanged = Boolean(currentEdu && String(currentEdu.email || "").trim().toLowerCase() !== email);
      const oldPhotoPath = currentEdu && currentEdu.photoPath ? currentEdu.photoPath : null;

      if (emailChanged && isOffline()) {
        showFormError("Changing an educator's login email requires an internet connection.");
        return true;
      }

      const baseEduObj = { id, name, centre, dateOfJoining, phone, email };
      setBusy(true);

      const finish = (queued, nextPhotoPath, hasPhotoUpdate) => {
        if (currentEdu) {
          Object.assign(currentEdu, { name, centre, dateOfJoining, phone, email });
          if (hasPhotoUpdate) currentEdu.photoPath = nextPhotoPath;
        }
        persistEduSnapshot();
        closeModal();
        populateEduCentreFilter();
        filterEducators();
        renderEduProfile();
        showToast(
          queued
            ? "Saved offline — will sync automatically."
            : (emailChanged ? "Educator profile & login email updated." : "Educator profile updated."),
          emailChanged ? { variant: "success", prominent: true } : false
        );
      };

      const queueEduOffline = async () => {
        if (photoFile) {
          const photoBlobKey = window.SparklOffline.makeLocalId("eduavatar");
          await window.SparklOffline.putOfflineBlob(photoBlobKey, photoFile);
          window.SparklOffline.enqueue("edu-profile-save", {
            mode: "edit",
            edu: baseEduObj,
            photoBlobKey,
            photoFileName: photoFile.name || "photo.jpg",
            photoMimeType: photoFile.type || "image/jpeg",
            oldPhotoPath
          }, `Educator profile: ${name}`);
          finish(true, `offline:${photoBlobKey}`, true);
        } else if (removePhoto && oldPhotoPath) {
          window.SparklOffline.enqueue("edu-profile-save", {
            mode: "edit",
            edu: baseEduObj,
            removePhoto: true,
            oldPhotoPath
          }, `Educator profile: ${name}`);
          finish(true, null, true);
        } else {
          window.SparklOffline.enqueue("edu-profile-save", {
            mode: "edit",
            edu: baseEduObj
          }, `Educator profile: ${name}`);
          finish(true, oldPhotoPath, false);
        }
      };

      const runOnlineSave = async () => {
        if (emailChanged) {
          await window.SparklAPI.manageEducatorAuth({ action: "update-email", id, email });
        }
        const saveObj = { ...baseEduObj };
        let uploadedPath = null;
        let hasPhotoUpdate = false;
        let nextPhotoPath = oldPhotoPath;

        if (photoFile) {
          uploadedPath = await window.SparklAPI.uploadEducatorPhoto(id, photoFile);
          saveObj.photoPath = uploadedPath;
          hasPhotoUpdate = true;
          nextPhotoPath = uploadedPath;
        } else if (removePhoto && oldPhotoPath) {
          saveObj.photoPath = null;
          hasPhotoUpdate = true;
          nextPhotoPath = null;
        }

        try {
          await window.SparklAPI.saveEducatorProfile("edit", saveObj);
        } catch (dbErr) {
          if (uploadedPath) await window.SparklAPI.deleteEducatorPhoto(uploadedPath).catch(() => {});
          throw dbErr;
        }

        if (hasPhotoUpdate && oldPhotoPath && oldPhotoPath !== uploadedPath) {
          eduPhotoUrlCache.delete(oldPhotoPath);
          await window.SparklAPI.deleteEducatorPhoto(oldPhotoPath).catch(() => {});
        }
        finish(false, nextPhotoPath, hasPhotoUpdate);
      };

      (async () => {
        try {
          if (isOffline()) await queueEduOffline();
          else await runOnlineSave();
        } catch (err) {
          if (!emailChanged && window.SparklOffline && window.SparklOffline.isNetworkError(err)) {
            await queueEduOffline();
          } else {
            showFormError(err && err.message ? err.message : "Could not save educator profile.");
          }
        } finally {
          setBusy(false);
        }
      })();
      return true;
    }

    const edu = getCurrentEducator();
    if (!edu) return true;
    const rec = ensureYearData(edu, eduState.year);

    if (entity === "edu-attendance") {
      const month = mode === "edit" ? state.month : form.elements.month.value;
      const conducted = Number(form.elements.conducted.value);
      const present = Number(form.elements.present.value);
      if (!Number.isInteger(conducted) || conducted < 0 || conducted > 15) {
        showFormError("Sessions conducted must be a whole number between 0 and 15.");
        return true;
      }
      if (!Number.isInteger(present) || present < 0 || present > conducted) {
        showFormError("Sessions present must be between 0 and sessions conducted.");
        return true;
      }
      const existing = rec.attendance.find(r => r.month === month);
      if (mode === "add" && existing) {
        showFormError(`${month} already exists for ${eduState.year}. Edit it instead.`);
        return true;
      }

      const row = { month, conducted, present };
      const applyLocal = () => {
        if (existing) { existing.conducted = conducted; existing.present = present; }
        else rec.attendance.push(row);
        persistEduSnapshot();
      };

      setBusy(true);
      const finish = queued => {
        applyLocal();
        closeModal();
        renderEduProfile();
        showToast(queued ? "Saved offline — will sync automatically." : "Educator attendance saved.");
      };

      if (isOffline()) {
        queueIfNetworkErr(null, "edu-attendance-save", { educatorId: edu.id, year: eduState.year, row }, `Edu attendance: ${edu.name} (${month})`);
        finish(true);
        setBusy(false);
        return true;
      }

      window.SparklAPI.saveEducatorAttendance(edu.id, eduState.year, row)
        .then(() => finish(false))
        .catch(err => {
          if (queueIfNetworkErr(err, "edu-attendance-save", { educatorId: edu.id, year: eduState.year, row }, `Edu attendance: ${edu.name} (${month})`)) finish(true);
          else showFormError(err && err.message ? err.message : "Could not save attendance.");
        })
        .finally(() => setBusy(false));
      return true;
    }

    if (entity === "edu-proficiency") {
      const target = {};
      PROFICIENCY_CRITERIA.forEach((c, i) => {
        target[c] = {
          rating: Number(form.elements[`rating_${i}`].value),
          note: form.elements[`note_${i}`].value.trim()
        };
      });

      setBusy(true);
      const finish = queued => {
        rec[state.langKey] = target;
        persistEduSnapshot();
        closeModal();
        renderEduProfile();
        showToast(queued ? "Saved offline — will sync automatically." : "Language proficiency updated.");
      };

      if (isOffline()) {
        queueIfNetworkErr(null, "edu-proficiency-save", { educatorId: edu.id, year: eduState.year, langKey: state.langKey, ratingsMap: target }, `Proficiency: ${edu.name} (${state.langKey})`);
        finish(true);
        setBusy(false);
        return true;
      }

      window.SparklAPI.saveEducatorProficiency(edu.id, eduState.year, state.langKey, target)
        .then(() => finish(false))
        .catch(err => {
          if (queueIfNetworkErr(err, "edu-proficiency-save", { educatorId: edu.id, year: eduState.year, langKey: state.langKey, ratingsMap: target }, `Proficiency: ${edu.name} (${state.langKey})`)) finish(true);
          else showFormError(err && err.message ? err.message : "Could not save proficiency.");
        })
        .finally(() => setBusy(false));
      return true;
    }

    if (entity === "edu-evaluation") {
      const evalMap = {};
      EVAL_CRITERIA.forEach(item => {
        evalMap[item.key] = {
          rating: Number(form.elements[`rating_${item.key}`].value),
          note: form.elements[`note_${item.key}`].value.trim()
        };
      });

      setBusy(true);
      const finish = queued => {
        rec.evaluation = evalMap;
        persistEduSnapshot();
        closeModal();
        renderEduProfile();
        showToast(queued ? "Saved offline — will sync automatically." : "Evaluation updated.");
      };

      if (isOffline()) {
        queueIfNetworkErr(null, "edu-evaluation-save", { educatorId: edu.id, year: eduState.year, evalMap }, `Evaluation: ${edu.name}`);
        finish(true);
        setBusy(false);
        return true;
      }

      window.SparklAPI.saveEducatorEvaluation(edu.id, eduState.year, evalMap)
        .then(() => finish(false))
        .catch(err => {
          if (queueIfNetworkErr(err, "edu-evaluation-save", { educatorId: edu.id, year: eduState.year, evalMap }, `Evaluation: ${edu.name}`)) finish(true);
          else showFormError(err && err.message ? err.message : "Could not save evaluation.");
        })
        .finally(() => setBusy(false));
      return true;
    }

    if (entity === "edu-stage") {
      const stage = rec.targets.find(t => t.stage === state.stage);
      if (!stage) return true;
      const updated = {
        ...stage,
        status: form.elements.status.value,
        updatedDate: form.elements.updatedDate.value,
        note: form.elements.note.value.trim()
      };

      setBusy(true);
      const finish = queued => {
        Object.assign(stage, updated);
        persistEduSnapshot();
        closeModal();
        renderEduProfile();
        showToast(queued ? "Saved offline — will sync automatically." : `Stage ${state.stage} updated.`);
      };

      if (isOffline()) {
        queueIfNetworkErr(null, "edu-stage-save", { educatorId: edu.id, year: eduState.year, stageObj: updated }, `Stage ${state.stage}: ${edu.name}`);
        finish(true);
        setBusy(false);
        return true;
      }

      window.SparklAPI.saveEducatorStage(edu.id, eduState.year, updated)
        .then(() => finish(false))
        .catch(err => {
          if (queueIfNetworkErr(err, "edu-stage-save", { educatorId: edu.id, year: eduState.year, stageObj: updated }, `Stage ${state.stage}: ${edu.name}`)) finish(true);
          else showFormError(err && err.message ? err.message : "Could not update stage.");
        })
        .finally(() => setBusy(false));
      return true;
    }

    return true;
  };

  window.handleEducatorConfirmDelete = function (state) {
    if (!state || state.entity !== "edu-attendance") return false;
    const edu = getCurrentEducator();
    if (!edu || (!window.SparklAPI && !window.SparklOffline)) return true;
    const rec = ensureYearData(edu, eduState.year);
    const applyDelete = queued => {
      rec.attendance = rec.attendance.filter(r => r.month !== state.month);
      persistEduSnapshot();
      closeModal();
      renderEduProfile();
      showToast(queued ? "Deletion queued offline." : `${state.month} attendance deleted.`);
    };
    if (navigator.onLine === false || !window.SparklAPI) {
      window.SparklOffline.enqueue("edu-attendance-delete", { educatorId: edu.id, year: eduState.year, month: state.month }, `Delete edu attendance: ${edu.name} (${state.month})`);
      applyDelete(true);
      return true;
    }
    window.SparklAPI.deleteEducatorAttendance(edu.id, eduState.year, state.month)
      .then(() => applyDelete(false))
      .catch(err => {
        if (window.SparklOffline && window.SparklOffline.isNetworkError(err)) {
          window.SparklOffline.enqueue("edu-attendance-delete", { educatorId: edu.id, year: eduState.year, month: state.month }, `Delete edu attendance: ${edu.name} (${state.month})`);
          applyDelete(true);
        } else {
          showToast(err && err.message ? err.message : "Could not delete attendance.", true);
        }
      });
    return true;
  };

  /* ---- Events ---- */
  const eduLoginFormEl = document.getElementById("eduLoginForm");

  if (eduLoginFormEl) {
    eduLoginFormEl.addEventListener("input", () => {
      const err = document.getElementById("eduLoginError");
      if (err) err.hidden = true;
    });
    eduLoginFormEl.addEventListener("submit", async event => {
      event.preventDefault();
      const email = event.target.elements.email.value.trim().toLowerCase();
      const pass = event.target.elements.password.value;
      const err = document.getElementById("eduLoginError");
      const btn = event.target.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = "Signing in…"; }

      const finishLogin = async (profile, isOfflineMode) => {
        if (typeof window.setAuthProfile === "function") window.setAuthProfile(profile);
        if (typeof window.resetIdleTimer === "function") window.resetIdleTimer();
        eduState.loaded = false;
        if (err) err.hidden = true;
        event.target.reset();
        if (!isOfflineMode && window.SparklOffline && window.SparklOffline.getPendingCount() > 0) {
          await window.SparklOffline.flushQueue({ silent: false }).catch(() => {});
        }
        if (typeof window.reloadStudentPortalData === "function") {
          window.reloadStudentPortalData().catch(() => {});
        }
        if (location.hash === "#/educators") route();
        else location.hash = "#/educators";
        showToast(
          isOfflineMode
            ? `Signed in offline as ${profile.name}. Changes will sync when back online.`
            : `Signed in as ${profile.name}.`,
          isOfflineMode ? { variant: "warning", prominent: true } : false
        );
      };

      try {
        const canTryOnline = navigator.onLine !== false && Boolean(window.SparklAPI);
        if (!canTryOnline) {
          if (!window.SparklOffline) throw new Error("Offline login is unavailable in this browser.");
          const offlineProfile = await window.SparklOffline.verifyOfflineLogin(email, pass, { requireHead: true });
          await finishLogin(offlineProfile, true);
          return;
        }
        try {
          const profile = await window.SparklAPI.signIn(email, pass, { requireHead: true });
          if (window.SparklOffline) {
            await window.SparklOffline.saveOfflineCredential(email, pass, profile).catch(() => {});
          }
          await finishLogin(profile, false);
        } catch (onlineErr) {
          if (window.SparklOffline && window.SparklOffline.isNetworkError(onlineErr)) {
            const offlineProfile = await window.SparklOffline.verifyOfflineLogin(email, pass, { requireHead: true });
            await finishLogin(offlineProfile, true);
          } else {
            throw onlineErr;
          }
        }
      } catch (e) {
        if (err) { err.textContent = e && e.message ? e.message : "Invalid email or password."; err.hidden = false; }
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = "Sign in to Educator Portal"; }
      }
    });
  }
  
  const eduForgotBtn = document.getElementById("eduForgotPasswordBtn");
  if (eduForgotBtn) {
    eduForgotBtn.addEventListener("click", () => {
      const emailEl = document.getElementById("eduLoginEmail");
      if (typeof window.openForgotPasswordModal === "function") {
        window.openForgotPasswordModal(emailEl ? emailEl.value.trim() : "");
      }
    });
  }

  const eduProfileTrigger = document.getElementById("eduProfileTrigger");
  if (eduProfileTrigger) {
    eduProfileTrigger.addEventListener("click", event => {
      event.stopPropagation();
      if (typeof window.toggleProfileMenu === "function") {
        window.toggleProfileMenu("eduProfileTrigger", "eduProfileMenu");
      }
    });
  }

  const eduLogoutBtnEl = document.getElementById("eduLogoutButton");
  if (eduLogoutBtnEl) {
    eduLogoutBtnEl.addEventListener("click", async () => {
      if (typeof window.closeAllProfileMenus === "function") window.closeAllProfileMenus();
      if (window.SparklOffline && window.SparklOffline.getPendingCount() > 0) {
        const ok = confirm(`You have ${window.SparklOffline.getPendingCount()} unsynced offline change(s). Signing out will keep them in the queue, but you must sign in again online to sync. Continue?`);
        if (!ok) return;
      }
      if (window.SparklAPI && navigator.onLine !== false) await window.SparklAPI.signOut().catch(() => {});
      if (window.SparklOffline) window.SparklOffline.clearActiveSession();
      if (typeof window.setAuthProfile === "function") window.setAuthProfile(null);
      window.clearHeadMemorySession();
      if (typeof window.syncIdleTimer === "function") window.syncIdleTimer();
      if (location.hash === "#/") route();
      else location.hash = "#/";
      showToast("Signed out.");
    });
  }

  document.getElementById("addEducatorButton").addEventListener("click", () => openEducatorForm("add"));
  document.getElementById("backToEducators").addEventListener("click", () => { location.hash = "#/educators"; });
  eduSearchInput.addEventListener("input", filterEducators);
  eduClearSearch.addEventListener("click", () => { eduSearchInput.value = ""; filterEducators(); eduSearchInput.focus(); });
  eduCentreFilter.addEventListener("change", filterEducators);
  document.getElementById("eduResetFilters").addEventListener("click", () => { eduCentreFilter.value = ""; filterEducators(); });
  document.getElementById("eduShowAll").addEventListener("click", () => { eduSearchInput.value = ""; eduCentreFilter.value = ""; filterEducators(); });

  eduRows.addEventListener("click", event => {
    if (event.target.closest("a")) return;
    const row = event.target.closest("tr[data-edu-id]");
    if (row) location.hash = `#/educator/${encodeURIComponent(row.dataset.eduId)}`;
  });
  eduRows.addEventListener("keydown", event => {
    if (event.target.closest("a")) return;
    if (event.key !== "Enter" && event.key !== " ") return;
    const row = event.target.closest("tr[data-edu-id]");
    if (row) {
      event.preventDefault();
      location.hash = `#/educator/${encodeURIComponent(row.dataset.eduId)}`;
    }
  });

  document.getElementById("eduSectionTabs").addEventListener("click", event => {
    const tab = event.target.closest("[data-edu-section]");
    if (!tab) return;
    eduState.section = tab.dataset.eduSection;
    renderEduProfile();
  });

  document.getElementById("eduYearTabs").addEventListener("click", event => {
    const tab = event.target.closest("[data-edu-year]");
    if (!tab) return;
    eduState.year = tab.dataset.eduYear;
    renderEduProfile();
  });

  document.getElementById("eduProfileHeader").addEventListener("click", event => {
    const edu = getCurrentEducator();
    if (!edu) return;
    if (event.target.closest('[data-edu-action="edit-profile"]')) {
      openEducatorForm("edit", edu);
    } else if (event.target.closest('[data-edu-action="manage-login"]')) {
      openEduLoginAccessModal(edu);
    }
  });

  document.getElementById("eduProfilePanel").addEventListener("click", event => {
    const btn = event.target.closest("[data-edu-action]");
    if (!btn) return;
    const act = btn.dataset.eduAction;
    const edu = getCurrentEducator();
    if (!edu) return;
    if (act === "edit-profile") return openEducatorForm("edit", edu);
    if (act === "add-attendance") return openEduAttendanceForm("add");
    if (act === "edit-attendance") return openEduAttendanceForm("edit", btn.dataset.month);
    if (act === "delete-attendance") {
      return openModal(
        "Delete Monthly Attendance",
        `<div class="form-summary-box">Delete <strong>${escapeHTML(btn.dataset.month)}</strong> (${escapeHTML(eduState.year)}) attendance for <strong>${escapeHTML(edu.name)}</strong>?</div>
        <div class="modal-actions">
          <button type="button" class="secondary-button" data-modal-cancel>Cancel</button>
          <button type="button" class="danger-button" data-confirm-delete>Delete</button>
        </div>`,
        { entity: "edu-attendance", mode: "delete", month: btn.dataset.month }
      );
    }
    if (act === "edit-proficiency") return openEduProficiencyForm(btn.dataset.lang);
    if (act === "edit-evaluation") return openEduEvaluationForm();
    if (act === "edit-stage") return openEduStageForm(btn.dataset.stage);
  });

  document.getElementById("eduTransfersPanel").addEventListener("click", event => {
    const fBtn = event.target.closest("[data-transfer-filter]");
    if (fBtn) {
      eduState.transferFilter = fBtn.dataset.transferFilter;
      renderTransfersView();
      return;
    }
    const aBtn = event.target.closest("[data-transfer-action]");
    if (aBtn) openTransferReviewModal(aBtn.dataset.id, aBtn.dataset.transferAction);
  });
})();