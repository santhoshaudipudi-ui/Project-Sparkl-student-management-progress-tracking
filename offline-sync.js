/* ============================================================
   Project SparkL — Level 3 Offline-First Sync Engine
   Local snapshots (per account), PBKDF2 offline login verifier,
   FIFO write queue (Student + Educator portals), IndexedDB media
   blob queue, temp-ID compaction & automatic reconnect sync.
   ============================================================ */
(function () {
  const SNAPSHOT_KEY = "sparkl_offline_snapshot_v1";
  const EDU_SNAPSHOT_KEY = "sparkl_offline_edu_snapshot_v1";
  const PROFILE_KEY = "sparkl_offline_profile_v1";
  const OFFLINE_AUTH_KEY = "sparkl_offline_auth_v1";
  const QUEUE_KEY = "sparkl_sync_queue_v1";
  const BLOB_DB_NAME = "sparkl_offline_blobs_v1";
  const BLOB_STORE = "blobs";
  const PBKDF2_ITERATIONS = 100000;

  let isSyncing = false;
  let blobDBPromise = null;
  const previewUrlCache = new Map();

  /* ---- Helpers ---- */
  function isLocalId(id) {
    return typeof id === "string" && id.startsWith("local-");
  }

  function makeLocalId(prefix = "rec") {
    return `local-${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function normalizeEmail(email) {
    return String(email || "").trim().toLowerCase();
  }

  function isNetworkError(err) {
    if (navigator.onLine === false) return true;
    const msg = String((err && (err.message || err.details || err)) || "").toLowerCase();
    return /failed to fetch|networkerror|network request failed|load failed|fetch|timeout|offline|err_internet|err_name_not_resolved/.test(msg);
  }

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function scopedKey(baseKey, email) {
    const norm = normalizeEmail(email || (loadProfileCache() && loadProfileCache().email));
    return norm ? `${baseKey}:${norm}` : baseKey;
  }

  /* ---- Web Crypto PBKDF2 Offline Login Verifier ---- */
  function bytesToBase64(bytes) {
    let binary = "";
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  }

  function base64ToBytes(b64) {
    const binary = atob(b64);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
    return out;
  }

  function timingSafeEqual(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
    return diff === 0;
  }

  async function derivePasswordHash(password, saltBytes, iterations = PBKDF2_ITERATIONS) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error("Offline login requires HTTPS or localhost.");
    }
    const enc = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey(
      "raw",
      enc.encode(String(password)),
      "PBKDF2",
      false,
      ["deriveBits"]
    );
    const bits = await window.crypto.subtle.deriveBits(
      { name: "PBKDF2", salt: saltBytes, iterations, hash: "SHA-256" },
      keyMaterial,
      256
    );
    return new Uint8Array(bits);
  }

  function getOfflineAuthMap() {
    const map = readJSON(OFFLINE_AUTH_KEY, {});
    return map && typeof map === "object" ? map : {};
  }

  async function saveOfflineCredential(email, password, profile) {
    const norm = normalizeEmail(email);
    if (!norm || !password || !profile) return false;
    try {
      const salt = window.crypto.getRandomValues(new Uint8Array(16));
      const hash = await derivePasswordHash(password, salt, PBKDF2_ITERATIONS);
      const map = getOfflineAuthMap();
      const safeProfile = {
        id: profile.id,
        authUserId: profile.authUserId || null,
        name: profile.name,
        email: norm,
        phone: profile.phone || "",
        centreCode: profile.centreCode || null,
        centre: profile.centre || "",
        role: profile.role,
        rawRole: profile.rawRole
      };
      map[norm] = {
        email: norm,
        salt: bytesToBase64(salt),
        hash: bytesToBase64(hash),
        iterations: PBKDF2_ITERATIONS,
        profile: safeProfile,
        updatedAt: new Date().toISOString()
      };
      return writeJSON(OFFLINE_AUTH_KEY, map);
    } catch {
      return false;
    }
  }

  async function verifyOfflineLogin(email, password, { requireHead = false } = {}) {
    const norm = normalizeEmail(email);
    const pass = String(password || "");
    if (!norm || !pass) throw new Error("Enter your email and password.");

    const map = getOfflineAuthMap();
    const entry = map[norm];
    if (!entry || !entry.salt || !entry.hash || !entry.profile) {
      throw new Error("Offline login is not yet enabled for this account on this device. Sign in once while online first.");
    }

    const saltBytes = base64ToBytes(entry.salt);
    const expectedHash = base64ToBytes(entry.hash);
    const actualHash = await derivePasswordHash(pass, saltBytes, Number(entry.iterations) || PBKDF2_ITERATIONS);
    if (!timingSafeEqual(actualHash, expectedHash)) {
      throw new Error("Invalid email or password (offline mode).");
    }

    if (requireHead && entry.profile.rawRole !== "head") {
      throw new Error("This account does not have Head-only access to the Educator Portal.");
    }

    return { ...entry.profile, isOfflineSession: true };
  }

  function getOfflineAccountCount() {
    return Object.keys(getOfflineAuthMap()).length;
  }

  /* ---- Snapshot & Cached Profile ---- */
  function saveProfileCache(profile) {
    if (!profile) {
      try { localStorage.removeItem(PROFILE_KEY); } catch { /* ignore */ }
      return;
    }
    writeJSON(PROFILE_KEY, { ...profile, cachedAt: new Date().toISOString() });
  }

  function loadProfileCache() {
    return readJSON(PROFILE_KEY, null);
  }

  function saveSnapshot(data, email) {
    const payload = {
      students: data.students || [],
      appData: data.appData || {
        learningLevels: [],
        assessments: [],
        attendance: [],
        observations: [],
        journeyEntries: [],
        feedbackOverrides: {}
      },
      changeHistory: data.changeHistory || [],
      transferRequests: data.transferRequests || [],
      savedAt: new Date().toISOString()
    };
    const key = scopedKey(SNAPSHOT_KEY, email);
    const ok = writeJSON(key, payload);
    if (key !== SNAPSHOT_KEY) writeJSON(SNAPSHOT_KEY, payload);
    return ok;
  }

  function loadSnapshot(email) {
    const key = scopedKey(SNAPSHOT_KEY, email);
    return readJSON(key, null) || (key !== SNAPSHOT_KEY ? readJSON(SNAPSHOT_KEY, null) : null);
  }

  function saveEduSnapshot(data, email) {
    const payload = {
      educators: data.educators || [],
      transferRequests: data.transferRequests || [],
      savedAt: new Date().toISOString()
    };
    return writeJSON(scopedKey(EDU_SNAPSHOT_KEY, email), payload);
  }

  function loadEduSnapshot(email) {
    return readJSON(scopedKey(EDU_SNAPSHOT_KEY, email), null);
  }

  // Only clear active session so user must re-enter credentials,
  // while keeping PBKDF2 verifiers & per-account snapshots for offline re-login.
  function clearActiveSession() {
    try { localStorage.removeItem(PROFILE_KEY); } catch { /* ignore */ }
  }

  function clearCachesOnLogout() {
    clearActiveSession();
  }

  /* ---- IndexedDB for Offline Journey Media Blobs ---- */
  function openBlobDB() {
    if (typeof indexedDB === "undefined") {
      return Promise.reject(new Error("IndexedDB unavailable."));
    }
    if (!blobDBPromise) {
      blobDBPromise = new Promise((resolve, reject) => {
        const req = indexedDB.open(BLOB_DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(BLOB_STORE)) {
            db.createObjectStore(BLOB_STORE);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => {
          blobDBPromise = null;
          reject(req.error || new Error("Could not open offline media DB."));
        };
      });
    }
    return blobDBPromise;
  }

  function putOfflineBlob(id, blob) {
    return openBlobDB().then(db => new Promise((resolve, reject) => {
      const tx = db.transaction(BLOB_STORE, "readwrite");
      tx.objectStore(BLOB_STORE).put(blob, id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error("Could not save file offline."));
    }));
  }

  function getOfflineBlob(id) {
    return openBlobDB().then(db => new Promise((resolve, reject) => {
      const tx = db.transaction(BLOB_STORE, "readonly");
      const req = tx.objectStore(BLOB_STORE).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error || new Error("Could not read offline file."));
    }));
  }

  function deleteOfflineBlob(id) {
    if (typeof indexedDB === "undefined") return Promise.resolve();
    return openBlobDB().then(db => new Promise(resolve => {
      const tx = db.transaction(BLOB_STORE, "readwrite");
      tx.objectStore(BLOB_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    })).catch(() => {});
  }

  async function getOfflinePreviewUrl(blobId) {
    if (previewUrlCache.has(blobId)) return previewUrlCache.get(blobId);
    const blob = await getOfflineBlob(blobId);
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    previewUrlCache.set(blobId, url);
    return url;
  }

  function revokeOfflinePreview(blobId) {
    const url = previewUrlCache.get(blobId);
    if (url) URL.revokeObjectURL(url);
    previewUrlCache.delete(blobId);
  }

  /* ---- Queue Storage & Smart Compaction ---- */
  function getQueue() {
    const q = readJSON(QUEUE_KEY, []);
    return Array.isArray(q) ? q : [];
  }

  function setQueue(list) {
    writeJSON(QUEUE_KEY, list);
    updateSyncUI();
  }

  function getPendingCount() {
    return getQueue().length;
  }

  function getFailedCount() {
    return getQueue().filter(item => Boolean(item.lastError)).length;
  }

  function enqueue(type, payload, label = "") {
    const q = getQueue();

    // Student Portal compaction for local IDs
    if (type.endsWith("-upsert") && payload.record && isLocalId(payload.record.id)) {
      const idx = q.findIndex(item => item.type === type && item.payload.record && item.payload.record.id === payload.record.id);
      if (idx >= 0) {
        q[idx].payload = payload;
        q[idx].label = label || q[idx].label;
        q[idx].lastError = null;
        setQueue(q);
        return q[idx];
      }
    }

    if (type.endsWith("-delete") && isLocalId(payload.id)) {
      const upsertType = type.replace(/-delete$/, "-upsert");
      const next = q.filter(item => !(item.type === upsertType && item.payload.record && item.payload.record.id === payload.id));
      setQueue(next);
      return null;
    }

    if (type === "journey-update" && isLocalId(payload.id)) {
      const idx = q.findIndex(item => item.type === "journey-create" && item.payload.localId === payload.id);
      if (idx >= 0) {
        Object.assign(q[idx].payload.meta, {
          year: payload.patch.year,
          date: payload.patch.date,
          caption: payload.patch.caption,
          ...(payload.newBlobKey ? { mediaType: payload.patch.mediaType, mimeType: payload.patch.mimeType, fileName: payload.patch.fileName, fileSize: payload.patch.fileSize } : {})
        });
        if (payload.newBlobKey) {
          const oldKey = q[idx].payload.blobKey;
          q[idx].payload.blobKey = payload.newBlobKey;
          if (oldKey && oldKey !== payload.newBlobKey) {
            revokeOfflinePreview(oldKey);
            deleteOfflineBlob(oldKey);
          }
        }
        q[idx].lastError = null;
        setQueue(q);
        return q[idx];
      }
    }

    if (type === "journey-delete" && isLocalId(payload.id)) {
      const idx = q.findIndex(item => item.type === "journey-create" && item.payload.localId === payload.id);
      if (idx >= 0) {
        const blobKey = q[idx].payload.blobKey;
        if (blobKey) {
          revokeOfflinePreview(blobKey);
          deleteOfflineBlob(blobKey);
        }
        q.splice(idx, 1);
      }
      const next = q.filter(item => !(item.type === "journey-update" && item.payload.id === payload.id));
      setQueue(next);
      return null;
    }

    // Educator Portal compaction
    if (type === "edu-profile-save" && payload.edu) {
      const idx = q.findIndex(item => item.type === "edu-profile-save" && item.payload.edu && item.payload.edu.id === payload.edu.id);
      if (idx >= 0) {
        const prev = q[idx].payload;
        const merged = {
          mode: prev.mode === "add" ? "add" : payload.mode,
          edu: payload.edu
        };
        if (payload.photoBlobKey) {
          if (prev.photoBlobKey && prev.photoBlobKey !== payload.photoBlobKey) {
            revokeOfflinePreview(prev.photoBlobKey);
            deleteOfflineBlob(prev.photoBlobKey);
          }
          merged.photoBlobKey = payload.photoBlobKey;
          merged.photoFileName = payload.photoFileName;
          merged.photoMimeType = payload.photoMimeType;
          merged.oldPhotoPath = prev.oldPhotoPath || payload.oldPhotoPath || null;
        } else if (payload.removePhoto) {
          if (prev.photoBlobKey) {
            revokeOfflinePreview(prev.photoBlobKey);
            deleteOfflineBlob(prev.photoBlobKey);
          }
          merged.removePhoto = true;
          merged.oldPhotoPath = prev.oldPhotoPath || payload.oldPhotoPath || null;
        } else if (prev.photoBlobKey) {
          merged.photoBlobKey = prev.photoBlobKey;
          merged.photoFileName = prev.photoFileName;
          merged.photoMimeType = prev.photoMimeType;
          merged.oldPhotoPath = prev.oldPhotoPath || null;
        } else if (prev.removePhoto) {
          merged.removePhoto = true;
          merged.oldPhotoPath = prev.oldPhotoPath || null;
        }
        q[idx].payload = merged;
        q[idx].label = label || q[idx].label;
        q[idx].lastError = null;
        setQueue(q);
        return q[idx];
      }
    }

    if (type === "edu-attendance-save") {
      const idx = q.findIndex(item =>
        item.type === "edu-attendance-save" &&
        item.payload.educatorId === payload.educatorId &&
        item.payload.year === payload.year &&
        item.payload.row && payload.row &&
        item.payload.row.month === payload.row.month
      );
      if (idx >= 0) {
        q[idx].payload = payload;
        q[idx].label = label || q[idx].label;
        q[idx].lastError = null;
        setQueue(q);
        return q[idx];
      }
    }

    if (type === "edu-attendance-delete") {
      const filtered = q.filter(item => !(
        item.type === "edu-attendance-save" &&
        item.payload.educatorId === payload.educatorId &&
        item.payload.year === payload.year &&
        item.payload.row && item.payload.row.month === payload.month
      ));
      const item = {
        queueId: makeLocalId("q"),
        type,
        payload,
        label: label || type,
        createdAt: new Date().toISOString(),
        retries: 0,
        lastError: null
      };
      filtered.push(item);
      setQueue(filtered);
      return item;
    }

    if (type === "edu-proficiency-save") {
      const idx = q.findIndex(item =>
        item.type === "edu-proficiency-save" &&
        item.payload.educatorId === payload.educatorId &&
        item.payload.year === payload.year &&
        item.payload.langKey === payload.langKey
      );
      if (idx >= 0) {
        q[idx].payload = payload;
        q[idx].label = label || q[idx].label;
        q[idx].lastError = null;
        setQueue(q);
        return q[idx];
      }
    }

    if (type === "edu-evaluation-save") {
      const idx = q.findIndex(item =>
        item.type === "edu-evaluation-save" &&
        item.payload.educatorId === payload.educatorId &&
        item.payload.year === payload.year
      );
      if (idx >= 0) {
        q[idx].payload = payload;
        q[idx].label = label || q[idx].label;
        q[idx].lastError = null;
        setQueue(q);
        return q[idx];
      }
    }

    if (type === "edu-stage-save" && payload.stageObj) {
      const idx = q.findIndex(item =>
        item.type === "edu-stage-save" &&
        item.payload.educatorId === payload.educatorId &&
        item.payload.year === payload.year &&
        item.payload.stageObj &&
        item.payload.stageObj.stage === payload.stageObj.stage
      );
      if (idx >= 0) {
        q[idx].payload = payload;
        q[idx].label = label || q[idx].label;
        q[idx].lastError = null;
        setQueue(q);
        return q[idx];
      }
    }

    const item = {
      queueId: makeLocalId("q"),
      type,
      payload,
      label: label || type,
      createdAt: new Date().toISOString(),
      retries: 0,
      lastError: null
    };
    q.push(item);
    setQueue(q);
    return item;
  }

  /* ---- Replay Engine (FIFO) ---- */
  function remapLocalRefs(queue, localId, realId, realPath) {
    queue.forEach(item => {
      if (!item.payload) return;
      if (item.payload.id === localId) item.payload.id = realId;
      if (item.payload.record && item.payload.record.id === localId) item.payload.record.id = realId;
      if (realPath && item.payload.storagePath === `offline:${localId}`) item.payload.storagePath = realPath;
    });
  }

  async function executeItem(item, queue) {
    const api = window.SparklAPI;
    const p = item.payload;

    switch (item.type) {
      case "profile-update": {
        const patch = { ...p.patch };
        let newPhotoPath = null;
        if (p.photoBlobKey) {
          const blob = await getOfflineBlob(p.photoBlobKey);
          if (!blob) throw new Error("Offline profile photo could not be found on this device.");
          const fileObj = blob instanceof File
            ? blob
            : new File([blob], p.photoFileName || "photo.jpg", { type: p.photoMimeType || blob.type || "image/jpeg" });
          newPhotoPath = await api.uploadStudentPhoto(p.studentDbId, fileObj);
          patch.photoPath = newPhotoPath;
        } else if (p.removePhoto) {
          patch.photoPath = null;
        }
        try {
          await api.updateStudentProfile(p.studentDbId, patch);
        } catch (err) {
          if (newPhotoPath) await api.deleteStudentPhoto(newPhotoPath).catch(() => {});
          throw err;
        }
        if (p.photoBlobKey) {
          revokeOfflinePreview(p.photoBlobKey);
          await deleteOfflineBlob(p.photoBlobKey);
        }
        if ((newPhotoPath || p.removePhoto) && p.oldPhotoPath && !String(p.oldPhotoPath).startsWith("offline:")) {
          await api.deleteStudentPhoto(p.oldPhotoPath).catch(() => {});
        }
        return;
      }

      case "level-upsert": {
        const rec = { ...p.record };
        const tempId = isLocalId(rec.id) ? rec.id : null;
        if (tempId) rec.id = null;
        const saved = await api.upsertLearningLevel(p.studentDbId, rec);
        if (tempId && saved && saved.id) remapLocalRefs(queue, tempId, saved.id);
        return;
      }
      case "level-delete":
        await api.deleteLearningLevel(p.id);
        return;

      case "assessment-upsert": {
        const rec = { ...p.record };
        const tempId = isLocalId(rec.id) ? rec.id : null;
        if (tempId) rec.id = null;
        const saved = await api.upsertAssessment(p.studentDbId, rec);
        if (tempId && saved && saved.id) remapLocalRefs(queue, tempId, saved.id);
        return;
      }
      case "assessment-delete":
        await api.deleteAssessment(p.id);
        return;

      case "attendance-upsert": {
        const rec = { ...p.record };
        const tempId = isLocalId(rec.id) ? rec.id : null;
        if (tempId) rec.id = null;
        const saved = await api.upsertStudentAttendance(p.studentDbId, rec);
        if (tempId && saved && saved.id) remapLocalRefs(queue, tempId, saved.id);
        return;
      }
      case "attendance-delete":
        await api.deleteStudentAttendance(p.id);
        return;

      case "observation-upsert": {
        const rec = { ...p.record };
        const tempId = isLocalId(rec.id) ? rec.id : null;
        if (tempId) rec.id = null;
        const saved = await api.upsertObservation(p.studentDbId, rec);
        if (tempId && saved && saved.id) remapLocalRefs(queue, tempId, saved.id);
        return;
      }
      case "observation-delete":
        await api.deleteObservation(p.id);
        return;

      case "feedback-summary":
        await api.setFeedbackSummary(p.studentDbId, p.year, p.cardTitle, p.criterion, p.summaryText);
        return;

      case "journey-create": {
        const blob = await getOfflineBlob(p.blobKey);
        if (!blob) throw new Error("Offline media file could not be found on this device.");
        const fileObj = blob instanceof File ? blob : new File([blob], p.meta.fileName || "upload", { type: p.meta.mimeType || blob.type });
        const storagePath = await api.uploadJourneyFile(p.studentDbId, fileObj);
        let saved;
        try {
          saved = await api.createJourneyEntry(p.studentDbId, { ...p.meta, storagePath });
        } catch (err) {
          await api.sb.storage.from("journey-media").remove([storagePath]).catch(() => {});
          throw err;
        }
        revokeOfflinePreview(p.blobKey);
        await deleteOfflineBlob(p.blobKey);
        if (p.localId && saved && saved.id) remapLocalRefs(queue, p.localId, saved.id, storagePath);
        return;
      }

      case "journey-update": {
        const patch = { ...p.patch };
        let newPath = null;
        if (p.newBlobKey) {
          const blob = await getOfflineBlob(p.newBlobKey);
          if (!blob) throw new Error("Replacement offline media file not found.");
          const fileObj = blob instanceof File ? blob : new File([blob], patch.fileName || "upload", { type: patch.mimeType || blob.type });
          newPath = await api.uploadJourneyFile(p.studentDbId, fileObj);
          patch.storagePath = newPath;
        }
        try {
          await api.updateJourneyEntry(p.id, patch);
        } catch (err) {
          if (newPath) await api.sb.storage.from("journey-media").remove([newPath]).catch(() => {});
          throw err;
        }
        if (p.newBlobKey) {
          revokeOfflinePreview(p.newBlobKey);
          await deleteOfflineBlob(p.newBlobKey);
          if (p.oldStoragePath && !String(p.oldStoragePath).startsWith("offline:")) {
            await api.sb.storage.from("journey-media").remove([p.oldStoragePath]).catch(() => {});
          }
        }
        return;
      }

      case "journey-delete":
        await api.deleteJourneyEntry(p.id, String(p.storagePath || "").startsWith("offline:") ? "" : p.storagePath);
        return;

      case "history-append":
        await api.appendHistory({ dbId: p.studentDbId, uid: p.uid, name: p.name }, p.entry);
        return;

      /* Educator Portal (Head-only) */
      case "edu-profile-save": {
        const edu = { ...p.edu };
        let newPhotoPath = null;
        if (p.photoBlobKey) {
          const blob = await getOfflineBlob(p.photoBlobKey);
          if (!blob) throw new Error("Offline educator photo could not be found on this device.");
          const fileObj = blob instanceof File
            ? blob
            : new File([blob], p.photoFileName || "photo.jpg", { type: p.photoMimeType || blob.type || "image/jpeg" });
          newPhotoPath = await api.uploadEducatorPhoto(edu.id, fileObj);
          edu.photoPath = newPhotoPath;
        } else if (p.removePhoto) {
          edu.photoPath = null;
        }
        try {
          await api.saveEducatorProfile(p.mode, edu);
        } catch (err) {
          if (newPhotoPath) await api.deleteEducatorPhoto(newPhotoPath).catch(() => {});
          throw err;
        }
        if (p.photoBlobKey) {
          revokeOfflinePreview(p.photoBlobKey);
          await deleteOfflineBlob(p.photoBlobKey);
        }
        if ((newPhotoPath || p.removePhoto) && p.oldPhotoPath && !String(p.oldPhotoPath).startsWith("offline:")) {
          await api.deleteEducatorPhoto(p.oldPhotoPath).catch(() => {});
        }
        return;
      }
      case "edu-attendance-save":
        await api.saveEducatorAttendance(p.educatorId, p.year, p.row);
        return;
      case "edu-attendance-delete":
        await api.deleteEducatorAttendance(p.educatorId, p.year, p.month);
        return;
      case "edu-proficiency-save":
        await api.saveEducatorProficiency(p.educatorId, p.year, p.langKey, p.ratingsMap);
        return;
      case "edu-evaluation-save":
        await api.saveEducatorEvaluation(p.educatorId, p.year, p.evalMap);
        return;
      case "edu-stage-save":
        await api.saveEducatorStage(p.educatorId, p.year, p.stageObj);
        return;
    }
  }

  async function hasLiveSession() {
    if (!window.SparklAPI || navigator.onLine === false) return false;
    try {
      const { data } = await window.SparklAPI.sb.auth.getSession();
      return Boolean(data && data.session);
    } catch {
      return false;
    }
  }

  async function flushQueue({ silent = false } = {}) {
    if (isSyncing) return { synced: 0, remaining: getPendingCount() };
    if (navigator.onLine === false || !window.SparklAPI) return { synced: 0, remaining: getPendingCount() };

    const queue = getQueue();
    if (!queue.length) {
      updateSyncUI();
      return { synced: 0, remaining: 0 };
    }

    const live = await hasLiveSession();
    if (!live) {
      updateSyncUI();
      if (!silent && typeof showToast === "function") {
        showToast("Back online — click the Pending badge to reconnect and sync.", {
          variant: "warning",
          prominent: true,
          duration: 7000
        });
      }
      return { synced: 0, remaining: queue.length, needsAuth: true };
    }

    const currentProfile = typeof window.getAuthProfile === "function" ? window.getAuthProfile() : null;
    const isHead = Boolean(currentProfile && currentProfile.rawRole === "head");

    isSyncing = true;
    updateSyncUI();
    let synced = 0;
    let syncedStudent = false;
    let syncedEdu = false;
    let stoppedByNetwork = false;

    for (let i = 0; i < queue.length; ) {
      const item = queue[i];
      if (String(item.type || "").startsWith("edu-") && !isHead) {
        i++;
        continue;
      }
      try {
        await executeItem(item, queue);
        if (String(item.type || "").startsWith("edu-")) syncedEdu = true;
        else syncedStudent = true;
        queue.splice(i, 1);
        synced++;
        writeJSON(QUEUE_KEY, queue);
      } catch (err) {
        item.retries = (item.retries || 0) + 1;
        item.lastError = err && err.message ? err.message : "Sync failed";
        writeJSON(QUEUE_KEY, queue);
        if (isNetworkError(err)) {
          stoppedByNetwork = true;
          break;
        }
        break;
      }
    }

    isSyncing = false;
    updateSyncUI();

    if (synced > 0) {
      if (syncedStudent && typeof window.reloadStudentPortalData === "function") {
        await window.reloadStudentPortalData().catch(() => {});
      }
      if (syncedEdu && typeof window.reloadEducatorPortalData === "function") {
        await window.reloadEducatorPortalData().catch(() => {});
      }
      if (typeof showToast === "function") {
        showToast(`Synced ${synced} offline ${synced === 1 ? "change" : "changes"}.`, {
          variant: "success",
          prominent: true
        });
      }
    } else if (!silent && !stoppedByNetwork && queue.length > 0 && queue[0].lastError) {
      if (typeof showToast === "function") {
        showToast(`Sync paused: ${queue[0].lastError}`, {
          variant: "error",
          prominent: true,
          duration: 7000
        });
      }
    }

    return { synced, remaining: queue.length };
  }

  function discardItem(queueId) {
    const queue = getQueue();
    const target = queue.find(i => i.queueId === queueId);
    if (target && target.payload) {
      if (target.payload.blobKey) { revokeOfflinePreview(target.payload.blobKey); deleteOfflineBlob(target.payload.blobKey); }
      if (target.payload.newBlobKey) { revokeOfflinePreview(target.payload.newBlobKey); deleteOfflineBlob(target.payload.newBlobKey); }
      if (target.payload.photoBlobKey) { revokeOfflinePreview(target.payload.photoBlobKey); deleteOfflineBlob(target.payload.photoBlobKey); }
    }
    setQueue(queue.filter(i => i.queueId !== queueId));
  }

  function clearQueueAll() {
    const queue = getQueue();
    queue.forEach(item => {
      if (item.payload && item.payload.blobKey) { revokeOfflinePreview(item.payload.blobKey); deleteOfflineBlob(item.payload.blobKey); }
      if (item.payload && item.payload.newBlobKey) { revokeOfflinePreview(item.payload.newBlobKey); deleteOfflineBlob(item.payload.newBlobKey); }
      if (item.payload && item.payload.photoBlobKey) { revokeOfflinePreview(item.payload.photoBlobKey); deleteOfflineBlob(item.payload.photoBlobKey); }
    });
    setQueue([]);
  }

  /* ---- Topbar Sync Pill, Login Offline Notes & Queue Modal ---- */
  function updateLoginOfflineNotes() {
    const isOffline = navigator.onLine === false;
    const savedCount = getOfflineAccountCount();
    document.querySelectorAll(".js-offline-login-note").forEach(el => {
      if (!isOffline) {
        el.hidden = true;
        return;
      }
      el.hidden = false;
      el.textContent = savedCount > 0
        ? `Offline mode · Sign in with an account previously used online on this device (${savedCount} saved).`
        : "Offline mode · Connect to the internet once to sign in and enable offline access on this device.";
    });
  }

  function updateSyncUI() {
    const isOnline = navigator.onLine !== false;
    const pending = getPendingCount();
    const failed = getFailedCount();

    updateLoginOfflineNotes();

    document.querySelectorAll(".js-net-status").forEach(el => {
      el.classList.remove("is-online", "is-offline", "is-syncing", "is-pending");
      const label = el.querySelector(".js-net-text");

      if (isSyncing) {
        el.classList.add("is-syncing");
        if (label) label.textContent = `Syncing (${pending})…`;
        el.title = `Syncing ${pending} pending changes…`;
      } else if (!isOnline) {
        el.classList.add("is-offline");
        if (label) label.textContent = pending ? `Offline · ${pending}` : "Offline";
        el.title = pending ? `Offline — ${pending} change(s) queued to sync when online.` : "Offline — edits will save locally and sync later.";
      } else if (pending > 0) {
        el.classList.add("is-pending");
        if (label) label.textContent = failed ? `Sync error (${pending})` : `Pending · ${pending}`;
        el.title = "Click to view sync queue and sync.";
      } else {
        el.classList.add("is-online");
        if (label) label.textContent = "Online";
        el.title = "Connected — all changes synced.";
      }

      el.classList.toggle("is-clickable", pending > 0);
      el.setAttribute("role", pending > 0 ? "button" : "status");
      if (pending > 0) el.setAttribute("tabindex", "0");
      else el.removeAttribute("tabindex");
    });
  }

  async function openSyncModal() {
    if (typeof openModal !== "function") return;
    const queue = getQueue();
    const isOnline = navigator.onLine !== false;
    const activeProfile = typeof window.getAuthProfile === "function" ? window.getAuthProfile() : null;
    const defaultEmail = activeProfile && activeProfile.email ? activeProfile.email : "";

    const body = !queue.length
      ? `<div class="year-empty">All changes are synced.</div>
         <div class="modal-actions"><button type="button" class="secondary-button" data-modal-cancel>Close</button></div>`
      : `<p class="form-hint" style="margin-bottom:12px">
          ${!isOnline
            ? "You are currently offline. These changes will sync automatically when your internet reconnects."
            : "These changes are waiting to sync."}
        </p>
        <div id="syncReconnectBox" class="sync-reconnect-box" hidden>
          <p class="form-hint" style="margin-bottom:8px;color:var(--ink)"><strong>Reconnect online to sync:</strong> You signed in offline, so enter your password once to reconnect and sync your changes.</p>
          <p id="syncReconnectErr" class="form-error" role="alert" hidden></p>
          <div class="form-row">
            <div class="form-group"><label for="syncEmail">Email</label><input id="syncEmail" type="email" value="${escapeHTML(defaultEmail)}" autocomplete="username"></div>
            <div class="form-group"><label for="syncPass">Password</label><input id="syncPass" type="password" placeholder="Enter password" autocomplete="current-password"></div>
          </div>
          <div style="display:flex;justify-content:flex-end;margin-top:10px">
            <button type="button" class="primary-button" id="syncReconnectBtn">Reconnect &amp; Sync</button>
          </div>
        </div>
        <ul class="sync-queue-list">
          ${queue.map(item => `
            <li class="sync-queue-item${item.lastError ? " has-error" : ""}">
              <div>
                <strong>${escapeHTML(item.label || item.type)}</strong>
                <span class="sync-queue-meta">${new Date(item.createdAt).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "numeric", minute: "2-digit" })}</span>
                ${item.lastError ? `<span class="sync-queue-err">${escapeHTML(item.lastError)}</span>` : ""}
              </div>
              <button type="button" class="row-action row-action-sm row-action-delete" data-sync-discard="${escapeHTML(item.queueId)}">Discard</button>
            </li>`).join("")}
        </ul>
        <div class="modal-actions">
          <button type="button" class="secondary-button" data-modal-cancel>Close</button>
          <button type="button" class="primary-button" id="syncNowBtn"${!isOnline ? " disabled" : ""}>${isOnline ? "Sync Now" : "Waiting for Internet…"}</button>
        </div>`;

    openModal(`Offline Sync Queue (${queue.length})`, body, { entity: "sync-queue" });

    if (queue.length && isOnline && window.SparklAPI) {
      const live = await hasLiveSession();
      const box = document.getElementById("syncReconnectBox");
      const syncBtn = document.getElementById("syncNowBtn");
      if (!live && box) {
        box.hidden = false;
        if (syncBtn) syncBtn.hidden = true;
      }
    } else if (queue.length && isOnline && !window.SparklAPI) {
      const syncBtn = document.getElementById("syncNowBtn");
      if (syncBtn) {
        syncBtn.textContent = "Refresh to Reconnect & Sync";
        syncBtn.onclick = () => location.reload();
      }
    }
  }

  document.addEventListener("click", event => {
    const pill = event.target.closest(".js-net-status");
    if (pill && getPendingCount() > 0) {
      openSyncModal();
      return;
    }
    const discardBtn = event.target.closest("[data-sync-discard]");
    if (discardBtn) {
      discardItem(discardBtn.dataset.syncDiscard);
      openSyncModal();
      return;
    }
    if (event.target.closest("#syncReconnectBtn")) {
      const btn = event.target.closest("#syncReconnectBtn");
      const errEl = document.getElementById("syncReconnectErr");
      const email = (document.getElementById("syncEmail") || {}).value || "";
      const pass = (document.getElementById("syncPass") || {}).value || "";
      if (!window.SparklAPI) {
        if (errEl) { errEl.textContent = "Reload the page while online to reconnect."; errEl.hidden = false; }
        return;
      }
      if (errEl) errEl.hidden = true;
      btn.disabled = true;
      btn.textContent = "Reconnecting…";
      window.SparklAPI.signIn(email, pass)
        .then(async profile => {
          await saveOfflineCredential(email, pass, profile);
          if (typeof window.setAuthProfile === "function") window.setAuthProfile(profile);
          if (typeof window.resetIdleTimer === "function") window.resetIdleTimer();
          await flushQueue({ silent: false });
          if (getPendingCount() === 0 && typeof closeModal === "function") closeModal();
          else openSyncModal();
        })
        .catch(err => {
          if (errEl) { errEl.textContent = err && err.message ? err.message : "Could not reconnect."; errEl.hidden = false; }
        })
        .finally(() => {
          btn.disabled = false;
          btn.textContent = "Reconnect & Sync";
        });
      return;
    }
    if (event.target.closest("#syncNowBtn")) {
      event.target.disabled = true;
      event.target.textContent = "Syncing…";
      flushQueue({ silent: false }).then(res => {
        if (getPendingCount() === 0 && typeof closeModal === "function") closeModal();
        else if (res && res.needsAuth) openSyncModal();
        else openSyncModal();
      });
    }
  });

  document.addEventListener("keydown", event => {
    if ((event.key === "Enter" || event.key === " ") && event.target.classList && event.target.classList.contains("js-net-status") && getPendingCount() > 0) {
      event.preventDefault();
      openSyncModal();
    }
  });

  window.addEventListener("online", () => {
    updateSyncUI();
    setTimeout(() => flushQueue({ silent: false }), 700);
  });
  window.addEventListener("offline", updateSyncUI);

  setInterval(() => {
    if (!isSyncing && navigator.onLine !== false && getPendingCount() > 0 && getFailedCount() === 0) {
      flushQueue({ silent: true });
    }
  }, 30000);

  window.SparklOffline = {
    isLocalId,
    makeLocalId,
    isNetworkError,
    saveOfflineCredential,
    verifyOfflineLogin,
    getOfflineAccountCount,
    saveProfileCache,
    loadProfileCache,
    saveSnapshot,
    loadSnapshot,
    saveEduSnapshot,
    loadEduSnapshot,
    clearActiveSession,
    clearCachesOnLogout,
    putOfflineBlob,
    getOfflineBlob,
    deleteOfflineBlob,
    getOfflinePreviewUrl,
    revokeOfflinePreview,
    getQueue,
    getPendingCount,
    enqueue,
    flushQueue,
    hasLiveSession,
    clearQueueAll,
    updateSyncUI,
    openSyncModal
  };
})();