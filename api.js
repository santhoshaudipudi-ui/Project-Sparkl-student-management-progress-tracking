/* ============================================================
   Project SparkL — Supabase API Layer (window.SparklAPI)
   Replaces localStorage, IndexedDB & hardcoded demo auth.
   ============================================================ */
(function () {
  const url = window.SUPABASE_URL || "";
  const anonKey = window.SUPABASE_ANON_KEY || "";

  if (!window.supabase || !url.startsWith("https://") || !anonKey || anonKey.includes("YOUR-")) {
    console.warn("SparklAPI: Supabase config missing or not yet filled in supabase-config.js.");
    window.SparklAPI = null;
    return;
  }

  // detectSessionInUrl: false keeps Supabase from interfering with hash routes (#/students)
  const sb = window.supabase.createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false
    }
  });

  const JOURNEY_BUCKET = "journey-media";
  const STUDENT_PHOTO_BUCKET = "student-photos";
  const EDUCATOR_PHOTO_BUCKET = "educator-photos";
  const STAGE_NAMES = [
    "Stage 1 · Onboarding & Baseline",
    "Stage 2 · Classroom Planning",
    "Stage 3 · Core Delivery",
    "Stage 4 · Student Assessments",
    "Stage 5 · Documentation & Journey",
    "Stage 6 · Year-End Review"
  ];

  // Cached centres lookup
  let centreByCode = {};
  let codeByCentre = {};

  async function loadCentres() {
    const { data, error } = await sb.from("centres").select("code, name").order("name");
    if (error) throw error;
    centreByCode = {};
    codeByCentre = {};
    (data || []).forEach(c => {
      centreByCode[c.code] = c.name;
      codeByCentre[c.name] = c.code;
    });
    return data || [];
  }

  function toCentreName(code) {
    return centreByCode[code] || code || "";
  }

  function toCentreCode(nameOrCode) {
    if (!nameOrCode) return null;
    return codeByCentre[nameOrCode] || (centreByCode[nameOrCode] ? nameOrCode : null);
  }

  /* ---- Mapping helpers (DB snake_case <-> Frontend camelCase) ---- */
  function mapStudent(row, transferHistory = []) {
    return {
      dbId: row.id,
      uid: row.uid,
      originalUid: row.original_uid,
      name: row.name,
      dateOfBirth: row.date_of_birth || null,
      gender: row.gender || null,
      centreCode: row.centre_code,
      centre: toCentreName(row.centre_code),
      motherTongue: row.mother_tongue || null,
      schoolName: row.school_name || null,
      schoolGrade: row.school_grade || null,
      medium: row.medium || null,
      enrolmentMonth: row.enrolment_month || null,
      exitMonth: row.exit_month || null,
      familyBackground: row.family_background || null,
      photoPath: row.photo_path || null,
      transferHistory
    };
  }

  function mapHistoryRow(row) {
    return {
      id: row.id,
      studentDbId: row.student_id,
      studentKey: row.student_id,
      uid: row.student_uid_snapshot,
      studentName: row.student_name_snapshot,
      timestamp: row.created_at,
      kind: row.kind,
      title: row.title,
      summary: row.summary || "",
      changes: row.changes || null,
      transfer: row.transfer_meta || null,
      note: row.note || "",
      actor: row.actor_name
    };
  }

  function mapTransferRequest(row, studentNameMap = {}) {
    return {
      id: row.id,
      studentDbId: row.student_id,
      studentKey: row.student_id,
      previousUid: row.previous_uid,
      newUid: row.new_uid || null,
      studentName: studentNameMap[row.student_id] || row.previous_uid,
      fromCentreCode: row.from_centre_code,
      toCentreCode: row.to_centre_code,
      fromCentre: toCentreName(row.from_centre_code),
      toCentre: toCentreName(row.to_centre_code),
      transferDate: row.transfer_date,
      reason: row.reason || "",
      status: row.status,
      requestedAt: row.requested_at,
      reviewedAt: row.reviewed_at || null,
      adminNote: row.admin_note || ""
    };
  }

  /* ---- Auth ---- */
  async function fetchCurrentProfile(knownUser = null) {
    let authUser = knownUser;
    if (!authUser) {
      const { data: sessionData, error: sessionErr } = await sb.auth.getSession();
      if (sessionErr) throw sessionErr;
      if (!sessionData || !sessionData.session) return null;
      authUser = sessionData.session.user;
    }

    const { data, error } = await sb
      .from("educators")
      .select("id, name, email, phone, centre_code, role, date_of_joining")
      .eq("auth_user_id", authUser.id)
      .maybeSingle();

    if (error) {
      console.error("Educator profile fetch error:", error);
      throw new Error(`Profile query error: ${error.message} (${error.code || "unknown"})`);
    }
    if (!data) {
      console.warn("No educator row matched auth_user_id:", authUser.id);
      return null;
    }

    await loadCentres().catch(() => {});
    return {
      id: data.id,
      authUserId: authUser.id,
      name: data.name,
      email: data.email,
      phone: data.phone || "",
      centreCode: data.centre_code,
      centre: data.centre_code ? toCentreName(data.centre_code) : "All Centres",
      role: data.role === "head" ? "NGO Head" : (data.role === "donor" ? "Donor" : "Educator"),
      rawRole: data.role
    };
  }

  async function signIn(email, password, { requireHead = false } = {}) {
    const { data, error } = await sb.auth.signInWithPassword({
      email: String(email || "").trim().toLowerCase(),
      password: String(password || "")
    });
    if (error) throw new Error(error.message || "Invalid email or password.");

    const profile = await fetchCurrentProfile(data.user);
    if (!profile) {
      await sb.auth.signOut();
      throw new Error(`No educator row linked to Auth UID: ${data.user.id}`);
    }
    if (requireHead && profile.rawRole !== "head") {
      await sb.auth.signOut();
      throw new Error("This account does not have Head-only access to the Educator Portal.");
    }
    return profile;
  }

  async function signOut() {
    await sb.auth.signOut();
  }

  /* ---- Student Portal Data Load & CRUD ---- */
  async function loadStudentPortalData() {
    await loadCentres();

    const [
      stuRes, trHistRes, lvlRes, asmRes, attRes,
      sumRes, obsRes, jrnRes, histRes, trReqRes
    ] = await Promise.all([
      sb.from("students").select("*").order("uid"),
      sb.from("student_transfer_history").select("*").order("transfer_date"),
      sb.from("learning_levels").select("*"),
      sb.from("assessments").select("*"),
      sb.from("student_attendance").select("*").order("attendance_date"),
      sb.from("feedback_summaries").select("*"),
      sb.from("observations").select("*").order("observation_date", { ascending: false }),
      sb.from("journey_entries").select("*").order("entry_date", { ascending: false }),
      sb.from("change_history").select("*").order("created_at", { ascending: false }),
      sb.from("transfer_requests").select("*").order("requested_at", { ascending: false })
    ]);

    for (const r of [stuRes, trHistRes, lvlRes, asmRes, attRes, sumRes, obsRes, jrnRes, histRes, trReqRes]) {
      if (r.error) throw r.error;
    }

    const histByStudent = {};
    (trHistRes.data || []).forEach(h => {
      if (!histByStudent[h.student_id]) histByStudent[h.student_id] = [];
      histByStudent[h.student_id].push({
        date: h.transfer_date,
        previousCentre: toCentreName(h.from_centre_code),
        newCentre: toCentreName(h.to_centre_code)
      });
    });

    const uidById = {};
    const nameById = {};
    const students = (stuRes.data || []).map(row => {
      uidById[row.id] = row.uid;
      nameById[row.id] = row.name;
      return mapStudent(row, histByStudent[row.id] || []);
    });

    const learningLevels = (lvlRes.data || []).map(r => ({
      id: r.id,
      studentDbId: r.student_id,
      uid: uidById[r.student_id],
      year: r.academic_year,
      subject: r.subject,
      start: r.start_level,
      end: r.end_level
    }));

    const assessments = (asmRes.data || []).map(r => ({
      id: r.id,
      studentDbId: r.student_id,
      uid: uidById[r.student_id],
      year: r.academic_year,
      subject: r.subject,
      test: Number(r.test_number),
      level: r.recorded_level,
      remarks: r.remarks || ""
    }));

    const attendance = (attRes.data || []).map(r => ({
      id: r.id,
      studentDbId: r.student_id,
      uid: uidById[r.student_id],
      date: r.attendance_date,
      status: r.status
    }));

    const observations = (obsRes.data || []).map(r => ({
      id: r.id,
      studentDbId: r.student_id,
      uid: uidById[r.student_id],
      year: r.academic_year,
      cardTitle: r.card_title,
      category: r.criterion,
      date: r.observation_date,
      text: r.note
    }));

    const journeyEntries = (jrnRes.data || []).map(r => ({
      id: r.id,
      studentDbId: r.student_id,
      uid: uidById[r.student_id],
      year: r.academic_year,
      date: r.entry_date,
      mediaType: r.media_type,
      storagePath: r.storage_path,
      mimeType: r.mime_type || "",
      fileName: r.file_name || "",
      fileSize: r.file_size || 0,
      caption: r.caption
    }));

    const feedbackOverrides = {};
    (sumRes.data || []).forEach(r => {
      const uid = uidById[r.student_id];
      if (!uid) return;
      feedbackOverrides[`${uid}|${r.academic_year}|${r.card_title}|${r.criterion}`] = r.summary_text;
    });

    const changeHistory = (histRes.data || []).map(mapHistoryRow);
    const transferRequests = (trReqRes.data || []).map(r => mapTransferRequest(r, nameById));

    return {
      students,
      appData: {
        learningLevels,
        assessments,
        attendance,
        observations,
        journeyEntries,
        feedbackOverrides
      },
      changeHistory,
      transferRequests
    };
  }

  async function generateStudentUid(centreName, enrolmentMonth) {
    const centreCode = toCentreCode(centreName);
    const { data, error } = await sb.rpc("generate_student_uid", {
      p_centre_code: centreCode,
      p_enrolment_month: enrolmentMonth
    });
    if (error) throw error;
    return data;
  }

  async function createStudent(studentInput) {
    const centreCode = toCentreCode(studentInput.centre);
    const uid = await generateStudentUid(studentInput.centre, studentInput.enrolmentMonth);
    const { data, error } = await sb
      .from("students")
      .insert({
        uid,
        original_uid: uid,
        name: studentInput.name,
        date_of_birth: studentInput.dateOfBirth,
        gender: studentInput.gender,
        centre_code: centreCode,
        mother_tongue: studentInput.motherTongue,
        school_name: studentInput.schoolName,
        school_grade: studentInput.schoolGrade,
        medium: studentInput.medium,
        enrolment_month: studentInput.enrolmentMonth,
        exit_month: studentInput.exitMonth || null,
        family_background: studentInput.familyBackground || null,
        photo_path: studentInput.photoPath || null
      })
      .select("*")
      .single();
    if (error) throw error;
    return mapStudent(data, []);
  }

  async function updateStudentProfile(studentDbId, patch) {
    const payload = {
      name: patch.name,
      date_of_birth: patch.dateOfBirth,
      gender: patch.gender,
      mother_tongue: patch.motherTongue,
      school_name: patch.schoolName,
      school_grade: patch.schoolGrade,
      medium: patch.medium,
      exit_month: patch.exitMonth || null,
      family_background: patch.familyBackground || null
    };
    if (Object.prototype.hasOwnProperty.call(patch, "photoPath")) {
      payload.photo_path = patch.photoPath || null;
    }
    const { data, error } = await sb
      .from("students")
      .update(payload)
      .eq("id", studentDbId)
      .select("*")
      .single();
    if (error) throw error;
    return mapStudent(data);
  }

  /* ---- Student Profile Photo Storage ---- */
  async function setStudentPhotoPath(studentDbId, photoPath) {
    const { error } = await sb
      .from("students")
      .update({ photo_path: photoPath || null })
      .eq("id", studentDbId);
    if (error) throw error;
  }

  async function uploadStudentPhoto(studentDbId, file) {
    const ext = String(file.name || "").split(".").pop().toLowerCase() || "jpg";
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const path = `${studentDbId}/${safeName}`;
    const { error } = await sb.storage.from(STUDENT_PHOTO_BUCKET).upload(path, file, {
      contentType: file.type || "image/jpeg",
      upsert: false
    });
    if (error) throw error;
    return path;
  }

  async function getStudentPhotoSignedUrl(storagePath, expiresSeconds = 3600) {
    const { data, error } = await sb.storage
      .from(STUDENT_PHOTO_BUCKET)
      .createSignedUrl(storagePath, expiresSeconds);
    if (error) throw error;
    return data.signedUrl;
  }

  async function deleteStudentPhoto(storagePath) {
    if (!storagePath || String(storagePath).startsWith("offline:")) return;
    await sb.storage.from(STUDENT_PHOTO_BUCKET).remove([storagePath]);
  }

  async function upsertLearningLevel(studentDbId, record) {
    const payload = {
      student_id: studentDbId,
      academic_year: record.year,
      subject: record.subject,
      start_level: record.start,
      end_level: record.end
    };
    const q = record.id
      ? sb.from("learning_levels").update(payload).eq("id", record.id).select("*").single()
      : sb.from("learning_levels").insert(payload).select("*").single();
    const { data, error } = await q;
    if (error) throw error;
    return data;
  }

  async function deleteLearningLevel(id) {
    const { error } = await sb.from("learning_levels").delete().eq("id", id);
    if (error) throw error;
  }

  async function upsertAssessment(studentDbId, record) {
    const payload = {
      student_id: studentDbId,
      academic_year: record.year,
      subject: record.subject,
      test_number: Number(record.test),
      recorded_level: record.level,
      remarks: record.remarks || ""
    };
    const q = record.id
      ? sb.from("assessments").update(payload).eq("id", record.id).select("*").single()
      : sb.from("assessments").insert(payload).select("*").single();
    const { data, error } = await q;
    if (error) throw error;
    return data;
  }

  async function deleteAssessment(id) {
    const { error } = await sb.from("assessments").delete().eq("id", id);
    if (error) throw error;
  }

  async function upsertStudentAttendance(studentDbId, record) {
    const payload = {
      student_id: studentDbId,
      attendance_date: record.date,
      status: record.status
    };
    const q = record.id
      ? sb.from("student_attendance").update(payload).eq("id", record.id).select("*").single()
      : sb.from("student_attendance").insert(payload).select("*").single();
    const { data, error } = await q;
    if (error) throw error;
    return data;
  }

  async function deleteStudentAttendance(id) {
    const { error } = await sb.from("student_attendance").delete().eq("id", id);
    if (error) throw error;
  }

  async function upsertObservation(studentDbId, record) {
    const payload = {
      student_id: studentDbId,
      academic_year: record.year,
      card_title: record.cardTitle,
      criterion: record.category,
      observation_date: record.date,
      note: record.text
    };
    const q = record.id
      ? sb.from("observations").update(payload).eq("id", record.id).select("*").single()
      : sb.from("observations").insert(payload).select("*").single();
    const { data, error } = await q;
    if (error) throw error;
    return data;
  }

  async function deleteObservation(id) {
    const { error } = await sb.from("observations").delete().eq("id", id);
    if (error) throw error;
  }

  async function setFeedbackSummary(studentDbId, year, cardTitle, criterion, summaryText) {
    const { error } = await sb.from("feedback_summaries").upsert({
      student_id: studentDbId,
      academic_year: year,
      card_title: cardTitle,
      criterion,
      summary_text: summaryText
    }, { onConflict: "student_id,academic_year,card_title,criterion" });
    if (error) throw error;
  }

  /* ---- My Journey Storage + Metadata ---- */
  async function uploadJourneyFile(studentDbId, file) {
    const ext = String(file.name || "").split(".").pop().toLowerCase() || "bin";
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const path = `${studentDbId}/${safeName}`;
    const { error } = await sb.storage.from(JOURNEY_BUCKET).upload(path, file, {
      contentType: file.type || undefined,
      upsert: false
    });
    if (error) throw error;
    return path;
  }

  async function getJourneySignedUrl(storagePath, expiresSeconds = 3600) {
    const { data, error } = await sb.storage
      .from(JOURNEY_BUCKET)
      .createSignedUrl(storagePath, expiresSeconds);
    if (error) throw error;
    return data.signedUrl;
  }

  async function deleteJourneyFile(storagePath) {
    if (!storagePath) return;
    await sb.storage.from(JOURNEY_BUCKET).remove([storagePath]);
  }

  async function createJourneyEntry(studentDbId, meta) {
    const { data, error } = await sb.from("journey_entries").insert({
      student_id: studentDbId,
      academic_year: meta.year,
      entry_date: meta.date,
      media_type: meta.mediaType,
      storage_path: meta.storagePath,
      mime_type: meta.mimeType || null,
      file_name: meta.fileName || null,
      file_size: meta.fileSize || null,
      caption: meta.caption
    }).select("*").single();
    if (error) throw error;
    return data;
  }

  async function updateJourneyEntry(id, patch) {
    const payload = {
      academic_year: patch.year,
      entry_date: patch.date,
      caption: patch.caption
    };
    if (patch.storagePath) {
      payload.media_type = patch.mediaType;
      payload.storage_path = patch.storagePath;
      payload.mime_type = patch.mimeType || null;
      payload.file_name = patch.fileName || null;
      payload.file_size = patch.fileSize || null;
    }
    const { data, error } = await sb.from("journey_entries").update(payload).eq("id", id).select("*").single();
    if (error) throw error;
    return data;
  }

  async function deleteJourneyEntry(id, storagePath) {
    const { error } = await sb.from("journey_entries").delete().eq("id", id);
    if (error) throw error;
    await deleteJourneyFile(storagePath).catch(() => {});
  }

  /* ---- Audit Log ---- */
  async function appendHistory(student, entry) {
    const { data, error } = await sb.from("change_history").insert({
      student_id: student ? student.dbId : null,
      student_uid_snapshot: student ? student.uid : (entry.uid || ""),
      student_name_snapshot: student ? student.name : (entry.studentName || ""),
      kind: entry.kind || "updated",
      title: entry.title,
      summary: entry.summary || "",
      changes: entry.changes || null,
      transfer_meta: entry.transfer || null,
      note: entry.note || "",
      actor_name: entry.actor || "Educator"
    }).select("*").single();
    if (error) throw error;
    return mapHistoryRow(data);
  }

  /* ---- Transfers ---- */
  async function fetchTransferRequests() {
    await loadCentres();
    const [reqRes, stuRes] = await Promise.all([
      sb.from("transfer_requests").select("*").order("requested_at", { ascending: false }),
      sb.from("students").select("id, name")
    ]);
    if (reqRes.error) throw reqRes.error;
    const nameMap = {};
    (stuRes.data || []).forEach(s => { nameMap[s.id] = s.name; });
    return (reqRes.data || []).map(r => mapTransferRequest(r, nameMap));
  }

  async function createTransferRequest(student, { toCentre, transferDate, reason }) {
    const { data, error } = await sb.from("transfer_requests").insert({
      student_id: student.dbId,
      previous_uid: student.uid,
      from_centre_code: toCentreCode(student.centre),
      to_centre_code: toCentreCode(toCentre),
      transfer_date: transferDate,
      reason: reason || "",
      status: "pending"
    }).select("*").single();
    if (error) throw error;
    return mapTransferRequest(data, { [student.dbId]: student.name });
  }

  async function reviewTransferRequest(requestId, decision, adminNote = "") {
    const { data, error } = await sb.rpc("review_transfer_request", {
      p_request_id: requestId,
      p_decision: decision,
      p_admin_note: adminNote || ""
    });
    if (error) throw error;
    return data;
  }

  /* ---- Educator Portal (Head-only) ---- */
  function emptyEduYear() {
    return {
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

  async function loadEducatorsFull() {
    await loadCentres();
    const [eduRes, attRes, profRes, evalRes, tgtRes] = await Promise.all([
      sb.from("educators").select("*").neq("role", "head").order("id"),
      sb.from("educator_attendance").select("*"),
      sb.from("educator_proficiency").select("*"),
      sb.from("educator_evaluations").select("*"),
      sb.from("educator_targets").select("*").order("stage")
    ]);
    for (const r of [eduRes, attRes, profRes, evalRes, tgtRes]) {
      if (r.error) throw r.error;
    }

    const byId = {};
    const list = (eduRes.data || []).map(e => {
      const obj = {
        id: e.id,
        name: e.name,
        centre: e.centre_code ? toCentreName(e.centre_code) : "",
        centreCode: e.centre_code || "",
        dateOfJoining: e.date_of_joining || "",
        email: e.email || "",
        phone: e.phone || "",
        photoPath: e.photo_path || null,
        hasLogin: Boolean(e.auth_user_id),
        records: {}
      };
      byId[e.id] = obj;
      return obj;
    });

    const ensure = (eduId, yr) => {
      const e = byId[eduId];
      if (!e) return null;
      if (!e.records[yr]) e.records[yr] = emptyEduYear();
      return e.records[yr];
    };

    (attRes.data || []).forEach(r => {
      const rec = ensure(r.educator_id, r.academic_year);
      if (rec) rec.attendance.push({ month: r.month, conducted: r.conducted, present: r.present });
    });
    (profRes.data || []).forEach(r => {
      const rec = ensure(r.educator_id, r.academic_year);
      if (rec && rec[r.language]) rec[r.language][r.criterion] = { rating: r.rating, note: r.note || "" };
    });
    (evalRes.data || []).forEach(r => {
      const rec = ensure(r.educator_id, r.academic_year);
      if (rec) rec.evaluation[r.criterion_key] = { rating: r.rating, note: r.note || "" };
    });
    (tgtRes.data || []).forEach(r => {
      const rec = ensure(r.educator_id, r.academic_year);
      if (!rec) return;
      const target = rec.targets.find(t => t.stage === r.stage);
      if (target) {
        target.name = r.name;
        target.status = r.status;
        target.updatedDate = r.updated_date || "";
        target.note = r.note || "";
      }
    });

    return list;
  }

  async function saveEducatorProfile(mode, edu) {
    const payload = {
      id: edu.id,
      name: edu.name,
      centre_code: toCentreCode(edu.centre),
      date_of_joining: edu.dateOfJoining || null,
      email: edu.email || `${edu.id.toLowerCase()}@sparkl.org`,
      phone: edu.phone || "",
      role: "educator"
    };
    if (Object.prototype.hasOwnProperty.call(edu, "photoPath")) {
      payload.photo_path = edu.photoPath || null;
    }
    const updateData = {
      name: payload.name,
      centre_code: payload.centre_code,
      date_of_joining: payload.date_of_joining,
      email: payload.email,
      phone: payload.phone
    };
    if (Object.prototype.hasOwnProperty.call(edu, "photoPath")) {
      updateData.photo_path = payload.photo_path;
    }
    const q = mode === "edit"
      ? sb.from("educators").update(updateData).eq("id", edu.id)
      : sb.from("educators").insert(payload);
    const { error } = await q;
    if (error) throw error;
  }

  /* ---- Educator Profile Photo Storage ---- */
  async function setEducatorPhotoPath(educatorId, photoPath) {
    const { error } = await sb
      .from("educators")
      .update({ photo_path: photoPath || null })
      .eq("id", educatorId);
    if (error) throw error;
  }

  async function uploadEducatorPhoto(educatorId, file) {
    const ext = String(file.name || "").split(".").pop().toLowerCase() || "jpg";
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const path = `${educatorId}/${safeName}`;
    const { error } = await sb.storage.from(EDUCATOR_PHOTO_BUCKET).upload(path, file, {
      contentType: file.type || "image/jpeg",
      upsert: false
    });
    if (error) throw error;
    return path;
  }

  async function getEducatorPhotoSignedUrl(storagePath, expiresSeconds = 3600) {
    const { data, error } = await sb.storage
      .from(EDUCATOR_PHOTO_BUCKET)
      .createSignedUrl(storagePath, expiresSeconds);
    if (error) throw error;
    return data.signedUrl;
  }

  async function deleteEducatorPhoto(storagePath) {
    if (!storagePath || String(storagePath).startsWith("offline:")) return;
    await sb.storage.from(EDUCATOR_PHOTO_BUCKET).remove([storagePath]);
  }

  async function saveEducatorAttendance(educatorId, year, row) {
    const { error } = await sb.from("educator_attendance").upsert({
      educator_id: educatorId,
      academic_year: year,
      month: row.month,
      conducted: row.conducted,
      present: row.present
    }, { onConflict: "educator_id,academic_year,month" });
    if (error) throw error;
  }

  async function deleteEducatorAttendance(educatorId, year, month) {
    const { error } = await sb.from("educator_attendance")
      .delete()
      .match({ educator_id: educatorId, academic_year: year, month });
    if (error) throw error;
  }

  async function saveEducatorProficiency(educatorId, year, langKey, ratingsMap) {
    const rows = Object.entries(ratingsMap).map(([criterion, val]) => ({
      educator_id: educatorId,
      academic_year: year,
      language: langKey,
      criterion,
      rating: val.rating,
      note: val.note || ""
    }));
    const { error } = await sb.from("educator_proficiency").upsert(rows, {
      onConflict: "educator_id,academic_year,language,criterion"
    });
    if (error) throw error;
  }

  async function saveEducatorEvaluation(educatorId, year, evalMap) {
    const rows = Object.entries(evalMap).map(([criterion_key, val]) => ({
      educator_id: educatorId,
      academic_year: year,
      criterion_key,
      rating: val.rating,
      note: val.note || ""
    }));
    const { error } = await sb.from("educator_evaluations").upsert(rows, {
      onConflict: "educator_id,academic_year,criterion_key"
    });
    if (error) throw error;
  }

  async function saveEducatorStage(educatorId, year, stageObj) {
    const { error } = await sb.from("educator_targets").upsert({
      educator_id: educatorId,
      academic_year: year,
      stage: stageObj.stage,
      name: stageObj.name,
      status: stageObj.status,
      updated_date: stageObj.updatedDate || null,
      note: stageObj.note || ""
    }, { onConflict: "educator_id,academic_year,stage" });
    if (error) throw error;
  }
  /* ---- Password Recovery & Head-only Educator Auth Management ---- */
  async function consumeRecoveryUrl() {
    // Implicit flow: #access_token=...&refresh_token=...&type=recovery
    const hash = window.location.hash || "";
    const search = new URLSearchParams(window.location.search || "");

    // Surface expired / already-used link errors instead of silently landing on Home
    if (hash.includes("error=") || hash.includes("error_description=") || search.has("error") || search.has("error_description")) {
      const hParams = new URLSearchParams(hash.replace(/^#/, ""));
      const rawMsg =
        hParams.get("error_description") ||
        search.get("error_description") ||
        hParams.get("error") ||
        search.get("error") ||
        "Password reset link is invalid or has expired.";
      history.replaceState(null, "", window.location.pathname + "#/");
      throw new Error(rawMsg.replace(/\+/g, " "));
    }

    // PKCE flow: ?code=...
    
    const code = search.get("code");
    if (code) {
      const { error } = await sb.auth.exchangeCodeForSession(code);
      if (error) throw new Error(error.message || "Password reset link is invalid or expired.");
      history.replaceState(null, "", window.location.pathname + "#/reset-password");
      return true;
    }

    return false;
  }

  async function sendPasswordResetEmail(email) {
    const clean = String(email || "").trim().toLowerCase();
    if (!clean || !clean.includes("@")) throw new Error("Enter a valid email address.");
    const redirectTo = window.location.origin + window.location.pathname;
    const { error } = await sb.auth.resetPasswordForEmail(clean, { redirectTo });
    if (error) throw new Error(error.message || "Could not send password reset email.");
    return true;
  }

  async function updateMyPassword(newPassword) {
    const pass = String(newPassword || "");
    if (pass.length < 8) throw new Error("Password must be at least 8 characters.");
    const { error } = await sb.auth.updateUser({ password: pass });
    if (error) throw new Error(error.message || "Could not update password.");
    return true;
  }

  async function manageEducatorAuth(payload) {
    const { data, error } = await sb.functions.invoke("manage-educator-auth", { body: payload });
    if (error) {
      let msg = error.message || "Could not complete login account action.";
      try {
        if (error.context && typeof error.context.json === "function") {
          const parsed = await error.context.json();
          if (parsed && parsed.error) msg = parsed.error;
        }
      } catch { /* ignore */ }
      throw new Error(msg);
    }
    if (data && data.error) throw new Error(data.error);
    return data;
  }
  window.SparklAPI = {
    sb,
    loadCentres,
    toCentreName,
    toCentreCode,
    fetchCurrentProfile,
    signIn,
    signOut,
    loadStudentPortalData,
    generateStudentUid,
    createStudent,
    updateStudentProfile,
    setStudentPhotoPath,
    uploadStudentPhoto,
    getStudentPhotoSignedUrl,
    deleteStudentPhoto,
    upsertLearningLevel,
    deleteLearningLevel,
    upsertAssessment,
    deleteAssessment,
    upsertStudentAttendance,
    deleteStudentAttendance,
    upsertObservation,
    deleteObservation,
    setFeedbackSummary,
    uploadJourneyFile,
    getJourneySignedUrl,
    createJourneyEntry,
    updateJourneyEntry,
    deleteJourneyEntry,
    appendHistory,
    fetchTransferRequests,
    createTransferRequest,
    reviewTransferRequest,
    loadEducatorsFull,
    saveEducatorProfile,
    setEducatorPhotoPath,
    uploadEducatorPhoto,
    getEducatorPhotoSignedUrl,
    deleteEducatorPhoto,
    saveEducatorAttendance,
    deleteEducatorAttendance,
    saveEducatorProficiency,
    saveEducatorEvaluation,
    saveEducatorStage,
    consumeRecoveryUrl,
    sendPasswordResetEmail,
    updateMyPassword,
    manageEducatorAuth,
  };
})();