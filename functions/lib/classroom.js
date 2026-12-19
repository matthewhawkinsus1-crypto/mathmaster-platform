// COLD START. `googleapis` is the client for every Google API: about 950
// modules, half a second and 45 MB of heap to load. platformEntry.js loads the
// Classroom section entries, which load this file, so a require at the top put
// all of that into every instance of every function, the ones that never talk
// to Google included (answer ingestion, Live Challenge, secure tests).
//
// Two things keep that out:
//   - nothing Google is loaded until a function first builds a client;
//   - a function that does build one loads the two APIs this file uses, not
//     all of them: about 170 modules, 100 ms and 9 MB.
// `googleapis/build/src/apis/<name>` is the module the package's own `google`
// object builds each client from, so these are the same Classroom, Drive and
// OAuth2 classes `google.classroom()`, `google.drive()` and
// `google.auth.OAuth2` gave. The path is not a documented entry point of the
// package: tests/platform/functionsColdLoad.test.mjs checks, against the
// installed version, that it still resolves and still gives those classes,
// that the entry point loads nothing Google, and that building a client does
// not load the whole package.
let classroomApiModule = null;
function classroomApi() {
  if (!classroomApiModule) classroomApiModule = require("googleapis/build/src/apis/classroom");
  return classroomApiModule;
}

let driveApiModule = null;
function driveApi() {
  if (!driveApiModule) driveApiModule = require("googleapis/build/src/apis/drive");
  return driveApiModule;
}

const { getFirestore } = require("firebase-admin/firestore");
const { districtStampFor } = require("./districtStamp");
const { CLASSROOM_ERROR_STEPS, classroomStep } = require("./classroomPushErrors");
const {
  readGoogleClientId,
  readGoogleClientSecret,
  readPublicEnv,
} = require("./config");

// Classroom V2 stores one OAuth connection per MathMaster teacher. The legacy
// default document is retained only as a one-time migration source for the
// first teacher who upgrades from the original single-teacher integration.
const LEGACY_TEACHER_INTEGRATION_DOC = "teacherIntegrations/default";

const SCOPES = [
  "https://www.googleapis.com/auth/classroom.courses.readonly",
  "https://www.googleapis.com/auth/classroom.rosters.readonly",
  "https://www.googleapis.com/auth/classroom.profile.emails",
  "https://www.googleapis.com/auth/classroom.coursework.students",
  "https://www.googleapis.com/auth/classroom.topics",
  "https://www.googleapis.com/auth/classroom.courseworkmaterials",
  "https://www.googleapis.com/auth/drive.file",
];

/*
 * SEALING A TEACHER'S GOOGLE TOKENS (decided by the district-platform lead,
 * 2026-12-10): encrypted in the application, AES-256-GCM, with a key from the
 * secret store (functions/shared/tokenSealing.mjs). Built with its switch OFF.
 *
 *   off (as shipped)  every write stores the tokens exactly as before, and no
 *                     key is asked for.
 *   on                every write stores them sealed.
 *   either way        a read accepts both forms: plain tokens are used as they
 *                     are (no key asked), sealed ones are opened with the key.
 *
 * The key is not bound at deploy time: binding a secret that does not exist
 * fails every deploy. It reaches this file through a key provider handed in
 * with configureTokenSealing, () => Promise<{ keyId, key, keysById }>, which
 * is asked only for a sealed record or a sealing write. Turning it on is two
 * steps for the owner and one code change, in
 * docs/handoffs/lanes/connectors-rostering.md.
 */
const SEAL_TEACHER_TOKENS = false;

let tokenSealingModule = null;
async function tokenSealing() {
  if (!tokenSealingModule) tokenSealingModule = await import("../shared/tokenSealing.mjs");
  return tokenSealingModule;
}

let tokenSealingConfig = { enabled: SEAL_TEACHER_TOKENS, keyProvider: null };
/** For the day the switch goes on, and for tests: whether writes seal, and where the key comes from. */
function configureTokenSealing({ enabled = SEAL_TEACHER_TOKENS, keyProvider = null } = {}) {
  tokenSealingConfig = { enabled: enabled === true, keyProvider };
}

