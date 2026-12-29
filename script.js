/* ============================================================
   Project SparkL — Student Portal & Shared Shell
   Powered by live Supabase Auth, PostgreSQL & Storage (SparklAPI).
   ============================================================ */

const ACADEMIC_YEARS = ["2025-26", "2026-27"];
const CENTRE_CODES = {
  "Snehghar Home": "SH",
  "Shankara Build Pro Boys Home": "SB",
  "Lakshya Udaan Home": "LU",
  "Champion Boys Home": "CB",
  "Rainbow Home for Girls": "RH",
  "Free Basics Girls Home": "FB"
};
const CENTRE_NAMES = Object.keys(CENTRE_CODES);

const NOT_AVAILABLE = "Not Available";
const NO_YEAR_RECORDS = "No records available for this academic year";
const SUBJECT_ORDER = ["Kannada", "English", "Mathematics"];
const LEVEL_OPTIONS = ["Level A", "Level B", "Level C"];
const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const MAX_PROFILE_PHOTO_BYTES = 5 * 1024 * 1024;
const PHOTO_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
const PHOTO_EXTS = new Set(["jpg", "jpeg", "png", "webp"]);
const VIDEO_MIMES = new Set(["video/mp4", "video/webm", "video/quicktime"]);
const VIDEO_EXTS = new Set(["mp4", "webm", "mov"]);

// Calendar order (Jan=0..Dec=11) — used for date math & monthKey()
const MONTH_ORDER = ["January","February","March","April","May","June","July","August","September","October","November","December"];
// Academic year display order (June -> May)
const ACADEMIC_MONTH_ORDER = ["June","July","August","September","October","November","December","January","February","March","April","May"];

const SECTIONS = [
  { id: "personal",   label: "Profile",     usesYear: false },
  { id: "myclass",    label: "My Class",    usesYear: true  },
  { id: "attendance", label: "Attendance",  usesYear: true  },
  { id: "results",    label: "View Result", usesYear: true  },
  { id: "feedback",   label: "Feedback",    usesYear: true  },
  { id: "history",    label: "My Journey",  usesYear: true  },
  { id: "changelog",  label: "History",     usesYear: false }
];

const FEEDBACK_LAYOUT = [
  { heading: "Educator Feedback", cards: [
    { title: "General Development", source: "General Development", isSubject: false, categories: {
      "Sitting Tolerance": ["Sitting Tolerance"],
      "Ability to Focus in Class": ["Ability to Focus in Class"],
      "Working Memory": ["Working Memory"],
      "Short-term Memory": ["Short-term Memory"],
      "Long-term Memory": ["Long-term Memory"],
      "Hygiene": ["Hygiene"],
      "Behaviour": ["Behaviour"]
    } },
    { title: "Kannada", source: "Kannada", isSubject: true, categories: {
      "Vocabulary": ["Vocabulary"],
      "Comprehension": ["Comprehension"],
      "Ability to Make Sentences": ["Ability to Make Sentences"],
      "Ability to Converse": ["Ability to Converse"]
    } },
    { title: "Mathematics", source: "Maths", isSubject: true, categories: {
      "Concrete Level Understanding": ["Concrete Level Understanding"],
      "Semi-concrete Level Understanding": ["Semi-concrete Level Understanding"],
      "Abstract Level Understanding": ["Abstract Level Understanding"],
      "Ability to Understand Concepts": ["Ability to Understand Concepts"],
      "Ability to Apply Concepts": ["Ability to Apply Concepts"]
    } },
    { title: "English", source: "English", isSubject: true, categories: {
      "Vocabulary": ["Vocabulary"],
      "Comprehension": ["Comprehension"],
      "Ability to Make Sentences": ["Ability to Make Sentences"],
      "Ability to Converse": ["Ability to Converse"]
    } }
  ] }
];

const FEEDBACK_CARDS = FEEDBACK_LAYOUT[0].cards;

const OBSERVATION_TARGETS = (() => {
  const map = {};
  FEEDBACK_LAYOUT.forEach(part => {
    part.cards.forEach(card => {
      Object.keys(card.categories).forEach(category => {
        if (!map[category]) map[category] = { isSubject: card.isSubject, targets: [] };
        map[category].targets.push(card.title);
      });
    });
  });
  return map;
})();

/* ---- Live In-Memory State (synced from Supabase) ---- */
let currentAuthProfile = null;
let students = [];
let appData = {
  learningLevels: [],
  assessments: [],
  attendance: [],
  observations: [],
  journeyEntries: [],
  feedbackOverrides: {}
};
let changeHistory = [];
let transferRequests = [];
let studentDataLoaded = false;
let studentDataLoading = false;
let pendingStudentHash = null;
let appInitialized = false;

const signedUrlCache = new Map();
const studentPhotoUrlCache = new Map();
let activePhotoPreviewUrl = null;
let journeyRenderToken = 0;

const profileState = {
  uid: null,
  dbId: null,
  section: "personal",
  year: null,
  month: null,
  feedbackCard: "General Development",
  journeyOrder: "newest"
};

/* ---- Shared Auth State Hooks (used by educator.js) ---- */
function getAuthProfile() {
  return currentAuthProfile;
}
function persistOfflineSnapshot() {
  if (window.SparklOffline && isStudentPortalSignedIn()) {
    window.SparklOffline.saveSnapshot(
      { students, appData, changeHistory, transferRequests },
      currentAuthProfile && currentAuthProfile.email
    );
  }
}
function setAuthProfile(profile) {
  currentAuthProfile = profile || null;
  if (currentAuthProfile && window.SparklOffline) {
    window.SparklOffline.saveProfileCache(currentAuthProfile);
  }
  if (!currentAuthProfile) {
    students = [];
    appData = {
      learningLevels: [],
      assessments: [],
      attendance: [],
      observations: [],
      journeyEntries: [],
      feedbackOverrides: {}
    };
    changeHistory = [];
    transferRequests = [];
    studentDataLoaded = false;
    signedUrlCache.clear();
    studentPhotoUrlCache.clear();
  }
  updateStudentTopbarUser();
}

function validateProfilePhotoFile(file) {
  if (!file) return null;
  const mime = String(file.type || "").toLowerCase();
  const ext = getFileExtension(file.name);
  if (!PHOTO_MIMES.has(mime) && !PHOTO_EXTS.has(ext)) {
    return "Unsupported photo format. Use JPG, JPEG, PNG or WEBP.";
  }
  if (file.size === 0) return "The selected photo file is empty.";
  if (file.size > MAX_PROFILE_PHOTO_BYTES) {
    return `Photo is too large (${formatFileSize(file.size)}). Maximum allowed size is 5 MB.`;
  }
  return null;
}

async function resolveStudentPhotoUrl(photoPath) {
  if (!photoPath) return null;
  if (String(photoPath).startsWith("offline:") && window.SparklOffline) {
    return window.SparklOffline.getOfflinePreviewUrl(photoPath.slice("offline:".length));
  }
  if (!window.SparklAPI) return null;
  const cached = studentPhotoUrlCache.get(photoPath);
  if (cached && cached.expiresAt > Date.now()) return cached.url;
  const url = await window.SparklAPI.getStudentPhotoSignedUrl(photoPath, 3600);
  studentPhotoUrlCache.set(photoPath, { url, expiresAt: Date.now() + 50 * 60 * 1000 });
  return url;
}

function studentAvatarHTML(student, extraClass = "") {
  const init = escapeHTML(initials(student && student.name));
  const cls = `avatar${extraClass ? ` ${extraClass}` : ""}`;
  if (student && student.photoPath) {
    const cached = studentPhotoUrlCache.get(student.photoPath);
    if (cached && cached.expiresAt > Date.now()) {
      return `<span class="${cls} has-photo" aria-hidden="true" data-student-photo="${escapeHTML(student.photoPath)}" data-initials="${init}"><img class="avatar-photo" src="${escapeHTML(cached.url)}" alt=""></span>`;
    }
    return `<span class="${cls}" aria-hidden="true" data-student-photo="${escapeHTML(student.photoPath)}" data-initials="${init}">${init}</span>`;
  }
  return `<span class="${cls}" aria-hidden="true">${init}</span>`;
}