async function sealingKeys() {
  if (typeof tokenSealingConfig.keyProvider !== "function") {
    throw new Error("A teacher's Google connection is sealed, but no sealing key is available to this function.");
  }
  return tokenSealingConfig.keyProvider();
}

/** The form tokens are stored in: sealed with the switch on; the tokens themselves, as always, with it off. */
async function storedTokenForm(tokens) {
  if (!tokenSealingConfig.enabled) return tokens;
  const { seal } = await tokenSealing();
  const { keyId, key } = await sealingKeys();
  return seal(tokens, key, keyId);
}

/** Stored tokens in either form, as tokens. Plain ones are returned as they are, without asking for a key. */
async function readStoredTokens(value) {
  if (!value || typeof value !== "object" || typeof value.sealed !== "string") return value;
  const { open } = await tokenSealing();
  const { keysById } = await sealingKeys();
  return open(value, keysById);
}

function integrationDoc(teacherUid) {
  return teacherUid
    ? `teacherIntegrations/${String(teacherUid)}`
    : LEGACY_TEACHER_INTEGRATION_DOC;
}

function requiredPublicEnv(name) {
  const value = readPublicEnv(name);
  if (!value) {
    throw new Error(`${name} is not set. See functions/.env.example.`);
  }
  return value;
}

function createOAuthClient() {
  return new (classroomApi().auth.OAuth2)(
    readGoogleClientId(),
    readGoogleClientSecret(),
    requiredPublicEnv("GOOGLE_OAUTH_REDIRECT_URI")
  );
}

function buildAuthUrl(state) {
  const oauth2Client = createOAuthClient();
  return oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: SCOPES,
    state,
  });
}

async function exchangeCodeForTokens(code) {
  const oauth2Client = createOAuthClient();
  const { tokens } = await oauth2Client.getToken(code);
  return tokens;
}

/**
 * The email of the Google account these tokens belong to, from Classroom's own
 * profile of "me" (the granted classroom.profile.emails scope), or null.
 */
async function fetchGoogleAccountEmail(tokens) {
  const oauth2Client = createOAuthClient();
  oauth2Client.setCredentials(tokens);
  const classroom = classroomApi().classroom({ version: "v1", auth: oauth2Client });
  const response = await classroom.userProfiles.get({ userId: "me" });
  const email = String(response?.data?.emailAddress || "").trim().toLowerCase();
  return email || null;
}

/**
 * `googleAccountEmail`, when given (a connect, not a token refresh), is stored
 * as the account the connection belongs to; null clears an older one.
 */
async function saveTeacherTokens(tokens, teacherUid, { googleAccountEmail } = {}) {
  const db = getFirestore();
  const ref = db.doc(integrationDoc(teacherUid));
  const existing = await ref.get();
  const existingTokens = existing.exists ? (await readStoredTokens(existing.data().googleTokens)) || {} : {};
  const merged = { ...existingTokens, ...tokens };

  // Google commonly returns refresh_token only on the first consent. Keep the
  // previous refresh token during reconnects and access-token refreshes.
  if (!merged.refresh_token && existingTokens.refresh_token) {
    merged.refresh_token = existingTokens.refresh_token;
  }
  const stamp = await districtStampFor();
  const storedTokens = await storedTokenForm(merged);

  await ref.set(
    stamp(ref, {
      googleTokens: storedTokens,
      connectionState: "connected",
      lastError: null,
      ...(googleAccountEmail !== undefined ? { googleAccountEmail: googleAccountEmail || null } : {}),
      updatedAt: new Date().toISOString(),
    }, { stored: existing }),
    { merge: true }
  );
}