function hydrateStudentAvatars(root = document) {
  if (!root) return;
  root.querySelectorAll("[data-student-photo]").forEach(el => {
    const path = el.dataset.studentPhoto;
    if (!path) return;
    const existingImg = el.querySelector("img.avatar-photo");
    if (existingImg) {
      existingImg.addEventListener("error", () => {
        el.classList.remove("has-photo");
        el.textContent = el.dataset.initials || "?";
      }, { once: true });
      return;
    }
    resolveStudentPhotoUrl(path).then(url => {
      if (!url || !document.contains(el) || el.dataset.studentPhoto !== path) return;
      const img = document.createElement("img");
      img.className = "avatar-photo";
      img.alt = "";
      img.loading = "lazy";
      img.src = url;
      img.addEventListener("error", () => {
        if (el.dataset.studentPhoto === path) {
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

function profilePhotoPickerHTML(person = null, isEdit = false, opts = {}) {
  const hasPhoto = Boolean(person && person.photoPath);
  const init = person ? escapeHTML(initials(person.name)) : "?";
  const isEdu = opts.kind === "educator";
  const attr = isEdu ? "data-educator-photo" : "data-student-photo";
  const hintText = opts.hint || "JPG, PNG or WEBP · Max 5 MB. Shown on the directory and student profile.";
  return `
    <div class="photo-picker">
      <div class="photo-picker-preview${isEdu ? " is-edu" : ""}" id="profilePhotoPreview" data-initials="${init}"${hasPhoto ? ` ${attr}="${escapeHTML(person.photoPath)}"` : ""}>${init}</div>
      <div class="photo-picker-controls">
        <label for="profilePhotoInput" class="photo-picker-label">Profile Photo (optional)</label>
        <div class="photo-picker-actions">
          <input id="profilePhotoInput" class="file-input" name="profilePhoto" type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp">
          ${isEdit && hasPhoto ? `<button type="button" class="row-action row-action-delete" id="removeProfilePhotoBtn">Remove Photo</button>` : ""}
        </div>
        <input type="hidden" name="removePhoto" id="removePhotoFlag" value="0">
        <p class="form-hint" id="profilePhotoHint">${escapeHTML(hintText)}</p>
      </div>
    </div>`;
}

window.profilePhotoPickerHTML = profilePhotoPickerHTML;
window.validateProfilePhotoFile = validateProfilePhotoFile;

function isStudentPortalSignedIn() {
  return Boolean(currentAuthProfile && (currentAuthProfile.rawRole === "head" || currentAuthProfile.rawRole === "educator"));
}

function getActorLabel() {
  if (!currentAuthProfile) return "Educator";
  return currentAuthProfile.id && currentAuthProfile.id !== "HEAD"
    ? `${currentAuthProfile.name} (${currentAuthProfile.id})`
    : currentAuthProfile.name;
}

window.getAuthProfile = getAuthProfile;
window.setAuthProfile = setAuthProfile;

/* ---- Core Utility Helpers ---- */
function initials(name) {
  return String(name || "").split(/\s+/).filter(Boolean).map(part => part[0]).slice(0, 2).join("").toUpperCase() || "?";
}

function escapeHTML(value) {
  return String(value === null || value === undefined ? "" : value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
}

function formatDisplayName(name) {
  return String(name || "").trim().replace(/\s+/g, " ").replace(/\b[a-z]/g, ch => ch.toUpperCase());
}

function isBlank(value) {
  return value === null || value === undefined || String(value).trim() === "";
}

function valueOrNA(value) {
  return isBlank(value) ? `<span class="na">${NOT_AVAILABLE}</span>` : escapeHTML(value);
}

function isValidAcademicYear(value) {
  const match = /^(\d{4})-(\d{2})$/.exec(String(value || "").trim());
  if (!match) return false;
  return (Number(match[1]) + 1) % 100 === Number(match[2]);
}

function isValidISODate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || "").trim());
  if (!match) return false;
  const y = Number(match[1]), m = Number(match[2]), d = Number(match[3]);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

function isValidYearMonth(value) {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(String(value || "").trim());
}

function academicYearFromDate(isoDate) {
  const y = Number(isoDate.slice(0, 4));
  const m = Number(isoDate.slice(5, 7));
  const startYear = m >= 6 ? y : y - 1;
  return `${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`;
}

function todayISO() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function defaultDateForAcademicYear(year) {
  const today = todayISO();
  if (year && academicYearFromDate(today) === year) return today;
  if (isValidAcademicYear(year)) return `${year.slice(0, 4)}-06-15`;
  return today;
}

function monthKey(year, monthIndex) {
  const calendarYear = Number(year.slice(0, 4)) + (monthIndex < 5 ? 1 : 0);
  return `${calendarYear}-${String(monthIndex + 1).padStart(2, "0")}`;
}

function formatMonthYear(value) {
  const match = /^(\d{4})-(\d{2})$/.exec(value || "");
  if (!match || !MONTH_ORDER[Number(match[2]) - 1]) return value;
  return `${MONTH_ORDER[Number(match[2]) - 1]} ${match[1]}`;
}

function formatDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
  if (!match || !MONTH_ORDER[Number(match[2]) - 1]) return value;
  return `${Number(match[3])} ${MONTH_ORDER[Number(match[2]) - 1]} ${match[1]}`;
}

function formatDateTime(iso) {
  const dt = new Date(iso);
  if (isNaN(dt.getTime())) return String(iso || "");
  return dt.toLocaleString("en-GB", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "numeric", minute: "2-digit", hour12: true
  });
}

function formatFileSize(bytes) {
  if (!bytes || isNaN(bytes)) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getFileExtension(name) {
  const parts = String(name || "").toLowerCase().split(".");
  return parts.length > 1 ? parts.pop() : "";
}

function validateMediaFile(mediaType, file) {
  if (!file) return "Please choose a photo or video file to upload.";
  const mime = String(file.type || "").toLowerCase();
  const ext = getFileExtension(file.name);
  if (mediaType === "photo") {
    if (!PHOTO_MIMES.has(mime) && !PHOTO_EXTS.has(ext)) return "Unsupported photo format. Use JPG, JPEG, PNG or WEBP.";
    if (file.size > MAX_PHOTO_BYTES) return `Photo is too large (${formatFileSize(file.size)}). Maximum allowed size is 10 MB.`;
  } else if (mediaType === "video") {
    if (!VIDEO_MIMES.has(mime) && !VIDEO_EXTS.has(ext)) return "Unsupported video format. Use MP4, WEBM or MOV.";
    if (file.size > MAX_VIDEO_BYTES) return `Video is too large (${formatFileSize(file.size)}). Maximum allowed size is 50 MB.`;
  } else {
    return "Select a valid media type (Photo or Video).";
  }
  if (file.size === 0) return "The selected file is empty.";
  return null;
}

function getCardDefinition(cardTitle) {
  return FEEDBACK_CARDS.find(c => c.title === cardTitle) || null;
}

function getCriteriaForCard(cardTitle) {
  const card = getCardDefinition(cardTitle);
  return card ? Object.keys(card.categories) : [];
}

function isValidObservationTarget(category, cardTitle) {
  const entry = OBSERVATION_TARGETS[category];
  return Boolean(entry && entry.targets.includes(cardTitle));
}

function baselineKey(uid, year, cardTitle, category) {
  return `${uid}|${year}|${cardTitle}|${category}`;
}

function levelPill(level) {
  if (isBlank(level)) return `<span class="na">${NOT_AVAILABLE}</span>`;
  const key = String(level).slice(-1).toLowerCase();
  return `<span class="level-pill level-${/^[abc]$/.test(key) ? key : "x"}">${escapeHTML(level)}</span>`;
}

function bySubject(a, b) {
  return SUBJECT_ORDER.indexOf(a.subject) - SUBJECT_ORDER.indexOf(b.subject);
}

function emptyYearMessage() {
  return `<div class="year-empty" role="status">${NO_YEAR_RECORDS}</div>`;
}

/* ---- Topbar Status & Profile Menu ---- */
function updateNetworkStatus() {
  if (window.SparklOffline && typeof window.SparklOffline.updateSyncUI === "function") {
    window.SparklOffline.updateSyncUI();
    return;
  }
  const isOnline = navigator.onLine !== false;
  document.querySelectorAll(".js-net-status").forEach(el => {
    el.classList.toggle("is-online", isOnline);
    el.classList.toggle("is-offline", !isOnline);
    const label = el.querySelector(".js-net-text");
    if (label) label.textContent = isOnline ? "Online" : "Offline";
    el.setAttribute("title", isOnline ? "Connected — online" : "Offline — reconnect to sync changes");
  });
}

function closeAllProfileMenus() {
  [
    ["studentProfileTrigger", "studentProfileMenu"],
    ["eduProfileTrigger", "eduProfileMenu"]
  ].forEach(([btnId, menuId]) => {
    const btn = document.getElementById(btnId);
    const menu = document.getElementById(menuId);
    if (btn) btn.setAttribute("aria-expanded", "false");
    if (menu) menu.hidden = true;
  });
}

function toggleProfileMenu(btnId, menuId) {
  const btn = document.getElementById(btnId);
  const menu = document.getElementById(menuId);
  if (!btn || !menu) return;
  const shouldOpen = menu.hidden;
  closeAllProfileMenus();
  if (shouldOpen) {
    menu.hidden = false;
    btn.setAttribute("aria-expanded", "true");
  }
}

window.closeAllProfileMenus = closeAllProfileMenus;
window.toggleProfileMenu = toggleProfileMenu;

function updateStudentTopbarUser() {
  const session = currentAuthProfile;
  const displayName = session ? formatDisplayName(session.name) : "Student Portal";
  const roleLabel = session ? (session.role || "Educator") : "Educator";

  const nameEl = document.getElementById("studentPortalUserName");
  const roleEl = document.getElementById("studentPortalUserRole");
  const chipEl = document.getElementById("studentPortalChip");
  const menuName = document.getElementById("studentMenuName");
  const menuEmail = document.getElementById("studentMenuEmail");
  const menuCentre = document.getElementById("studentMenuCentre");

  if (nameEl) nameEl.textContent = displayName;
  if (roleEl) roleEl.textContent = roleLabel;
  if (chipEl) {
    chipEl.textContent = session ? initials(displayName) : "SP";
    chipEl.setAttribute("aria-label", session ? `Signed in as ${displayName}` : "Student portal");
  }
  if (menuName) menuName.textContent = session ? `${displayName} · ${roleLabel}` : "Educator";
  if (menuEmail) menuEmail.textContent = session && session.email ? session.email : "";
  if (menuCentre) menuCentre.textContent = session && session.centre ? session.centre : "";
  updateNetworkStatus();
}

/* ---- Live Data Loading & Audit Log ---- */
async function reloadStudentPortalData() {
  if (!isStudentPortalSignedIn()) return;
  if (studentDataLoading) return;
  studentDataLoading = true;

  const userEmail = currentAuthProfile && currentAuthProfile.email;
  const loadFromSnapshot = () => {
    const snap = window.SparklOffline ? window.SparklOffline.loadSnapshot(userEmail) : null;
    if (!snap) return false;
    students = snap.students || [];
    appData = snap.appData || appData;
    changeHistory = snap.changeHistory || [];
    transferRequests = snap.transferRequests || [];
    studentDataLoaded = true;
    return true;
  };

  try {
    if (navigator.onLine === false || !window.SparklAPI) throw new Error("offline");
    const live = window.SparklOffline ? await window.SparklOffline.hasLiveSession() : true;
    if (!live && loadFromSnapshot()) {
      // Signed in offline while browser reports online — keep cached snapshot
    } else if (window.SparklOffline && window.SparklOffline.getPendingCount() > 0 && loadFromSnapshot()) {
      // Keep unsynced local edits visible until flushQueue() finishes pushing them
    } else {
      const res = await window.SparklAPI.loadStudentPortalData();
      students = res.students;
      appData = res.appData;
      changeHistory = res.changeHistory;
      transferRequests = res.transferRequests;
      studentDataLoaded = true;
      persistOfflineSnapshot();
    }
  } catch (err) {
    const loadedOffline = loadFromSnapshot();
    if (!loadedOffline && navigator.onLine !== false && window.SparklAPI) {
      showToast(err && err.message ? err.message : "Could not load student data from server.", true);
    } else if (loadedOffline && navigator.onLine === false) {
      showToast("Offline mode — showing last synced data.");
    }
  } finally {
    studentDataLoading = false;
    if (profileState.dbId) {
      const updated = students.find(s => s.dbId === profileState.dbId);
      if (updated) profileState.uid = updated.uid;
    }
    if (typeof window.syncEducatorTransfers === "function") {
      window.syncEducatorTransfers(transferRequests);
    }
    populateCentreFilter();
    filterStudents();
    if (!profileView.hidden && profileState.uid) renderProfile();
    if (studentHistoryView && !studentHistoryView.hidden) renderAllStudentsHistory();
  }
}

async function ensureStudentDataLoaded() {
  if (studentDataLoaded) return;
  await reloadStudentPortalData();
}

async function logChange(student, entry) {
  const actor = entry.actor || getActorLabel();
  const fullEntry = { ...entry, actor };
  const offlineFallback = () => {
    const localItem = {
      id: window.SparklOffline ? window.SparklOffline.makeLocalId("his") : `local-his-${Date.now()}`,
      studentDbId: student ? student.dbId : null,
      studentKey: student ? student.dbId : null,
      uid: student ? student.uid : (entry.uid || ""),
      studentName: student ? student.name : (entry.studentName || ""),
      timestamp: new Date().toISOString(),
      kind: entry.kind || "updated",
      title: entry.title,
      summary: entry.summary || "",
      changes: entry.changes || null,
      transfer: entry.transfer || null,
      note: entry.note || "",
      actor
    };
    changeHistory.unshift(localItem);
    if (window.SparklOffline) {
      window.SparklOffline.enqueue("history-append", {
        studentDbId: student ? student.dbId : null,
        uid: student ? student.uid : (entry.uid || ""),
        name: student ? student.name : (entry.studentName || ""),
        entry: fullEntry
      }, `History: ${entry.title}`);
    }
    persistOfflineSnapshot();
    return localItem;
  };

  if (!window.SparklAPI || navigator.onLine === false) return offlineFallback();
  try {
    const saved = await window.SparklAPI.appendHistory(student, fullEntry);
    changeHistory.unshift(saved);
    persistOfflineSnapshot();
    return saved;
  } catch (err) {
    if (window.SparklOffline && window.SparklOffline.isNetworkError(err)) return offlineFallback();
    console.warn("Could not write audit log:", err);
    return null;
  }
}

function getPendingTransferForStudent(student) {
  if (!student) return null;
  return transferRequests.find(r => r.studentKey === student.dbId && r.status === "pending") || null;
}

window.reloadStudentPortalData = reloadStudentPortalData;
window.logStudentChange = logChange;
window.getPendingTransferForStudent = getPendingTransferForStudent;

/* ---- DOM References ---- */
const searchInput = document.getElementById("searchInput");
const clearSearch = document.getElementById("clearSearch");
const centreFilter = document.getElementById("centreFilter");
const resetFiltersButton = document.getElementById("resetFilters");
const showAllButton = document.getElementById("showAll");
const studentRows = document.getElementById("studentRows");
const tableWrap = document.getElementById("tableWrap");
const emptyState = document.getElementById("emptyState");
const studentCount = document.getElementById("studentCount");
const countCaption = document.getElementById("countCaption");
const recordLabel = document.getElementById("recordLabel");
const footerCount = document.getElementById("footerCount");

const directoryView = document.getElementById("directoryView");
const profileView = document.getElementById("profileView");
const profileHeader = document.getElementById("profileHeader");
const profilePanel = document.getElementById("profilePanel");

const homeView = document.getElementById("homeView");
const placeholderView = document.getElementById("placeholderView");
const studentLoginView = document.getElementById("studentLoginView");
const resetPasswordView = document.getElementById("resetPasswordView");
const studentHistoryView = document.getElementById("studentHistoryView");
const navStudentDir = document.getElementById("navStudentDir");
const navStudentHistory = document.getElementById("navStudentHistory");
const appShell = document.querySelector(".app-shell");
const PLACEHOLDERS = { donor: "Donor Portal" };
let directoryScroll = 0;

/* ---- Directory ---- */
function renderStudents(records) {
  studentRows.innerHTML = records.map(student => `
    <tr class="student-row" tabindex="0" data-uid="${escapeHTML(student.uid)}" aria-label="Open profile for ${escapeHTML(student.name)}">
      <td>
        <div class="student-cell">
          <span class="avatar" aria-hidden="true">${studentAvatarHTML(student)}</span>
          <a class="student-name student-link" href="#/student/${encodeURIComponent(student.uid)}">${escapeHTML(student.name)}</a>
        </div>
      </td>
      <td><span class="uid-pill">${escapeHTML(student.uid)}</span></td>
      <td><span class="centre-text">${escapeHTML(student.centre)}</span></td>
      <td>${escapeHTML(student.motherTongue || NOT_AVAILABLE)}</td>
      <td><span class="grade-pill">${escapeHTML(student.schoolGrade || NOT_AVAILABLE)}</span></td>
    </tr>`).join("");

  const matchingCount = records.length;
  studentCount.textContent = matchingCount;
  countCaption.textContent = matchingCount === 1 ? "Matching student record" : "Matching student records";
  recordLabel.textContent = `${matchingCount} ${matchingCount === 1 ? "record" : "records"}`;
  footerCount.textContent = `Showing ${matchingCount} matching of ${students.length} students`;

  tableWrap.hidden = matchingCount === 0;
  emptyState.hidden = matchingCount > 0;
  hydrateStudentAvatars(studentRows);
}

function filterStudents() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const selectedCentre = centreFilter.value;
  clearSearch.hidden = query.length === 0;

  const matches = students.filter(student => {
    const matchesQuery = !query ||
      student.name.toLocaleLowerCase().includes(query) ||
      student.uid.toLocaleLowerCase().includes(query);
    const matchesCentre = !selectedCentre || student.centre === selectedCentre;
    return matchesQuery && matchesCentre;
  });

  renderStudents(matches);
}

function populateCentreFilter() {
  const current = centreFilter.value;
  const centres = [...new Set([...CENTRE_NAMES, ...students.map(s => s.centre).filter(Boolean)])].sort();
  centreFilter.innerHTML = '<option value="">All Centres</option>' +
    centres.map(c => `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join("");
  if (centres.includes(current)) centreFilter.value = current;
}

/* ---- Record Selectors ---- */
function getObservationsForCriterion(uid, year, cardTitle, category) {
  return appData.observations
    .filter(o =>
      o.uid === uid &&
      (!year || (o.year || academicYearFromDate(o.date)) === year) &&
      o.cardTitle === cardTitle &&
      o.category === category
    )
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
}

function getBaselineFeedback(uid, year, cardTitle, category) {
  const key = baselineKey(uid, year, cardTitle, category);
  if (appData.feedbackOverrides && Object.prototype.hasOwnProperty.call(appData.feedbackOverrides, key)) {
    const val = appData.feedbackOverrides[key];
    return { text: val ? String(val) : null, isEdited: true };
  }
  return { text: null, isEdited: false };
}

function getAttendanceEntriesForMonth(uid, year, month) {
  const index = MONTH_ORDER.indexOf(month);
  if (index < 0) return [];
  const key = monthKey(year, index);
  return appData.attendance
    .filter(r => r.uid === uid && r.date.startsWith(`${key}-`))
    .sort((a, b) => a.date.localeCompare(b.date));
}

function buildMonthlyAttendance(uid, years) {
  const rows = [];
  years.forEach(year => {
    MONTH_ORDER.forEach((month, i) => {
      const key = monthKey(year, i);
      const list = appData.attendance.filter(r => r.uid === uid && r.date.startsWith(`${key}-`));
      if (!list.length) {
        rows.push({ year, month, conducted: null, attended: null, percentage: null });
      } else {
        const attended = list.filter(r => r.status === "Present").length;
        const conducted = list.length;
        rows.push({ year, month, conducted, attended, percentage: Math.round((attended / conducted) * 1000) / 10 });
      }
    });
  });
  return rows;
}

function getJourneyEntriesForStudent(uid, year, order = profileState.journeyOrder || "newest") {
  return appData.journeyEntries
    .filter(e => e.uid === uid && (!year || e.year === year))
    .sort((a, b) => {
      const cmp = a.date.localeCompare(b.date) || a.id.localeCompare(b.id);
      return order === "oldest" ? cmp : -cmp;
    });
}

function getAllKnownYears() {
  const years = new Set(ACADEMIC_YEARS);
  appData.learningLevels.forEach(r => years.add(r.year));
  appData.assessments.forEach(r => years.add(r.year));
  appData.attendance.forEach(r => years.add(academicYearFromDate(r.date)));
  appData.observations.forEach(r => years.add(r.year || academicYearFromDate(r.date)));
  appData.journeyEntries.forEach(r => years.add(r.year));
  Object.keys(appData.feedbackOverrides || {}).forEach(key => {
    const year = key.split("|")[1];
    if (isValidAcademicYear(year)) years.add(year);
  });
  return [...years].sort();
}

function getStudentRecords(uid) {
  const myClass = appData.learningLevels.filter(r => r.uid === uid);
  const assessments = appData.assessments.filter(r => r.uid === uid);
  const attEntries = appData.attendance.filter(r => r.uid === uid);
  const observations = appData.observations.filter(r => r.uid === uid);
  const journey = appData.journeyEntries.filter(r => r.uid === uid);
  const yearSet = new Set(ACADEMIC_YEARS);
  myClass.forEach(r => yearSet.add(r.year));
  assessments.forEach(r => yearSet.add(r.year));
  attEntries.forEach(r => yearSet.add(academicYearFromDate(r.date)));
  observations.forEach(r => yearSet.add(r.year || academicYearFromDate(r.date)));
  journey.forEach(r => yearSet.add(r.year));
  Object.keys(appData.feedbackOverrides || {}).forEach(key => {
    const parts = key.split("|");
    if (parts[0] === uid && isValidAcademicYear(parts[1])) yearSet.add(parts[1]);
  });
  const years = [...yearSet].sort();
  return {
    myClass,
    assessments,
    attendance: buildMonthlyAttendance(uid, years),
    attendanceEntries: attEntries,
    observations,
    journey,
    years
  };
}

function summarizeAttendance(rows) {
  const usable = rows.filter(r => !isBlank(r.conducted) && !isBlank(r.attended));
  const conducted = usable.reduce((sum, r) => sum + Number(r.conducted), 0);
  const attended = usable.reduce((sum, r) => sum + Number(r.attended), 0);
  const percentage = conducted > 0 ? (attended / conducted * 100).toFixed(2) : null;
  return { conducted, attended, percentage };
}

/* ---- Section Renderers ---- */
function addButtonHTML(action, label) {
  return `<button type="button" class="crud-add-btn" data-action="${escapeHTML(action)}">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
    <span>${escapeHTML(label)}</span>
  </button>`;
}

function rowActionsHTML(entity, id, itemLabel) {
  const safeId = escapeHTML(id);
  const safeLabel = escapeHTML(itemLabel);
  return `<div class="action-group">
    <button type="button" class="row-action row-action-view" data-action="view-${entity}" data-id="${safeId}" aria-label="View ${safeLabel}">View</button>
    <button type="button" class="row-action row-action-edit" data-action="edit-${entity}" data-id="${safeId}" aria-label="Edit ${safeLabel}">Edit</button>
    <button type="button" class="row-action row-action-delete" data-action="delete-${entity}" data-id="${safeId}" aria-label="Delete ${safeLabel}">Delete</button>
  </div>`;
}

function renderPersonal(student) {
  const fields = [
    ["Student UID", student.uid],
    ["Student Name", student.name],
    ["Date of Birth", isBlank(student.dateOfBirth) ? null : formatDate(student.dateOfBirth)],
    ["Gender", student.gender],
    ["Centre", student.centre],
    ["Mother Tongue", student.motherTongue],
    ["School Name", student.schoolName],
    ["School Grade", student.schoolGrade],
    ["Medium", student.medium],
    ["Enrolment Month", isBlank(student.enrolmentMonth) ? null : formatMonthYear(student.enrolmentMonth)],
    ["Exit Month", isBlank(student.exitMonth) ? null : formatMonthYear(student.exitMonth)]
  ];
  return `
    <div class="panel-card">
      <div class="panel-header-row">
        <h3 class="panel-title">Profile</h3>
        <button type="button" class="row-action row-action-edit" data-profile-action="edit-profile">Edit Profile</button>
      </div>
      <dl class="field-grid">
        ${fields.map(([label, value]) => `<div class="field"><dt>${label}</dt><dd>${valueOrNA(value)}</dd></div>`).join("")}
        <div class="field field-full">
          <dt>Family Background</dt>
          <dd>${valueOrNA(student.familyBackground)}</dd>
        </div>
      </dl>
      <p class="scale-note">School Grade is the student's class at school. Use <strong>Change Centre</strong> above to request a centre transfer for NGO Head approval.</p>
    </div>`;
}

function renderHistoryItemsHTML(items, showStudentLink = false) {
  return `
    <ul class="change-history-list" aria-label="Change history timeline">
      ${items.map(item => {
        const current = students.find(st => st.dbId === item.studentKey);
        const linkUid = current ? current.uid : item.uid;
        const displayName = current ? current.name : (item.studentName || item.uid);

        let statusBadge = "";
        if (item.kind === "transfer-requested") statusBadge = `<span class="status in-progress">Pending</span>`;
        else if (item.kind === "transfer-approved") statusBadge = `<span class="status present">Approved</span>`;
        else if (item.kind === "transfer-rejected") statusBadge = `<span class="status absent">Rejected</span>`;

        const studentLine = showStudentLink ? `
          <div class="history-student-row">
            <a class="history-student-link" href="#/student/${encodeURIComponent(linkUid)}">${escapeHTML(displayName)}</a>
            <span class="uid-pill">${escapeHTML(linkUid)}</span>
          </div>` : "";

        const transferDatesHTML = item.transfer ? `
          <div class="transfer-dates-grid">
            <div><span>Requested On</span><strong>${escapeHTML(formatDateTime(item.transfer.requestedAt))}</strong></div>
            <div><span>Transfer Date</span><strong>${escapeHTML(formatDate(item.transfer.transferDate))}</strong></div>
            <div><span>${item.kind === "transfer-rejected" ? "Rejected On" : "Accepted On"}</span><strong>${item.transfer.reviewedAt ? escapeHTML(formatDateTime(item.transfer.reviewedAt)) : "Pending"}</strong></div>
          </div>` : "";

        const diffsHTML = Array.isArray(item.changes) && item.changes.length ? `
          <ul class="history-diff-list">
            ${item.changes.map(c => `
              <li><strong>${escapeHTML(c.label)}:</strong>
                <span class="history-diff-old">${escapeHTML(isBlank(c.from) ? NOT_AVAILABLE : c.from)}</span> →
                <span class="history-diff-new">${escapeHTML(isBlank(c.to) ? NOT_AVAILABLE : c.to)}</span>
              </li>`).join("")}
          </ul>` : "";

        return `
          <li class="change-history-item kind-${escapeHTML(item.kind || "updated")}">
            <div class="history-item-head">
              <h4 class="history-item-title">${escapeHTML(item.title)} ${statusBadge}</h4>
              <span class="history-item-time">${escapeHTML(formatDateTime(item.timestamp))}</span>
            </div>
            ${studentLine}
            ${item.summary ? `<p class="history-item-sub">${escapeHTML(item.summary)}</p>` : ""}
            ${transferDatesHTML}
            ${diffsHTML}
            ${item.note ? `<p class="history-item-sub" style="margin-top:6px"><strong>Note:</strong> ${escapeHTML(item.note)}</p>` : ""}
            ${item.actor ? `<p class="history-item-actor">By: ${escapeHTML(item.actor)}</p>` : ""}
          </li>`;
      }).join("")}
    </ul>`;
}

function renderChangeHistory(student) {
  const items = changeHistory
    .filter(item => item.studentKey === student.dbId)
    .sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp)));
  if (!items.length) {
    return `
      <div class="panel-card">
        <h3 class="panel-title">History</h3>
        <div class="year-empty" role="status">No recorded changes yet for ${escapeHTML(student.name)}. All future edits will appear here with date and time.</div>
      </div>`;
  }
  return `
    <div class="panel-card">
      <div class="panel-header-row">
        <h3 class="panel-title">History</h3>
        <span class="feedback-card-count">${items.length} ${items.length === 1 ? "entry" : "entries"}</span>
      </div>
      ${renderHistoryItemsHTML(items, false)}
    </div>`;
}

function renderAllStudentsHistory() {
  const panel = document.getElementById("studentHistoryPanel");
  const countEl = document.getElementById("studentHistoryCount");
  const searchEl = document.getElementById("studentHistorySearch");
  const clearEl = document.getElementById("studentHistoryClear");
  if (!panel) return;
  const query = (searchEl ? searchEl.value : "").trim().toLocaleLowerCase();
  if (clearEl) clearEl.hidden = query.length === 0;

  const sorted = [...changeHistory].sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp)));
  const matches = !query ? sorted : sorted.filter(item => {
    const current = students.find(st => st.dbId === item.studentKey);
    const haystack = [
      current ? current.name : item.studentName,
      current ? current.uid : item.uid,
      item.title, item.summary, item.note, item.actor
    ].filter(Boolean).join(" ").toLocaleLowerCase();
    return haystack.includes(query);
  });

  if (countEl) countEl.textContent = `${matches.length} ${matches.length === 1 ? "entry" : "entries"}`;
  if (!matches.length) {
    panel.innerHTML = `<div class="year-empty" role="status">${query ? "No matching history entries found." : "No changes recorded yet."}</div>`;
    return;
  }
  panel.innerHTML = renderHistoryItemsHTML(matches, true);
}

function renderYearSummary(rows) {
  const total = summarizeAttendance(rows);
  return `
    <div class="year-summary">
      <p class="year-summary-main">Overall Yearly Attendance: <strong>${total.percentage === null ? NOT_AVAILABLE : `${total.percentage}%`}</strong></p>
      <dl class="year-summary-totals">
        <div><dt>Total sessions conducted</dt><dd>${total.conducted}</dd></div>
        <div><dt>Total sessions attended</dt><dd>${total.attended}</dd></div>
      </dl>
    </div>`;
}

function renderMonthDetail(uid, year, month) {
  const index = MONTH_ORDER.indexOf(month);
  const key = monthKey(year, index);
  const calendarYear = Number(key.slice(0, 4));
  const entries = getAttendanceEntriesForMonth(uid, year, month);
  const attended = entries.filter(e => e.status === "Present").length;
  const pct = entries.length ? Math.round((attended / entries.length) * 1000) / 10 : null;
  const body = !entries.length
    ? `<div class="year-empty" role="status">No attendance records for ${escapeHTML(month)} ${calendarYear}.</div>`
    : `<p class="month-total">Present ${attended} of ${entries.length} recorded sessions (${pct}%)</p>
      <div class="table-scroll">
        <table class="data-table date-table">
          <thead><tr><th scope="col">Date</th><th scope="col">Day</th><th scope="col">Attendance</th><th scope="col" class="actions-col">Actions</th></tr></thead>
          <tbody>${entries.map(e => {
            const day = Number(e.date.slice(8, 10));
            const weekday = new Date(calendarYear, index, day).toLocaleDateString("en-GB", { weekday: "long" });
            const displayDate = `${String(day).padStart(2, "0")} ${month.slice(0, 3)} ${calendarYear}`;
            const isPresent = e.status === "Present";
            const safeId = escapeHTML(e.id);
            const safeLabel = escapeHTML(`${displayDate} attendance`);
            return `<tr>
              <td>${escapeHTML(displayDate)}</td>
              <td>${escapeHTML(weekday)}</td>
              <td><span class="status ${isPresent ? "present" : "absent"}">${isPresent ? "Present" : "Absent"}</span></td>
              <td class="actions-col">
                <div class="action-group">
                  <button type="button" class="row-action row-action-edit" data-action="edit-attendance" data-id="${safeId}" aria-label="Edit ${safeLabel}">Edit</button>
                  <button type="button" class="row-action row-action-delete" data-action="delete-attendance" data-id="${safeId}" aria-label="Delete ${safeLabel}">Delete</button>
                </div>
              </td>
            </tr>`;
          }).join("")}</tbody>
        </table>
      </div>`;
  return `
    <div class="month-toolbar">
      <button type="button" class="back-button" data-month-back>← Back to monthly view</button>
    </div>
    <h4 class="month-title" tabindex="-1">${escapeHTML(month)} ${calendarYear} – Attendance Details</h4>
    ${body}`;
}

function renderAttendance(records, year) {
  const rows = year
    ? records.attendance
        .filter(r => r.year === year)
        .sort((a, b) => ACADEMIC_MONTH_ORDER.indexOf(a.month) - ACADEMIC_MONTH_ORDER.indexOf(b.month))
    : [];
  return `
    <div class="panel-card">
      <div class="panel-header-row">
        <h3 class="panel-title">Attendance ${year ? `<span class="year-badge">${escapeHTML(year)}</span>` : ""}</h3>
        ${addButtonHTML("add-attendance", "Add Attendance Record")}
      </div>
      ${!rows.length ? emptyYearMessage() : `
      ${renderYearSummary(rows)}
      ${profileState.month ? renderMonthDetail(profileState.uid, year, profileState.month) : `
      <p class="month-hint">Select a month to view, edit or delete date-wise records.</p>
      <div class="table-scroll">
        <table class="data-table">
          <thead><tr><th scope="col">Month</th><th scope="col" class="num">Sessions conducted</th><th scope="col" class="num">Sessions attended</th><th scope="col">Attendance %</th></tr></thead>
          <tbody>
            ${rows.map(r => {
              const pct = isBlank(r.percentage) ? null : Number(r.percentage);
              return `<tr>
                <td><button type="button" class="month-button" data-month="${escapeHTML(r.month)}">${escapeHTML(r.month)} <span aria-hidden="true">›</span></button></td>
                <td class="num">${valueOrNA(r.conducted)}</td>
                <td class="num">${valueOrNA(r.attended)}</td>
                <td>${pct === null || isNaN(pct) ? `<span class="na">${NOT_AVAILABLE}</span>` :
                  `<div class="pct-cell"><span class="pct-bar" aria-hidden="true"><span style="width:${Math.max(0, Math.min(100, pct))}%"></span></span><span class="pct-text">${pct}%</span></div>`}</td>
              </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>
      <p class="scale-note">Formula: (Sessions Attended / Sessions Conducted) × 100. Academic year runs June to May.</p>`}`}
    </div>`;
}

function renderResults(records, year) {
  const rows = year ? records.assessments.filter(r => r.year === year) : [];
  const subjects = [...new Set(rows.map(r => r.subject))].sort((a, b) => SUBJECT_ORDER.indexOf(a) - SUBJECT_ORDER.indexOf(b));
  const toolbar = `
    <div class="section-toolbar">
      <div class="section-toolbar-copy">
        <h3>Periodic Assessments ${year ? `<span class="year-badge">${escapeHTML(year)}</span>` : ""}</h3>
        <p>Add, view, edit or delete subject-wise periodic assessment records.</p>
      </div>
      ${addButtonHTML("add-assessment", "Add Assessment")}
    </div>`;
  if (!rows.length) return `${toolbar}${emptyYearMessage()}`;
  return `
    ${toolbar}
    <div class="subject-stack">
      ${subjects.map(subject => `
        <div class="panel-card">
          <h3 class="panel-title">${escapeHTML(subject)} <span class="year-badge">${escapeHTML(year)}</span></h3>
          <div class="table-scroll">
            <table class="data-table remarks-table">
              <thead><tr><th scope="col">Test</th><th scope="col">Recorded level</th><th scope="col">Educator remarks</th><th scope="col" class="actions-col">Actions</th></tr></thead>
              <tbody>
                ${rows.filter(r => r.subject === subject).sort((a, b) => a.test - b.test).map(r => `
                  <tr>
                    <td>Test ${valueOrNA(r.test)}</td>
                    <td>${levelPill(r.level)}</td>
                    <td class="remarks">${valueOrNA(r.remarks)}</td>
                    <td class="actions-col">${rowActionsHTML("assessment", r.id, `${r.subject} Test ${r.test} (${r.year})`)}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>`).join("")}
    </div>`;
}

function renderMyClass(records, year) {
  const rows = year ? records.myClass.filter(r => r.year === year).sort(bySubject) : [];
  return `
    <div class="panel-card">
      <div class="panel-header-row">
        <h3 class="panel-title">My Class ${year ? `<span class="year-badge">${escapeHTML(year)}</span>` : ""}</h3>
        ${addButtonHTML("add-level", "Add Learning Level")}
      </div>
      ${!rows.length ? emptyYearMessage() : `
      <div class="table-scroll">
        <table class="data-table">
          <thead><tr><th scope="col">Subject</th><th scope="col">Starting level</th><th scope="col">Ending level</th><th scope="col" class="actions-col">Actions</th></tr></thead>
          <tbody>
            ${rows.map(r => `<tr>
              <td><strong>${valueOrNA(r.subject)}</strong></td>
              <td>${levelPill(r.start)}</td>
              <td>${levelPill(r.end)}</td>
              <td class="actions-col">${rowActionsHTML("level", r.id, `${r.subject} learning level (${r.year})`)}</td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>`}
    </div>`;
}

function groupJourneyByMonth(entries) {
  const groups = [];
  const map = new Map();
  entries.forEach(entry => {
    const ym = String(entry.date || "").slice(0, 7);
    if (!map.has(ym)) {
      const group = { key: ym, label: formatMonthYear(ym) || ym, items: [] };
      map.set(ym, group);
      groups.push(group);
    }
    map.get(ym).items.push(entry);
  });
  return groups;
}

function renderJourney(records, year) {
  const order = profileState.journeyOrder === "oldest" ? "oldest" : "newest";
  const entries = getJourneyEntriesForStudent(profileState.uid, year, order);
  const groups = groupJourneyByMonth(entries);

  const cls = year ? records.myClass.filter(r => r.year === year).sort(bySubject) : [];
  const tests = year ? records.assessments.filter(r => r.year === year) : [];
  const att = year ? records.attendance.filter(r => r.year === year && !isBlank(r.conducted) && !isBlank(r.attended)) : [];
  const attSummary = summarizeAttendance(att);
  const hasHistory = cls.length || tests.length || att.length;

  const historyHTML = !year
    ? `<div class="year-empty" role="status">Select an academic year to view the student's history.</div>`
    : !hasHistory
      ? `<div class="year-empty" role="status">No student history records are available for ${escapeHTML(year)}.</div>`
      : `<div class="panel-card journey-history-card">
          <div class="panel-header-row">
            <h3 class="panel-title">Student History <span class="year-badge">${escapeHTML(year)}</span></h3>
          </div>
          <h4 class="mini-heading">Learning Levels (Starting → Ending)</h4>
          ${cls.length ? `<div class="table-scroll"><table class="data-table">
            <thead><tr><th scope="col">Subject</th><th scope="col">Starting level</th><th scope="col">Ending level</th></tr></thead>
            <tbody>${cls.map(r => `<tr><td><strong>${valueOrNA(r.subject)}</strong></td><td>${levelPill(r.start)}</td><td>${levelPill(r.end)}</td></tr>`).join("")}</tbody>
          </table></div>` : `<p class="na-line">${NO_YEAR_RECORDS}</p>`}
          <h4 class="mini-heading">Academic Year Summary</h4>
          <ul class="history-list">
            <li><span>Periodic assessment records</span><strong>${tests.length}</strong></li>
            <li><span>Attendance months recorded</span><strong>${att.length}</strong></li>
            <li><span>Sessions attended / conducted</span><strong>${attSummary.attended} / ${attSummary.conducted}</strong></li>
            <li><span>Attendance percentage</span><strong>${attSummary.percentage === null ? NOT_AVAILABLE : `${attSummary.percentage}%`}</strong></li>
          </ul>
          <div class="journey-snapshot-links">
            <button type="button" class="link-button" data-goto="myclass" data-year="${escapeHTML(year)}">View learning levels</button>
            <button type="button" class="link-button" data-goto="results" data-year="${escapeHTML(year)}">View assessments</button>
            <button type="button" class="link-button" data-goto="attendance" data-year="${escapeHTML(year)}">View attendance</button>
          </div>
        </div>`;

  let staggerIndex = 0;
  const galleryHTML = !entries.length
    ? `<div class="year-empty" role="status">No photos or videos recorded for ${year ? escapeHTML(year) : "this academic year"} yet. Click <strong>+ Add Journey Entry</strong> to add a memory.</div>`
    : `<div class="photos-months" aria-label="Chronological photo and video gallery">
        ${groups.map(group => `
          <div class="photos-month-group">
            <div class="photos-month-head">
              <h4 class="photos-month-title">${escapeHTML(group.label)}</h4>
              <span class="photos-month-count">${group.items.length} ${group.items.length === 1 ? "item" : "items"}</span>
            </div>
            <div class="photos-grid">
              ${group.items.map(e => {
                const idx = Math.min(staggerIndex++, 16);
                const isVideo = e.mediaType === "video";
                const safeId = escapeHTML(e.id);
                const safeCaption = escapeHTML(e.caption);
                const safeDate = escapeHTML(formatDate(e.date));
                return `
                  <article class="photo-tile${isVideo ? " is-video" : ""}" style="--i:${idx}">
                    <button type="button" class="photo-tile-open" data-action="view-journey" data-id="${safeId}" aria-label="Open ${isVideo ? "video" : "photo"} from ${safeDate}: ${safeCaption}">
                      <div class="photo-tile-media" data-media-slot="${safeId}">
                        <div class="photo-skeleton" aria-hidden="true"></div>
                      </div>
                      ${isVideo ? `<span class="photo-play-badge" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M4 2.5l9 5.5-9 5.5z"/></svg> Video</span>` : ""}
                      <div class="photo-tile-overlay">
                        <span class="photo-tile-date">${safeDate}</span>
                        <span class="photo-tile-caption">${safeCaption}</span>
                      </div>
                    </button>
                  </article>`;
              }).join("")}
            </div>
          </div>`).join("")}
      </div>`;

  return `
    <section class="journey-year-history">${historyHTML}</section>
    <section class="journey-media-section" aria-labelledby="journeyMediaHeading">
      <div class="journey-toolbar">
        <div class="section-toolbar-copy">
          <h3 id="journeyMediaHeading">Photos &amp; Videos ${year ? `<span class="year-badge">${escapeHTML(year)}</span>` : ""}</h3>
          <p>${entries.length} ${entries.length === 1 ? "entry" : "entries"} grouped chronologically by month.</p>
        </div>
        <div class="journey-controls-right">
          ${entries.length > 1 ? `
            <div class="journey-sort-toggle" role="group" aria-label="Sort timeline order">
              <button type="button" class="journey-sort-btn${order === "newest" ? " active" : ""}" data-journey-sort="newest" aria-pressed="${order === "newest"}">Newest</button>
              <button type="button" class="journey-sort-btn${order === "oldest" ? " active" : ""}" data-journey-sort="oldest" aria-pressed="${order === "oldest"}">Oldest</button>
            </div>` : ""}
          ${addButtonHTML("add-journey", "Add Journey Entry")}
        </div>
      </div>
      ${galleryHTML}
      <p class="scale-note">Click any photo or video to open full screen with Next / Previous navigation, Edit, and Delete. Stored securely in the cloud.</p>
    </section>`;
}

async function resolveSignedUrl(storagePath) {
  if (!storagePath) return null;
  if (String(storagePath).startsWith("offline:") && window.SparklOffline) {
    return window.SparklOffline.getOfflinePreviewUrl(storagePath.slice("offline:".length));
  }
  if (!window.SparklAPI) return null;
  const cached = signedUrlCache.get(storagePath);
  if (cached && cached.expiresAt > Date.now()) return cached.url;
  const url = await window.SparklAPI.getJourneySignedUrl(storagePath, 3600);
  signedUrlCache.set(storagePath, { url, expiresAt: Date.now() + 50 * 60 * 1000 });
  return url;
}

function hydrateJourneyMedia(uid, year) {
  const token = ++journeyRenderToken;
  const entries = getJourneyEntriesForStudent(uid, year);
  if (!entries.length) return;
  entries.forEach(e => {
    resolveSignedUrl(e.storagePath).then(url => {
      if (token !== journeyRenderToken || profileState.uid !== uid || profileState.section !== "history") return;
      const slot = profilePanel.querySelector(`[data-media-slot="${e.id}"]`);
      if (!slot) return;
      if (!url) {
        slot.innerHTML = `<div class="journey-media-fallback">Missing file</div>`;
        return;
      }
      if (e.mediaType === "video") {
        slot.innerHTML = `<video class="photo-tile-video" src="${escapeHTML(url)}" muted playsinline preload="metadata" aria-hidden="true"></video>`;
        const vid = slot.querySelector("video");
        if (vid) {
          vid.addEventListener("loadeddata", () => vid.classList.add("is-loaded"), { once: true });
          setTimeout(() => vid.classList.add("is-loaded"), 220);
        }
      } else {
        slot.innerHTML = `<img class="photo-tile-img" src="${escapeHTML(url)}" alt="${escapeHTML(e.caption)}" loading="lazy">`;
        const img = slot.querySelector("img");
        if (img) {
          if (img.complete) img.classList.add("is-loaded");
          else img.addEventListener("load", () => img.classList.add("is-loaded"), { once: true });
        }
      }
    }).catch(() => {
      if (token !== journeyRenderToken) return;
      const slot = profilePanel.querySelector(`[data-media-slot="${e.id}"]`);
      if (slot) slot.innerHTML = `<div class="journey-media-fallback">Load error</div>`;
    });
  });
}

function renderFeedback(uid, year) {
  const targetYear = year || ACADEMIC_YEARS[ACADEMIC_YEARS.length - 1];
  const validCard = getCardDefinition(profileState.feedbackCard) ? profileState.feedbackCard : FEEDBACK_CARDS[0].title;
  profileState.feedbackCard = validCard;
  const activeIndex = FEEDBACK_CARDS.findIndex(c => c.title === validCard);
  const card = FEEDBACK_CARDS[activeIndex];
  const criteria = Object.keys(card.categories);
  const recordedCount = criteria.filter(cat => {
    const base = getBaselineFeedback(uid, targetYear, card.title, cat);
    const obs = getObservationsForCriterion(uid, targetYear, card.title, cat);
    return Boolean(base.text || obs.length);
  }).length;
  const safeCardTitle = escapeHTML(card.title);
  const safeTargetYear = escapeHTML(targetYear);

  return `
    <div class="section-toolbar">
      <div class="section-toolbar-copy">
        <h3>Educator Feedback <span class="year-badge">${safeTargetYear}</span></h3>
        <p>Select a section below to view or update feedback for academic year ${safeTargetYear}.</p>
      </div>
    </div>
    <div class="feedback-section-bar">
      <span class="year-bar-label">Feedback section</span>
      <div class="year-tabs" role="tablist" aria-label="Select feedback section">
        ${FEEDBACK_CARDS.map(c => {
          const isActive = c.title === validCard;
          return `<button type="button" role="tab" class="year-tab${isActive ? " active" : ""}" data-feedback-card="${escapeHTML(c.title)}" aria-selected="${isActive}">${escapeHTML(c.title)}</button>`;
        }).join("")}
      </div>
    </div>
    <section class="panel-card feedback-card feedback-single-card feedback-card-accent-${activeIndex}" role="tabpanel" aria-label="${safeCardTitle}">
      <div class="feedback-card-head">
        <div><h4 class="panel-title">${safeCardTitle} <span class="year-badge">${safeTargetYear}</span></h4></div>
        <div class="feedback-card-meta">
          <span class="feedback-card-count">${recordedCount}/${criteria.length} recorded</span>
        </div>
      </div>
      <div class="feedback-criterion-list">
        ${criteria.map(category => {
          const base = getBaselineFeedback(uid, targetYear, card.title, category);
          const obsList = getObservationsForCriterion(uid, targetYear, card.title, category);
          const safeCat = escapeHTML(category);
          const hasAny = Boolean(base.text || obsList.length);
          return `
            <div class="feedback-criterion-row">
              <div class="feedback-criterion-top">
                <h5 class="feedback-criterion-name">${safeCat}</h5>
                <div class="action-group">
                  ${!base.text ? `<button type="button" class="feedback-inline-add" data-action="edit-baseline" data-card="${safeCardTitle}" data-category="${safeCat}" data-year="${safeTargetYear}">+ Summary</button>` : ""}
                  <button type="button" class="feedback-inline-add" data-action="add-observation-criterion" data-card="${safeCardTitle}" data-category="${safeCat}" data-year="${safeTargetYear}">+ Add</button>
                </div>
              </div>
              ${base.text ? `
                <div class="feedback-baseline-box">
                  <div class="feedback-baseline-meta">
                    <span class="feedback-tag">Year Summary</span>
                    <div class="action-group">
                      <button type="button" class="row-action row-action-sm row-action-edit" data-action="edit-baseline" data-card="${safeCardTitle}" data-category="${safeCat}" data-year="${safeTargetYear}">Edit</button>
                      <button type="button" class="row-action row-action-sm row-action-delete" data-action="delete-baseline" data-card="${safeCardTitle}" data-category="${safeCat}" data-year="${safeTargetYear}">Delete</button>
                    </div>
                  </div>
                  <p class="feedback-baseline-text">${escapeHTML(base.text)}</p>
                </div>` : ""}
              ${obsList.length ? `
                <ul class="feedback-obs-items">
                  ${obsList.map(o => `
                    <li class="card-obs-item">
                      <div class="card-obs-head">
                        <span class="card-obs-date">${escapeHTML(formatDate(o.date))}</span>
                        <div class="action-group">
                          <button type="button" class="row-action row-action-sm row-action-edit" data-action="edit-observation" data-id="${escapeHTML(o.id)}">Edit</button>
                          <button type="button" class="row-action row-action-sm row-action-delete" data-action="delete-observation" data-id="${escapeHTML(o.id)}">Delete</button>
                        </div>
                      </div>
                      <p class="card-obs-text">${escapeHTML(o.text)}</p>
                    </li>`).join("")}
                </ul>` : ""}
              ${!hasAny ? `<p class="feedback-empty-line">No feedback recorded for ${safeTargetYear} yet.</p>` : ""}
            </div>`;
        }).join("")}
      </div>
    </section>`;
}

function renderProfileSnapshot(student, records, year) {
  const el = document.getElementById("profileSnapshot");
  const layout = el ? el.closest(".profile-layout") : null;
  const showSnapshot = profileState.section === "personal";
  if (layout) layout.classList.toggle("is-single-col", !showSnapshot);
  if (!el) return;
  el.hidden = !showSnapshot;
  if (!showSnapshot) { el.innerHTML = ""; return; }

  const activeYear = year || ACADEMIC_YEARS[ACADEMIC_YEARS.length - 1];
  const attRows = activeYear ? records.attendance.filter(r => r.year === activeYear) : [];
  const att = summarizeAttendance(attRows);
  const pctNum = att.percentage === null ? 0 : Math.max(0, Math.min(100, Number(att.percentage)));
  const levels = activeYear ? records.myClass.filter(r => r.year === activeYear).sort(bySubject) : [];
  const assessmentCount = activeYear ? records.assessments.filter(r => r.year === activeYear).length : 0;
  const obsCount = activeYear
    ? records.observations.filter(o => (o.year || academicYearFromDate(o.date)) === activeYear).length
    : 0;

  el.innerHTML = `
    <div class="snapshot-card">
      <div class="snapshot-head">
        <span class="snapshot-eyebrow">Snapshot</span>
        ${activeYear ? `<span class="snapshot-year">${escapeHTML(activeYear)}</span>` : ""}
      </div>
      <div class="snapshot-metric">
        <span class="snapshot-label">Attendance</span>
        <strong class="snapshot-value">${att.percentage === null ? "—" : `${att.percentage}%`}</strong>
        <div class="snapshot-bar" aria-hidden="true"><span style="width:${pctNum}%"></span></div>
        <span class="snapshot-sub">${att.conducted > 0 ? `${att.attended} of ${att.conducted} sessions attended` : "No attendance recorded"}</span>
      </div>
      <div class="snapshot-divider"></div>
      <div class="snapshot-block">
        <span class="snapshot-label">Learning Levels</span>
        ${levels.length ? `
          <ul class="snapshot-levels">
            ${levels.map(l => `<li><span>${escapeHTML(l.subject)}</span><span class="snapshot-level-val">${escapeHTML(l.start)} → <strong>${escapeHTML(l.end)}</strong></span></li>`).join("")}
          </ul>` : `<p class="snapshot-empty">No levels recorded for ${escapeHTML(activeYear || "this year")}.</p>`}
      </div>
      <div class="snapshot-divider"></div>
      <div class="snapshot-stats-row">
        <div><span>Assessments</span><strong>${assessmentCount}</strong></div>
        <div><span>Observations</span><strong>${obsCount}</strong></div>
      </div>
      <div class="snapshot-divider"></div>
      <dl class="snapshot-details">
        <div><dt>School</dt><dd>${valueOrNA(student.schoolName)}</dd></div>
        <div><dt>Grade</dt><dd>${valueOrNA(student.schoolGrade)}</dd></div>
        <div><dt>Medium</dt><dd>${valueOrNA(student.medium)}</dd></div>
        <div><dt>Mother Tongue</dt><dd>${valueOrNA(student.motherTongue)}</dd></div>
        <div><dt>Enrolled</dt><dd>${isBlank(student.enrolmentMonth) ? `<span class="na">${NOT_AVAILABLE}</span>` : escapeHTML(formatMonthYear(student.enrolmentMonth))}</dd></div>
      </dl>
    </div>`;
}

function renderProfile() {
  if (profileState.section !== "attendance") profileState.month = null;
  const student = currentStudent();
  if (!student) return;
  const records = getStudentRecords(student.uid);
  const years = records.years;
  if (!years.includes(profileState.year)) profileState.year = years[years.length - 1] || null;
  const section = SECTIONS.find(s => s.id === profileState.section);
  const pendingReq = getPendingTransferForStudent(student);

  profileHeader.innerHTML = `
    <div class="profile-header-left">
      ${studentAvatarHTML(student, "avatar-lg")}
      <div class="profile-id">
        <h1>${escapeHTML(student.name)}</h1>
        <div class="profile-meta">
          <span class="uid-pill">${escapeHTML(student.uid)}</span>
          <span class="profile-meta-sep" aria-hidden="true">·</span>
          <span>${escapeHTML(student.centre)}</span>
          <span class="profile-meta-sep" aria-hidden="true">·</span>
          <span class="grade-pill">${escapeHTML(student.schoolGrade || NOT_AVAILABLE)}</span>
          ${pendingReq ? `<button type="button" class="pending-transfer-pill" data-profile-action="open-history">Transfer pending → ${escapeHTML(pendingReq.toCentre)}</button>` : ""}
        </div>
      </div>
    </div>
    <div class="profile-header-actions">
      <button type="button" class="secondary-button" data-profile-action="change-centre">Change Centre</button>
    </div>`;
    hydrateStudentAvatars(profileHeader);

  document.getElementById("sectionTabs").innerHTML = SECTIONS.map(s => `
    <button type="button" role="tab" class="tab${s.id === profileState.section ? " active" : ""}" data-section="${s.id}" aria-selected="${s.id === profileState.section}">${s.label}</button>`).join("");

  document.getElementById("yearBar").hidden = !section.usesYear;
  document.getElementById("yearTabs").innerHTML = years.map(y => `
    <button type="button" class="year-tab${y === profileState.year ? " active" : ""}" data-year="${escapeHTML(y)}" aria-pressed="${y === profileState.year}">${escapeHTML(y)}</button>`).join("");

  switch (section.id) {
    case "personal":   profilePanel.innerHTML = renderPersonal(student); break;
    case "attendance": profilePanel.innerHTML = renderAttendance(records, profileState.year); break;
    case "results":    profilePanel.innerHTML = renderResults(records, profileState.year); break;
    case "myclass":    profilePanel.innerHTML = renderMyClass(records, profileState.year); break;
    case "feedback":   profilePanel.innerHTML = renderFeedback(student.uid, profileState.year); break;
    case "history":
      profilePanel.innerHTML = renderJourney(records, profileState.year);
      hydrateJourneyMedia(student.uid, profileState.year);
      break;
    case "changelog":  profilePanel.innerHTML = renderChangeHistory(student); break;
  }
  renderProfileSnapshot(student, records, profileState.year);
}

/* ---- Routing & Views ---- */
function setStudentNav(which) {
  if (navStudentDir) {
    navStudentDir.classList.toggle("active", which === "dir");
    if (which === "dir") navStudentDir.setAttribute("aria-current", "page");
    else navStudentDir.removeAttribute("aria-current");
  }
  if (navStudentHistory) {
    navStudentHistory.classList.toggle("active", which === "history");
    if (which === "history") navStudentHistory.setAttribute("aria-current", "page");
    else navStudentHistory.removeAttribute("aria-current");
  }
}

function showOnly(view) {
  [homeView, placeholderView, studentLoginView, resetPasswordView, appShell].forEach(el => {
    if (el) el.hidden = el !== view;
  });
}

function showPortal() {
  showOnly(appShell);
  updateStudentTopbarUser();
}

function showHome() {
  pendingStudentHash = null;
  showOnly(homeView);
  document.title = "Project SparkL";
  window.scrollTo(0, 0);
}

function showPlaceholder(key) {
  showOnly(placeholderView);
  document.getElementById("placeholderTitle").textContent = PLACEHOLDERS[key];
  document.title = `${PLACEHOLDERS[key]} | Project SparkL`;
  window.scrollTo(0, 0);
}

function showStudentLogin(targetHash) {
  pendingStudentHash = targetHash || "#/students";
  showOnly(studentLoginView);
  document.title = "Educator Sign In | Project SparkL";
  const err = document.getElementById("studentLoginError");
  if (err) err.hidden = true;
  const email = document.getElementById("studentLoginEmail");
  if (email) email.focus();
  window.scrollTo(0, 0);
}

function showResetPasswordView() {
  showOnly(resetPasswordView);
  if (typeof window.hideEducatorViews === "function") window.hideEducatorViews();
  document.title = "Set New Password | Project SparkL";
  const err = document.getElementById("resetPasswordError");
  if (err) err.hidden = true;
  const input = document.getElementById("resetNewPassword");
  if (input) input.focus();
  window.scrollTo(0, 0);
}

async function showDirectory() {
  showPortal();
  profileView.hidden = true;
  if (studentHistoryView) studentHistoryView.hidden = true;
  directoryView.hidden = false;
  setStudentNav("dir");
  document.title = "Student Directory | Project SparkL";
  await ensureStudentDataLoaded();
  populateCentreFilter();
  filterStudents();
  window.scrollTo(0, directoryScroll);
}

async function showStudentHistory() {
  showPortal();
  directoryView.hidden = true;
  profileView.hidden = true;
  if (studentHistoryView) studentHistoryView.hidden = false;
  setStudentNav("history");
  document.title = "Change History | Project SparkL";
  await ensureStudentDataLoaded();
  renderAllStudentsHistory();
  window.scrollTo(0, 0);
}

async function showProfile(uid) {
  showPortal();
  directoryView.hidden = true;
  if (studentHistoryView) studentHistoryView.hidden = true;
  profileView.hidden = false;
  setStudentNav("dir");
  await ensureStudentDataLoaded();
  const student = students.find(s => s.uid === uid);
  if (!student) { location.hash = "#/students"; return; }
  if (profileState.dbId !== student.dbId) {
    profileState.dbId = student.dbId;
    profileState.uid = student.uid;
    profileState.section = "personal";
    profileState.year = null;
    profileState.month = null;
    profileState.feedbackCard = FEEDBACK_CARDS[0].title;
  } else {
    profileState.uid = student.uid;
  }
  document.title = `${student.name} | Project SparkL`;
  renderProfile();
  window.scrollTo(0, 0);
}

function route() {
  closeAllProfileMenus();
  if (!appShell.hidden && !directoryView.hidden) directoryScroll = window.scrollY;
  const hash = location.hash || "#/";
  if (hash === "#/reset-password") {
    showResetPasswordView();
    return;
  }
  if (typeof window.handleEducatorRoute === "function" && window.handleEducatorRoute(hash)) {
    if (studentLoginView) studentLoginView.hidden = true;
    return;
  }
  if (typeof window.hideEducatorViews === "function") window.hideEducatorViews();

  const match = /^#\/student\/([^/]+)$/.exec(hash);
  const page = hash.replace(/^#\//, "");

  if (match || page === "students" || page === "student-history") {
    if (!isStudentPortalSignedIn()) {
      showStudentLogin(hash);
      return;
    }
    if (match) showProfile(decodeURIComponent(match[1]));
    else if (page === "student-history") showStudentHistory();
    else showDirectory();
  } else if (Object.prototype.hasOwnProperty.call(PLACEHOLDERS, page)) {
    showPlaceholder(page);
  } else {
    showHome();
  }
}

function openStudent(uid) {
  location.hash = `#/student/${encodeURIComponent(uid)}`;
}

/* ---- Toast & Modal Helpers ---- */
const crudModal = document.getElementById("crudModal");
const crudModalDialog = crudModal ? crudModal.querySelector(".modal-dialog") : null;
const crudModalTitle = document.getElementById("crudModalTitle");
const crudModalBody = document.getElementById("crudModalBody");
const crudModalClose = document.getElementById("crudModalClose");
const toastEl = document.getElementById("toast");

let toastTimer = null;
let lastFocusedElement = null;
let modalState = null;
let isSavingModal = false;

function showToast(message, isError = false, options = null) {
  clearTimeout(toastTimer);
  const opts = (isError && typeof isError === "object") ? isError : (options || {});
  const isErr = typeof isError === "boolean" ? isError : opts.variant === "error";
  const prominent = Boolean(opts.prominent);
  const variant = opts.variant || (isErr ? "error" : "default");
  const duration = Number(opts.duration) || (prominent ? 5500 : 3400);

  toastEl.textContent = message;
  toastEl.className = "toast";
  if (isErr || variant === "error") toastEl.classList.add("toast-error");
  if (variant === "warning") toastEl.classList.add("toast-warning");
  if (variant === "success") toastEl.classList.add("toast-success");
  if (prominent) toastEl.classList.add("toast-prominent");

  toastEl.hidden = false;
  toastTimer = setTimeout(() => { toastEl.hidden = true; }, duration);
}
toastEl.addEventListener("click", () => {
  clearTimeout(toastTimer);
  toastEl.hidden = true;
});

function openModal(title, bodyHTML, state, wide = false) {
  lastFocusedElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  modalState = state || null;
  if (crudModalDialog) crudModalDialog.classList.toggle("modal-wide", Boolean(wide));
  crudModalTitle.textContent = title;
  crudModalBody.innerHTML = bodyHTML;
  crudModal.hidden = false;
  document.body.classList.add("modal-open");
  const focusTarget = crudModalBody.querySelector("input:not([readonly]), select, textarea, button");
  if (focusTarget) focusTarget.focus();
  else crudModalClose.focus();
}

function closeModal() {
  if (activePhotoPreviewUrl) {
    URL.revokeObjectURL(activePhotoPreviewUrl);
    activePhotoPreviewUrl = null;
  }
  if (crudModal.hidden) return;
  crudModal.hidden = true;
  crudModalBody.innerHTML = "";
  modalState = null;
  isSavingModal = false;
  if (crudModalDialog) crudModalDialog.classList.remove("modal-wide");
  document.body.classList.remove("modal-open");
  if (lastFocusedElement && document.contains(lastFocusedElement)) lastFocusedElement.focus();
  lastFocusedElement = null;
}

function showFormError(message) {
  const errEl = crudModalBody.querySelector("#crudFormError");
  if (!errEl) return;
  errEl.textContent = message;
  errEl.hidden = !message;
}

function currentStudent() {
  return students.find(s => s.uid === profileState.uid) || students.find(s => s.dbId === profileState.dbId) || null;
}

function yearSelectHTML(selectedYear) {
  const years = getAllKnownYears();
  const useCustom = selectedYear && !years.includes(selectedYear);
  return `
    <div class="form-group">
      <label for="fieldYear">Academic Year</label>
      <select id="fieldYear" name="year" required>
        ${years.map(y => `<option value="${escapeHTML(y)}"${y === selectedYear ? " selected" : ""}>${escapeHTML(y)}</option>`).join("")}
        <option value="__custom__"${useCustom ? " selected" : ""}>Other academic year…</option>
      </select>
    </div>
    <div class="form-group" id="customYearGroup"${useCustom ? "" : " hidden"}>
      <label for="fieldCustomYear">New Academic Year (YYYY-YY)</label>
      <input id="fieldCustomYear" name="customYear" type="text" placeholder="e.g. 2027-28" value="${useCustom ? escapeHTML(selectedYear) : ""}" maxlength="7" autocomplete="off">
    </div>`;
}

function readYearFromForm(form) {
  return form.elements.year.value === "__custom__" ? form.elements.customYear.value.trim() : form.elements.year.value;
}

function subjectOptionsHTML(selected) {
  return SUBJECT_ORDER.map(s => `<option value="${escapeHTML(s)}"${s === selected ? " selected" : ""}>${escapeHTML(s)}</option>`).join("");
}

function levelOptionsHTML(selected) {
  return LEVEL_OPTIONS.map(l => `<option value="${escapeHTML(l)}"${l === selected ? " selected" : ""}>${escapeHTML(l)}</option>`).join("");
}

function acceptAttrForMediaType(mediaType) {
  return mediaType === "video"
    ? "video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
    : "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp";
}

function nextTestNumber(uid, year, subject) {
  const used = appData.assessments
    .filter(a => a.uid === uid && a.year === year && a.subject === subject)
    .map(a => Number(a.test));
  return used.length ? Math.min(99, Math.max(...used) + 1) : 1;
}

/* ---- CRUD Modal Builders ---- */
function openLevelForm(mode, existing = null) {
  const student = currentStudent();
  if (!student) return;
  const year = existing ? existing.year : (profileState.year || ACADEMIC_YEARS[ACADEMIC_YEARS.length - 1]);
  openModal(
    mode === "edit" ? "Edit Learning Level" : "Add Learning Level",
    `<form class="crud-form" id="crudForm" novalidate>
      <p class="form-hint">Student: <strong>${escapeHTML(student.name)}</strong> (${escapeHTML(student.uid)}).</p>
      <p id="crudFormError" class="form-error" role="alert" hidden></p>
      <div class="form-row">${yearSelectHTML(year)}</div>
      <div class="form-group"><label for="fieldSubject">Subject</label><select id="fieldSubject" name="subject" required>${subjectOptionsHTML(existing ? existing.subject : SUBJECT_ORDER[0])}</select></div>
      <div class="form-row">
        <div class="form-group"><label for="fieldStart">Starting Level</label><select id="fieldStart" name="start" required>${levelOptionsHTML(existing ? existing.start : LEVEL_OPTIONS[0])}</select></div>
        <div class="form-group"><label for="fieldEnd">Ending Level</label><select id="fieldEnd" name="end" required>${levelOptionsHTML(existing ? existing.end : LEVEL_OPTIONS[0])}</select></div>
      </div>
      <div class="modal-actions"><button type="button" class="secondary-button" data-modal-cancel>Cancel</button><button type="submit" class="primary-button">${mode === "edit" ? "Save Changes" : "Add Learning Level"}</button></div>
    </form>`,
    { entity: "level", mode, id: existing ? existing.id : null }
  );
}

function openLevelView(record) {
  const student = currentStudent();
  if (!student || !record) return;
  openModal(
    "Learning Level Details",
    `<dl class="detail-list">
      <div><dt>Student</dt><dd>${escapeHTML(student.name)} (${escapeHTML(student.uid)})</dd></div>
      <div><dt>Academic Year</dt><dd>${escapeHTML(record.year)}</dd></div>
      <div><dt>Subject</dt><dd>${escapeHTML(record.subject)}</dd></div>
      <div><dt>Starting Level</dt><dd>${levelPill(record.start)}</dd></div>
      <div><dt>Ending Level</dt><dd>${levelPill(record.end)}</dd></div>
    </dl>
    <div class="modal-actions">
      <button type="button" class="row-action row-action-edit" data-modal-switch="edit-level" data-id="${escapeHTML(record.id)}">Edit</button>
      <button type="button" class="row-action row-action-delete" data-modal-switch="delete-level" data-id="${escapeHTML(record.id)}">Delete</button>
      <button type="button" class="secondary-button" data-modal-cancel>Close</button>
    </div>`,
    { entity: "level", mode: "view", id: record.id }
  );
}

function openAssessmentForm(mode, existing = null) {
  const student = currentStudent();
  if (!student) return;
  const year = existing ? existing.year : (profileState.year || ACADEMIC_YEARS[ACADEMIC_YEARS.length - 1]);
  const subject = existing ? existing.subject : SUBJECT_ORDER[0];
  const test = existing ? existing.test : nextTestNumber(student.uid, year, subject);
  openModal(
    mode === "edit" ? "Edit Periodic Assessment" : "Add Periodic Assessment",
    `<form class="crud-form" id="crudForm" novalidate>
      <p class="form-hint">Student: <strong>${escapeHTML(student.name)}</strong> (${escapeHTML(student.uid)}).</p>
      <p id="crudFormError" class="form-error" role="alert" hidden></p>
      <div class="form-row">${yearSelectHTML(year)}</div>
      <div class="form-row">
        <div class="form-group"><label for="fieldSubject">Subject</label><select id="fieldSubject" name="subject" required>${subjectOptionsHTML(subject)}</select></div>
        <div class="form-group"><label for="fieldTest">Test Number (1–99)</label><input id="fieldTest" name="test" type="number" min="1" max="99" step="1" required value="${escapeHTML(test)}"></div>
      </div>
      <div class="form-group"><label for="fieldLevel">Recorded Level</label><select id="fieldLevel" name="level" required>${levelOptionsHTML(existing ? existing.level : LEVEL_OPTIONS[0])}</select></div>
      <div class="form-group"><label for="fieldRemarks">Educator Remarks (optional)</label><textarea id="fieldRemarks" name="remarks" maxlength="1000" placeholder="Enter assessment remarks...">${escapeHTML(existing ? existing.remarks : "")}</textarea></div>
      <div class="modal-actions"><button type="button" class="secondary-button" data-modal-cancel>Cancel</button><button type="submit" class="primary-button">${mode === "edit" ? "Save Changes" : "Add Assessment"}</button></div>
    </form>`,
    { entity: "assessment", mode, id: existing ? existing.id : null }
  );
}

function openAssessmentView(record) {
  const student = currentStudent();
  if (!student || !record) return;
  openModal(
    "Periodic Assessment Details",
    `<dl class="detail-list">
      <div><dt>Student</dt><dd>${escapeHTML(student.name)} (${escapeHTML(student.uid)})</dd></div>
      <div><dt>Academic Year</dt><dd>${escapeHTML(record.year)}</dd></div>
      <div><dt>Subject</dt><dd>${escapeHTML(record.subject)}</dd></div>
      <div><dt>Test Number</dt><dd>Test ${escapeHTML(record.test)}</dd></div>
      <div><dt>Recorded Level</dt><dd>${levelPill(record.level)}</dd></div>
      <div><dt>Educator Remarks</dt><dd>${valueOrNA(record.remarks)}</dd></div>
    </dl>
    <div class="modal-actions">
      <button type="button" class="row-action row-action-edit" data-modal-switch="edit-assessment" data-id="${escapeHTML(record.id)}">Edit</button>
      <button type="button" class="row-action row-action-delete" data-modal-switch="delete-assessment" data-id="${escapeHTML(record.id)}">Delete</button>
      <button type="button" class="secondary-button" data-modal-cancel>Close</button>
    </div>`,
    { entity: "assessment", mode: "view", id: record.id }
  );
}

function openObservationForm(mode, existing = null, prefill = null) {
  const student = currentStudent();
  if (!student) return;
  const year = existing ? existing.year : ((prefill && prefill.year) || profileState.year || ACADEMIC_YEARS[ACADEMIC_YEARS.length - 1]);
  const cardTitle = existing ? existing.cardTitle : ((prefill && prefill.cardTitle) || profileState.feedbackCard || FEEDBACK_CARDS[0].title);
  const criteria = getCriteriaForCard(cardTitle);
  const category = existing ? existing.category : ((prefill && prefill.category && criteria.includes(prefill.category)) ? prefill.category : criteria[0]);
  openModal(
    mode === "edit" ? "Edit Educator Observation" : "Add Educator Observation",
    `<form class="crud-form" id="crudForm" novalidate>
      <p class="form-hint">Student: <strong>${escapeHTML(student.name)}</strong> (${escapeHTML(student.uid)}).</p>
      <p id="crudFormError" class="form-error" role="alert" hidden></p>
      <div class="form-row">${yearSelectHTML(year)}</div>
      <div class="form-row">
        <div class="form-group"><label for="fieldObsCard">Area / Subject</label><select id="fieldObsCard" name="cardTitle" required>${FEEDBACK_CARDS.map(c => `<option value="${escapeHTML(c.title)}"${c.title === cardTitle ? " selected" : ""}>${escapeHTML(c.title)}</option>`).join("")}</select></div>
        <div class="form-group"><label for="fieldObsCategory">Criterion</label><select id="fieldObsCategory" name="category" required>${criteria.map(c => `<option value="${escapeHTML(c)}"${c === category ? " selected" : ""}>${escapeHTML(c)}</option>`).join("")}</select></div>
      </div>
      <div class="form-group"><label for="fieldDate">Observation Date</label><input id="fieldDate" name="date" type="date" required value="${escapeHTML(existing ? existing.date : defaultDateForAcademicYear(year))}"></div>
      <div class="form-group"><label for="fieldText">Observation</label><textarea id="fieldText" name="text" required maxlength="2000" placeholder="Write educator observation...">${escapeHTML(existing ? existing.text : "")}</textarea></div>
      <div class="modal-actions"><button type="button" class="secondary-button" data-modal-cancel>Cancel</button><button type="submit" class="primary-button">${mode === "edit" ? "Save Changes" : "Add Observation"}</button></div>
    </form>`,
    { entity: "observation", mode, id: existing ? existing.id : null }
  );
}

function openBaselineEditForm(cardTitle, category, year) {
  const student = currentStudent();
  if (!student || !isValidObservationTarget(category, cardTitle) || !isValidAcademicYear(year)) return;
  const current = getBaselineFeedback(student.uid, year, cardTitle, category);
  openModal(
    current.text ? "Edit Year Summary" : "Add Year Summary",
    `<form class="crud-form" id="crudForm" novalidate>
      <p class="form-hint"><strong>${escapeHTML(student.name)}</strong> · <strong>${escapeHTML(cardTitle)}</strong> → <strong>${escapeHTML(category)}</strong> (${escapeHTML(year)})</p>
      <p id="crudFormError" class="form-error" role="alert" hidden></p>
      <div class="form-group"><label for="fieldBaselineText">Summary Note</label><textarea id="fieldBaselineText" name="text" required maxlength="2000" placeholder="Enter summary feedback for this academic year...">${escapeHTML(current.text || "")}</textarea></div>
      <div class="modal-actions"><button type="button" class="secondary-button" data-modal-cancel>Cancel</button><button type="submit" class="primary-button">Save Summary</button></div>
    </form>`,
    { entity: "baseline", mode: "edit", cardTitle, category, year }
  );
}

function openAttendanceForm(mode, existing = null) {
  const student = currentStudent();
  if (!student) return;
  const date = existing ? existing.date : todayISO();
  const status = existing ? existing.status : "Present";
  openModal(
    mode === "edit" ? "Edit Attendance Record" : "Add Attendance Record",
    `<form class="crud-form" id="crudForm" novalidate>
      <p class="form-hint">Student: <strong>${escapeHTML(student.name)}</strong> (${escapeHTML(student.uid)}). Academic year runs June to May.</p>
      <p id="crudFormError" class="form-error" role="alert" hidden></p>
      <div class="form-row">
        <div class="form-group"><label for="fieldDate">Attendance Date</label><input id="fieldDate" name="date" type="date" required value="${escapeHTML(date)}"></div>
        <div class="form-group"><label for="fieldStatus">Attendance Status</label><select id="fieldStatus" name="status" required><option value="Present"${status === "Present" ? " selected" : ""}>Present</option><option value="Absent"${status === "Absent" ? " selected" : ""}>Absent</option></select></div>
      </div>
      <div class="modal-actions"><button type="button" class="secondary-button" data-modal-cancel>Cancel</button><button type="submit" class="primary-button">${mode === "edit" ? "Save Changes" : "Add Attendance Record"}</button></div>
    </form>`,
    { entity: "attendance", mode, id: existing ? existing.id : null }
  );
}

function openJourneyForm(mode, existing = null) {
  const student = currentStudent();
  if (!student) return;
  const mediaType = existing ? existing.mediaType : "photo";
  const date = existing ? existing.date : todayISO();
  const year = existing ? existing.year : (profileState.year || academicYearFromDate(date));
  const currentFileHTML = existing
    ? `<div class="file-current-box">Current ${escapeHTML(existing.mediaType)}: <strong>${escapeHTML(existing.fileName || "Uploaded file")}</strong>${existing.fileSize ? ` (${escapeHTML(formatFileSize(existing.fileSize))})` : ""}. Leave file empty to keep it.</div>`
    : "";
  openModal(
    mode === "edit" ? "Edit Journey Entry" : "Add Journey Entry",
    `<form class="crud-form" id="crudForm" novalidate>
      <p class="form-hint">Student: <strong>${escapeHTML(student.name)}</strong> (${escapeHTML(student.uid)}). 	Media is saved securely.</p>
      <p id="crudFormError" class="form-error" role="alert" hidden></p>
      <div class="form-row">
        <div class="form-group"><label for="fieldMediaType">Media Type</label><select id="fieldMediaType" name="mediaType" required><option value="photo"${mediaType === "photo" ? " selected" : ""}>Photo</option><option value="video"${mediaType === "video" ? " selected" : ""}>Video</option></select></div>
        <div class="form-group"><label for="fieldDate">Date</label><input id="fieldDate" name="date" type="date" required value="${escapeHTML(date)}"></div>
      </div>
      <div class="form-row">${yearSelectHTML(year)}</div>
      <div class="form-group">
        <label for="fieldMediaFile">${mode === "edit" ? "Replace Media File (optional)" : "Upload Photo or Video"}</label>
        ${currentFileHTML}
        <input id="fieldMediaFile" class="file-input" name="mediaFile" type="file" accept="${acceptAttrForMediaType(mediaType)}"${mode === "edit" ? "" : " required"}>
        <p id="mediaFormatHint" class="form-hint">${mediaType === "video" ? "Supported: MP4, WEBM, MOV. Max size: 50 MB." : "Supported: JPG, JPEG, PNG, WEBP. Max size: 10 MB."}</p>
      </div>
      <div class="form-group"><label for="fieldCaption">Caption / Description</label><textarea id="fieldCaption" name="caption" required maxlength="1000" placeholder="Describe this learning milestone...">${escapeHTML(existing ? existing.caption : "")}</textarea></div>
      <div class="modal-actions"><button type="button" class="secondary-button" data-modal-cancel>Cancel</button><button type="submit" class="primary-button" id="crudSubmitBtn">${mode === "edit" ? "Save Changes" : "Add Journey Entry"}</button></div>
    </form>`,
    { entity: "journey", mode, id: existing ? existing.id : null }
  );
}

function openJourneyView(record) {
  const student = currentStudent();
  if (!student || !record) return;
  const list = getJourneyEntriesForStudent(student.uid, profileState.year);
  const index = Math.max(0, list.findIndex(item => item.id === record.id));
  const total = list.length;
  const prevItem = total > 1 ? list[(index - 1 + total) % total] : null;
  const nextItem = total > 1 ? list[(index + 1) % total] : null;
  const isVideo = record.mediaType === "video";

  openModal(
    isVideo ? "Video Memory" : "Photo Memory",
    `<div class="lightbox-stage">
      ${prevItem ? `<button type="button" class="lightbox-nav lightbox-prev" data-lightbox-nav="${escapeHTML(prevItem.id)}" aria-label="Previous item">‹</button>` : ""}
      <div id="modalMediaSlot" class="journey-media-fallback" style="color:#d6d3cb">Loading ${isVideo ? "video" : "photo"}…</div>
      ${nextItem ? `<button type="button" class="lightbox-nav lightbox-next" data-lightbox-nav="${escapeHTML(nextItem.id)}" aria-label="Next item">›</button>` : ""}
      ${total > 1 ? `<span class="lightbox-counter">${index + 1} / ${total}</span>` : ""}
    </div>
    <dl class="detail-list">
      <div><dt>Date &amp; Academic Year</dt><dd>${escapeHTML(formatDate(record.date))} · <span class="year-badge">${escapeHTML(record.year)}</span></dd></div>
      <div><dt>Caption</dt><dd>${escapeHTML(record.caption)}</dd></div>
      ${record.fileName ? `<div><dt>File</dt><dd>${escapeHTML(record.fileName)}${record.fileSize ? ` (${escapeHTML(formatFileSize(record.fileSize))})` : ""}</dd></div>` : ""}
    </dl>
    <div class="modal-actions">
      <button type="button" class="row-action row-action-edit" data-modal-switch="edit-journey" data-id="${escapeHTML(record.id)}">Edit</button>
      <button type="button" class="row-action row-action-delete" data-modal-switch="delete-journey" data-id="${escapeHTML(record.id)}">Delete</button>
      <button type="button" class="secondary-button" data-modal-cancel>Close</button>
    </div>`,
    { entity: "journey", mode: "view", id: record.id, prevId: prevItem ? prevItem.id : null, nextId: nextItem ? nextItem.id : null },
    true
  );

  resolveSignedUrl(record.storagePath).then(url => {
    if (!modalState || modalState.entity !== "journey" || modalState.mode !== "view" || modalState.id !== record.id) return;
    const slot = crudModalBody.querySelector("#modalMediaSlot");
    if (!slot) return;
    if (!url) { slot.textContent = "Media file not found in cloud storage."; return; }
    if (isVideo) slot.outerHTML = `<video class="modal-media" src="${escapeHTML(url)}" controls autoplay preload="metadata" aria-label="${escapeHTML(record.caption)}"></video>`;
    else slot.outerHTML = `<img class="modal-img" src="${escapeHTML(url)}" alt="${escapeHTML(record.caption)}">`;
  }).catch(() => {
    const slot = crudModalBody.querySelector("#modalMediaSlot");
    if (slot) slot.textContent = "Could not load this media right now. Please try again online.";
  });
}

function openDeleteConfirm(entity, record) {
  const student = currentStudent();
  if (!student || !record) return;
  let title = "Confirm Deletion";
  let summary = "";
  let state = { entity, mode: "delete", id: record.id };
  if (entity === "level") {
    title = "Delete Learning Level";
    summary = `<strong>${escapeHTML(record.subject)}</strong> learning level for <strong>${escapeHTML(student.name)}</strong> (${escapeHTML(record.year)}: ${escapeHTML(record.start)} → ${escapeHTML(record.end)}).`;
  } else if (entity === "assessment") {
    title = "Delete Periodic Assessment";
    summary = `<strong>${escapeHTML(record.subject)} — Test ${escapeHTML(record.test)}</strong> (${escapeHTML(record.year)}, ${escapeHTML(record.level)}).`;
  } else if (entity === "observation") {
    title = "Delete Observation";
    summary = `<strong>${escapeHTML(record.cardTitle)} · ${escapeHTML(record.category)}</strong> (${escapeHTML(record.year)}) dated <strong>${escapeHTML(formatDate(record.date))}</strong>.`;
  } else if (entity === "baseline") {
    title = "Delete Year Summary";
    summary = `<strong>${escapeHTML(record.cardTitle)} · ${escapeHTML(record.category)}</strong> (${escapeHTML(record.year)}) summary note.`;
    state = { entity: "baseline", mode: "delete", cardTitle: record.cardTitle, category: record.category, year: record.year };
  } else if (entity === "attendance") {
    title = "Delete Attendance Record";
    summary = `Attendance entry on <strong>${escapeHTML(formatDate(record.date))}</strong> (<strong>${escapeHTML(record.status)}</strong>).`;
  } else if (entity === "journey") {
    title = "Delete Journey Entry";
    summary = `<strong>${record.mediaType === "video" ? "Video" : "Photo"}</strong> dated <strong>${escapeHTML(formatDate(record.date))}</strong> (${escapeHTML(record.year)}).`;
  }
  openModal(
    title,
    `<div class="form-summary-box">${summary}</div>
    <p class="form-hint" style="margin-top:12px">This will permanently delete this record.</p>
    <div class="modal-actions">
      <button type="button" class="secondary-button" data-modal-cancel>Cancel</button>
      <button type="button" class="danger-button" data-confirm-delete>Delete Record</button>
    </div>`,
    state
  );
}

function openAddStudentForm() {
  const centreOptions = CENTRE_NAMES.map(c => `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join("");
  openModal("Register New Student", `
    <form class="crud-form" id="crudForm" novalidate>
      <p class="form-hint">A unique UID is generated automatically and safely on the server from enrolment year and centre.</p>
      <p id="crudFormError" class="form-error" role="alert" hidden></p>
      <h3 class="form-section-title">Basic Information</h3>
      ${profilePhotoPickerHTML(null, false)}
      <div class="form-row">
        <div class="form-group"><label for="newStudentName">Student Name *</label><input id="newStudentName" name="studentName" required maxlength="120"></div>
        <div class="form-group"><label for="newStudentDOB">Date of Birth *</label><input id="newStudentDOB" name="dateOfBirth" type="date" required></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label for="newStudentGender">Gender *</label><select id="newStudentGender" name="gender" required><option value="">Select gender</option><option>Male</option><option>Female</option><option>Other</option></select></div>
        <div class="form-group"><label for="newStudentMotherTongue">Mother Tongue *</label><input id="newStudentMotherTongue" name="motherTongue" required maxlength="60"></div>
      </div>
      <h3 class="form-section-title">Centre &amp; Enrolment Details</h3>
      <div class="form-row">
        <div class="form-group"><label for="newStudentCentre">Centre *</label><select id="newStudentCentre" name="centre" required><option value="">Select centre</option>${centreOptions}</select></div>
        <div class="form-group"><label for="newStudentEnrolment">Enrolment Month *</label><input id="newStudentEnrolment" name="enrolmentMonth" type="month" required value="${todayISO().slice(0, 7)}"></div>
      </div>
      <div class="form-group"><label for="newStudentExit">Exit Month (optional)</label><input id="newStudentExit" name="exitMonth" type="month"></div>
      <h3 class="form-section-title">School Information</h3>
      <div class="form-row">
        <div class="form-group"><label for="newStudentSchool">School Name *</label><input id="newStudentSchool" name="schoolName" required maxlength="160"></div>
        <div class="form-group"><label for="newStudentGrade">School Grade *</label><input id="newStudentGrade" name="schoolGrade" required maxlength="40" placeholder="e.g. Class 5"></div>
      </div>
      <div class="form-group"><label for="newStudentMedium">Medium of Instruction *</label><input id="newStudentMedium" name="medium" required maxlength="60"></div>
      <h3 class="form-section-title">Additional Information</h3>
      <div class="form-group form-group-full"><label for="newStudentFamily">Family Background (optional)</label><textarea id="newStudentFamily" name="familyBackground" maxlength="2000"></textarea></div>
      <div class="modal-actions"><button type="button" class="secondary-button" data-modal-cancel>Cancel</button><button type="submit" class="primary-button">Register Student</button></div>
    </form>`, { entity: "student", mode: "add" }, true);
}

function openEditProfileForm(student) {
  if (!student) return;
  openModal("Edit Student Profile", `
    <form class="crud-form" id="crudForm" novalidate>
      <p class="form-hint"><strong>UID, Centre, and Enrolment Month</strong> are locked here. Use <strong>Change Centre</strong> to request a transfer.</p>
      <p id="crudFormError" class="form-error" role="alert" hidden></p>
      <div class="form-row">
        <div class="form-group"><label>Student UID</label><input type="text" value="${escapeHTML(student.uid)}" readonly></div>
        <div class="form-group"><label>Centre</label><input type="text" value="${escapeHTML(student.centre)}" readonly></div>
      </div>
      <h3 class="form-section-title">Basic Information</h3>
      ${profilePhotoPickerHTML(student, true)}
      <div class="form-row">
        <div class="form-group"><label for="editStudentName">Student Name *</label><input id="editStudentName" name="studentName" required maxlength="120" value="${escapeHTML(student.name)}"></div>
        <div class="form-group"><label for="editStudentDOB">Date of Birth *</label><input id="editStudentDOB" name="dateOfBirth" type="date" required value="${escapeHTML(student.dateOfBirth || "")}"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label for="editStudentGender">Gender *</label><select id="editStudentGender" name="gender" required><option value="">Select gender</option>${["Male","Female","Other"].map(g => `<option value="${g}"${student.gender === g ? " selected" : ""}>${g}</option>`).join("")}</select></div>
        <div class="form-group"><label for="editStudentMotherTongue">Mother Tongue *</label><input id="editStudentMotherTongue" name="motherTongue" required maxlength="60" value="${escapeHTML(student.motherTongue || "")}"></div>
      </div>
      <h3 class="form-section-title">School Information</h3>
      <div class="form-row">
        <div class="form-group"><label for="editStudentSchool">School Name *</label><input id="editStudentSchool" name="schoolName" required maxlength="160" value="${escapeHTML(student.schoolName || "")}"></div>
        <div class="form-group"><label for="editStudentGrade">School Grade *</label><input id="editStudentGrade" name="schoolGrade" required maxlength="40" value="${escapeHTML(student.schoolGrade || "")}"></div>
      </div>
      <div class="form-group"><label for="editStudentMedium">Medium of Instruction *</label><input id="editStudentMedium" name="medium" required maxlength="60" value="${escapeHTML(student.medium || "")}"></div>
      <h3 class="form-section-title">Enrolment Details</h3>
      <div class="form-row">
        <div class="form-group"><label>Enrolment Month (Locked)</label><input type="text" value="${escapeHTML(isBlank(student.enrolmentMonth) ? NOT_AVAILABLE : formatMonthYear(student.enrolmentMonth))}" readonly></div>
        <div class="form-group"><label for="editStudentExit">Exit Month (optional)</label><input id="editStudentExit" name="exitMonth" type="month" value="${escapeHTML(student.exitMonth || "")}"></div>
      </div>
      <h3 class="form-section-title">Additional Information</h3>
      <div class="form-group form-group-full"><label for="editStudentFamily">Family Background (optional)</label><textarea id="editStudentFamily" name="familyBackground" maxlength="2000">${escapeHTML(student.familyBackground || "")}</textarea></div>
      <div class="modal-actions"><button type="button" class="secondary-button" data-modal-cancel>Cancel</button><button type="submit" class="primary-button">Save Profile</button></div>
    </form>`, { entity: "profile", mode: "edit", id: student.uid }, true);
    hydrateStudentAvatars(crudModalBody);
}

function findStudentRecord(entity, id) {
  const uid = profileState.uid;
  if (!uid || !id) return null;
  if (entity === "level") return appData.learningLevels.find(r => r.id === id && r.uid === uid) || null;
  if (entity === "assessment") return appData.assessments.find(r => r.id === id && r.uid === uid) || null;
  if (entity === "observation") return appData.observations.find(r => r.id === id && r.uid === uid) || null;
  if (entity === "attendance") return appData.attendance.find(r => r.id === id && r.uid === uid) || null;
  if (entity === "journey") return appData.journeyEntries.find(r => r.id === id && r.uid === uid) || null;
  return null;
}

function handleAction(action, id, dataset = null) {
  if (!action) return;
  if (action === "add-level") return openLevelForm("add");
  if (action === "add-assessment") return openAssessmentForm("add");
  if (action === "add-observation") return openObservationForm("add");
  if (action === "add-observation-criterion" && dataset) {
    return openObservationForm("add", null, { cardTitle: dataset.card, category: dataset.category, year: dataset.year });
  }
  if (action === "edit-baseline" && dataset) {
    return openBaselineEditForm(dataset.card, dataset.category, dataset.year);
  }
  if (action === "delete-baseline" && dataset) {
    return openDeleteConfirm("baseline", { cardTitle: dataset.card, category: dataset.category, year: dataset.year });
  }
  if (action === "add-attendance") return openAttendanceForm("add");
  if (action === "add-journey") return openJourneyForm("add");

  const match = /^(view|edit|delete)-(level|assessment|observation|attendance|journey)$/.exec(action);
  if (!match) return;
  const [, verb, entity] = match;
  const record = findStudentRecord(entity, id);
  if (!record) return showToast("Record not found.", true);
  if (verb === "view") {
    if (entity === "level") return openLevelView(record);
    if (entity === "assessment") return openAssessmentView(record);
    if (entity === "journey") return openJourneyView(record);
  } else if (verb === "edit") {
    if (entity === "level") return openLevelForm("edit", record);
    if (entity === "assessment") return openAssessmentForm("edit", record);
    if (entity === "observation") return openObservationForm("edit", record);
    if (entity === "attendance") return openAttendanceForm("edit", record);
    if (entity === "journey") return openJourneyForm("edit", record);
  } else if (verb === "delete") {
    return openDeleteConfirm(entity, record);
  }
}
function shouldQueueOffline(err) {
  return Boolean(window.SparklOffline && (navigator.onLine === false || (err && window.SparklOffline.isNetworkError(err))));
}
/* ---- Async Modal Submit Handler ---- */
async function handleModalSubmit(form) {
  if (!modalState || isSavingModal) return;
  if (typeof window.handleEducatorModalSubmit === "function" && window.handleEducatorModalSubmit(form, modalState)) {
    return;
  }
  if (modalState.entity === "forgot-password") {
    const email = form.elements.email.value.trim().toLowerCase();
    if (!email || !email.includes("@")) return showFormError("Enter a valid email address.");
    if (navigator.onLine === false || !window.SparklAPI) return showFormError("Password reset requires an internet connection.");
    const submitBtn = form.querySelector('button[type="submit"]');
    isSavingModal = true;
    if (submitBtn) submitBtn.disabled = true;
    try {
      await window.SparklAPI.sendPasswordResetEmail(email);
      closeModal();
      showToast("If an account exists for this email, a password reset link has been sent.", { variant: "success", prominent: true, duration: 6500 });
    } catch (err) {
      showFormError(err && err.message ? err.message : "Could not send reset link.");
    } finally {
      isSavingModal = false;
      if (submitBtn) submitBtn.disabled = false;
    }
    return;
  }
  if (!window.SparklAPI && !window.SparklOffline) return showFormError("Unable to connect right now. Please refresh or contact administrator.");

  const { entity, mode, id } = modalState;
  const submitBtn = form.querySelector('button[type="submit"]');
  const setBusy = flag => { isSavingModal = flag; if (submitBtn) submitBtn.disabled = flag; };
  const isOffline = () => navigator.onLine === false || !window.SparklAPI;

  try {
    if (entity === "student") {
      if (isOffline()) {
        return showFormError("Registering a new student requires internet (so a unique UID can be assigned safely).");
      }
      const input = {
        name: form.elements.studentName.value.trim(),
        dateOfBirth: form.elements.dateOfBirth.value.trim(),
        gender: form.elements.gender.value,
        motherTongue: form.elements.motherTongue.value.trim(),
        centre: form.elements.centre.value,
        enrolmentMonth: form.elements.enrolmentMonth.value.trim(),
        exitMonth: form.elements.exitMonth.value.trim() || null,
        schoolName: form.elements.schoolName.value.trim(),
        schoolGrade: form.elements.schoolGrade.value.trim(),
        medium: form.elements.medium.value.trim(),
        familyBackground: form.elements.familyBackground.value.trim() || null
      };
      if (!input.name) return showFormError("Enter the student's name.");
      if (!isValidISODate(input.dateOfBirth) || input.dateOfBirth > todayISO()) return showFormError("Enter a valid date of birth.");
      if (!["Male","Female","Other"].includes(input.gender)) return showFormError("Select a valid gender.");
      if (!input.motherTongue) return showFormError("Enter mother tongue.");
      if (!CENTRE_NAMES.includes(input.centre)) return showFormError("Select a valid centre.");
      if (!isValidYearMonth(input.enrolmentMonth)) return showFormError("Enter a valid enrolment month.");
      if (input.exitMonth && (!isValidYearMonth(input.exitMonth) || input.exitMonth < input.enrolmentMonth)) return showFormError("Exit month must be valid and after enrolment month.");
      if (!input.schoolName || !input.schoolGrade || !input.medium) return showFormError("Complete all school details.");
      const photoFile = form.elements.profilePhoto && form.elements.profilePhoto.files[0]
        ? form.elements.profilePhoto.files[0]
        : null;
      if (photoFile) {
        const photoErr = validateProfilePhotoFile(photoFile);
        if (photoErr) return showFormError(photoErr);
      }
      setBusy(true);
      const created = await window.SparklAPI.createStudent(input);
      let photoFailed = false;
      if (photoFile) {
        try {
          const photoPath = await window.SparklAPI.uploadStudentPhoto(created.dbId, photoFile);
          try {
            await window.SparklAPI.setStudentPhotoPath(created.dbId, photoPath);
            created.photoPath = photoPath;
          } catch (dbErr) {
            await window.SparklAPI.deleteStudentPhoto(photoPath).catch(() => {});
            throw dbErr;
          }
        } catch (photoErr) {
          photoFailed = true;
          console.warn("Student created, photo upload failed:", photoErr);
        }
      }
      students.push(created);
      await logChange(created, {
        kind: "registered",
        title: "Student Registered",
        summary: `Registered at ${created.centre} (UID: ${created.uid}).${created.photoPath ? " Profile photo added." : ""}`
      });
      persistOfflineSnapshot();
      closeModal();
      populateCentreFilter();
      filterStudents();
      if (photoFailed) {
        showToast(`Student registered (UID: ${created.uid}), but photo upload failed. You can add it in Edit Profile.`, {
          variant: "warning",
          prominent: true,
          duration: 6500
        });
      } else {
        showToast(`Student registered. UID: ${created.uid}`);
      }
      return;
    }

    const student = currentStudent();
    if (!student) return showFormError("Student record not found.");
    const uid = student.uid;

    if (entity === "profile") {
      const patch = {
        name: form.elements.studentName.value.trim(),
        dateOfBirth: form.elements.dateOfBirth.value.trim(),
        gender: form.elements.gender.value,
        motherTongue: form.elements.motherTongue.value.trim(),
        schoolName: form.elements.schoolName.value.trim(),
        schoolGrade: form.elements.schoolGrade.value.trim(),
        medium: form.elements.medium.value.trim(),
        exitMonth: form.elements.exitMonth.value.trim() || null,
        familyBackground: form.elements.familyBackground.value.trim() || null
      };
      if (!patch.name) return showFormError("Enter the student's name.");
      if (!isValidISODate(patch.dateOfBirth) || patch.dateOfBirth > todayISO()) return showFormError("Enter a valid date of birth.");
      if (!["Male","Female","Other"].includes(patch.gender)) return showFormError("Select a valid gender.");
      if (!patch.motherTongue || !patch.schoolName || !patch.schoolGrade || !patch.medium) return showFormError("Complete all required fields.");
      if (patch.exitMonth && student.enrolmentMonth && patch.exitMonth < student.enrolmentMonth) return showFormError("Exit month cannot be earlier than enrolment month.");

      const labels = {
        name: "Student Name", dateOfBirth: "Date of Birth", gender: "Gender",
        motherTongue: "Mother Tongue", schoolName: "School Name",
        schoolGrade: "School Grade", medium: "Medium",
        exitMonth: "Exit Month", familyBackground: "Family Background"
      };
      const changes = Object.keys(labels)
        .filter(k => String(student[k] || "") !== String(patch[k] || ""))
        .map(k => ({
          label: labels[k],
          from: k === "dateOfBirth" && student[k] ? formatDate(student[k]) : (k === "exitMonth" && student[k] ? formatMonthYear(student[k]) : student[k]),
          to: k === "dateOfBirth" && patch[k] ? formatDate(patch[k]) : (k === "exitMonth" && patch[k] ? formatMonthYear(patch[k]) : patch[k])
        }));

      const photoFile = form.elements.profilePhoto && form.elements.profilePhoto.files[0]
        ? form.elements.profilePhoto.files[0]
        : null;
      const removePhoto = Boolean(form.elements.removePhoto && form.elements.removePhoto.value === "1");
      if (photoFile) {
        const photoErr = validateProfilePhotoFile(photoFile);
        if (photoErr) return showFormError(photoErr);
      }
      const oldPhotoPath = student.photoPath || null;
      if (photoFile) {
        changes.push({ label: "Profile Photo", from: oldPhotoPath ? "Existing photo" : "", to: photoFile.name || "Updated photo" });
      } else if (removePhoto && oldPhotoPath) {
        changes.push({ label: "Profile Photo", from: "Existing photo", to: "Removed" });
      }

      setBusy(true);
      let queued = false;
      const textPatch = { ...patch };
      const queueProfileOffline = async () => {
        if (photoFile) {
          const photoBlobKey = window.SparklOffline.makeLocalId("avatar");
          await window.SparklOffline.putOfflineBlob(photoBlobKey, photoFile);
          window.SparklOffline.enqueue("profile-update", {
            studentDbId: student.dbId,
            patch: textPatch,
            photoBlobKey,
            photoFileName: photoFile.name || "photo.jpg",
            photoMimeType: photoFile.type || "image/jpeg",
            oldPhotoPath
          }, `Profile update: ${patch.name}`);
          patch.photoPath = `offline:${photoBlobKey}`;
        } else if (removePhoto && oldPhotoPath) {
          window.SparklOffline.enqueue("profile-update", {
            studentDbId: student.dbId,
            patch: textPatch,
            removePhoto: true,
            oldPhotoPath
          }, `Profile update: ${patch.name}`);
          patch.photoPath = null;
        } else {
          window.SparklOffline.enqueue("profile-update", {
            studentDbId: student.dbId,
            patch: textPatch
          }, `Profile update: ${patch.name}`);
        }
        queued = true;
      };

      if (isOffline()) {
        await queueProfileOffline();
      } else {
        try {
          let uploadedPath = null;
          if (photoFile) {
            uploadedPath = await window.SparklAPI.uploadStudentPhoto(student.dbId, photoFile);
            patch.photoPath = uploadedPath;
          } else if (removePhoto && oldPhotoPath) {
            patch.photoPath = null;
          }
          try {
            await window.SparklAPI.updateStudentProfile(student.dbId, patch);
          } catch (dbErr) {
            if (uploadedPath) await window.SparklAPI.deleteStudentPhoto(uploadedPath).catch(() => {});
            throw dbErr;
          }
          if ((uploadedPath || (removePhoto && oldPhotoPath)) && oldPhotoPath && oldPhotoPath !== uploadedPath) {
            studentPhotoUrlCache.delete(oldPhotoPath);
            await window.SparklAPI.deleteStudentPhoto(oldPhotoPath).catch(() => {});
          }
        } catch (err) {
          if (!shouldQueueOffline(err)) throw err;
          await queueProfileOffline();
        }
      }

      Object.assign(student, patch);
      persistOfflineSnapshot();
      if (changes.length) {
        await logChange(student, { kind: "updated", title: "Profile Updated", summary: `${changes.length} ${changes.length === 1 ? "field" : "fields"} updated.`, changes });
      }
      closeModal();
      document.title = `${student.name} | Project SparkL`;
      renderProfile();
      filterStudents();
      showToast(queued ? "Saved offline — will sync automatically." : "Student profile updated.");
      return;
    }

    if (entity === "level") {
      const year = readYearFromForm(form);
      const subject = form.elements.subject.value;
      const start = form.elements.start.value;
      const end = form.elements.end.value;
      if (!isValidAcademicYear(year)) return showFormError("Enter a valid consecutive academic year (e.g. 2026-27).");
      const dup = appData.learningLevels.find(r => r.uid === uid && r.year === year && r.subject === subject && (mode !== "edit" || r.id !== id));
      if (dup) return showFormError(`${subject} already has a learning level record for ${year}.`);

      setBusy(true);
      const targetId = mode === "edit" ? id : window.SparklOffline.makeLocalId("lvl");
      const payloadRec = { id: mode === "edit" ? id : null, year, subject, start, end };
      let savedId = targetId;
      let queued = false;

      if (isOffline()) {
        queued = true;
        window.SparklOffline.enqueue("level-upsert", { studentDbId: student.dbId, record: { id: targetId, year, subject, start, end } }, `Learning level: ${student.name} (${subject})`);
      } else {
        try {
          const saved = await window.SparklAPI.upsertLearningLevel(student.dbId, payloadRec);
          savedId = saved.id;
        } catch (err) {
          if (!shouldQueueOffline(err)) throw err;
          queued = true;
          window.SparklOffline.enqueue("level-upsert", { studentDbId: student.dbId, record: { id: targetId, year, subject, start, end } }, `Learning level: ${student.name} (${subject})`);
        }
      }

      if (mode === "edit") {
        const target = findStudentRecord("level", id);
        if (target) {
          const prev = { ...target };
          Object.assign(target, { year, subject, start, end });
          await logChange(student, {
            kind: "updated", title: "Learning Level Updated", summary: `${subject} (${year})`,
            changes: [
              prev.start !== start ? { label: "Starting Level", from: prev.start, to: start } : null,
              prev.end !== end ? { label: "Ending Level", from: prev.end, to: end } : null
            ].filter(Boolean)
          });
        }
      } else {
        appData.learningLevels.push({ id: savedId, studentDbId: student.dbId, uid, year, subject, start, end });
        await logChange(student, { kind: "added", title: "Learning Level Added", summary: `${subject} (${year}): ${start} → ${end}` });
      }
      persistOfflineSnapshot();
      profileState.year = year;
      closeModal();
      renderProfile();
      showToast(queued ? "Saved offline — will sync automatically." : (mode === "edit" ? "Learning level updated." : "Learning level added."));
      return;
    }

    if (entity === "assessment") {
      const year = readYearFromForm(form);
      const subject = form.elements.subject.value;
      const test = Number(form.elements.test.value.trim());
      const level = form.elements.level.value;
      const remarks = form.elements.remarks.value.trim();
      if (!isValidAcademicYear(year)) return showFormError("Enter a valid academic year.");
      if (!Number.isInteger(test) || test < 1 || test > 99) return showFormError("Enter a whole test number between 1 and 99.");
      const dup = appData.assessments.find(r => r.uid === uid && r.year === year && r.subject === subject && r.test === test && (mode !== "edit" || r.id !== id));
      if (dup) return showFormError(`${subject} Test ${test} already exists for ${year}.`);

      setBusy(true);
      const targetId = mode === "edit" ? id : window.SparklOffline.makeLocalId("asm");
      let savedId = targetId;
      let queued = false;

      if (isOffline()) {
        queued = true;
        window.SparklOffline.enqueue("assessment-upsert", { studentDbId: student.dbId, record: { id: targetId, year, subject, test, level, remarks } }, `Assessment: ${student.name} (${subject} Test ${test})`);
      } else {
        try {
          const saved = await window.SparklAPI.upsertAssessment(student.dbId, { id: mode === "edit" ? id : null, year, subject, test, level, remarks });
          savedId = saved.id;
        } catch (err) {
          if (!shouldQueueOffline(err)) throw err;
          queued = true;
          window.SparklOffline.enqueue("assessment-upsert", { studentDbId: student.dbId, record: { id: targetId, year, subject, test, level, remarks } }, `Assessment: ${student.name} (${subject} Test ${test})`);
        }
      }

      if (mode === "edit") {
        const target = findStudentRecord("assessment", id);
        if (target) {
          const prev = { ...target };
          Object.assign(target, { year, subject, test, level, remarks });
          await logChange(student, {
            kind: "updated", title: "Assessment Updated", summary: `${subject} — Test ${test} (${year})`,
            changes: [
              prev.level !== level ? { label: "Recorded Level", from: prev.level, to: level } : null,
              String(prev.remarks || "") !== remarks ? { label: "Remarks", from: prev.remarks, to: remarks } : null
            ].filter(Boolean)
          });
        }
      } else {
        appData.assessments.push({ id: savedId, studentDbId: student.dbId, uid, year, subject, test, level, remarks });
        await logChange(student, { kind: "added", title: "Assessment Added", summary: `${subject} — Test ${test} (${year}) · ${level}`, note: remarks });
      }
      persistOfflineSnapshot();
      profileState.year = year;
      closeModal();
      renderProfile();
      showToast(queued ? "Saved offline — will sync automatically." : (mode === "edit" ? "Assessment updated." : "Assessment added."));
      return;
    }

    if (entity === "observation") {
      const year = readYearFromForm(form);
      const cardTitle = form.elements.cardTitle.value;
      const category = form.elements.category.value;
      const date = form.elements.date.value.trim();
      const text = form.elements.text.value.trim();
      if (!isValidAcademicYear(year)) return showFormError("Enter a valid academic year.");
      if (!isValidObservationTarget(category, cardTitle)) return showFormError("Select a valid area and criterion.");
      if (!isValidISODate(date)) return showFormError("Select a valid date.");
      if (!text) return showFormError("Observation text cannot be empty.");

      setBusy(true);
      const targetId = mode === "edit" ? id : window.SparklOffline.makeLocalId("obs");
      let savedId = targetId;
      let queued = false;

      if (isOffline()) {
        queued = true;
        window.SparklOffline.enqueue("observation-upsert", { studentDbId: student.dbId, record: { id: targetId, year, cardTitle, category, date, text } }, `Observation: ${student.name} (${category})`);
      } else {
        try {
          const saved = await window.SparklAPI.upsertObservation(student.dbId, { id: mode === "edit" ? id : null, year, cardTitle, category, date, text });
          savedId = saved.id;
        } catch (err) {
          if (!shouldQueueOffline(err)) throw err;
          queued = true;
          window.SparklOffline.enqueue("observation-upsert", { studentDbId: student.dbId, record: { id: targetId, year, cardTitle, category, date, text } }, `Observation: ${student.name} (${category})`);
        }
      }

      if (mode === "edit") {
        const target = findStudentRecord("observation", id);
        if (target) {
          const prev = { ...target };
          Object.assign(target, { year, cardTitle, category, date, text });
          await logChange(student, {
            kind: "updated", title: "Observation Updated", summary: `${cardTitle} → ${category} (${year})`,
            changes: [prev.text !== text ? { label: "Observation", from: prev.text, to: text } : null].filter(Boolean)
          });
        }
      } else {
        appData.observations.push({ id: savedId, studentDbId: student.dbId, uid, year, cardTitle, category, date, text });
        await logChange(student, { kind: "added", title: "Observation Added", summary: `${cardTitle} → ${category} (${year}) · ${formatDate(date)}`, note: text });
      }
      persistOfflineSnapshot();
      profileState.year = year;
      profileState.feedbackCard = cardTitle;
      closeModal();
      renderProfile();
      showToast(queued ? "Saved offline — will sync automatically." : (mode === "edit" ? "Observation updated." : "Observation added."));
      return;
    }

    if (entity === "baseline") {
      const text = form.elements.text.value.trim();
      if (!text) return showFormError("Summary note cannot be empty.");
      const key = baselineKey(uid, modalState.year, modalState.cardTitle, modalState.category);
      const prevBase = getBaselineFeedback(uid, modalState.year, modalState.cardTitle, modalState.category).text || "";

      setBusy(true);
      let queued = false;
      if (isOffline()) {
        queued = true;
        window.SparklOffline.enqueue("feedback-summary", { studentDbId: student.dbId, year: modalState.year, cardTitle: modalState.cardTitle, criterion: modalState.category, summaryText: text }, `Summary: ${student.name} (${modalState.category})`);
      } else {
        try {
          await window.SparklAPI.setFeedbackSummary(student.dbId, modalState.year, modalState.cardTitle, modalState.category, text);
        } catch (err) {
          if (!shouldQueueOffline(err)) throw err;
          queued = true;
          window.SparklOffline.enqueue("feedback-summary", { studentDbId: student.dbId, year: modalState.year, cardTitle: modalState.cardTitle, criterion: modalState.category, summaryText: text }, `Summary: ${student.name} (${modalState.category})`);
        }
      }
      appData.feedbackOverrides[key] = text;
      persistOfflineSnapshot();
      if (prevBase !== text) {
        await logChange(student, {
          kind: "updated", title: "Feedback Summary Updated",
          summary: `${modalState.cardTitle} → ${modalState.category} (${modalState.year})`,
          changes: [{ label: "Summary", from: prevBase, to: text }]
        });
      }
      profileState.year = modalState.year;
      profileState.feedbackCard = modalState.cardTitle;
      closeModal();
      renderProfile();
      showToast(queued ? "Saved offline — will sync automatically." : "Year summary saved.");
      return;
    }

    if (entity === "attendance") {
      const date = form.elements.date.value.trim();
      const status = form.elements.status.value;
      if (!isValidISODate(date)) return showFormError("Select a valid date.");
      const dup = appData.attendance.find(r => r.uid === uid && r.date === date && (mode !== "edit" || r.id !== id));
      if (dup) return showFormError(`Attendance already exists for ${formatDate(date)}.`);

      setBusy(true);
      const targetId = mode === "edit" ? id : window.SparklOffline.makeLocalId("att");
      let savedId = targetId;
      let queued = false;

      if (isOffline()) {
        queued = true;
        window.SparklOffline.enqueue("attendance-upsert", { studentDbId: student.dbId, record: { id: targetId, date, status } }, `Attendance: ${student.name} (${formatDate(date)})`);
      } else {
        try {
          const saved = await window.SparklAPI.upsertStudentAttendance(student.dbId, { id: mode === "edit" ? id : null, date, status });
          savedId = saved.id;
        } catch (err) {
          if (!shouldQueueOffline(err)) throw err;
          queued = true;
          window.SparklOffline.enqueue("attendance-upsert", { studentDbId: student.dbId, record: { id: targetId, date, status } }, `Attendance: ${student.name} (${formatDate(date)})`);
        }
      }

      if (mode === "edit") {
        const target = findStudentRecord("attendance", id);
        if (target) {
          const prev = { ...target };
          Object.assign(target, { date, status });
          await logChange(student, {
            kind: "updated", title: "Attendance Updated", summary: formatDate(date),
            changes: [prev.status !== status ? { label: "Status", from: prev.status, to: status } : null].filter(Boolean)
          });
        }
      } else {
        appData.attendance.push({ id: savedId, studentDbId: student.dbId, uid, date, status });
        await logChange(student, { kind: "added", title: "Attendance Added", summary: `${formatDate(date)} · ${status}` });
      }
      persistOfflineSnapshot();
      profileState.year = academicYearFromDate(date);
      profileState.month = MONTH_ORDER[Number(date.slice(5, 7)) - 1];
      closeModal();
      renderProfile();
      showToast(queued ? "Saved offline — will sync automatically." : (mode === "edit" ? "Attendance updated." : "Attendance record added."));
      return;
    }

    if (entity === "journey") {
      const mediaType = form.elements.mediaType.value;
      const date = form.elements.date.value.trim();
      const year = readYearFromForm(form);
      const caption = form.elements.caption.value.trim();
      const file = form.elements.mediaFile && form.elements.mediaFile.files[0] ? form.elements.mediaFile.files[0] : null;
      if (!isValidISODate(date)) return showFormError("Select a valid date.");
      if (!isValidAcademicYear(year)) return showFormError("Enter a valid academic year.");
      if (!caption) return showFormError("Caption cannot be empty.");
      const existing = mode === "edit" ? findStudentRecord("journey", id) : null;
      if (mode === "add" && !file) return showFormError("Please upload a photo or video file.");
      if (mode === "edit" && !file && existing.mediaType !== mediaType) return showFormError("Upload a new file when switching between Photo and Video.");
      if (file) {
        const fileErr = validateMediaFile(mediaType, file);
        if (fileErr) return showFormError(fileErr);
      }

      setBusy(true);
      let queued = false;

      if (mode === "edit" && existing) {
        const oldPath = existing.storagePath;
        const patch = { year, date, caption };
        if (file) Object.assign(patch, { mediaType, mimeType: file.type, fileName: file.name, fileSize: file.size });

        const queueJourneyUpdate = async () => {
          let newBlobKey = null;
          if (file) {
            newBlobKey = window.SparklOffline.makeLocalId("blob");
            await window.SparklOffline.putOfflineBlob(newBlobKey, file);
            patch.storagePath = `offline:${newBlobKey}`;
          }
          window.SparklOffline.enqueue("journey-update", {
            studentDbId: student.dbId, id: existing.id, patch, newBlobKey, oldStoragePath: oldPath
          }, `Journey edit: ${student.name}`);
          Object.assign(existing, patch);
          queued = true;
        };

        if (isOffline() || window.SparklOffline.isLocalId(existing.id)) {
          await queueJourneyUpdate();
        } else {
          try {
            let newPath = null;
            if (file) newPath = await window.SparklAPI.uploadJourneyFile(student.dbId, file);
            if (newPath) patch.storagePath = newPath;
            try {
              await window.SparklAPI.updateJourneyEntry(existing.id, patch);
            } catch (dbErr) {
              if (newPath) await window.SparklAPI.sb.storage.from("journey-media").remove([newPath]).catch(() => {});
              throw dbErr;
            }
            if (newPath && oldPath && oldPath !== newPath) {
              signedUrlCache.delete(oldPath);
              await window.SparklAPI.sb.storage.from("journey-media").remove([oldPath]).catch(() => {});
            }
            Object.assign(existing, patch);
          } catch (err) {
            if (!shouldQueueOffline(err)) throw err;
            await queueJourneyUpdate();
          }
        }
        persistOfflineSnapshot();
        await logChange(student, { kind: "updated", title: "Journey Entry Updated", summary: `${existing.mediaType === "video" ? "Video" : "Photo"} (${year})`, note: caption });
      } else {
        const meta = {
          year, date, mediaType,
          mimeType: file.type || (mediaType === "video" ? "video/mp4" : "image/jpeg"),
          fileName: file.name, fileSize: file.size, caption
        };

        const queueJourneyCreate = async () => {
          const localId = window.SparklOffline.makeLocalId("jrn");
          const blobKey = window.SparklOffline.makeLocalId("blob");
          await window.SparklOffline.putOfflineBlob(blobKey, file);
          window.SparklOffline.enqueue("journey-create", {
            studentDbId: student.dbId, localId, blobKey, meta
          }, `Journey ${mediaType}: ${student.name}`);
          appData.journeyEntries.push({ id: localId, studentDbId: student.dbId, uid, ...meta, storagePath: `offline:${blobKey}` });
          queued = true;
        };

        if (isOffline()) {
          await queueJourneyCreate();
        } else {
          try {
            const newPath = await window.SparklAPI.uploadJourneyFile(student.dbId, file);
            let saved;
            try {
              saved = await window.SparklAPI.createJourneyEntry(student.dbId, { ...meta, storagePath: newPath });
            } catch (dbErr) {
              await window.SparklAPI.sb.storage.from("journey-media").remove([newPath]).catch(() => {});
              throw dbErr;
            }
            appData.journeyEntries.push({ id: saved.id, studentDbId: student.dbId, uid, ...meta, storagePath: newPath });
          } catch (err) {
            if (!shouldQueueOffline(err)) throw err;
            await queueJourneyCreate();
          }
        }
        persistOfflineSnapshot();
        await logChange(student, { kind: "added", title: "Journey Entry Added", summary: `${mediaType === "video" ? "Video" : "Photo"} (${year}) · ${formatDate(date)}`, note: caption });
      }

      profileState.year = year;
      closeModal();
      renderProfile();
      showToast(queued ? "Saved offline — media will upload when back online." : (mode === "edit" ? "Journey entry updated." : "Journey entry added."));
    }
  } catch (err) {
    showFormError(err && err.message ? err.message : "Could not save changes.");
  } finally {
    setBusy(false);
  }
}

async function handleConfirmedDelete() {
  if (!modalState || modalState.mode !== "delete") return;
  const student = currentStudent();
  if (!student || (!window.SparklAPI && !window.SparklOffline)) return;
  const uid = student.uid;
  const { entity, id } = modalState;
  const isOffline = () => navigator.onLine === false || !window.SparklAPI;

  try {
    if (entity === "baseline") {
      let queued = false;
      if (isOffline()) {
        queued = true;
        window.SparklOffline.enqueue("feedback-summary", { studentDbId: student.dbId, year: modalState.year, cardTitle: modalState.cardTitle, criterion: modalState.category, summaryText: null }, `Delete summary: ${student.name}`);
      } else {
        try {
          await window.SparklAPI.setFeedbackSummary(student.dbId, modalState.year, modalState.cardTitle, modalState.category, null);
        } catch (err) {
          if (!shouldQueueOffline(err)) throw err;
          queued = true;
          window.SparklOffline.enqueue("feedback-summary", { studentDbId: student.dbId, year: modalState.year, cardTitle: modalState.cardTitle, criterion: modalState.category, summaryText: null }, `Delete summary: ${student.name}`);
        }
      }
      const key = baselineKey(uid, modalState.year, modalState.cardTitle, modalState.category);
      appData.feedbackOverrides[key] = null;
      persistOfflineSnapshot();
      await logChange(student, { kind: "deleted", title: "Feedback Summary Deleted", summary: `${modalState.cardTitle} → ${modalState.category} (${modalState.year})` });
      closeModal();
      renderProfile();
      showToast(queued ? "Deletion queued offline." : "Year summary deleted.");
      return;
    }

    const record = findStudentRecord(entity, id);
    if (!record) { closeModal(); return showToast("Record not found.", true); }

    const runOrQueueDelete = async (type, apiFn, payload, label) => {
      if (isOffline() || (window.SparklOffline && window.SparklOffline.isLocalId(id))) {
        window.SparklOffline.enqueue(type, payload, label);
        return true;
      }
      try {
        await apiFn();
        return false;
      } catch (err) {
        if (!shouldQueueOffline(err)) throw err;
        window.SparklOffline.enqueue(type, payload, label);
        return true;
      }
    };

    let queued = false;
    if (entity === "level") {
      queued = await runOrQueueDelete("level-delete", () => window.SparklAPI.deleteLearningLevel(id), { id }, `Delete level: ${student.name}`);
      appData.learningLevels = appData.learningLevels.filter(r => r.id !== id);
    } else if (entity === "assessment") {
      queued = await runOrQueueDelete("assessment-delete", () => window.SparklAPI.deleteAssessment(id), { id }, `Delete assessment: ${student.name}`);
      appData.assessments = appData.assessments.filter(r => r.id !== id);
    } else if (entity === "observation") {
      queued = await runOrQueueDelete("observation-delete", () => window.SparklAPI.deleteObservation(id), { id }, `Delete observation: ${student.name}`);
      appData.observations = appData.observations.filter(r => r.id !== id);
    } else if (entity === "attendance") {
      queued = await runOrQueueDelete("attendance-delete", () => window.SparklAPI.deleteStudentAttendance(id), { id }, `Delete attendance: ${student.name}`);
      appData.attendance = appData.attendance.filter(r => r.id !== id);
    } else if (entity === "journey") {
      queued = await runOrQueueDelete("journey-delete", () => window.SparklAPI.deleteJourneyEntry(id, record.storagePath), { id, storagePath: record.storagePath }, `Delete journey: ${student.name}`);
      signedUrlCache.delete(record.storagePath);
      appData.journeyEntries = appData.journeyEntries.filter(r => r.id !== id);
    }

    persistOfflineSnapshot();
    const labels = { level: "Learning level", assessment: "Assessment", observation: "Observation", attendance: "Attendance record", journey: "Journey entry" };
    await logChange(student, { kind: "deleted", title: `${labels[entity] || "Record"} Deleted`, summary: `${entity} removed` });
    closeModal();
    renderProfile();
    showToast(queued ? "Deletion queued offline." : `${labels[entity] || "Record"} deleted.`);
  } catch (err) {
    showToast(err && err.message ? err.message : "Could not delete record.", true);
  }
}

/* ---- Events ---- */
document.getElementById("addStudentButton").addEventListener("click", openAddStudentForm);

const studentLoginFormEl = document.getElementById("studentLoginForm");
if (studentLoginFormEl) {
  studentLoginFormEl.addEventListener("input", () => {
    const err = document.getElementById("studentLoginError");
    if (err) err.hidden = true;
  });
  studentLoginFormEl.addEventListener("submit", async event => {
    event.preventDefault();
    const email = event.target.elements.email.value.trim().toLowerCase();
    const password = event.target.elements.password.value;
    const err = document.getElementById("studentLoginError");
    const btn = event.target.querySelector('button[type="submit"]');
    if (btn) { btn.disabled = true; btn.textContent = "Signing in…"; }

    const finishLogin = async (profile, isOfflineMode) => {
      setAuthProfile(profile);
      updateIdleActivity(true);
      studentDataLoaded = false;
      if (err) err.hidden = true;
      event.target.reset();
      if (!isOfflineMode && window.SparklOffline && window.SparklOffline.getPendingCount() > 0) {
        await window.SparklOffline.flushQueue({ silent: false }).catch(() => {});
      }
      const target = pendingStudentHash || "#/students";
      pendingStudentHash = null;
      if (location.hash === target) route();
      else location.hash = target;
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
        const offlineProfile = await window.SparklOffline.verifyOfflineLogin(email, password);
        await finishLogin(offlineProfile, true);
        return;
      }

      try {
        const profile = await window.SparklAPI.signIn(email, password);
        if (window.SparklOffline) {
          await window.SparklOffline.saveOfflineCredential(email, password, profile).catch(() => {});
        }
        await finishLogin(profile, false);
      } catch (onlineErr) {
        if (window.SparklOffline && window.SparklOffline.isNetworkError(onlineErr)) {
          const offlineProfile = await window.SparklOffline.verifyOfflineLogin(email, password);
          await finishLogin(offlineProfile, true);
        } else {
          throw onlineErr;
        }
      }
    } catch (e) {
      if (err) { err.textContent = e && e.message ? e.message : "Invalid email or password."; err.hidden = false; }
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "Sign in to Student Portal"; }
    }
  });
}

function openForgotPasswordModal(prefillEmail = "") {
  if (navigator.onLine === false || !window.SparklAPI) {
    showToast("Password reset requires an internet connection.", { variant: "warning", prominent: true });
    return;
  }
  openModal(
    "Reset Password",
    `<form class="crud-form" id="crudForm" novalidate>
      <p class="form-hint">Enter your registered email address. We’ll send you a secure link to set a new password.</p>
      <p id="crudFormError" class="form-error" role="alert" hidden></p>
      <div class="form-group">
        <label for="forgotEmail">Registered Email *</label>
        <input id="forgotEmail" name="email" type="email" required value="${escapeHTML(prefillEmail)}" placeholder="you@sparkl.org" autocomplete="email">
      </div>
      <div class="modal-actions">
        <button type="button" class="secondary-button" data-modal-cancel>Cancel</button>
        <button type="submit" class="primary-button">Send Reset Link</button>
      </div>
    </form>`,
    { entity: "forgot-password", mode: "submit" }
  );
}
window.openForgotPasswordModal = openForgotPasswordModal;

const studentForgotBtn = document.getElementById("studentForgotPasswordBtn");
if (studentForgotBtn) {
  studentForgotBtn.addEventListener("click", () => {
    const emailEl = document.getElementById("studentLoginEmail");
    openForgotPasswordModal(emailEl ? emailEl.value.trim() : "");
  });
}

const resetPasswordFormEl = document.getElementById("resetPasswordForm");
if (resetPasswordFormEl) {
  resetPasswordFormEl.addEventListener("submit", async event => {
    event.preventDefault();
    const newPass = event.target.elements.newPassword.value;
    const confirmPass = event.target.elements.confirmPassword.value;
    const err = document.getElementById("resetPasswordError");
    const btn = event.target.querySelector('button[type="submit"]');
    if (err) err.hidden = true;

    if (newPass.length < 8) {
      if (err) { err.textContent = "Password must be at least 8 characters."; err.hidden = false; }
      return;
    }
    if (newPass !== confirmPass) {
      if (err) { err.textContent = "Passwords do not match."; err.hidden = false; }
      return;
    }
    if (!window.SparklAPI || navigator.onLine === false) {
      if (err) { err.textContent = "Internet connection is required to save a new password."; err.hidden = false; }
      return;
    }

    if (btn) { btn.disabled = true; btn.textContent = "Saving…"; }
    try {
      await window.SparklAPI.updateMyPassword(newPass);
      const profile = await window.SparklAPI.fetchCurrentProfile();
      if (profile) {
        setAuthProfile(profile);
        if (window.SparklOffline) {
          await window.SparklOffline.saveOfflineCredential(profile.email, newPass, profile).catch(() => {});
        }
        syncIdleTimer();
      }
      event.target.reset();
      showToast("Password updated successfully!", { variant: "success", prominent: true });
      location.hash = (profile && profile.rawRole === "head") ? "#/educators" : "#/students";
    } catch (e) {
      if (err) { err.textContent = e && e.message ? e.message : "Could not update password."; err.hidden = false; }
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "Save New Password"; }
    }
  });
}
const studentProfileTriggerEl = document.getElementById("studentProfileTrigger");
if (studentProfileTriggerEl) {
  studentProfileTriggerEl.addEventListener("click", event => {
    event.stopPropagation();
    toggleProfileMenu("studentProfileTrigger", "studentProfileMenu");
  });
}

document.addEventListener("click", event => {
  if (!(event.target && typeof event.target.closest === "function" && event.target.closest(".profile-menu-wrap"))) {
    closeAllProfileMenus();
  }
});

const studentLogoutBtnEl = document.getElementById("studentLogoutButton");
if (studentLogoutBtnEl) {
  studentLogoutBtnEl.addEventListener("click", async () => {
    closeAllProfileMenus();
    if (window.SparklOffline && window.SparklOffline.getPendingCount() > 0) {
      const ok = confirm(`You have ${window.SparklOffline.getPendingCount()} unsynced offline change(s). Signing out will keep them in the queue, but you must sign in again online to sync. Continue?`);
      if (!ok) return;
    }
    if (window.SparklAPI && navigator.onLine !== false) await window.SparklAPI.signOut().catch(() => {});
    if (window.SparklOffline) window.SparklOffline.clearCachesOnLogout();
    setAuthProfile(null);
    if (typeof window.clearHeadMemorySession === "function") window.clearHeadMemorySession();
    pendingStudentHash = null;
    syncIdleTimer();
    if (location.hash === "#/") route();
    else location.hash = "#/";
    showToast("Signed out.");
  });
}

document.getElementById("studentHistorySearch").addEventListener("input", renderAllStudentsHistory);
document.getElementById("studentHistoryClear").addEventListener("click", () => {
  const input = document.getElementById("studentHistorySearch");
  input.value = "";
  renderAllStudentsHistory();
  input.focus();
});

profileHeader.addEventListener("click", event => {
  if (event.target.closest('[data-profile-action="change-centre"]')) {
    if (typeof window.openTransferRequestForm === "function") window.openTransferRequestForm();
    return;
  }
  if (event.target.closest('[data-profile-action="open-history"]')) {
    profileState.section = "changelog";
    renderProfile();
    return;
  }
  
});

studentRows.addEventListener("click", event => {
  if (event.target.closest("a")) return;
  const row = event.target.closest("tr[data-uid]");
  if (row) openStudent(row.dataset.uid);
});
studentRows.addEventListener("keydown", event => {
  if (event.target.closest("a")) return;
  if (event.key !== "Enter" && event.key !== " ") return;
  const row = event.target.closest("tr[data-uid]");
  if (row) { event.preventDefault(); openStudent(row.dataset.uid); }
});

document.getElementById("backToDirectory").addEventListener("click", () => { location.hash = "#/students"; });
document.getElementById("sectionTabs").addEventListener("click", event => {
  const tab = event.target.closest("[data-section]");
  if (!tab) return;
  profileState.section = tab.dataset.section;
  renderProfile();
});
document.getElementById("yearTabs").addEventListener("click", event => {
  const tab = event.target.closest("[data-year]");
  if (!tab) return;
  profileState.month = null;
  profileState.year = tab.dataset.year;
  renderProfile();
});

profilePanel.addEventListener("click", event => {
  const sortBtn = event.target.closest("[data-journey-sort]");
  if (sortBtn) {
    profileState.journeyOrder = sortBtn.dataset.journeySort === "oldest" ? "oldest" : "newest";
    renderProfile();
    return;
  }
  const feedbackTab = event.target.closest("[data-feedback-card]");
  if (feedbackTab) {
    profileState.feedbackCard = feedbackTab.dataset.feedbackCard;
    renderProfile();
    return;
  }
  const gotoBtn = event.target.closest("[data-goto]");
  if (gotoBtn) {
    profileState.section = gotoBtn.dataset.goto;
    profileState.year = gotoBtn.dataset.year;
    renderProfile();
    window.scrollTo(0, 0);
    return;
  }
  const openMonth = event.target.closest("[data-month]");
  if (openMonth || event.target.closest("[data-month-back]")) {
    const previous = profileState.month;
    profileState.month = openMonth ? openMonth.dataset.month : null;
    renderProfile();
    const target = document.querySelector(openMonth ? ".month-title" : `[data-month="${previous}"]`);
    if (target) target.focus();
    return;
  }
  if (event.target.closest('[data-profile-action="edit-profile"]')) {
    const student = currentStudent();
    if (student) openEditProfileForm(student);
    return;
  }
  const actionBtn = event.target.closest("[data-action]");
  if (actionBtn) handleAction(actionBtn.dataset.action, actionBtn.dataset.id, actionBtn.dataset);
});

crudModalClose.addEventListener("click", closeModal);
crudModal.addEventListener("click", event => { if (event.target === crudModal) closeModal(); });
crudModalBody.addEventListener("click", event => {
  if (event.target.closest("[data-modal-cancel]")) { closeModal(); return; }
  if (event.target.closest("[data-confirm-delete]")) {
    if (typeof window.handleEducatorConfirmDelete === "function" && window.handleEducatorConfirmDelete(modalState)) return;
    handleConfirmedDelete();
    return;
  }
  const navBtn = event.target.closest("[data-lightbox-nav]");
  if (navBtn) {
    const target = findStudentRecord("journey", navBtn.dataset.lightboxNav);
    if (target) openJourneyView(target);
    return;
  }
  const switchBtn = event.target.closest("[data-modal-switch]");
  if (switchBtn) handleAction(switchBtn.dataset.modalSwitch, switchBtn.dataset.id, switchBtn.dataset);
  if (event.target.closest("#removeProfilePhotoBtn")) {
    const input = crudModalBody.querySelector("#profilePhotoInput");
    const preview = crudModalBody.querySelector("#profilePhotoPreview");
    const removeFlag = crudModalBody.querySelector("#removePhotoFlag");
    const hint = crudModalBody.querySelector("#profilePhotoHint");
    const btn = event.target.closest("#removeProfilePhotoBtn");
    if (activePhotoPreviewUrl) { URL.revokeObjectURL(activePhotoPreviewUrl); activePhotoPreviewUrl = null; }
    if (input) input.value = "";
    if (removeFlag) removeFlag.value = "1";
    if (btn) btn.hidden = true;
    if (hint) hint.textContent = "Profile photo will be removed when you save.";
    if (preview) {
      preview.removeAttribute("data-student-photo");
      preview.classList.remove("has-photo");
      preview.textContent = preview.dataset.initials || "?";
    }
    return;
  }
});
crudModalBody.addEventListener("change", event => {
  if (event.target.id === "fieldYear") {
    const customGroup = crudModalBody.querySelector("#customYearGroup");
    const customInput = crudModalBody.querySelector("#fieldCustomYear");
    const showCustom = event.target.value === "__custom__";
    if (customGroup) customGroup.hidden = !showCustom;
    if (customInput) { customInput.required = showCustom; if (showCustom) customInput.focus(); }
    return;
  }
  if (event.target.id === "fieldObsCard") {
    const catSelect = crudModalBody.querySelector("#fieldObsCategory");
    if (catSelect) catSelect.innerHTML = getCriteriaForCard(event.target.value).map(c => `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join("");
    return;
  }
  if (event.target.id === "fieldMediaType") {
    const fileInput = crudModalBody.querySelector("#fieldMediaFile");
    const hint = crudModalBody.querySelector("#mediaFormatHint");
    const isVideo = event.target.value === "video";
    if (fileInput) fileInput.accept = acceptAttrForMediaType(event.target.value);
    if (hint) hint.textContent = isVideo ? "Supported: MP4, WEBM, MOV. Max size: 50 MB." : "Supported: JPG, JPEG, PNG, WEBP. Max size: 10 MB.";
  }
  if (event.target.id === "profilePhotoInput") {
    const file = event.target.files && event.target.files[0] ? event.target.files[0] : null;
    const preview = crudModalBody.querySelector("#profilePhotoPreview");
    const removeFlag = crudModalBody.querySelector("#removePhotoFlag");
    const hint = crudModalBody.querySelector("#profilePhotoHint");
    const removeBtn = crudModalBody.querySelector("#removeProfilePhotoBtn");
    if (!file) return;

    const err = validateProfilePhotoFile(file);
    if (err) {
      showFormError(err);
      event.target.value = "";
      return;
    }
    showFormError("");
    if (activePhotoPreviewUrl) URL.revokeObjectURL(activePhotoPreviewUrl);
    activePhotoPreviewUrl = URL.createObjectURL(file);
    if (removeFlag) removeFlag.value = "0";
    if (removeBtn) removeBtn.hidden = false;
    if (hint) hint.textContent = `Selected: ${file.name} (${formatFileSize(file.size)})`;
    if (preview) {
      preview.removeAttribute("data-student-photo");
      preview.removeAttribute("data-educator-photo");
      preview.textContent = "";
      const img = document.createElement("img");
      img.className = "avatar-photo";
      img.alt = "";
      img.src = activePhotoPreviewUrl;
      preview.appendChild(img);
      preview.classList.add("has-photo");
    }
    return;
  }
});
crudModalBody.addEventListener("submit", event => {
  const form = event.target.closest("#crudForm");
  if (!form) return;
  event.preventDefault();
  handleModalSubmit(form);
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeAllProfileMenus();
    if (!crudModal.hidden) closeModal();
  }
  if (
    event.key === "/" && crudModal.hidden && !appShell.hidden && !directoryView.hidden &&
    !/INPUT|TEXTAREA|SELECT/.test((document.activeElement && document.activeElement.tagName) || "")
  ) {
    event.preventDefault();
    searchInput.focus();
  }
  if (modalState && modalState.entity === "journey" && modalState.mode === "view") {
    if (event.key === "ArrowLeft" && modalState.prevId) {
      const target = findStudentRecord("journey", modalState.prevId);
      if (target) openJourneyView(target);
    }
    if (event.key === "ArrowRight" && modalState.nextId) {
      const target = findStudentRecord("journey", modalState.nextId);
      if (target) openJourneyView(target);
    }
  }
});

populateCentreFilter();
searchInput.addEventListener("input", filterStudents);
clearSearch.addEventListener("click", () => { searchInput.value = ""; filterStudents(); searchInput.focus(); });
centreFilter.addEventListener("change", filterStudents);
resetFiltersButton.addEventListener("click", () => { centreFilter.value = ""; filterStudents(); });
showAllButton.addEventListener("click", () => { searchInput.value = ""; centreFilter.value = ""; filterStudents(); searchInput.focus(); });
window.addEventListener("hashchange", route);

/* ---- 30-Minute Inactivity Auto-Logout ---- */
const IDLE_TIMEOUT_MS = 30 * 60 * 1000;
const IDLE_WARNING_MS = 29 * 60 * 1000;
const IDLE_STORAGE_KEY = "sparkl_last_activity_v1";

let idleWarned = false;
let lastActivityWrite = 0;

function hasAnyActiveSession() {
  return Boolean(currentAuthProfile);
}

function getLastActivity() {
  try {
    const val = Number(sessionStorage.getItem(IDLE_STORAGE_KEY));
    return Number.isFinite(val) && val > 0 ? val : Date.now();
  } catch {
    return Date.now();
  }
}

function updateIdleActivity(force = false) {
  const now = Date.now();
  if (!force && now - lastActivityWrite < 10000) return;
  lastActivityWrite = now;
  idleWarned = false;
  try {
    if (hasAnyActiveSession()) sessionStorage.setItem(IDLE_STORAGE_KEY, String(now));
    else sessionStorage.removeItem(IDLE_STORAGE_KEY);
  } catch { /* ignore */ }
}

function syncIdleTimer() {
  if (hasAnyActiveSession()) updateIdleActivity(true);
  else {
    idleWarned = false;
    try { sessionStorage.removeItem(IDLE_STORAGE_KEY); } catch { /* ignore */ }
  }
}

async function forceIdleLogout() {
  idleWarned = false;
  if (window.SparklAPI && navigator.onLine !== false) await window.SparklAPI.signOut().catch(() => {});
  if (window.SparklOffline) window.SparklOffline.clearActiveSession();
  setAuthProfile(null);
  if (typeof window.clearHeadMemorySession === "function") window.clearHeadMemorySession();
  try { sessionStorage.removeItem(IDLE_STORAGE_KEY); } catch { /* ignore */ }
  closeAllProfileMenus();
  closeModal();
  if (location.hash !== "#/") location.hash = "#/";
  else route();
  showToast("Signed out due to 30 minutes of inactivity.", true);
}

function checkIdleTimeout() {
  if (!hasAnyActiveSession()) return;
  const elapsed = Date.now() - getLastActivity();
  if (elapsed >= IDLE_TIMEOUT_MS) forceIdleLogout();
  else if (elapsed >= IDLE_WARNING_MS && !idleWarned) {
    idleWarned = true;
    showToast("You will be signed out in 1 minute due to inactivity.");
  }
}

window.resetIdleTimer = () => updateIdleActivity(true);
window.syncIdleTimer = syncIdleTimer;

["click", "keydown", "input", "change", "pointerdown", "scroll"].forEach(evt => {
  document.addEventListener(evt, () => {
    if (hasAnyActiveSession()) updateIdleActivity(false);
  }, { passive: true });
});

document.addEventListener("visibilitychange", () => { if (!document.hidden) checkIdleTimeout(); });
window.addEventListener("focus", checkIdleTimeout);
setInterval(checkIdleTimeout, 15000);

/* ---- App Initialization (restore Supabase session first) ---- */
function withTimeout(promise, ms = 8000) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms))
  ]);
}

async function initApp() {
  if (appInitialized) return;
  appInitialized = true;
  if (navigator.onLine !== false && window.SparklAPI && typeof window.SparklAPI.consumeRecoveryUrl === "function") {
    try {
      const isRecovery = await window.SparklAPI.consumeRecoveryUrl();
      if (isRecovery) {
        location.hash = "#/reset-password";
        showResetPasswordView();
        updateNetworkStatus();
        return;
      }
    } catch (recErr) {
      showToast(recErr && recErr.message ? recErr.message : "Reset link expired or invalid.", {
        variant: "error",
        prominent: true,
        duration: 7000
      });
    }
  }

  const restoreCached = async () => {
    const cachedProfile = window.SparklOffline ? window.SparklOffline.loadProfileCache() : null;
    if (cachedProfile) {
      setAuthProfile(cachedProfile);
      syncIdleTimer();
      await reloadStudentPortalData();
    }
  };

  if (navigator.onLine === false || !window.SparklAPI) {
    await restoreCached();
  } else {
    try {
      const profile = await withTimeout(window.SparklAPI.fetchCurrentProfile(), 8000);
      if (profile) {
        setAuthProfile(profile);
        syncIdleTimer();
        if (window.SparklOffline && window.SparklOffline.getPendingCount() > 0) {
          await window.SparklOffline.flushQueue({ silent: false });
        }
      } else {
        const cached = window.SparklOffline ? window.SparklOffline.loadProfileCache() : null;
        if (cached && cached.isOfflineSession) {
          setAuthProfile(cached);
          syncIdleTimer();
          await reloadStudentPortalData();
        }
      }
    } catch {
      await restoreCached();
    }
  }

  route();
  updateNetworkStatus();
  if (isStudentPortalSignedIn() && !studentDataLoaded) {
    reloadStudentPortalData().catch(() => {});
  }
}

// Wait one tick so educator.js registers window.handleEducatorRoute before initial route()
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => setTimeout(initApp, 0));
} else {
  setTimeout(initApp, 0);
}

/* ---- Offline PWA Support ---- */
if (
  "serviceWorker" in navigator &&
  (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")
) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

updateNetworkStatus();
window.addEventListener("offline", () => {
  updateNetworkStatus();
  showToast("You are offline. Edits will save locally and auto-sync later.", {
    variant: "warning",
    prominent: true
  });
});
window.addEventListener("online", () => {
  updateNetworkStatus();
  showToast("Back online.", {
    variant: "success",
    prominent: true
  });
});