async function migrateLegacyTokensToTeacher(db, teacherUid, storedIntegration) {
  if (!teacherUid) return null;
  const legacyRef = db.doc(LEGACY_TEACHER_INTEGRATION_DOC);
  const stamp = await districtStampFor();
  return db.runTransaction(async (transaction) => {
    const legacy = await transaction.get(legacyRef);
    if (!legacy.exists) return null;
    const data = legacy.data() || {};
    const tokens = (await readStoredTokens(data.googleTokens)) || null;
    if (!tokens?.refresh_token) return null;

    // Never copy one teacher's Classroom credentials into multiple MathMaster
    // accounts. The original integration was global, so the first teacher to
    // upgrade claims that legacy connection and everyone else reconnects.
    if (data.migratedToUid && data.migratedToUid !== teacherUid) return null;

    const teacherRef = db.doc(integrationDoc(teacherUid));
    const storedTokens = await storedTokenForm(tokens);
    transaction.set(
      teacherRef,
      stamp(teacherRef, {
        googleTokens: storedTokens,
        connectionState: "connected",
        migratedFromLegacy: true,
        migratedAt: new Date().toISOString(),
      }, { stored: storedIntegration }),
      { merge: true }
    );
    transaction.set(
      legacyRef,
      stamp(legacyRef, {
        migratedToUid: teacherUid,
        migratedAt: new Date().toISOString(),
      }, { stored: legacy }),
      { merge: true }
    );
    return tokens;
  });
}

async function getStoredTokens(teacherUid) {
  const db = getFirestore();
  const ref = db.doc(integrationDoc(teacherUid));
  const snap = await ref.get();
  if (snap.exists && snap.data().googleTokens) return readStoredTokens(snap.data().googleTokens);
  return migrateLegacyTokensToTeacher(db, teacherUid, snap);
}

async function markConnectionProblem(teacherUid, error, storedIntegration) {
  if (!teacherUid) return;
  const stamp = await districtStampFor();
  await getFirestore().doc(integrationDoc(teacherUid)).set(
    stamp(getFirestore().doc(integrationDoc(teacherUid)), {
      connectionState: "reconnect_required",
      lastError: String(
        error?.response?.data?.error_description ||
        error?.response?.data?.error ||
        error?.message ||
        error ||
        ""
      ),
      updatedAt: new Date().toISOString(),
    }, { stored: storedIntegration }),
    { merge: true }
  );
}

function missingScopes(tokens) {
  const granted = new Set(String(tokens?.scope || "").split(/\s+/).filter(Boolean));
  // Older stored tokens did not always retain the granted scope string. In that
  // case force one reconnect so Topics and Materials are explicitly consented.
  if (!granted.size) {
    return SCOPES.filter((scope) =>
      scope.endsWith("/classroom.topics") ||
      scope.endsWith("/classroom.courseworkmaterials") ||
      scope.endsWith("/drive.file")
    );
  }
  return SCOPES.filter((scope) => !granted.has(scope));
}

async function isConnected(teacherUid) {
  const tokens = await getStoredTokens(teacherUid);
  return Boolean(tokens && tokens.refresh_token);
}

async function getClassroomClient(teacherUid) {
  const tokens = await getStoredTokens(teacherUid);
  if (!tokens || !tokens.refresh_token) {
    throw new Error("Google Classroom is not connected yet. Connect the teacher account first.");
  }

  const oauth2Client = createOAuthClient();
  oauth2Client.setCredentials(tokens);
  oauth2Client.on("tokens", (refreshed) => {
    saveTeacherTokens(refreshed, teacherUid).catch((err) =>
      console.error("Failed to persist refreshed Google tokens", err)
    );
  });

  return classroomApi().classroom({ version: "v1", auth: oauth2Client });
}

async function getDriveClient(teacherUid) {
  const tokens = await getStoredTokens(teacherUid);
  if (!tokens || !tokens.refresh_token) {
    throw new Error("Google Drive is not connected yet. Reconnect the teacher Google account first.");
  }
  const oauth2Client = createOAuthClient();
  oauth2Client.setCredentials(tokens);
  oauth2Client.on("tokens", (refreshed) => {
    saveTeacherTokens(refreshed, teacherUid).catch((err) =>
      console.error("Failed to persist refreshed Google tokens", err)
    );
  });
  return driveApi().drive({ version: "v3", auth: oauth2Client });
}

async function getConnectionHealth(teacherUid) {
  const tokens = await getStoredTokens(teacherUid);
  if (!tokens?.refresh_token) {
    return { connected: false, needsReconnect: false, missingScopes: [] };
  }
  const integration = await getFirestore().doc(integrationDoc(teacherUid)).get();
  const googleAccountEmail = integration.exists ? integration.data()?.googleAccountEmail || null : null;

  const missing = missingScopes(tokens);
  try {
    const classroom = await getClassroomClient(teacherUid);
    await classroom.courses.list({
      teacherId: "me",
      courseStates: ["ACTIVE"],
      pageSize: 1,
    });
    return {
      connected: true,
      needsReconnect: missing.length > 0,
      missingScopes: missing,
      googleAccountEmail,
    };
  } catch (error) {
    const code = String(error?.response?.data?.error || "");
    const description = String(
      error?.response?.data?.error_description || error?.message || ""
    );
    if (code === "invalid_grant" || /expired|revoked|invalid_grant/i.test(description)) {
      await markConnectionProblem(teacherUid, error, integration);
      return {
        connected: false,
        needsReconnect: true,
        missingScopes: missing,
        googleAccountEmail,
        error: "Google Classroom authorization expired or was revoked. Reconnect the teacher account.",
      };
    }
    throw error;
  }
}

async function listCourses(classroom) {
  const courses = [];
  let pageToken;
  do {
    const res = await classroom.courses.list({
      teacherId: "me",
      courseStates: ["ACTIVE"],
      pageSize: 100,
      pageToken,
    });
    for (const course of res.data.courses || []) {
      courses.push({
        id: course.id,
        name: course.name,
        section: course.section || "",
        room: course.room || "",
        courseState: course.courseState || "ACTIVE",
        alternateLink: course.alternateLink || "",
      });
    }
    pageToken = res.data.nextPageToken;
  } while (pageToken);
  return courses;
}

async function listStudents(classroom, courseId) {
  const students = [];
  let pageToken;
  do {
    const res = await classroom.courses.students.list({
      courseId,
      pageToken,
      pageSize: 100,
    });
    for (const student of res.data.students || []) {
      students.push({
        googleUserId: student.userId,
        name: student.profile?.name?.fullName || "",
        email: student.profile?.emailAddress || "",
      });
    }
    pageToken = res.data.nextPageToken;
  } while (pageToken);
  return students;
}

function classroomDueParts(dueDate) {
  if (!dueDate) return { dueDate: undefined, dueTime: undefined };
  return {
    dueDate: {
      year: dueDate.getUTCFullYear(),
      month: dueDate.getUTCMonth() + 1,
      day: dueDate.getUTCDate(),
    },
    dueTime: {
      hours: dueDate.getUTCHours(),
      minutes: dueDate.getUTCMinutes(),
      seconds: 0,
      nanos: 0,
    },
  };
}

function toClassroomMaterial(material) {
  if (material?.driveFileId) {
    return {
      driveFile: {
        driveFile: { id: String(material.driveFileId) },
        shareMode: "VIEW",
      },
    };
  }
  return {
    link: {
      url: String(material?.url || ""),
      title: String(material?.title || "Resource"),
    },
  };
}

function classroomScheduleParts(publishAt, now = new Date()) {
  if (!publishAt) return { state: "PUBLISHED", scheduledTime: undefined };

  const scheduled = publishAt instanceof Date ? publishAt : new Date(publishAt);
  if (!Number.isFinite(scheduled.getTime()) || scheduled.getTime() <= now.getTime()) {
    return { state: "PUBLISHED", scheduledTime: undefined };
  }

  return { state: "DRAFT", scheduledTime: scheduled.toISOString() };
}

async function createCourseWork(
  classroom,
  { courseId, title, description, dueDate, materials, launchUrl, maxPoints, topicId, publishAt }
) {
  const dueParts = classroomDueParts(dueDate);
  const scheduleParts = classroomScheduleParts(publishAt);
  const materialItems = [
    ...(materials || []).map(toClassroomMaterial),
    { link: { url: launchUrl, title: "Open in MathMaster" } },
  ];

  const res = await classroom.courses.courseWork.create({
    courseId,
    requestBody: {
      title,
      description,
      materials: materialItems,
      workType: "ASSIGNMENT",
      state: scheduleParts.state,
      scheduledTime: scheduleParts.scheduledTime,
      assigneeMode: "ALL_STUDENTS",
      maxPoints: maxPoints ?? 100,
      topicId: topicId || undefined,
      dueDate: dueParts.dueDate,
      dueTime: dueParts.dueTime,
    },
  });

  return res.data;
}

/**
 * Change an existing CourseWork item in place.
 *
 * This is deliberately not "publish again". Publishing creates; a teacher who
 * moves a due date wants the post students are already looking at to change,
 * not a second post beside it. Google patches only what the updateMask names,
 * so the mask is built from the fields actually supplied.
 *
 * Two details that are easy to get wrong:
 *   - dueDate and dueTime are separate fields and Classroom treats a date with
 *     no time as invalid, so both are always sent together.
 *   - a courseWork associated with a grading period loses that association if
 *     the patch omits it while naming it in the mask, so gradingPeriodId is
 *     carried through only when the caller supplies one.
 */
async function patchCourseWork(
  classroom,
  { courseId, courseWorkId, dueDate, gradingPeriodId }
) {
  const requestBody = {};
  const mask = [];

  if (dueDate !== undefined) {
    const dueParts = classroomDueParts(dueDate);
    requestBody.dueDate = dueParts.dueDate;
    requestBody.dueTime = dueParts.dueTime;
    mask.push("dueDate", "dueTime");
  }

  if (gradingPeriodId) {
    requestBody.gradingPeriodId = gradingPeriodId;
    mask.push("gradingPeriodId");
  }

  if (!mask.length) {
    throw new Error("patchCourseWork was called with nothing to change.");
  }

  const res = await classroom.courses.courseWork.patch({
    courseId,
    id: courseWorkId,
    updateMask: mask.join(","),
    requestBody,
  });

  return res.data;
}

async function modifyCourseWorkAssignees(
  classroom,
  { courseId, courseWorkId, assigneeMode = "ALL_STUDENTS" }
) {
  const response = await classroom.courses.courseWork.modifyAssignees({
    courseId,
    id: courseWorkId,
    requestBody: { assigneeMode },
  });
  return response.data;
}

async function deleteCourseWork(classroom, courseId, courseWorkId) {
  await classroom.courses.courseWork.delete({
    courseId,
    id: courseWorkId,
  });
  return true;
}

async function deleteCourseWorkMaterial(classroom, courseId, materialId) {
  await classroom.courses.courseWorkMaterials.delete({
    courseId,
    id: materialId,
  });
  return true;
}

async function getCourseWork(classroom, courseId, courseWorkId) {
  const res = await classroom.courses.courseWork.get({
    courseId,
    id: courseWorkId,
  });
  return res.data;
}

// The Classroom create endpoint has no caller-provided idempotency key. We add
// a unique MathMaster marker to the description and look for it before every
// retry. This recovers safely if Google created the work but Firestore failed
// to record the response.
async function findCourseWorkByPublicationMarker(
  classroom,
  courseId,
  marker,
  requiredMarkers = []
) {
  const markers = [marker, ...(Array.isArray(requiredMarkers) ? requiredMarkers : [requiredMarkers])]
    .map((value) => String(value || "").trim())
    .filter(Boolean);
  let pageToken;
  do {
    const res = await classroom.courses.courseWork.list({
      courseId,
      courseWorkStates: ["PUBLISHED", "DRAFT"],
      orderBy: "updateTime desc",
      pageSize: 100,
      pageToken,
    });

    const found = (res.data.courseWork || []).find((item) => {
      const description = String(item.description || "");
      return markers.every((required) => description.includes(required));
    });
    if (found) return found;
    pageToken = res.data.nextPageToken;
  } while (pageToken);

  return null;
}

async function findSubmissionForStudent(
  classroom,
  { courseId, courseWorkId, googleUserId }
) {
  const res = await classroomStep(CLASSROOM_ERROR_STEPS.findSubmission, () => classroom.courses.courseWork.studentSubmissions.list({
    courseId,
    courseWorkId,
    userId: googleUserId,
    pageSize: 10,
  }));
  const [submission] = res.data.studentSubmissions || [];
  return submission || null;
}

// Progress checkpoints stay teacher-draft-only. A due/final/released grade
// writes assignedGrade as well, and the caller can then return the submission
// so the student actually sees the assigned grade in Classroom.
async function patchGrade(
  classroom,
  { courseId, courseWorkId, submissionId, grade, assignToStudent = true }
) {
  const requestBody = { draftGrade: grade };
  if (assignToStudent) requestBody.assignedGrade = grade;
  const res = await classroomStep(CLASSROOM_ERROR_STEPS.patchGrade, () => classroom.courses.courseWork.studentSubmissions.patch({
    courseId,
    courseWorkId,
    id: submissionId,
    updateMask: assignToStudent ? "assignedGrade,draftGrade" : "draftGrade",
    requestBody,
  }));
  return res.data;
}

async function returnSubmission(
  classroom,
  { courseId, courseWorkId, submissionId }
) {
  await classroomStep(CLASSROOM_ERROR_STEPS.returnSubmission, () => classroom.courses.courseWork.studentSubmissions.return({
    courseId,
    courseWorkId,
    id: submissionId,
    requestBody: {},
  }));
  return { state: "RETURNED" };
}


async function listTopics(classroom, courseId) {
  const topics = [];
  let pageToken;
  do {
    const response = await classroom.courses.topics.list({
      courseId,
      pageSize: 100,
      pageToken,
    });
    topics.push(...(response.data.topic || []));
    pageToken = response.data.nextPageToken;
  } while (pageToken);
  return topics;
}

let classroomWeekTopicModule = null;
async function classroomWeekTopic() {
  if (!classroomWeekTopicModule) classroomWeekTopicModule = await import("../shared/classroomWeekTopic.mjs");
  return classroomWeekTopicModule;
}

// The topic with this name (case and surrounding space ignored), else, for a
// week name, the same week under its other spelling ("Week of Nov 16" and
// "Week of Nov 16 – 20", classroom faults CF3), so a course never gets a
// second topic for one week; else a new topic with this name.
async function ensureTopic(classroom, courseId, name) {
  const cleanName = String(name || "").trim();
  if (!cleanName) return null;
  const topics = await listTopics(classroom, courseId);
  const existing = (await classroomWeekTopic()).classroomTopicMatching(topics, cleanName);
  if (existing) return existing;

  const response = await classroom.courses.topics.create({
    courseId,
    requestBody: { name: cleanName },
  });
  return response.data;
}

async function createCourseWorkMaterial(
  classroom,
  { courseId, title, description, materials, topicId }
) {
  const materialItems = (materials || []).slice(0, 20).map(toClassroomMaterial);

  const response = await classroom.courses.courseWorkMaterials.create({
    courseId,
    requestBody: {
      title,
      description: description || "",
      materials: materialItems,
      state: "PUBLISHED",
      assigneeMode: "ALL_STUDENTS",
      topicId: topicId || undefined,
    },
  });
  return response.data;
}

module.exports = {
  SCOPES,
  buildAuthUrl,
  exchangeCodeForTokens,
  fetchGoogleAccountEmail,
  saveTeacherTokens,
  getStoredTokens,
  SEAL_TEACHER_TOKENS,
  configureTokenSealing,
  isConnected,
  getConnectionHealth,
  getClassroomClient,
  getDriveClient,
  listCourses,
  listStudents,
  classroomScheduleParts,
  createCourseWork,
  patchCourseWork,
  modifyCourseWorkAssignees,
  deleteCourseWork,
  deleteCourseWorkMaterial,
  getCourseWork,
  findCourseWorkByPublicationMarker,
  findSubmissionForStudent,
  patchGrade,
  returnSubmission,
  listTopics,
  ensureTopic,
  createCourseWorkMaterial,
};