// ACCOUNTS AND ADMINISTRATION: sign-in, student and teacher accounts, classes, assignment privacy and controls, the admin audit log, preproduction reset.
//
// One of the domain modules functions/index.js loads (see its header). The
// code here was moved from index.js as it stood; helpers that another domain
// also uses are in functionsCommon.js.

const crypto = require("crypto");
const { getSharedSetting } = require("./lib/sharedSettings");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore, FieldPath, FieldValue, Timestamp } = require("firebase-admin/firestore");
const { withCallerDistrict, withEachDistrict, withRecordDistrict } = require("./lib/districtRequest");
const { countRun } = require("./lib/scheduledRunRecord");
const { closedRefusal, onlyToldWhoTheyAre } = require("./lib/maintenance");
const { jobWalkDistrict } = require("./lib/jobWalkScope");
const {
  requestDistrictFromAccountOn, settleRequestDistrictFromRecord, settleFirstSignInFromRecord, currentDistrictRequest, studentRecordFromClass,
  studentDistrictFromClassOn,
} = require("./lib/districtSignIn");
const { listingDistrictFor } = require("./lib/districtReads");
const { inAnotherDistrictFor } = require("./lib/districtRead");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { onDocumentWritten } = require("firebase-functions/v2/firestore");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const logger = require("firebase-functions/logger");
// The screens of another district's teacher or student, told at sign-in.
const { screensOfAnotherDistrict } = require("./lib/districtScreens");
const authLib = require("./lib/auth");
const { districtStampFor, refuseUnissuedDistrict } = require("./lib/districtStamp");
// Loaded only by a permanent deletion (the owner's deletion rule, group 1).
const studentOwnWorkErasure = () => require("./lib/studentOwnWorkErasure");
// The records a district may have to keep, and the path that deletes them when it asks (group 3).
const studentKeptRecords = () => require("./lib/studentKeptRecords");
// The class's shared records the student is taken out of (group 2).
const studentSharedRecordScrub = () => require("./lib/studentSharedRecordScrub");
// The stages of a permanent deletion, for a run that stops part-way (and its tests).
const studentDeletionStages = () => require("./lib/studentDeletionStages");
// A dry run of the deletion: every finder, not one write.
const dryRunWrites = () => require("./lib/dryRunWrites");
const severalAtOnce = (...args) => require("./lib/severalAtOnce").severalAtOnce(...args);
/** How many of a deleted student's documents are deleted at a time, in all (the database is kept well under what it takes). */
const DELETIONS_AT_ONCE = 60;
let deleting = null;
const oneDeletion = (work) => { deleting ??= require("./lib/severalAtOnce").newGate(DELETIONS_AT_ONCE); return deleting(work); };
/** How many of the collections that hold only their own records are cleared at a time. */
const COLLECTIONS_AT_ONCE = 8;
const adminPolicy = require("./lib/admin");
const { deployProvenance } = require("./lib/deployProvenance");
const { firestoreDocumentBytes } = require("./lib/firestoreDocumentSize");
const { gradeEntryStorage } = require("./lib/gradeDetailStore");
const { readPracticeWaiver } = require("./lib/retroactiveAccommodation");
const {
  CLASS_COLLECTION,
  CLASS_POINT_ACCOUNTS_COLLECTION,
  CLASS_POINT_ANNOUNCEMENTS_COLLECTION,
  CLASS_POINT_IDEMPOTENCY_COLLECTION,
  CLASS_POINT_REWARD_REDEMPTIONS_COLLECTION,
  CLASS_POINT_TRANSACTIONS_COLLECTION,
  LIVE_CHALLENGE_INVITES,
  LIVE_CHALLENGE_MATCH_RESULTS,
  LIVE_CHALLENGE_PRIVATE,
  LIVE_CHALLENGE_REPORTS,
  LIVE_CHALLENGE_ROOMS,
  LIVE_CHALLENGE_TEACHER_ACTIVE,
  activeAssignmentGradeOverride,
  assignClaims,
  mintSignInToken,
  signInClaimsFor,
  authorizationContext,
  callerEmail,
  classModel,
  classPoints,
  districtFeatureEnabled,
  joinCodeMatchesRoster,
  rosterRowHasNoClass,
  rosterTeacherOf,
  liveChallengeClassPoints,
  liveChallengeEngine,
  liveChallengeReportRules,
  liveChallengeRules,
  loadClasses,
  lookupJoinCode,
  platformRoles,
  requireRootAdmin,
  requireTeacher,
  resolveJoinCodeMembership,
  serializableDate,
  serverAssignmentTrackerGrade,
  studentDeletionMark,
  studentIdentity,
  studentOverrides,
  toDate,
  translateAuthError,
  writeAdminAudit,
} = require("./functionsCommon");

const accessMoves = require("./lib/accessMoves");

/** True when this email may hold the teacher role right now. */
async function isAuthorizedTeacher(db, email) {
  if (!email) return false;
  if (authLib.isRootAdminEmail(email)) return true;
  const snapshot = await db.collection(authLib.TEACHER_COLLECTION).doc(email).get();
  if (snapshot.exists) return snapshot.data()?.active !== false;
  return authLib.bootstrapTeacherEmails().includes(email);
}

// What a student's DISTRICT (SIS) ID is, and that the account ID is not one
// once a district ID is stored: its format, the duplicate rule and who may
// change it. Shared with Grade Export and Student Access in the browser.
let studentDistrictIdModule = null;
async function studentDistrictIds() {
  if (!studentDistrictIdModule) studentDistrictIdModule = await import("./shared/studentDistrictId.mjs");
  return studentDistrictIdModule;
}

// The teacher-readable child records. Each one carries its own authorization
// context, because a rule that joined to the classes collection would need a
// get() per document and Firestore caps that at ten per query.
const AUTHORIZED_CHILD_COLLECTIONS = Object.freeze([
  { path: (studentId) => `grades/${studentId}/evidenceEvents`, label: "evidenceEvents" },
  // Quiz and Test answers waiting for their release (lib/heldResults.js).
  { path: (studentId) => `grades/${studentId}/heldEvidenceEvents`, label: "heldEvidenceEvents" },
  { path: (studentId) => `grades/${studentId}/scratchpads`, label: "scratchpads" },
  // The history of a student's assignment controls (studentAssignmentOverrides.mjs).
  { path: (studentId) => `grades/${studentId}/assignmentOverrideEvents`, label: "assignmentOverrideEvents" },
]);

// More of a student's records whose readers follow their teacher. Only the list
// changes on these: the class one names is part of what it says. The most
// sensitive come first, so they move first.
const ACCESS_LIST_CHILD_COLLECTIONS = Object.freeze([
  "supportProfileRevisions", "supportEvidence", "supportServiceLog", "sisGradebookSnapshots", "attendanceExtensionGrants",
]);
const ACCESS_LIST_COLLECTIONS = Object.freeze(["rewardGrants", "latePassUses"]);

/**
 * Move a student's existing records onto their new teacher.
 *
 * Bounded by one student's history and batched, and it runs on a rare
 * administrative action rather than on a read. See the policy note at the top
 * of shared/authorizationContext.mjs: the access list moves, the origin fields
 * never do.
 *
 * `movedAtMs` is when the teacher changed. A pass that runs later (lib/accessMoves.js)
 * leaves alone what the new teacher has made since. `keepRecommendation`: nobody
 * moved, so their My Path recommendation stays. `taughtBy`: the teachers they have
 * moved to since the job began.
 */
async function handOverTeacherQuestions(db, studentId, classRecord, apply) {
  const lifecycle = await import("./shared/askTeacherLifecycle.mjs");
  const asked = await db.collection(lifecycle.ASK_TEACHER_COLLECTION)
    .where("studentId", "==", studentId)
    .get();
  return apply(asked.docs, (entry) => lifecycle.questionHandover(entry.data() || {}, classRecord));
}

async function reauthorizeStudentRecords(db, studentId, classRecord, { movedAtMs = null, keepRecommendation = false, taughtBy = [] } = {}) {
  const auth = await authorizationContext();
  const points = await classPoints();
  const counts = {};

  const apply = async (docs, computeChange) => {
    let updated = 0;
    for (let index = 0; index < docs.length; index += 400) {
      const chunk = docs.slice(index, index + 400);
      const batch = db.batch();
      let queued = 0;
      chunk.forEach((entry) => {
        const change = computeChange(entry);
        if (!change) return;
        // update, not set: a record deleted since it was read stays deleted.
        batch.update(entry.ref, change);
        queued += 1;
      });
      if (queued) {
        // eslint-disable-next-line no-await-in-loop
        await batch.commit();
        updated += queued;
      }
    }
    return updated;
  };
  const reauthorizeChange = (entry) => auth.reauthorizeContext(entry.data() || {}, { classRecord });
  const classPointsChange = (entry) => points.reauthorizeClassPointsRecord(entry.data() || {}, { classRecord });
  const currentTeachers = auth.currentTeacherList({ classRecord });
  const listChange = (entry) => {
    const stored = entry.data()?.authorizedTeacherEmails;
    const right = Array.isArray(stored) && stored.length === currentTeachers.length && stored.every((email) => currentTeachers.includes(email));
    return right ? null : { authorizedTeacherEmails: currentTeachers };
  };

  for (const name of ACCESS_LIST_CHILD_COLLECTIONS) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await db.collection(`grades/${studentId}/${name}`).get();
    // eslint-disable-next-line no-await-in-loop
    counts[name] = await apply(snapshot.docs, listChange);
  }

  for (const collectionSpec of AUTHORIZED_CHILD_COLLECTIONS) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await db.collection(collectionSpec.path(studentId)).get();
    // eslint-disable-next-line no-await-in-loop
    counts[collectionSpec.label] = await apply(snapshot.docs, reauthorizeChange);
  }

  // Support/intervention history and archived live-session summaries are
  // top-level collections keyed by event/session, so reauthorization queries by
  // studentId. The historical origin stays frozen; only the access list moves.
  for (const collectionName of ["studentSupportEvents", "studentSessionSummaries", "parentContactLogs", "studentAssignmentOverrides"]) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await db.collection(collectionName).where("studentId", "==", studentId).get();
    // eslint-disable-next-line no-await-in-loop
    counts[collectionName] = await apply(snapshot.docs, (entry) => {
      if (collectionName !== "parentContactLogs") return reauthorizeChange(entry);
      const existing = entry.data() || {};
      // Contacts created before this policy carried createdByEmail/classId;
      // promote those immutable facts to origin metadata during reassignment.
      const withOrigin = {
        ...existing,
        originTeacherEmail: existing.originTeacherEmail || existing.createdByEmail || null,
        originClassId: existing.originClassId ?? existing.classId ?? null,
      };
      const change = auth.reauthorizeContext(withOrigin, { classRecord });
      return change ? {
        ...change,
        originTeacherEmail: withOrigin.originTeacherEmail,
        originClassId: withOrigin.originClassId,
      } : null;
    });
  }

  // "Ask my teacher": a question goes to the new teacher of record, so a
  // waiting one reaches a list someone reads (TT26) and the teacher before
  // reads neither.
  counts.askTeacherQuestions = await handOverTeacherQuestions(db, studentId, classRecord, apply);
  // Class Points accounts and transactions are scoped to studentId + classId
  // and must never migrate between classes: a wallet the student earned in a
  // class they have since left keeps its class and its balance. Who may read
  // it is their teacher now, like every other record of theirs, so every
  // class's rows are visited (reauthorizeClassPointsRecord changes no other
  // field). Reward requests were paid from those wallets and follow them.
  for (const name of ["classPointAccounts", "classPointTransactions"]) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await db.collection(name).where("studentId", "==", studentId).get();
    // eslint-disable-next-line no-await-in-loop
    counts[name] = await apply(snapshot.docs, classPointsChange);
  }
  counts.classRewardRequests = await require("./lib/classRewardStore")
    .reauthorizeClassRewardRequests(db, studentId, classRecord);
  for (const name of ACCESS_LIST_COLLECTIONS) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await db.collection(name).where("studentId", "==", studentId).get();
    // eslint-disable-next-line no-await-in-loop
    counts[name] = await apply(snapshot.docs, listChange);
  }

  // A Test the student was added to by name says who has taught them since
  // (lib/testCycleStudents.js): one who then stops teaching them does not keep it.
  const tests = await db.collection("testCycleRecords").where("studentId", "==", studentId).get();
  counts.testCycleRecords = await apply(tests.docs, (entry) => {
    const { individual, classTeacher, taughtSince = [] } = entry.data()?.audience || {};
    const since = [...new Set([...taughtBy, ...currentTeachers])].filter((email) => email !== classTeacher && !taughtSince.includes(email));
    return individual === true && since.length ? { "audience.taughtSince": FieldValue.arrayUnion(...since) } : null;
  });

  // A temporary personal Path recommendation belongs to the current teacher /
  // class context. Clear it on a roster/teacher move instead of silently
  // carrying the old teacher's live intervention into a new class.
  const personalPathRef = db.collection("studentPathInterventions").doc(studentId);
  const personalPathSnapshot = await personalPathRef.get();
  if (personalPathSnapshot.exists && !keepRecommendation && (movedAtMs === null || !(Number(personalPathSnapshot.data()?.createdAt) > movedAtMs))) {
    await personalPathRef.delete();
    counts.studentPathInterventions = 1;
  } else {
    counts.studentPathInterventions = 0;
  }

  // The derived per-student documents are single records, not collections.
  // The mastery history follows its profile: a new teacher reads it, and an
  // earlier teacher stops reading it, on the same move.
  // studentCcmrPlans is the student's own CCMR plan (shared/ccmrPlan.mjs).
  for (const collectionName of ["studentMasteryProfiles", "studentRetentionSchedules", "studentMasteryHistory", "studentCcmrPlans"]) {
    const ref = db.collection(collectionName).doc(studentId);
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await ref.get();
    if (!snapshot.exists) { counts[collectionName] = 0; continue; }
    const change = auth.reauthorizeContext(snapshot.data() || {}, { classRecord });
    if (change) {
      // eslint-disable-next-line no-await-in-loop
      await ref.update(change);
    }
    counts[collectionName] = change ? 1 : 0;
  }

  return counts;
}

/** Move these students' records now, as many as fit in `budgetMs`; the scheduled job finishes the rest. */
const moveStudentRecords = async (db, studentIds, { budgetMs }) => accessMoves.runAccessMoves(db, studentIds, {
  rewrite: reauthorizeStudentRecords,
  untilMs: Date.now() + budgetMs,
  onFailure: (studentId, error) => logger.error("Moving a student's records to their teacher failed; it will be tried again", {
    studentId, message: error?.message || String(error),
  }),
});

/** Finish every change of teacher whose records have not all moved (lib/accessMoves.js). */
exports.finishAccessMoves = onSchedule({
  schedule: "every 5 minutes",
  invoker: "private",
  timeoutSeconds: 540,
}, withEachDistrict("finishAccessMoves", undefined, async () => {
  const db = getFirestore();
  const due = await accessMoves.dueAccessMoves(db, { walkDistrict: await jobWalkDistrict() });
  if (!due.length) return;
  const result = await moveStudentRecords(db, due, { budgetMs: 7 * 60 * 1000 });
  countRun(() => ({ examined: due.length, ...result.outcomes, waiting: result.waiting }));
  logger.info("Student records moved to their current teachers", { due: due.length, ...result });
}));

function translateClassError(error) {
  if (error?.name === "ClassInputError") return new HttpsError("invalid-argument", error.message);
  return error;
}

/**
 * The roster record a signed-in student's dashboard hangs off of — read, never
 * created. Signing in used to create a missing `grades` document, and every
 * one it created was a nameless roster row a teacher then saw as a bare ID.
 * Roster rows are created only by createStudentAccount, with a name. A field
 * mask keeps this read from loading the student's attempt history.
 */
async function readStudentRosterPresence(db, studentId) {
  // A student's district is their class's (studentRecordFromClass), with issueDistrictClaim or
  // requestDistrictFromAccount on (R2): then the row's classId is read as well, and the teacher it names (the class
  // gives its district only when that is the class's teacher). Both off: exactly the read as before.
  const withClass = await studentDistrictFromClassOn();
  const [snapshot] = await db.getAll(
    db.collection("grades").doc(String(studentId)),
    !withClass ? { fieldMask: ["classPeriod", "status", "district"] } : { fieldMask: ["classPeriod", "status", "district", "classId", "assignedTeacherEmail"] },
  );
  if (!snapshot.exists) return { exists: false };
  // The record's district, when it carries one: what a sign-in's claims are given (signInClaimsFor). With R2 on,
  // its class too, from which studentRecordFromClass decides that district.
  const district = snapshot.data()?.district;
  // Its status too, when it has one: a deactivated row is refused by every student branch of resolveSignedInRole, as studentSignIn refuses it.
  const status = snapshot.data()?.status;
  const classId = withClass ? snapshot.data()?.classId : undefined;
  const assignedTeacherEmail = withClass ? snapshot.data()?.assignedTeacherEmail : undefined;
  return {
    exists: true,
    classPeriod: snapshot.data()?.classPeriod || null,
    ...(district === undefined ? {} : { district }),
    ...(status === undefined ? {} : { status }),
    ...(classId === undefined ? {} : { classId }),
    ...(assignedTeacherEmail === undefined ? {} : { assignedTeacherEmail }),
  };
}

const STUDENT_NOT_ON_ROSTER_MESSAGE = "This MathMaster student account is no longer on a class roster. Ask your teacher.";

/**
 * Maps the case-insensitive sign-in key to the `grades` document ID that
 * actually holds this student's work.
 *
 * Roster entries predate case-insensitive sign-in, so the first time a key is
 * seen we scan the roster for a case-insensitive match and adopt that document
 * rather than stranding the student's history in a near-duplicate record. The
 * result is cached as an alias, so the scan happens at most once per student.
 */
/** The roster id a sign-in key names, read only: the alias when there is one, else a case-insensitive match, else the id typed. */
async function readCanonicalStudentId(db, key, typedId) {
  const alias = await db.collection(authLib.ALIAS_COLLECTION).doc(key).get();
  const cached = alias.exists ? alias.data()?.studentId : null;
  if (cached) return cached;
  const roster = await db.collection("grades").select().get();
  const match = roster.docs.find((rosterDoc) => rosterDoc.id.trim().toUpperCase() === key);
  return match ? match.id : typedId;
}

async function resolveCanonicalStudentId(db, key, typedId) {
  const aliasRef = db.collection(authLib.ALIAS_COLLECTION).doc(key);
  const alias = await aliasRef.get();
  const cached = alias.exists ? alias.data()?.studentId : null;
  if (cached) return cached;

  const roster = await db.collection("grades").select().get();
  const match = roster.docs.find((rosterDoc) => rosterDoc.id.trim().toUpperCase() === key);
  const studentId = match ? match.id : typedId;
  const stamp = await districtStampFor();

  await aliasRef.set(stamp(aliasRef, { key, studentId, createdAt: FieldValue.serverTimestamp() }, { stored: alias }), { merge: true });
  return studentId;
}

/**
 * Resolves the role of an already-signed-in Firebase user and writes it into
 * custom claims. The client calls this after every Google or password sign-in
 * and then force-refreshes its ID token.
 */
exports.resolveSignedInRole = onCall(withCallerDistrict("resolveSignedInRole", async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Sign in first.");
  }

  const db = getFirestore();
  const { uid, token } = request.auth;

  // Students who signed in with a custom token already carry their claims.
  // A token whose roster row is gone fails closed: the client shows this
  // message and signs out, and no empty roster row is created.
  if (token.role === "student" && token.studentId) {
    const record = await readStudentRosterPresence(db, token.studentId);
    if (!record.exists) throw new HttpsError("failed-precondition", STUDENT_NOT_ON_ROSTER_MESSAGE);
    // A deactivated row, refused exactly as studentSignIn refuses it (same code, same message).
    if (record.status === (await classModel()).ACCOUNT_STATUS.DISABLED) throw new HttpsError("permission-denied", "This MathMaster account is deactivated. Ask your teacher or campus administrator to reactivate it.");
    // A student of another district than the current one is told which screens theirs has. It draws screens only:
    // a district nobody knows is answered as before.
    const screens = await screensOfAnotherDistrict(request.auth).catch(() => null);
    return { role: "student", studentId: token.studentId, classPeriod: record.classPeriod || "Unassigned", ...(screens ? { screens } : {}) };
  }

  const email = callerEmail(request);

  // While MathMaster is closed for maintenance, a teacher who signed in before it closed is only told who they
  // are (lib/maintenance.js): still a teacher on the server's own list, and nothing written. Switch off: false.
  if (await onlyToldWhoTheyAre(request)) {
    if (!(await isAuthorizedTeacher(db, email))) throw await closedRefusal();
    return { role: "teacher", email, accessLevel: "teacher", rootAdmin: false, assignmentRepairer: token.assignmentRepairer === true };
  }

  // A PLATFORM ADMINISTRATOR (the company-owned account; ROLE_SWITCHES.issueRoleClaims, off as shipped, and
  // PLATFORM_ADMIN_EMAILS, empty as shipped). Before the teacher check, because such an account is never a
  // teacher anywhere (the owner's decision 5 of 2026-12-11): its labels are exactly { platformAdmin: true },
  // with no role and no district, and it writes no staff record. Off: nothing is read here.
  const roles = await platformRoles();
  if (roles.roleSwitches().issueRoleClaims && roles.isPlatformAdminEmail(email)) {
    if (!roles.isPlatformAdmin(request.auth)) await assignClaims(uid, roles.platformAdminClaims(), null);
    return { role: null, platformAdmin: true, email };
  }

  // The staff record is stamped only from a district it or the sign-in already has (finding A2).
  const stamp = await districtStampFor(request.auth, { storedDecides: true });

  if (await isAuthorizedTeacher(db, email)) {
    const isRootAdmin = authLib.isRootAdminEmail(email);
    // The root administrator's staff record is read too (the break rehearsal's KG13): it is the record that
    // says their district once the claim is required. An administrator is never given assignmentRepairer.
    const teacherDirectory = await db.collection(authLib.TEACHER_COLLECTION).doc(email).get();
    const assignmentRepairer = !isRootAdmin && teacherDirectory.data()?.assignmentRepairer === true;
    const nextClaims = isRootAdmin
      ? { role: "teacher", admin: true, rootAdmin: true }
      : { role: "teacher", assignmentRepairer };
    // The teacher's own staff record says whose they are. With the district
    // claim switched off (as shipped before R2) `wanted` is nextClaims and names none.
    const staffRecord = teacherDirectory.data() ?? null;
    // A first sign-in (no district, no role yet: KG14) is in the district of this staff record, settled before
    // the stamp is used; a record naming another district than the sign-in's is refused. Off: nothing.
    await settleFirstSignInFromRecord(staffRecord);
    const wanted = await signInClaimsFor(nextClaims, staffRecord);
    // A sign-in never moves an account between districts: a record naming another district than the one
    // the sign-in already carries is refused before anything is written. Off as shipped: `wanted` names none.
    if (wanted.district !== undefined && token.district !== undefined && token.district !== null && token.district !== wanted.district) {
      throw new HttpsError("permission-denied", "That record belongs to another district.");
    }
    if (
      token.role !== "teacher"
      || Boolean(token.admin) !== isRootAdmin
      || Boolean(token.rootAdmin) !== isRootAdmin
      || Boolean(token.assignmentRepairer) !== assignmentRepairer
      || (wanted.district !== undefined && token.district !== wanted.district)
      // The role labels (issueRoleClaims; off as shipped, this is false): districtAdmin as the staff record
      // says, and never platformAdmin on a teacher.
      || (roles.roleSwitches().issueRoleClaims
        && ((token.districtAdmin === true) !== (wanted.districtAdmin === true) || token.platformAdmin !== undefined))
    ) {
      await assignClaims(uid, nextClaims, staffRecord);
    }
    await db.collection(authLib.TEACHER_COLLECTION).doc(email).set(
      stamp(authLib.TEACHER_COLLECTION, {
        email,
        active: true,
        accessLevel: isRootAdmin ? "rootAdmin" : "teacher",
        lastSignInAt: FieldValue.serverTimestamp(),
        uid,
      }, { stored: teacherDirectory }),
      { merge: true },
    );
    // A teacher of another district than the current one is told which screens theirs has.
    const screens = await screensOfAnotherDistrict(request.auth);
    return { role: "teacher", email, accessLevel: isRootAdmin ? "rootAdmin" : "teacher", rootAdmin: isRootAdmin, assignmentRepairer, ...(screens ? { screens } : {}) };
  }

  if (email) {
    const directory = await db.collection(authLib.DIRECTORY_COLLECTION).doc(email).get();
    const studentId = directory.exists ? directory.data()?.studentId : null;
    if (studentId) {
      const record = await readStudentRosterPresence(db, studentId);
      // A Google link to a roster row that no longer exists grants nothing
      // and creates nothing: the account goes back through linking, where
      // linkGoogleAccount accepts only an ID that is on the roster.
      if (!record.exists) return { role: null, needsLink: true, email };
      // A deactivated row, refused exactly as studentSignIn refuses it (same code, same message), before any claim
      // is given: a Google account with no student label yet (a new one, after a restore) never gets one.
      if (record.status === (await classModel()).ACCOUNT_STATUS.DISABLED) throw new HttpsError("permission-denied", "This MathMaster account is deactivated. Ask your teacher or campus administrator to reactivate it.");
      // The district is the one its class gives (the roster row's own is one a browser can write); refused when
      // the class has none or the row names another. Off: the record as read.
      const decided = await studentRecordFromClass(record);
      // A first sign-in is in the district of the roster row its link names (KG14), as above. Off: nothing.
      await settleFirstSignInFromRecord(decided);
      const wanted = await signInClaimsFor({ role: "student", studentId }, decided);
      if (
        token.role !== "student"
        || token.studentId !== studentId
        || (wanted.district !== undefined && token.district !== wanted.district)
      ) {
        await assignClaims(uid, { role: "student", studentId }, decided);
      }
      return { role: "student", studentId, classPeriod: record.classPeriod || "Unassigned" };
    }
  }

  // Signed in with Google, but we do not yet know who this is on the roster.
  return { role: null, needsLink: true, email };
}));

/**
 * Student ID + PIN sign-in. Returns a Firebase custom token so the rest of the
 * app — and `firestore.rules` — sees an ordinary authenticated user.
 *
 * A student whose account has no PIN yet supplies their class join code and
 * chooses one in the same call, which keeps first-time setup to a single form.
 */
exports.studentSignIn = onCall(withCallerDistrict("studentSignIn", async (request) => {
  const db = getFirestore();

  let typedId;
  let key;
  try {
    typedId = authLib.normalizeStudentId(request.data?.studentId);
    key = authLib.studentIdKey(typedId);
  } catch (error) {
    throw translateAuthError(error);
  }

  const passcode = String(request.data?.passcode ?? "").trim();
  // With requestDistrictFromAccount on, the sign-in is in the district of the student's own roster
  // record, decided before it writes anything (a record of a district the platform does not know is
  // refused here). Off, this reads nothing, and the sign-in runs exactly as before.
  if (await requestDistrictFromAccountOn()) {
    const roster = await readStudentRosterPresence(db, await readCanonicalStudentId(db, key, typedId));
    // No roster record: nothing to decide from; the sign-in refuses such an ID itself, further on.
    if (roster.exists) await settleRequestDistrictFromRecord(await studentRecordFromClass(roster));
  }
  const throttleKey = authLib.studentThrottleKey(key);
  const throttle = await authLib.checkThrottle(db, throttleKey);
  if (throttle.locked) {
    throw new HttpsError("resource-exhausted", authLib.describeLockout(throttle.retryAfterMs));
  }

  const credentialRef = db.collection(authLib.CREDENTIALS_COLLECTION).doc(key);
  const credentialSnapshot = await credentialRef.get();
  const credential = credentialSnapshot.exists ? credentialSnapshot.data() : null;
  const needsSetup = !authLib.pinIsSet(credential);
  const setupCodesOn = needsSetup && await authLib.setupCodesOn(db);

  const DEACTIVATED = "This MathMaster account is deactivated. Ask your teacher or campus administrator to reactivate it.";
  let classPeriod = null;
  let joinMembership = null;
  // `beforeSignIn`: an ID with no roster record gets this sign-in's own refusals (functions/lib/districtStamp.js).
  const stamp = await districtStampFor(request.auth, { beforeSignIn: true });

  if (needsSetup) {
    const rawCode = request.data?.classCode;
    if (!rawCode) {
      // Not an error the student caused — the UI reveals the setup fields.
      throw new HttpsError(
        "failed-precondition",
        `First time here, or was your PIN reset? Enter ${setupCodesOn ? "the code your teacher gave you" : "your class code"} and choose a PIN.`,
        { reason: "needs-setup" },
      );
    }

    let code;
    let chosenPasscode;
    try {
      if (!setupCodesOn) code = authLib.normalizeJoinCode(rawCode);
      chosenPasscode = authLib.assertPasscodeShape(passcode);
    } catch (error) {
      throw translateAuthError(error);
    }

    const joinCode = setupCodesOn ? null : await lookupJoinCode(db, code);
    if (!joinCode && !setupCodesOn) {
      await authLib.recordFailedAttempt(db, throttleKey);
      throw new HttpsError("permission-denied", "That class code is not valid. Ask your teacher for the current one.");
    }

    // A student who has a PIN never comes here.
    const setupKey = setupCodesOn ? null : authLib.classSetupThrottleKey(code);
    const setupThrottle = setupKey ? await authLib.checkThrottle(db, setupKey) : null;
    if (setupThrottle?.locked) {
      throw new HttpsError("resource-exhausted", authLib.describeClassSetupPause(setupThrottle.retryAfterMs));
    }
    const countMiss = async () => {
      await authLib.recordFailedAttempt(db, throttleKey);
      if (setupKey) await authLib.recordFailedAttempt(db, setupKey, Date.now(), { maxFailures: authLib.MAX_CLASS_SETUP_MISSES });
    };

    if (joinCode) joinMembership = await resolveJoinCodeMembership(db, joinCode);
    classPeriod = joinMembership?.classPeriod || null;
    // If an administrator/teacher already placed this ID on a roster, first-
    // time setup must use that exact class code. A period match is only a
    // compatibility path for roster rows that do not have a classId yet.
    const rosterSnapshot = await db.collection("grades").select("classPeriod", "classId", ...(setupCodesOn ? ["assignedTeacherEmail"] : [])).get();
    const existingRoster = rosterSnapshot.docs.find((entry) => entry.id.trim().toUpperCase() === key);
    if (setupCodesOn && !(await authLib.setupCodeOpens(existingRoster ? credential : null, await rosterTeacherOf(existingRoster?.data()), rawCode))) {
      await countMiss();
      throw new HttpsError("permission-denied", authLib.SETUP_CODE_REFUSED);
    }
    if (!existingRoster) {
      await countMiss();
      throw new HttpsError(
        "failed-precondition",
        "That student ID is not on the MathMaster roster yet. Ask your teacher to add your district student ID before first sign-in.",
      );
    }
    if (rosterRowHasNoClass(existingRoster.data())) {
      await countMiss();
      throw new HttpsError("failed-precondition", authLib.NOT_IN_A_CLASS);
    }
    if (!setupCodesOn && !joinCodeMatchesRoster(existingRoster.data() || {}, joinMembership)) {
      await countMiss();
      throw new HttpsError("permission-denied", "That class code does not match the class assigned to this student ID.");
    }
    // One transaction, as linkGoogleAccount's.
    const rosterRef = db.collection("grades").doc(existingRoster.id);
    const auditRef = db.collection(authLib.ADMIN_AUDIT_COLLECTION).doc();
    const disabled = (await classModel()).ACCOUNT_STATUS.DISABLED;
    const refused = await db.runTransaction(async (transaction) => {
      const credentialNow = await transaction.get(credentialRef);
      const [rosterNow] = await transaction.getAll(rosterRef, { fieldMask: ["googleEmail", "linkedEmail", "status"] });
      const linkNow = await transaction.get(db.collection(authLib.DIRECTORY_COLLECTION).where("studentId", "==", existingRoster.id).limit(1));
      const stored = credentialNow.exists ? credentialNow.data() : null;
      if (rosterNow.data()?.status === disabled) return DEACTIVATED;
      if (authLib.pinIsSet(stored)) return "This student ID has a PIN already. Sign in with it, or ask your teacher to reset it.";
      const usesGoogle = !linkNow.empty || Boolean(rosterNow.data()?.linkedEmail) || Boolean(authLib.rosterGoogleEmail(rosterNow.data()));
      if (setupCodesOn) {
        if (stored?.setupCode?.hash !== credential.setupCode.hash) return authLib.SETUP_CODE_REFUSED;
      } else if (stored?.resetRequired === true ? !authLib.pinResetStands(stored) : usesGoogle) {
        return stored?.resetRequired === true
          ? `${authLib.PIN_RESET_TOO_OLD}${usesGoogle ? ", or press Continue with Google" : ""}.`
          : "This student ID signs in with Google. Press Continue with Google. To use a PIN too, ask your teacher to press Reset PIN first.";
      }
      transaction.set(credentialRef, stamp(credentialRef, {
        studentIdKey: key,
        ...authLib.hashPasscode(chosenPasscode),
        resetRequired: false,
        updatedAt: FieldValue.serverTimestamp(),
        createdAt: stored?.createdAt || FieldValue.serverTimestamp(),
      }, { stored: credentialNow }));
      transaction.set(auditRef, stamp(auditRef, {
        actorUid: null,
        actorEmail: null,
        action: "student_pin_set",
        target: existingRoster.id,
        details: { by: "student", afterReset: stored?.resetRequired === true, ...(setupCodesOn ? { withSetupCode: true } : {}) },
        createdAt: FieldValue.serverTimestamp(),
      }));
      return null;
    });
    if (refused) {
      await authLib.recordFailedAttempt(db, throttleKey);
      throw new HttpsError("permission-denied", refused);
    }
  } else if (!authLib.verifyPasscode(passcode, credential)) {
    const result = await authLib.recordFailedAttempt(db, throttleKey);
    if (result.locked) {
      throw new HttpsError("resource-exhausted", authLib.describeLockout(result.retryAfterMs));
    }
    throw new HttpsError(
      "permission-denied",
      `That student ID and PIN do not match. ${result.attemptsRemaining} attempt${result.attemptsRemaining === 1 ? "" : "s"} left before a short lockout.`,
    );
  }

  await authLib.clearThrottle(db, throttleKey);
  const studentId = await resolveCanonicalStudentId(db, key, typedId);

  // A deactivated account stops working here, at the point instructional access
  // is granted. Checking it only in the UI would leave the account usable to
  // anyone who kept a session or called the API directly.
  const model = await classModel();
  const existingRecord = await db.collection("grades").doc(studentId).get();
  if (!existingRecord.exists) {
    throw new HttpsError(
      "failed-precondition",
      "That student ID is not on the MathMaster roster. Ask your teacher to add the official district student ID before signing in.",
    );
  }
  if (existingRecord.data()?.status === model.ACCOUNT_STATUS.DISABLED) {
    throw new HttpsError("permission-denied", DEACTIVATED);
  }

  // The district its class gives (studentRecordFromClass); off, the record as read.
  const record = await studentRecordFromClass(existingRecord.data() || {});

  // One Firebase user per student ID, so grades survive across devices.
  const uid = `student:${key}`;
  const claims = { role: "student", studentId };
  try {
    await getAuth().getUser(uid);
    await assignClaims(uid, claims, record);
  } catch (error) {
    if (error?.code !== "auth/user-not-found") throw error;
    // No displayName: the student ID is not a name, and an Auth profile that
    // calls the student '101410' is one more place for the ID to surface as one.
    await getAuth().createUser({ uid });
    await assignClaims(uid, claims, record);
  }

  const customToken = await mintSignInToken(uid, claims, record);
  return {
    token: customToken,
    studentId,
    classPeriod: record.classPeriod || classPeriod || "Unassigned",
    firstTimeSetup: needsSetup,
  };
}));

/**
 * The student's own teacher (the roster teacher or the class's teacher of
 * record), or the root administrator, or a refusal. A PIN reset or a Google
 * unlink reopens the student's account to whoever signs in next with the
 * class code, so neither is any teacher's to make (security review
 * 2026-11-28, A2). `studentId` is the roster (grades) document id the
 * Sign-in Access screen lists; a sign-in key resolves through its alias.
 */
async function requireStudentsTeacherForAccount(db, request, studentId) {
  const email = callerEmail(request);
  if (request.auth?.token?.rootAdmin === true && authLib.isRootAdminEmail(email)) return;
  const refuse = () => new HttpsError("permission-denied", "Only this student's teacher can change their sign-in.");
  if (!email) throw refuse();
  let [snapshot] = await db.getAll(db.collection("grades").doc(String(studentId)), { fieldMask: ["assignedTeacherEmail", "classId"] });
  if (!snapshot.exists) {
    const alias = await db.collection(authLib.ALIAS_COLLECTION).doc(String(studentId).toUpperCase()).get();
    const aliased = alias.exists ? String(alias.data()?.studentId || "") : "";
    if (aliased && !aliased.includes("/")) {
      [snapshot] = await db.getAll(db.collection("grades").doc(aliased), { fieldMask: ["assignedTeacherEmail", "classId"] });
    }
  }
  if (!snapshot.exists) throw refuse();
  const student = snapshot.data() || {};
  if (String(student.assignedTeacherEmail || "").trim().toLowerCase() === email) return;
  const classId = String(student.classId || "").trim();
  if (classId && !classId.includes("/")) {
    const classSnapshot = await db.collection(CLASS_COLLECTION).doc(classId).get();
    if (String(classSnapshot.data()?.teacherOfRecord || "").trim().toLowerCase() === email) return;
  }
  throw refuse();
}

/**
 * Ends every session a student has open: the ID-and-PIN account's and each
 * Google account's given. A page already open goes on until its sign-in is
 * next refreshed, within the hour. `clearClaims`: the Google accounts are no
 * longer this student's (an unlink). A Google account the link names that is
 * gone is looked for by its address, and changed only when it is this
 * student's. An account that does not exist is nothing to end; anything else
 * that goes wrong is counted, for the caller to say.
 */
async function endStudentSessions({ studentId, googleLinks = [], clearClaims = false }) {
  const auth = getAuth();
  let ended = 0;
  let failed = 0;
  const attempt = async (work) => {
    try {
      await work();
      ended += 1;
      return true;
    } catch (error) {
      if (error?.code === "auth/user-not-found") return false;
      failed += 1;
      logger.error("A student's sessions could not be ended", { code: error?.code || null });
      return true;
    }
  };
  const end = async (uid) => {
    if (clearClaims) await assignClaims(uid, {});
    await auth.revokeRefreshTokens(uid);
  };
  await attempt(() => auth.revokeRefreshTokens(`student:${authLib.studentIdKey(studentId)}`));
  for (const { uid, email } of googleLinks) {
    // eslint-disable-next-line no-await-in-loop
    if (uid && await attempt(() => end(uid))) continue;
    if (!email) continue;
    // eslint-disable-next-line no-await-in-loop
    await attempt(async () => {
      const user = await auth.getUserByEmail(email);
      if (user.customClaims?.role !== "student" || user.customClaims?.studentId !== studentId) {
        throw Object.assign(new Error("not this student's account"), { code: "auth/user-not-found" });
      }
      await end(user.uid);
    });
  }
  return { ended, failed };
}

/** The Google accounts linked to a student: { uid, email, ref }. */
async function studentGoogleLinks(db, studentId) {
  const links = await db.collection(authLib.DIRECTORY_COLLECTION).where("studentId", "==", studentId).get();
  return links.docs.map((entry) => ({ uid: entry.data()?.uid || null, email: entry.id, ref: entry.ref }));
}

/** While set-up codes are on, a PIN reset makes the student's new one. A student in no class, or deactivated, gets none. */
async function setupCodeAtReset(db, studentId) {
  if (!(await authLib.setupCodesOn(db))) return { made: null, answer: {} };
  const row = (await db.collection("grades").doc(studentId).get()).data();
  if (!row || rosterRowHasNoClass(row) || row.status === (await classModel()).ACCOUNT_STATUS.DISABLED) return { made: null, answer: { setupCode: null } };
  const made = await authLib.makeSetupCode(await rosterTeacherOf(row), { lastsMs: authLib.SETUP_CODE_ONE_MS });
  return { made, answer: { setupCode: made.code, setupCodeExpiresAt: new Date(made.stored.setupCode.expiresAtMs).toISOString() } };
}

/** How a student stands: "setUp", "usesGoogle" (their school Google account needs no code), "code" (needs one), or null for none to be made. */
function setupNeedOf(row, credential, disabled) {
  if (row.status === disabled || row.mergedInto || rosterRowHasNoClass(row)) return null;
  if (authLib.pinIsSet(credential) || row.linkedEmail) return "setUp";
  return authLib.rosterGoogleEmail(row) ? "usesGoogle" : "code";
}

/** Set-up codes on or off for everyone (docs/plans/2026-12-28-student-set-up-code-design.md): the administrator's. */
exports.setStudentSetupCodesSwitch = onCall(withCallerDistrict("setStudentSetupCodesSwitch", async (request) => {
  const actor = await requireRootAdmin(request);
  const db = getFirestore();
  const on = request.data?.on === true;
  const stamp = await districtStampFor(request.auth);
  const flagRef = db.collection("platformFlags").doc(authLib.SETUP_CODES_FLAG);
  const flagNow = await flagRef.get();
  await flagRef.set(stamp(flagRef, { on, updatedAt: FieldValue.serverTimestamp() }, { stored: flagNow }), { merge: true });
  await writeAdminAudit(db, actor, "setup_codes_switched", authLib.SETUP_CODES_FLAG, { on });
  return { on };
}));

/**
 * A teacher's sheet: a new set-up code for every student of `classIds` who is not set up yet (`alsoGoogle`: and for
 * those who use Google). Codes made before for them stop working. The codes are in the answer and nowhere else: what
 * is stored cannot be read back.
 */
exports.makeStudentSetupCodes = onCall(withCallerDistrict("makeStudentSetupCodes", async (request) => {
  const uid = await requireTeacher(request);
  const db = getFirestore();
  if (!(await authLib.setupCodesOn(db))) throw new HttpsError("failed-precondition", "Set-up codes are not turned on.");
  const teacherEmail = callerEmail(request);
  const isRoot = authLib.isRootAdminEmail(teacherEmail);
  const asked = Array.isArray(request.data?.classIds) ? request.data.classIds : [];
  const classIds = [...new Set(asked.map((id) => String(id || "").trim()))].filter((id) => id && !id.includes("/"));
  if (!classIds.length || classIds.length > 20) throw new HttpsError("invalid-argument", "Choose between 1 and 20 classes.");
  const model = await classModel();
  const inAnotherDistrict = await inAnotherDistrictFor(request.auth);
  const classes = await db.getAll(...classIds.map((id) => db.collection(CLASS_COLLECTION).doc(id)));
  classes.forEach((entry) => {
    const record = entry.exists && !inAnotherDistrict(entry) ? entry.data() : null;
    if (!record) throw new HttpsError("not-found", "That MathMaster class no longer exists.");
    if (!isRoot && String(record.teacherOfRecord || "").trim().toLowerCase() !== teacherEmail) {
      throw new HttpsError("permission-denied", "You can only make set-up codes for a class you teach.");
    }
    if (record.status === model.CLASS_STATUS.ARCHIVED) throw new HttpsError("failed-precondition", "Archived classes have no set-up codes.");
  });

  const { TEACHER_ROSTER_SELECT_FIELDS, buildTeacherRosterSummaryRow, compareStudentIdentities } = await studentIdentity();
  const { studentsOfClassFilter } = await import("./shared/rosterMembership.mjs");
  const alsoGoogle = request.data?.alsoGoogle === true;
  const sheets = await Promise.all(classes.map(async (entry) => {
    const rows = await db.collection("grades").where(...studentsOfClassFilter(entry.id)).select(...new Set([...TEACHER_ROSTER_SELECT_FIELDS, "googleEmail", "district"])).get();
    const students = rows.docs.filter((row) => row.id !== "test_connection" && !inAnotherDistrict(row)
      && setupNeedOf(row.data(), null, model.ACCOUNT_STATUS.DISABLED));
    const credentials = students.length
      ? await db.getAll(...students.map((row) => db.collection(authLib.CREDENTIALS_COLLECTION).doc(authLib.studentIdKey(row.id)))) : [];
    return { entry, students: students.map((row, index) => ({ row, credential: credentials[index] })) };
  }));
  const ways = ({ row, credential }) => (authLib.pinIsSet(credential.data()) ? "setUp"
    : alsoGoogle ? "code" : setupNeedOf(row.data(), credential.data(), model.ACCOUNT_STATUS.DISABLED));
  const forCode = sheets.flatMap(({ students }) => students.filter((student) => ways(student) === "code"));
  if (forCode.length > 400) throw new HttpsError("invalid-argument", "That is more than 400 students. Choose fewer classes.");

  const stamp = await districtStampFor(request.auth);
  const now = Date.now();
  // All of them, or none.
  const batch = db.batch();
  const codes = new Map();
  await Promise.all(forCode.map(async ({ row, credential }) => {
    const made = await authLib.makeSetupCode(await rosterTeacherOf(row.data()), { lastsMs: authLib.SETUP_CODE_CLASS_MS, now });
    codes.set(row.id, made.code);
    batch.set(credential.ref, stamp(credential.ref, { studentIdKey: authLib.studentIdKey(row.id), ...made.stored }, { stored: credential }), { merge: true });
  }));
  const auditRef = db.collection(authLib.ADMIN_AUDIT_COLLECTION).doc();
  batch.set(auditRef, stamp(auditRef, {
    actorUid: uid,
    actorEmail: teacherEmail,
    action: "setup_codes_made",
    target: "classes",
    details: { classIds, codes: forCode.length },
    createdAt: FieldValue.serverTimestamp(),
  }));
  await batch.commit();
  return {
    expiresAt: new Date(now + authLib.SETUP_CODE_CLASS_MS).toISOString(),
    sheets: sheets.map(({ entry, students }) => ({
      classId: entry.id,
      name: entry.data().name || null,
      period: entry.data().period || null,
      setUp: students.filter((student) => ways(student) === "setUp").length,
      usesGoogle: students.filter((student) => ways(student) === "usesGoogle").length,
      slips: students.filter(({ row }) => codes.has(row.id)).map(({ row }) => {
        const { studentId, firstName, lastName, displayName, nameMissing } = buildTeacherRosterSummaryRow(row.id, row.data(), {});
        return { studentId, firstName, lastName, displayName, nameMissing, code: codes.get(row.id) };
      }).sort(compareStudentIdentities),
    })),
  };
}));

/**
 * Teacher action: the student chooses a new PIN at their next sign-in, and is
 * signed out of every page they have open. Also for a student with no PIN: a
 * student who uses Google may choose a first one only after this.
 */
exports.resetStudentPasscode = onCall(withCallerDistrict("resetStudentPasscode", async (request) => {
  await requireTeacher(request);
  const db = getFirestore();

  let key;
  try {
    key = authLib.studentIdKey(request.data?.studentId);
  } catch (error) {
    throw translateAuthError(error);
  }
  const studentId = authLib.normalizeStudentId(request.data?.studentId);
  await requireStudentsTeacherForAccount(db, request, studentId);
  const stamp = await districtStampFor(request.auth);
  const setup = await setupCodeAtReset(db, studentId);

  await db.collection(authLib.CREDENTIALS_COLLECTION).doc(key).set(
    stamp(authLib.CREDENTIALS_COLLECTION, {
      studentIdKey: key,
      resetRequired: true,
      setupCode: setup.made?.stored.setupCode ?? FieldValue.delete(),
      hash: FieldValue.delete(),
      salt: FieldValue.delete(),
      updatedAt: FieldValue.serverTimestamp(),
    }),
    { merge: true },
  );
  // Clearing the lockout matters: a reset is usually the fix for a student who
  // just locked themselves out, and they should be able to retry immediately.
  await authLib.clearThrottle(db, authLib.studentThrottleKey(key));
  const sessions = await endStudentSessions({ studentId, googleLinks: await studentGoogleLinks(db, studentId) });
  await writeAdminAudit(db, { uid: request.auth.uid, email: callerEmail(request) }, "student_pin_reset", studentId, { ...(setup.made ? { withSetupCode: true } : {}), sessionsEnded: sessions.ended, sessionsNotEnded: sessions.failed });
  if (sessions.failed) {
    throw new HttpsError("unavailable", "The PIN was reset, but the student may still be signed in somewhere. Press Reset PIN again.");
  }
  return { studentIdKey: key, resetRequired: true, sessionsEnded: sessions.ended, ...setup.answer };
}));

/** Teacher action: unlink a Google account so a student can re-link a new one, and sign the student out everywhere. */
exports.unlinkStudentAccount = onCall(withCallerDistrict("unlinkStudentAccount", async (request) => {
  await requireTeacher(request);
  const db = getFirestore();

  let studentId;
  try {
    studentId = authLib.normalizeStudentId(request.data?.studentId);
  } catch (error) {
    throw translateAuthError(error);
  }
  await requireStudentsTeacherForAccount(db, request, studentId);
  // Before the first write, as a PIN reset's stamp is.
  await refuseUnissuedDistrict(request.auth);

  const links = await studentGoogleLinks(db, studentId);
  // The links first, then the accounts.
  await Promise.all(links.map((link) => link.ref.delete()));
  // update() on a row that exists, never set(merge): clearing the link on an
  // ID with no roster row must not create one — a ghost row with no name that
  // the roster would then show as a bare ID.
  const rosterRef = db.collection("grades").doc(studentId);
  const [rosterRow] = await db.getAll(rosterRef, { fieldMask: ["linkedEmail"] });
  // An unlink that stopped part-way left the row's address with no link: the button is still there, and finishes it.
  const rowEmail = String(rosterRow.data()?.linkedEmail || "").trim().toLowerCase();
  const googleLinks = !rowEmail || links.some((link) => link.email === rowEmail) ? links : [...links, { uid: null, email: rowEmail }];
  const sessions = googleLinks.length ? await endStudentSessions({ studentId, googleLinks, clearClaims: true }) : { ended: 0, failed: 0 };
  if (googleLinks.length) {
    await writeAdminAudit(db, { uid: request.auth.uid, email: callerEmail(request) }, "student_google_unlinked", studentId, {
      googleAccounts: googleLinks.map((link) => ({ googleEmail: link.email })), sessionsEnded: sessions.ended, sessionsNotEnded: sessions.failed,
    });
  }
  if (sessions.failed) {
    throw new HttpsError("unavailable", "The Google account was unlinked, but it may still be signed in somewhere. Press Unlink Google again.");
  }
  if (rosterRow.exists) await rosterRef.update({ linkedEmail: FieldValue.delete() });

  return { studentId, unlinked: links.length, sessionsEnded: sessions.ended };
}));

/** Teacher action: rotate the join code for one real class. */
exports.issueClassJoinCode = onCall(withCallerDistrict("issueClassJoinCode", async (request) => {
  const uid = await requireTeacher(request);
  const db = getFirestore();
  const teacherEmail = callerEmail(request);
  const isRoot = authLib.isRootAdminEmail(teacherEmail);
  let classId = String(request.data?.classId || "").trim();
  const requestedPeriod = String(request.data?.classPeriod || "").trim();
  let classRecord = null;

  if (classId) {
    const snapshot = await db.collection("classes").doc(classId).get();
    if (!snapshot.exists) throw new HttpsError("not-found", "That MathMaster class no longer exists.");
    classRecord = { classId, ...snapshot.data() };
  } else if (requestedPeriod) {
    // Backward compatibility for an older client is safe only when the period
    // resolves to exactly one class the caller owns. Ambiguous periods must be
    // selected by classId.
    const snapshot = await db.collection("classes").where("period", "==", requestedPeriod).get();
    const matches = snapshot.docs
      .map((doc) => ({ classId: doc.id, ...doc.data() }))
      .filter((entry) => isRoot || String(entry.teacherOfRecord || "").trim().toLowerCase() === teacherEmail);
    if (matches.length === 1) {
      [classRecord] = matches;
      classId = classRecord.classId;
    } else if (matches.length > 1) {
      throw new HttpsError("failed-precondition", "More than one of your classes uses that period. Choose the class by name.");
    }
  }

  if (!classRecord) throw new HttpsError("invalid-argument", "Choose a MathMaster class for this code.");
  if (classRecord.status === "archived") throw new HttpsError("failed-precondition", "Archived classes cannot issue join codes.");
  if (!isRoot && String(classRecord.teacherOfRecord || "").trim().toLowerCase() !== teacherEmail) {
    throw new HttpsError("permission-denied", "You can only issue a join code for a class you teach.");
  }

  const classPeriod = String(classRecord.period || "Unassigned");
  const existing = await db
    .collection(authLib.JOIN_CODE_COLLECTION)
    .where("classId", "==", classId)
    .get();

  let code = authLib.generateJoinCode();
  for (let attempt = 0; attempt < 5; attempt += 1) {
    // eslint-disable-next-line no-await-in-loop
    const collision = await db.collection(authLib.JOIN_CODE_COLLECTION).doc(code).get();
    if (!collision.exists) break;
    code = authLib.generateJoinCode();
  }

  const batch = db.batch();
  const stamp = await districtStampFor(request.auth);
  existing.docs.forEach((codeDoc) => batch.set(codeDoc.ref, stamp(codeDoc.ref, { active: false }, { stored: codeDoc }), { merge: true }));
  batch.set(db.collection(authLib.JOIN_CODE_COLLECTION).doc(code), stamp(db.collection(authLib.JOIN_CODE_COLLECTION).doc(code), {
    code,
    classId,
    className: classRecord.name || null,
    classPeriod,
    active: true,
    createdAt: FieldValue.serverTimestamp(),
    createdBy: uid,
  }));
  await batch.commit();

  return { code, classId, className: classRecord.name || null, classPeriod };
}));

/** Teacher view of the active join code per real class. */
exports.listClassJoinCodes = onCall(withCallerDistrict("listClassJoinCodes", async (request) => {
  await requireTeacher(request);
  const db = getFirestore();
  const teacherEmail = callerEmail(request);
  const isRoot = authLib.isRootAdminEmail(teacherEmail);
  // With requestDistrictFromAccount on, this district's classes and codes only; off, every one, as before.
  const [snapshot, classes, inAnotherDistrict] = await Promise.all([
    db.collection(authLib.JOIN_CODE_COLLECTION).where("active", "==", true).get(),
    listingDistrictFor(request.auth).then((district) => loadClasses(db, district)),
    inAnotherDistrictFor(request.auth),
  ]);
  const visibleClassIds = new Set(classes
    .filter((entry) => isRoot || String(entry.teacherOfRecord || "").trim().toLowerCase() === teacherEmail)
    .map((entry) => String(entry.classId)));
  return {
    codes: snapshot.docs
      .filter((codeDoc) => !inAnotherDistrict(codeDoc))
      .map((codeDoc) => ({ code: codeDoc.id, ...(codeDoc.data() || {}) }))
      .filter((entry) => entry.classId ? visibleClassIds.has(String(entry.classId)) : isRoot)
      .map((entry) => ({
        code: entry.code,
        classId: entry.classId || null,
        className: entry.className || null,
        classPeriod: entry.classPeriod || "Unassigned",
      })),
  };
}));

/**
 * Teacher view of who can sign in, and how. Roster-centric on purpose: the
 * teacher's question is "can this student on my list get in?", so every student
 * appears whether or not they have set a PIN yet.
 */
exports.listSignInAccess = onCall(withCallerDistrict("listSignInAccess", async (request) => {
  await requireTeacher(request);
  const db = getFirestore();
  const isRootAdmin = request.auth?.token?.rootAdmin === true
    && authLib.isRootAdminEmail(callerEmail(request));
  const identity = await studentIdentity();
  // With requestDistrictFromAccount on, another district's records are left out; off, none is. A record that says no
  // district (a roster row a browser wrote, a staff record first written at sign-in) is still listed: a where on
  // the district would hide a student from their own teacher.
  const inAnotherDistrict = await inAnotherDistrictFor(request.auth);
  const districtField = inAnotherDistrict.active ? ["district"] : [];
  const ours = (snapshot) => (inAnotherDistrict.active ? { docs: snapshot.docs.filter((entry) => !inAnotherDistrict(entry)) } : snapshot);
  const setupCodesOn = await authLib.setupCodesOn(db);
  const disabled = setupCodesOn ? (await classModel()).ACCOUNT_STATUS.DISABLED : null;
  const [roster, credentials, directory, aliases, teachers, classes] = await Promise.all([
    // Only the shared roster fields — names (every field the name resolver
    // reads, googleName included), class membership, account state and the
    // small support profile. The rest of a grades document is the student's
    // entire attempt history and has no business in this payload.
    db.collection("grades").select(...identity.TEACHER_ROSTER_SELECT_FIELDS, ...districtField, ...(setupCodesOn ? ["googleEmail"] : [])).get().then(ours),
    db.collection(authLib.CREDENTIALS_COLLECTION).get().then(ours),
    db.collection(authLib.DIRECTORY_COLLECTION).get().then(ours),
    db.collection(authLib.ALIAS_COLLECTION).get().then(ours),
    db.collection(authLib.TEACHER_COLLECTION).get().then(ours),
    listingDistrictFor(request.auth).then((district) => loadClasses(db, district)),
  ]);
  const canonicalByKey = {};
  aliases.docs.forEach((aliasDoc) => {
    canonicalByKey[aliasDoc.id] = aliasDoc.data()?.studentId || aliasDoc.id;
  });
  const emailByStudent = {};
  const linkedAtByStudent = {};
  directory.docs.forEach((linkDoc) => {
    const studentId = linkDoc.data()?.studentId;
    if (!studentId) return;
    emailByStudent[studentId] = linkDoc.id;
    linkedAtByStudent[studentId] = linkDoc.data()?.linkedAt;
  });
  const credentialByStudent = {};
  credentials.docs.forEach((credentialDoc) => {
    const studentId = canonicalByKey[credentialDoc.id] || credentialDoc.id;
    credentialByStudent[studentId] = credentialDoc.data() || {};
  });

  // One row per student from the shared projection: the name is resolved from
  // every name field on file (a Classroom-linked legacy student whose only
  // name is googleName keeps it) and never from the id. A student with no name
  // on file says so (nameMissing) and sorts after the named ones.
  const caller = callerEmail(request);
  const students = roster.docs
    .filter((rosterDoc) => rosterDoc.id !== "test_connection")
    .filter((rosterDoc) => isRootAdmin || String(rosterDoc.data()?.assignedTeacherEmail || "").trim().toLowerCase() === caller)
    .map((rosterDoc) => ({
      ...identity.buildTeacherRosterSummaryRow(rosterDoc.id, rosterDoc.data() || {}, {
        credential: credentialByStudent[rosterDoc.id],
        linkedEmail: emailByStudent[rosterDoc.id],
      }),
      // When each was set.
      pinSetAt: authLib.pinIsSet(credentialByStudent[rosterDoc.id]) ? serializableDate(credentialByStudent[rosterDoc.id].updatedAt) : null,
      googleLinkedAt: serializableDate(linkedAtByStudent[rosterDoc.id]),
      ...(setupCodesOn ? { setupCode: authLib.setupCodeDates(credentialByStudent[rosterDoc.id]), setupNeed: setupNeedOf(rosterDoc.data() || {}, credentialByStudent[rosterDoc.id], disabled) } : {}),
    }))
    .sort(identity.compareStudentIdentities);

  return {
    students,
    setupCodesOn,
    // The classes every roster row refers to, so no screen has to guess what a
    // classId means or fetch them separately.
    classes: classes
      .filter((entry) => isRootAdmin || String(entry.teacherOfRecord || "").trim().toLowerCase() === caller)
      .sort((a, b) => String(a.period || "").localeCompare(String(b.period || ""), undefined, { numeric: true })
        || String(a.name || "").localeCompare(String(b.name || ""))),
    authority: {
      accessLevel: isRootAdmin ? "rootAdmin" : "teacher",
      isRootAdmin,
      email: callerEmail(request),
    },
    teachers: isRootAdmin ? teachers.docs.map((teacherDoc) => {
      const data = teacherDoc.data() || {};
      return {
        email: teacherDoc.id,
        active: data.active !== false,
        assignmentRepairer: data.assignmentRepairer === true,
        accessLevel: authLib.isRootAdminEmail(teacherDoc.id) ? "rootAdmin" : "teacher",
        hasSignedIn: Boolean(data.uid),
        lastSignInAt: serializableDate(data.lastSignInAt),
      };
    }).sort((a, b) => {
      if (a.accessLevel === "rootAdmin") return -1;
      if (b.accessLevel === "rootAdmin") return 1;
      return a.email.localeCompare(b.email);
    }) : [],
    bootstrapTeachers: isRootAdmin ? authLib.bootstrapTeacherEmails() : [],
  };
}));

/** Root-admin action: create a roster/sign-in account shell for a new student. */
exports.createStudentAccount = onCall(withCallerDistrict("createStudentAccount", async (request) => {
  const actor = await requireRootAdmin(request);
  const db = getFirestore();
  let studentId;
  let studentKey;
  try {
    studentId = authLib.normalizeStudentId(request.data?.studentId);
    studentKey = authLib.studentIdKey(studentId);
  } catch (error) {
    throw translateAuthError(error);
  }
  if (studentId === "test_connection") {
    throw new HttpsError("failed-precondition", "The connection-test ID is reserved.");
  }
  if (!/^\d{1,20}$/.test(studentId)) {
    throw new HttpsError(
      "invalid-argument",
      "New student accounts must use the district SIS student ID (digits only).",
    );
  }

  // MathMaster structured student names / class-centric account creation v1
  // New clients send structured names. Legacy callers that only send
  // displayName are still accepted so old records and old deployments do not
  // become unusable during rollout.
  const cleanName = (value, limit = 80) => String(value || "").trim().replace(/\s+/g, " ").slice(0, limit);
  const legacyDisplayName = cleanName(request.data?.displayName, 120);
  let firstName = cleanName(request.data?.firstName);
  let lastName = cleanName(request.data?.lastName);
  if ((!firstName || !lastName) && legacyDisplayName) {
    const parts = legacyDisplayName.split(/\s+/).filter(Boolean);
    if (!firstName) firstName = parts.length > 1 ? parts.slice(0, -1).join(" ") : (parts[0] || "");
    if (!lastName && parts.length > 1) lastName = parts.at(-1);
  }
  // Every new student has a real first and last name. A nameless account is
  // how '101410' ended up where a child's name belonged, so a request with no
  // name — or with the ID, an email or a placeholder typed as one — is refused
  // here, not only in the form.
  const identity = await studentIdentity();
  const validatedName = identity.validateStudentNameInput(
    { firstName, lastName },
    { studentId, sisStudentId: studentId },
  );
  if (!validatedName.ok) throw new HttpsError("invalid-argument", validatedName.error);
  ({ firstName, lastName } = validatedName);
  const { displayName } = validatedName;

  const model = await classModel();
  // A new student is placed by CLASS. The class carries the period and the
  // teacher, so an administrator picks one thing and the three stay consistent.
  let classRecord = null;
  const requestedClassId = String(request.data?.classId || "").trim();
  if (requestedClassId) {
    const classSnapshot = await db.collection(CLASS_COLLECTION).doc(requestedClassId).get();
    if (!classSnapshot.exists) throw new HttpsError("not-found", "That class no longer exists.");
    classRecord = { classId: requestedClassId, ...classSnapshot.data() };
    if (classRecord.status === model.CLASS_STATUS.ARCHIVED) {
      throw new HttpsError("failed-precondition", "That class is archived. Choose an active class for a new student.");
    }
    if (!classRecord.teacherOfRecord) {
      throw new HttpsError("failed-precondition", "That class has no teacher of record. Assign a teacher to the class first.");
    }
    if (!(await isAuthorizedTeacher(db, classRecord.teacherOfRecord))) {
      throw new HttpsError("failed-precondition", "That class's teacher of record is not an active MathMaster teacher.");
    }
  }

  const membership = model.membershipFieldsFor(classRecord);
  // Legacy callers may still pass a bare period; honoured only with no class.
  const classPeriod = classRecord
    ? membership.classPeriod
    : String(request.data?.classPeriod || model.UNASSIGNED_PERIOD).trim().slice(0, 80) || model.UNASSIGNED_PERIOD;
  let assignedTeacherEmail = membership.assignedTeacherEmail || null;
  if (!classRecord && request.data?.teacherEmail) {
    try {
      assignedTeacherEmail = authLib.normalizeEmail(request.data.teacherEmail);
    } catch (error) {
      throw translateAuthError(error);
    }
    if (!(await isAuthorizedTeacher(db, assignedTeacherEmail))) {
      throw new HttpsError("failed-precondition", "Assign the student to an active MathMaster teacher.");
    }
  }

  const [aliasSnapshot, rosterSnapshot] = await Promise.all([
    db.collection(authLib.ALIAS_COLLECTION).doc(studentKey).get(),
    // Ids, and whether each was combined into another account (a combined
    // record holds no number; studentDistrictId.mjs isMergedStudentRecord).
    db.collection("grades").select("mergedInto").get(),
  ]);
  const caseInsensitiveExisting = rosterSnapshot.docs.find((entry) => entry.id.trim().toUpperCase() === studentKey);
  const takenMessage = "That student ID already exists in MathMaster. Refresh the account list before creating it again.";
  if (aliasSnapshot.exists || caseInsensitiveExisting) {
    throw new HttpsError("already-exists", takenMessage);
  }
  // The new account's number is also its district ID, so another student must
  // not already answer to it — above all one whose district ID a teacher
  // corrected TO this number (setStudentSisId). Same rule, same shared module.
  const districtIds = await studentDistrictIds();
  const districtIdHolders = await db.collection("grades")
    .where("sisStudentId", "in", districtIds.districtStudentIdVariants(studentId))
    .select("sisStudentId", "mergedInto")
    .limit(10)
    .get();
  const districtConflict = districtIds.findDistrictStudentIdConflict({
    studentId,
    districtId: studentId,
    districtIdHolders: districtIdHolders.docs.map((entry) => ({ id: entry.id, ...entry.data() })),
    accountIdHolders: rosterSnapshot.docs
      .filter((entry) => districtIds.sameDistrictStudentId(entry.id, studentId))
      .map((entry) => ({ id: entry.id, ...entry.data() })),
    creating: true,
  });
  if (districtConflict) throw new HttpsError("already-exists", districtConflict.message);

  // Creation is one atomic batch. A network or audit failure can no longer
  // leave a roster document behind while the UI reports an INTERNAL error.
  //
  // THE LOCK is the student's sign-in key, studentAliases/{studentKey}: it is
  // CREATED, never merged. The checks above are plain reads, so two calls for
  // the same ID at the same moment (two tabs, or a resend while the first call
  // is still running) can both pass them. Both then write the same alias
  // document; the second commit fails (ALREADY_EXISTS), and because the batch
  // is all or nothing, none of its three documents (the roster record, the
  // alias, the audit line) is written. The checks above already refuse an
  // existing alias, so a create refuses nothing a merge allowed.
  const rosterRef = db.collection("grades").doc(studentId);
  const aliasRef = db.collection(authLib.ALIAS_COLLECTION).doc(studentKey);
  const auditRef = db.collection(authLib.ADMIN_AUDIT_COLLECTION).doc();
  const batch = db.batch();
  const stamp = await districtStampFor(request.auth);
  batch.set(rosterRef, stamp(rosterRef, {
    firstName: firstName || null,
    lastName: lastName || null,
    displayName: displayName || null,
    sisStudentId: studentId,
    sisStudentIdVerifiedAt: FieldValue.serverTimestamp(),
    sisStudentIdVerifiedBy: actor.email,
    classId: membership.classId,
    // When the student joined this class (F2): a new account placed in one.
    ...model.classJoinFields({ previousClassId: null, nextClassId: membership.classId, at: FieldValue.serverTimestamp() }),
    classPeriod,
    status: model.ACCOUNT_STATUS.ACTIVE,
    assignedTeacherEmail,
    profile: {},
    gradesByAssignment: {},
    assignmentActivity: {},
    dolGradesByAssignment: {},
    classworkGradesByAssignment: {},
    supportUsageByAssignment: {},
    createdAt: FieldValue.serverTimestamp(),
    createdBy: actor.uid,
  }));
  batch.create(aliasRef, stamp(aliasRef, {
    key: studentKey,
    studentId,
    createdAt: FieldValue.serverTimestamp(),
  }, { stored: aliasSnapshot }));
  batch.set(auditRef, stamp(auditRef, {
    actorUid: actor.uid,
    actorEmail: actor.email,
    action: "student_account_created",
    target: studentId,
    details: {
      classId: membership.classId,
      classPeriod,
      assignedTeacherEmail,
      firstName: firstName || null,
      lastName: lastName || null,
      displayName: displayName || null,
    },
    createdAt: FieldValue.serverTimestamp(),
  }));

  try {
    await batch.commit();
  } catch (error) {
    // Another call created this ID after this call's checks (the lock above):
    // nothing of this batch was written, and the answer is the checks' own.
    if (error?.code === 6 || error?.code === "already-exists") {
      throw new HttpsError("already-exists", takenMessage);
    }
    logger.error("createStudentAccount atomic write failed", {
      studentId,
      classId: membership.classId,
      code: error?.code || null,
      message: error?.message || String(error),
      stack: error?.stack || null,
    });
    throw new HttpsError(
      "internal",
      "The student account could not be created. The server logged the exact cause so it can be diagnosed without guessing.",
    );
  }
  // A student created straight into a class whose Live Challenge is on.
  if (membership.classId || assignedTeacherEmail) await inviteStudentToClassLiveChallengeSafely(db, studentId);

  return {
    studentId,
    firstName: firstName || null,
    lastName: lastName || null,
    displayName: displayName || null,
    classId: membership.classId,
    classPeriod,
    assignedTeacherEmail,
    signInSetupRequired: true,
  };
}));

/** Root-admin action: assign/reassign a student to a teacher and class period. */
exports.assignStudentToTeacher = onCall(withCallerDistrict("assignStudentToTeacher", async (request) => {
  const actor = await requireRootAdmin(request);
  const db = getFirestore();
  let studentId;
  try {
    studentId = authLib.normalizeStudentId(request.data?.studentId);
  } catch (error) {
    throw translateAuthError(error);
  }
  const studentRef = db.collection("grades").doc(studentId);
  const studentSnapshot = await studentRef.get();
  if (!studentSnapshot.exists) throw new HttpsError("not-found", "That student account is not present in MathMaster.");

  // A class says who teaches the students in it. Naming another teacher on the
  // row alone would leave the two disagreeing about who may see the student.
  if (String(studentSnapshot.data()?.classId || "").trim()) {
    throw new HttpsError("failed-precondition", "This student is in a class, and the class sets their teacher. Move the student to another class, or change the class's teacher.");
  }

  let assignedTeacherEmail = null;
  if (request.data?.teacherEmail) {
    try {
      assignedTeacherEmail = authLib.normalizeEmail(request.data.teacherEmail);
    } catch (error) {
      throw translateAuthError(error);
    }
    if (!(await isAuthorizedTeacher(db, assignedTeacherEmail))) {
      throw new HttpsError("failed-precondition", "The selected teacher is not active in MathMaster.");
    }
  }
  const classPeriod = String(request.data?.classPeriod || studentSnapshot.data()?.classPeriod || "Unassigned").trim().slice(0, 80) || "Unassigned";
  await accessMoves.commitRosterMove(db, studentRef, { assignedTeacherEmail, classPeriod, updatedAt: FieldValue.serverTimestamp() }, { teacher: assignedTeacherEmail, auth: request.auth, storedRow: studentSnapshot });
  // Their records follow, a question still waiting (TT26) among them.
  await moveStudentRecords(db, [studentId], { budgetMs: 30 * 1000 });
  await writeAdminAudit(db, actor, "student_teacher_assignment_changed", studentId, { assignedTeacherEmail, classPeriod });
  if (assignedTeacherEmail) await inviteStudentToClassLiveChallengeSafely(db, studentId);
  return { studentId, assignedTeacherEmail, classPeriod };
}));

// --- Classes ------------------------------------------------------------------
//
// A class is the authoritative source for who teaches it, what course it is,
// and which students are in it. Everything below enforces that; no client may
// write the collection directly (see firestore.rules).

/** Every class. Teachers need this to know their own; admins to manage all. */
exports.listClasses = onCall(withCallerDistrict("listClasses", async (request) => {
  await requireTeacher(request);
  const db = getFirestore();
  // Finding 4a: with one district per request (requestDistrictFromAccount), only the request's district's
  // classes; off, as shipped, every class, read as before.
  const classes = await loadClasses(db, await listingDistrictFor(request.auth));
  return {
    classes: classes.sort((a, b) => String(a.period || "").localeCompare(String(b.period || ""))
      || String(a.name || "").localeCompare(String(b.name || ""))),
  };
}));

/** Root-admin action: create a class, or edit one. */
exports.saveClass = onCall(withCallerDistrict("saveClass", async (request) => {
  const actor = await requireRootAdmin(request);
  const db = getFirestore();
  const model = await classModel();
  const classId = String(request.data?.classId || "").trim().slice(0, 120);

  const ref = classId ? db.collection(CLASS_COLLECTION).doc(classId) : db.collection(CLASS_COLLECTION).doc();
  const existingSnapshot = classId ? await ref.get() : null;
  if (classId && !existingSnapshot.exists) throw new HttpsError("not-found", "That class no longer exists.");
  const existing = existingSnapshot?.data() || null;

  let record;
  try {
    record = model.normalizeClassInput(request.data || {}, { existing });
  } catch (error) {
    throw translateClassError(error);
  }

  // A class may only be handed to a teacher who can actually sign in, or the
  // roster it owns becomes invisible to everyone.
  if (record.teacherOfRecord && !(await isAuthorizedTeacher(db, record.teacherOfRecord))) {
    throw new HttpsError("failed-precondition", `${record.teacherOfRecord} is not an active MathMaster teacher. Add them under Teachers first.`);
  }

  const isNew = !existingSnapshot?.exists;
  // Asked for BEFORE its first use: the class record's own save, just below.
  const stamp = await districtStampFor(request.auth);
  await ref.set(stamp(ref, {
    ...record,
    ...(isNew ? { createdAt: FieldValue.serverTimestamp(), createdBy: actor.uid } : {}),
    updatedAt: FieldValue.serverTimestamp(),
    updatedBy: actor.uid,
  }, { stored: existingSnapshot }), { merge: true });

  // A class stamps its period and its teacher onto every student in it. Those
  // copies are what the roster query and the security rule read, so a change
  // here has to reach them in the same operation or the two disagree — which is
  // exactly the "admin says one thing, teacher sees another" failure.
  let rostersUpdated = 0;
  // Students whose older records are still to be moved, by the scheduled job.
  let recordsWaiting = 0;
  // The students' stored teachers as they are BEFORE the restamp: what says
  // which of them it newly puts under the class's teacher, and so who is
  // invited into that teacher's game below, if one is on (LC02).
  let storedTeachers = [];
  const periodChanged = !isNew && existing?.period !== record.period;
  const teacherChanged = !isNew && (existing?.teacherOfRecord || null) !== record.teacherOfRecord;
  if (periodChanged || teacherChanged) {
    const members = await db.collection("grades").where("classId", "==", ref.id).get();
    storedTeachers = members.docs.map((member) => ({ studentId: member.id, assignedTeacherEmail: member.data()?.assignedTeacherEmail ?? null }));
    const batch = db.batch();
    members.docs.forEach((member) => {
      batch.set(member.ref, stamp(member.ref, {
        classPeriod: record.period,
        assignedTeacherEmail: record.teacherOfRecord,
        updatedAt: FieldValue.serverTimestamp(),
      }, { stored: member }), { merge: true });
    });
    const studentIds = members.docs.map((member) => member.id);
    if (teacherChanged) accessMoves.queueAccessMoves(batch, db, studentIds, { stamp, teacherOf: () => record.teacherOfRecord });
    if (members.size) await batch.commit();
    rostersUpdated = members.size;

    // Handing a class to a different teacher moves every student's records in
    // it, for the same reason moving one student does.
    if (teacherChanged) ({ waiting: recordsWaiting } = await moveStudentRecords(db, studentIds, { budgetMs: 30 * 1000 }));
  }

  await writeAdminAudit(db, actor, isNew ? "class_created" : "class_updated", ref.id, { ...record, rostersUpdated, ...(recordsWaiting ? { recordsWaiting } : {}) });
  // The roster change is whole, and audited, before any game is asked; a game
  // that cannot be reached never fails it.
  await inviteStudentsToClassLiveChallengeSafely(db, (bulk) => bulk.movedByClassRestamp({ members: storedTeachers, teacherEmail: record.teacherOfRecord }));
  return { classId: ref.id, ...record, rostersUpdated, ...(recordsWaiting ? { recordsWaiting } : {}) };
}));

/**
 * Root-admin action: archive a class, or delete an empty one.
 *
 * Deleting a class that still has students would orphan their membership
 * silently, so it is refused with the count and the archive alternative.
 * Archiving keeps the record and every relationship it explains.
 */
exports.setClassStatus = onCall(withCallerDistrict("setClassStatus", async (request) => {
  const actor = await requireRootAdmin(request);
  const db = getFirestore();
  const model = await classModel();
  const classId = String(request.data?.classId || "").trim();
  const action = String(request.data?.action || "archive").trim();
  if (!classId) throw new HttpsError("invalid-argument", "classId is required.");

  const ref = db.collection(CLASS_COLLECTION).doc(classId);
  const snapshot = await ref.get();
  if (!snapshot.exists) throw new HttpsError("not-found", "That class no longer exists.");

  const members = await db.collection("grades").where("classId", "==", classId).select("displayName").get();

  if (action === "delete") {
    if (members.size) {
      throw new HttpsError(
        "failed-precondition",
        `${members.size} student${members.size === 1 ? " is" : "s are"} still in this class. Move them to another class first, or archive this one instead — archiving keeps the record and the history.`,
      );
    }
    // Before the first write: with claimRequired on, a caller with no district is refused here, not part-way.
    await refuseUnissuedDistrict(request.auth, { onlyWhenClaimRequired: true });
    await ref.delete();
    await writeAdminAudit(db, actor, "class_deleted", classId, { name: snapshot.data()?.name || null });
    return { classId, deleted: true, memberCount: 0 };
  }

  const status = action === "restore" ? model.CLASS_STATUS.ACTIVE : model.CLASS_STATUS.ARCHIVED;
  const stamp = await districtStampFor(request.auth);
  await ref.set(stamp(ref, { status, updatedAt: FieldValue.serverTimestamp(), updatedBy: actor.uid }, { stored: snapshot }), { merge: true });
  await writeAdminAudit(db, actor, status === model.CLASS_STATUS.ARCHIVED ? "class_archived" : "class_restored", classId, { memberCount: members.size });
  return { classId, status, memberCount: members.size };
}));

/**
 * Root-admin action: one-time creation of a class per existing period.
 *
 * Every student already carries `classPeriod`, so this is what turns the old
 * eight-string world into real memberships without anyone retyping a roster.
 * Safe to run twice: a period that already has a class is left alone.
 */
exports.migrateClassesFromPeriods = onCall(withCallerDistrict("migrateClassesFromPeriods", async (request) => {
  const actor = await requireRootAdmin(request);
  const db = getFirestore();
  const model = await classModel();

  // `dryRun` plans and reports without writing, so the same call that gates the
  // deployment can be made safely before making it.
  const dryRun = request.data?.dryRun === true;

  const [existingClasses, profileSnapshot, roster] = await Promise.all([
    loadClasses(db),
    getSharedSetting(db, "courseProfiles"),
    // `district` too: each roster record is handed to the stamp below as the record it stores.
    db.collection("grades").select("classPeriod", "classId", "assignedTeacherEmail", "status", "district").get(),
  ]);
  const rosterById = new Map(roster.docs.map((studentDoc) => [studentDoc.id, studentDoc]));

  const students = roster.docs
    .filter((studentDoc) => studentDoc.id !== "test_connection")
    .map((studentDoc) => ({ id: studentDoc.id, ...studentDoc.data() }));

  const plan = model.planPeriodMigration({
    students,
    classes: existingClasses,
    courseProfiles: profileSnapshot.data()?.profiles || {},
  });
  const stamp = await districtStampFor(request.auth);

  if (!dryRun) {
    if (plan.classesToCreate.length) {
      const batch = db.batch();
      plan.classesToCreate.forEach((record) => {
        batch.set(db.collection(CLASS_COLLECTION).doc(record.classId), stamp(CLASS_COLLECTION, {
          ...record,
          createdAt: FieldValue.serverTimestamp(),
          createdBy: actor.uid,
          updatedAt: FieldValue.serverTimestamp(),
        }), { merge: true });
      });
      await batch.commit();
    }

    // Batched in chunks: a Firestore batch takes 500 writes, and a district
    // roster is bigger than that.
    for (let index = 0; index < plan.studentUpdates.length; index += 200) {
      const chunk = plan.studentUpdates.slice(index, index + 200);
      const batch = db.batch();
      chunk.forEach((update) => {
        const storedStudent = rosterById.get(update.studentId);
        // No classJoinedAt here: the migration places the students already in a period into
        // that period's class; they did not join it (classModel.classJoinFields).
        batch.set(db.collection("grades").doc(update.studentId), stamp("grades", {
          ...update.fields,
          updatedAt: FieldValue.serverTimestamp(),
        }, { stored: storedStudent }), { merge: true });
      });
      // Their records follow in the scheduled job: a whole roster is more than this call has time for.
      const teachers = new Map(chunk.map((update) => [update.studentId, update.fields.assignedTeacherEmail]));
      accessMoves.queueAccessMoves(batch, db, [...teachers.keys()], { stamp, teacherOf: (studentId) => teachers.get(studentId) });
      // eslint-disable-next-line no-await-in-loop
      await batch.commit();
    }

    await writeAdminAudit(db, actor, "classes_migrated_from_periods", "classes", plan.report);

    // A student the migration attached to a class whose teacher has a game on
    // is invited into it, as setStudentClass would (LC02).
    await inviteStudentsToClassLiveChallengeSafely(db, (bulk) => bulk.movedFromMigrationUpdates(plan.studentUpdates));
  }

  return { dryRun, ...plan.report };
}));

/**
 * Root-admin action: give existing evidence, mastery and scratchpad records the
 * authorization context the scoped rules read.
 *
 * The second half of the deployment gate. Records written before this existed
 * carry no `authorizedTeacherEmails`, so under the scoped rule no teacher could
 * open them — a student's whole history would go dark. This must report zero
 * remaining before those rules are deployed.
 *
 * `dryRun` reports without writing. Idempotent: a record that already has the
 * fields is skipped, so a second run changes nothing.
 */
exports.backfillRecordAuthorization = onCall(withCallerDistrict("backfillRecordAuthorization", async (request) => {
  const actor = await requireRootAdmin(request);
  const db = getFirestore();
  const auth = await authorizationContext();
  const dryRun = request.data?.dryRun === true;

  const roster = await db.collection("grades").select("classId", "assignedTeacherEmail", "status").get();
  const classes = new Map((await loadClasses(db)).map((entry) => [entry.classId, entry]));

  const totals = { studentsScanned: 0, recordsScanned: 0, recordsUpdated: 0, studentsWithNoTeacher: [] };
  const stamp = await districtStampFor(request.auth);

  for (const studentDoc of roster.docs) {
    if (studentDoc.id === "test_connection") continue;
    const student = studentDoc.data() || {};
    const classRecord = student.classId ? classes.get(student.classId) || null : null;
    totals.studentsScanned += 1;
    if (!classRecord?.teacherOfRecord && student.status !== "disabled") {
      totals.studentsWithNoTeacher.push(studentDoc.id);
    }

    for (const spec of AUTHORIZED_CHILD_COLLECTIONS) {
      // eslint-disable-next-line no-await-in-loop
      const snapshot = await db.collection(spec.path(studentDoc.id)).get();
      const plan = auth.planAuthorizationBackfill({
        records: snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() })),
        studentId: studentDoc.id,
        classRecord,
        student,
      });
      totals.recordsScanned += plan.report.scanned;
      totals.recordsUpdated += plan.report.toUpdate;
      if (!dryRun && plan.updates.length) {
        for (let index = 0; index < plan.updates.length; index += 400) {
          const chunk = plan.updates.slice(index, index + 400);
          const batch = db.batch();
          chunk.forEach((update) => {
            const { authorizationBackfilledAt, ...fields } = update.fields;
            batch.set(db.collection(spec.path(studentDoc.id)).doc(update.id), stamp(db.collection(spec.path(studentDoc.id)).doc(update.id), {
              ...fields,
              authorizationBackfilledAt: FieldValue.serverTimestamp(),
            }), { merge: true });
          });
          // eslint-disable-next-line no-await-in-loop
          await batch.commit();
        }
      }
    }

    for (const collectionName of ["studentMasteryProfiles", "studentRetentionSchedules"]) {
      const ref = db.collection(collectionName).doc(studentDoc.id);
      // eslint-disable-next-line no-await-in-loop
      const snapshot = await ref.get();
      if (!snapshot.exists) continue;
      const plan = auth.planAuthorizationBackfill({
        records: [{ id: studentDoc.id, ...snapshot.data() }],
        studentId: studentDoc.id,
        classRecord,
        student,
      });
      totals.recordsScanned += plan.report.scanned;
      totals.recordsUpdated += plan.report.toUpdate;
      if (!dryRun && plan.updates.length) {
        const { authorizationBackfilledAt, ...fields } = plan.updates[0].fields;
        // eslint-disable-next-line no-await-in-loop
        await ref.set(stamp(ref, { ...fields, authorizationBackfilledAt: FieldValue.serverTimestamp() }, { stored: snapshot }), { merge: true });
      }
    }
  }

  const report = {
    dryRun,
    ...totals,
    // The gate: after this runs, no record may still be unreadable.
    readyForScopedChildRules: dryRun ? totals.recordsUpdated === 0 && totals.studentsWithNoTeacher.length === 0 : totals.studentsWithNoTeacher.length === 0,
  };
  if (!dryRun) await writeAdminAudit(db, actor, "record_authorization_backfilled", "children", report);
  return report;
}));

/**
 * Root-admin action: take attendance-extension details off the shared
 * assignment documents (PR #407 deep dive F-PRIV-1).
 *
 * Every student can read `assignments/{id}`; extensions granted before this
 * release stored the student's absence dates, meeting counts and the granting
 * teacher there. For each such extension the whole stored object (verbatim)
 * becomes a private grant record under the student FIRST — in the same
 * transaction that reduces the shared copy to the deadline stub — so nothing
 * leaves the shared document without landing in the private one
 * (shared/assignmentPrivacy.mjs planAssignmentPrivacyMigration).
 *
 * `dryRun` (the default) reports without writing. Idempotent: a stub is left
 * alone and a grant record that already exists is never rewritten, so a second
 * run plans nothing.
 */
exports.migrateAssignmentPrivacy = onCall({ timeoutSeconds: 540 }, withCallerDistrict("migrateAssignmentPrivacy", async (request) => {
  const actor = await requireRootAdmin(request);
  const db = getFirestore();
  const privacy = await import("./shared/assignmentPrivacy.mjs");
  const dryRun = request.data?.dryRun !== false;
  const grantsFor = (studentId) => db.collection("grades").doc(studentId).collection(privacy.ATTENDANCE_EXTENSION_GRANTS_COLLECTION);

  const roster = await db.collection("grades").select("classId", "assignedTeacherEmail").get();
  const studentsById = Object.fromEntries(roster.docs.map((entry) => [entry.id, entry.data() || {}]));
  const flagSnapshot = await db.collection(privacy.PLATFORM_FLAGS_COLLECTION).doc(privacy.ASSIGNMENT_READ_SCOPE_FLAG).get();

  const totals = {
    dryRun,
    assignmentsScanned: 0,
    assignmentsWithDetails: 0,
    extensionsMinimized: 0,
    extensionsAlreadyMinimal: 0,
    grantRecordsCreated: 0,
    failures: [],
  };

  const PAGE = 200;
  let cursor = null;
  const stamp = await districtStampFor(request.auth);
  for (;;) {
    let query = db.collection("assignments").orderBy(FieldPath.documentId()).select("studentOverrides").limit(PAGE);
    if (cursor) query = query.startAfter(cursor);
    // eslint-disable-next-line no-await-in-loop
    const page = await query.get();
    for (const assignmentDoc of page.docs) {
      totals.assignmentsScanned += 1;
      const overrides = assignmentDoc.data()?.studentOverrides || {};
      const candidates = Object.keys(overrides)
        .filter((studentId) => privacy.extensionNeedsMinimizing(overrides[studentId]?.extension));
      totals.extensionsAlreadyMinimal += Object.keys(overrides).length - candidates.length;
      if (!candidates.length) continue;
      totals.assignmentsWithDetails += 1;
      try {
        // Re-read and re-plan inside the transaction: a teacher granting an
        // extension at the same moment must not have their new stub replaced
        // by an older one.
        // eslint-disable-next-line no-await-in-loop
        const outcome = await db.runTransaction(async (transaction) => {
          const fresh = await transaction.get(assignmentDoc.ref);
          const assignment = fresh.data() || {};
          const freshOverrides = assignment.studentOverrides || {};
          const ids = Object.keys(freshOverrides)
            .filter((studentId) => privacy.extensionNeedsMinimizing(freshOverrides[studentId]?.extension));
          const grantRefs = ids.map((studentId) => grantsFor(studentId).doc(privacy.legacyExtensionGrantId(assignmentDoc.id)));
          const existing = grantRefs.length ? await transaction.getAll(...grantRefs) : [];
          const existingGrantIds = new Set(existing.filter((snapshot) => snapshot.exists)
            .map((snapshot) => `${snapshot.ref.parent.parent.id}/${snapshot.id}`));
          const plan = privacy.planAssignmentPrivacyMigration({
            assignmentId: assignmentDoc.id,
            assignment,
            studentsById,
            existingGrantIds,
          });
          if (!plan.minimize.length) return { minimized: 0, created: 0 };
          // A transaction holds 500 writes: one update plus at most 400 grants.
          const chunk = plan.minimize.slice(0, 400);
          if (!dryRun) {
            const fieldsAndValues = [];
            chunk.forEach((entry) => {
              if (entry.createGrant) {
                transaction.create(grantsFor(entry.studentId).doc(entry.grantId), stamp(grantsFor(entry.studentId).doc(entry.grantId), {
                  ...entry.grantRecord,
                  migratedAt: FieldValue.serverTimestamp(),
                }));
              }
              fieldsAndValues.push(new FieldPath("studentOverrides", entry.studentId, "extension"), entry.stub);
            });
            transaction.update(assignmentDoc.ref, ...fieldsAndValues);
          }
          return {
            minimized: chunk.length,
            created: chunk.filter((entry) => entry.createGrant).length,
            remaining: plan.minimize.length - chunk.length,
          };
        });
        totals.extensionsMinimized += outcome.minimized;
        totals.grantRecordsCreated += outcome.created;
        if (outcome.remaining) totals.failures.push({ assignmentId: assignmentDoc.id, reason: `${outcome.remaining} more extensions — run again` });
      } catch (error) {
        totals.failures.push({ assignmentId: assignmentDoc.id, reason: String(error?.message || error).slice(0, 200) });
      }
    }
    if (page.size < PAGE) break;
    cursor = page.docs[page.docs.length - 1];
  }

  const report = {
    ...totals,
    studentListScoped: flagSnapshot.data()?.[privacy.STUDENT_LIST_SCOPED_FIELD] === true,
    // The shared documents are clean once a run plans nothing and nothing failed.
    sharedDocumentsClean: totals.failures.length === 0 && (dryRun ? totals.extensionsMinimized === 0 : true),
  };
  if (!dryRun) await writeAdminAudit(db, actor, "assignment_privacy_migrated", "assignments", report);
  return report;
}));

/**
 * Root-admin action: turn class-scoped assignment lists for students on or off
 * (firestore.rules `assignments`; shared/assignmentPrivacy.mjs), and, as a
 * second independent switch, class-scoped opening of one assignment by id
 * (`studentGetScoped`, D10 Phase 0 P0-3).
 *
 * Off is the state a release ships in, so open student tabs from the previous
 * release keep their live assignment updates. Turn the list on once this
 * release has been live for a school day; the by-id switch only after that.
 * By-id on with lists off is never stored: turning by-id on while lists are
 * off, or lists off while by-id is on, is refused (both in one call is fine).
 * Turning either off again is the rollback (by-id first), and needs no deploy.
 * A call with neither boolean only reads.
 */
exports.setAssignmentReadScope = onCall(withCallerDistrict("setAssignmentReadScope", async (request) => {
  const actor = await requireRootAdmin(request);
  const db = getFirestore();
  const privacy = await import("./shared/assignmentPrivacy.mjs");
  const ref = db.collection(privacy.PLATFORM_FLAGS_COLLECTION).doc(privacy.ASSIGNMENT_READ_SCOPE_FLAG);
  const wantsList = typeof request.data?.studentListScoped === "boolean";
  const wantsGet = typeof request.data?.studentGetScoped === "boolean";
  const stamp = await districtStampFor(request.auth);
  // Read and write in one transaction: two racing calls (one turning lists
  // off, one turning the by-id switch on) cannot end in "by-id on, lists off",
  // because each re-checks the state it is about to leave behind. The audit
  // entries are written in the same transaction, so the flag never changes
  // without its entry (the audit): if the entry cannot be written, nothing is.
  const outcome = await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    const stored = {
      studentListScoped: snapshot.data()?.[privacy.STUDENT_LIST_SCOPED_FIELD] === true,
      studentGetScoped: snapshot.data()?.[privacy.STUDENT_GET_SCOPED_FIELD] === true,
    };
    if (!wantsList && !wantsGet) return { ...stored, changed: false };
    const next = {
      studentListScoped: wantsList ? request.data.studentListScoped : stored.studentListScoped,
      studentGetScoped: wantsGet ? request.data.studentGetScoped : stored.studentGetScoped,
    };
    if (next.studentGetScoped && !next.studentListScoped) {
      throw new HttpsError(
        "failed-precondition",
        wantsGet && request.data.studentGetScoped
          ? "Turn on class-scoped assignment lists first: limiting who opens an assignment protects nothing while every assignment can still be listed."
          : "Turn off class-scoped opening of an assignment first: it protects nothing once every assignment can be listed again.",
      );
    }
    transaction.set(ref, stamp(ref, {
      ...(wantsList ? { [privacy.STUDENT_LIST_SCOPED_FIELD]: next.studentListScoped } : {}),
      ...(wantsGet ? { [privacy.STUDENT_GET_SCOPED_FIELD]: next.studentGetScoped } : {}),
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy: actor.uid,
    }, { stored: snapshot }), { merge: true });
    const entries = [
      ...(wantsList ? [[next.studentListScoped ? "assignment_read_scope_enforced" : "assignment_read_scope_relaxed", { studentListScoped: next.studentListScoped }]] : []),
      ...(wantsGet ? [[next.studentGetScoped ? "assignment_get_scope_enforced" : "assignment_get_scope_relaxed", { studentGetScoped: next.studentGetScoped }]] : []),
    ];
    for (const [action, details] of entries) {
      const auditRef = db.collection(authLib.ADMIN_AUDIT_COLLECTION).doc();
      transaction.set(auditRef, stamp(auditRef, {
        actorUid: actor.uid,
        actorEmail: actor.email,
        action,
        target: privacy.ASSIGNMENT_READ_SCOPE_FLAG,
        details,
        createdAt: FieldValue.serverTimestamp(),
      }));
    }
    return { ...next, changed: true };
  });
  return outcome;
}));

/* =========================================================================
 * A STUDENT'S PRIVATE ASSIGNMENT CONTROLS (PR #415 I-4).
 *
 * Deadline, excusal, reopen and DOL attempt grants live in
 * `studentAssignmentOverrides` (shared/studentAssignmentOverrides.mjs), not on
 * the shared assignment every classmate receives. The callables below are the
 * only writers besides `applyStudentAttendanceExtension`; firestore.rules lets
 * no client write a record. See docs/architecture/
 * student-assignment-overrides.md for the stages and the deployment order.
 * ========================================================================= */
let studentOverrideStoreModule = null;
async function studentOverrideStore() {
  if (!studentOverrideStoreModule) studentOverrideStoreModule = await import("./shared/studentAssignmentOverrideStore.mjs");
  return studentOverrideStoreModule;
}

const STUDENT_CONTROLS_HTTPS_CODES = new Set([
  "invalid-argument", "permission-denied", "failed-precondition", "not-found", "unauthenticated",
]);

function translateStudentControlsError(error) {
  if (error?.name === "StudentControlsError") {
    const code = STUDENT_CONTROLS_HTTPS_CODES.has(error.code) ? error.code : "failed-precondition";
    return new HttpsError(code, error.message, error.detail || undefined);
  }
  if (error instanceof HttpsError) return error;
  logger.error("Student assignment controls failed", { message: String(error?.message || error) });
  return new HttpsError("internal", "That change could not be saved. Nothing was changed; try again.");
}

/**
 * A class's teacher of record (or the root administrator) grants extra DOL
 * attempts or extra time to, excuses, or reopens selected students on one
 * assignment. `{ assignmentId, classId, studentIds: [...], change: { kind:
 * 'dolAttempts', increment } | { kind: 'excused'|'reopened', value: boolean }
 * | { kind: 'teacherExtension', lateDueAtMs } }`.
 * Each student must currently belong to that class and the assignment must be
 * assigned to it; otherwise nothing is written.
 */
exports.setStudentAssignmentControls = onCall(withCallerDistrict("setStudentAssignmentControls", async (request) => {
  const uid = await requireTeacher(request);
  const email = callerEmail(request);
  if (!email) throw new HttpsError("permission-denied", "Sign in with a verified school email to change a student's controls.");
  const store = await studentOverrideStore();
  try {
    return await store.applyStudentControlsChange({
      db: getFirestore(),
      actor: { uid, email },
      isRootAdmin: authLib.isRootAdminEmail(email),
      assignmentId: request.data?.assignmentId,
      classId: request.data?.classId,
      studentIds: Array.isArray(request.data?.studentIds) ? request.data.studentIds : [],
      change: request.data?.change && typeof request.data.change === "object" ? request.data.change : {},
    });
  } catch (error) {
    throw translateStudentControlsError(error);
  }
}));

/**
 * Root-admin action: one bounded pass of the staged migration — `backfill`
 * (copy shared per-student controls into private storage), `strip` (remove them
 * from the shared documents; refused until the shared copy is retired) or
 * `restore` (the rollback of a strip). Dry run by default; pass the returned
 * `nextCursor` as `startAfter` until `done`. Idempotent and safe to interrupt.
 */
exports.migrateStudentAssignmentOverrides = onCall({ timeoutSeconds: 540 }, withCallerDistrict("migrateStudentAssignmentOverrides", async (request) => {
  const actor = await requireRootAdmin(request);
  // A permission refusal of its own, not the "internal" the error translation below makes of the stamp's.
  await refuseUnissuedDistrict(request.auth);
  const store = await studentOverrideStore();
  const gate = await overrideRetirementGate();
  const dryRun = request.data?.dryRun !== false;
  const mode = String(request.data?.mode || "backfill");
  const prefix = String(request.data?.assignmentIdPrefix || "").slice(0, 160).trim();
  // The destructive steps are deliberate actions of their own: a typed
  // confirmation, never just `dryRun: false` (a strip removes the shared copy;
  // a restore writes it back).
  if (!dryRun && mode === "strip" && String(request.data?.confirm || "") !== gate.STRIP_CONFIRMATION) {
    throw new HttpsError("invalid-argument", `Type "${gate.STRIP_CONFIRMATION}" to strip the shared copies. Run the dry run first.`);
  }
  if (!dryRun && mode === "restore" && String(request.data?.confirm || "") !== gate.RESTORE_CONFIRMATION) {
    throw new HttpsError("invalid-argument", `Type "${gate.RESTORE_CONFIRMATION}" to write the shared copies back.`);
  }
  // A strip only after a dry run of the same scope — run to the end, with no
  // failures, since the shared copy was retired (a canary's own dry run for a
  // canary strip; the full dry run for the full strip).
  if (!dryRun && mode === "strip") {
    const progress = await store.readOverrideMigrationProgress({ db: getFirestore() });
    const passes = prefix ? progress?.canaryPasses?.strip?.[prefix] : progress?.strip;
    const dry = passes?.lastCompletedDryRunPass || null;
    const retiredAtMs = Number(progress?.retirement?.retiredAtMs) || 0;
    if (!dry || Number(dry.failureCount) > 0 || (Number(dry.completedAtMs) || 0) < retiredAtMs) {
      throw new HttpsError("failed-precondition", "Run the strip's dry run to the end first — after retiring the shared copy, with no failures.");
    }
  }
  try {
    const report = await store.runOverrideMigration({
      db: getFirestore(),
      mode,
      dryRun,
      startAfter: request.data?.startAfter || null,
      maxAssignments: request.data?.maxAssignments,
      migrationRunId: String(request.data?.migrationRunId || "").slice(0, 80) || null,
      assignmentIdPrefix: prefix || null,
      actor,
    });
    if (!dryRun) {
      await writeAdminAudit(getFirestore(), actor, `student_assignment_overrides_${mode}`, "assignments", {
        ...report,
        failures: report.failures.slice(0, 20),
      });
    }
    return report;
  } catch (error) {
    throw translateStudentControlsError(error);
  }
}));

let overrideRetirementGateModule = null;
async function overrideRetirementGate() {
  if (!overrideRetirementGateModule) overrideRetirementGateModule = await import("./shared/overrideRetirementGate.mjs");
  return overrideRetirementGateModule;
}

/**
 * What Hosting serves right now, read the way the release script reads it
 * (mathmaster-build.json is served no-cache): evidence for the retirement
 * gate's first condition, read by the server itself — never a browser's
 * claim. Unreachable (the emulator, a network failure) is reported as such;
 * the gate then needs the operator's explicit attestation instead.
 */
async function liveHostingBuild() {
  const gate = await overrideRetirementGate();
  if (process.env.FIRESTORE_EMULATOR_HOST || process.env.FUNCTIONS_EMULATOR === "true") return { checked: false, reason: "emulator" };
  const project = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT || "";
  if (!project) return { checked: false, reason: "no-project" };
  if (typeof fetch !== "function") return { checked: false, reason: "no-fetch" };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const response = await fetch(`https://${project}.web.app/mathmaster-build.json?ts=${Date.now()}`, {
      signal: controller.signal,
      headers: { "cache-control": "no-cache" },
    });
    if (!response.ok) return { checked: false, reason: `http-${response.status}` };
    const manifest = await response.json();
    return {
      checked: true,
      gitSha: String(manifest?.gitSha || "") || null,
      builtAt: String(manifest?.builtAt || "") || null,
      capability: Number(manifest?.[gate.CLIENT_CUTOVER_CAPABILITY]) || 0,
    };
  } catch (error) {
    return { checked: false, reason: error?.name === "AbortError" ? "timeout" : "unreachable" };
  } finally {
    clearTimeout(timer);
  }
}

/** A short, client-reported build stamp: kept as evidence, never trusted for the gate. */
const reportedBuild = (value) => (value && typeof value === "object" ? {
  gitSha: String(value.gitSha || "").slice(0, 40) || null,
  builtAt: String(value.builtAt || "").slice(0, 40) || null,
} : null);

/**
 * Root-admin action: the storage switch (platformFlags/assignmentOverrideStorage)
 * and the cutover record it depends on. `{ action }`:
 *
 *   status                 (default) the switch, the migration's progress and
 *                          the retirement gate, evaluated now;
 *   confirmClientCutover   record that the client release reading private
 *                          records is live — the server reads the live build
 *                          manifest itself; where it cannot, the request must
 *                          carry `attestHostingDeployed: true`. Stamped with the
 *                          SERVER's clock: the school-day clock starts here;
 *   retire                 `sharedRetired: true` — refused unless every gate in
 *                          shared/overrideRetirementGate.mjs passes (deployed;
 *                          live one full school day; a full backfill pass;
 *                          zero failures), re-checked in the transaction that
 *                          flips it, and only with `confirmation` typed and
 *                          `attestFullSchoolDay: true`;
 *   mirror                 `sharedRetired: false` — the rollback, never gated.
 *
 * `{ sharedRetired: true|false }` (the #432 shape) means retire / mirror.
 * Who acted and on what evidence goes to the root-only migration record and the
 * admin audit log — never onto the flag, which every signed-in client can read.
 */
exports.setAssignmentOverrideStorage = onCall(withCallerDistrict("setAssignmentOverrideStorage", async (request) => {
  const actor = await requireRootAdmin(request);
  const db = getFirestore();
  const overrides = await studentOverrides();
  const gate = await overrideRetirementGate();
  const flagRef = db.collection("platformFlags").doc(overrides.OVERRIDE_STORAGE_FLAG);
  const progressRef = db.collection(overrides.PLATFORM_MIGRATIONS_COLLECTION).doc(overrides.OVERRIDE_MIGRATION_ID);
  const data = request.data && typeof request.data === "object" ? request.data : {};
  const action = typeof data.action === "string" && data.action
    ? data.action
    : typeof data.sharedRetired === "boolean" ? (data.sharedRetired ? "retire" : "mirror") : "status";
  const nowMs = Date.now();
  const readState = async () => {
    const [flagSnap, progressSnap] = await Promise.all([flagRef.get(), progressRef.get()]);
    return { storage: flagSnap.exists ? flagSnap.data() : null, migration: progressSnap.exists ? progressSnap.data() || {} : {} };
  };
  const report = (state, hosting, changed) => ({
    ...overrides.resolveOverrideStorageMode(state.storage),
    changed,
    migration: state.migration,
    readiness: gate.evaluateRetirementReadiness({ storage: state.storage, migration: state.migration, hosting, nowMs }),
  });
  const gateSummary = (readiness) => readiness.gates.map(({ id, ok, detail }) => ({ id, ok, detail }));

  if (action === "status") {
    return report(await readState(), await liveHostingBuild(), false);
  }
  const stamp = await districtStampFor(request.auth);

  if (action === "confirmClientCutover") {
    const hosting = await liveHostingBuild();
    const evidence = gate.hostingCutoverEvidence(hosting);
    if (evidence.state === "notDeployed") {
      await writeAdminAudit(db, actor, "student_assignment_overrides_cutover_refused", overrides.OVERRIDE_STORAGE_FLAG, { hosting: evidence });
      throw new HttpsError("failed-precondition", `Hosting still serves a build that does not read students' private records (${evidence.gitSha || "unknown build"}). Deploy this release's Hosting, then record it.`);
    }
    const attested = data.attestHostingDeployed === true;
    if (evidence.state !== "deployed" && !attested) {
      throw new HttpsError("invalid-argument", `MathMaster could not read the live build (${evidence.reason}). Confirm that this release's Hosting is deployed and live for everyone.`);
    }
    await db.runTransaction(async (transaction) => {
      const [flagSnap, progressSnap] = await Promise.all([transaction.get(flagRef), transaction.get(progressRef)]);
      if (flagSnap.exists && flagSnap.data()?.[overrides.SHARED_RETIRED_FIELD] === true) {
        throw new HttpsError("failed-precondition", "The shared copy is already retired.");
      }
      const current = progressSnap.exists ? progressSnap.data() || {} : {};
      transaction.set(progressRef, stamp(progressRef, {
        ...current,
        cutover: {
          confirmedAtMs: nowMs,
          confirmedAt: FieldValue.serverTimestamp(),
          confirmedByUid: actor.uid,
          confirmedByEmail: actor.email || null,
          hosting: evidence,
          hostingVerified: evidence.state === "deployed",
          hostingAttested: evidence.state !== "deployed" && attested,
          clientBuild: reportedBuild(data.clientBuild),
          servedBuildSeenByBrowser: reportedBuild(data.servedBuild),
          functionsBuild: { gitSha: deployProvenance.gitSha || null, treeClean: deployProvenance.treeClean ?? null },
          previousConfirmedAtMs: Number(current.cutover?.confirmedAtMs) || null,
        },
      }, { stored: progressSnap }));
    });
    await writeAdminAudit(db, actor, "student_assignment_overrides_client_cutover_confirmed", overrides.OVERRIDE_STORAGE_FLAG, {
      hosting: evidence,
      hostingAttested: evidence.state !== "deployed" && attested,
      clientBuild: reportedBuild(data.clientBuild),
      functionsGitSha: deployProvenance.gitSha || null,
    });
    return report(await readState(), hosting, true);
  }

  if (action === "retire") {
    const hosting = await liveHostingBuild();
    const before = await readState();
    if (before.storage?.[overrides.SHARED_RETIRED_FIELD] === true) return report(before, hosting, false);
    const readiness = gate.evaluateRetirementReadiness({ storage: before.storage, migration: before.migration, hosting, nowMs });
    const refusal = gate.retirementRefusal({
      readiness,
      confirmation: data.confirmation,
      attestFullSchoolDay: data.attestFullSchoolDay === true,
    });
    if (refusal) {
      await writeAdminAudit(db, actor, "student_assignment_overrides_retire_refused", overrides.OVERRIDE_STORAGE_FLAG, {
        reason: refusal.message,
        gates: gateSummary(readiness),
      });
      throw new HttpsError(refusal.code, refusal.message, { gates: gateSummary(readiness) });
    }
    // Re-evaluated in the transaction that flips the switch: a backfill pass
    // or a cutover record that changed in between is decided on, not missed.
    const retired = await db.runTransaction(async (transaction) => {
      const [flagSnap, progressSnap] = await Promise.all([transaction.get(flagRef), transaction.get(progressRef)]);
      const current = progressSnap.exists ? progressSnap.data() || {} : {};
      const fresh = gate.evaluateRetirementReadiness({ storage: flagSnap.exists ? flagSnap.data() : null, migration: current, hosting, nowMs });
      if (fresh.sharedRetired) return fresh;
      if (!fresh.canRetire) {
        throw new HttpsError("failed-precondition", "The retirement gate changed while retiring. Check the status and try again.", { gates: gateSummary(fresh) });
      }
      transaction.set(flagRef, stamp(flagRef, {
        [overrides.SHARED_RETIRED_FIELD]: true,
        updatedAt: FieldValue.serverTimestamp(),
      }, { stored: flagSnap }), { merge: true });
      transaction.set(progressRef, stamp(progressRef, {
        ...current,
        retirement: {
          retiredAtMs: nowMs,
          retiredAt: FieldValue.serverTimestamp(),
          retiredByUid: actor.uid,
          retiredByEmail: actor.email || null,
          attestedFullSchoolDay: true,
          gates: gateSummary(fresh),
          hosting: fresh.hosting,
          cutoverConfirmedAtMs: fresh.confirmedAtMs,
          mirroredAgainAtMs: null,
        },
      }, { stored: progressSnap }));
      return fresh;
    });
    await writeAdminAudit(db, actor, "student_assignment_overrides_shared_retired", overrides.OVERRIDE_STORAGE_FLAG, {
      sharedRetired: true,
      gates: gateSummary(retired),
      hosting: retired.hosting,
      attestedFullSchoolDay: true,
    });
    return report(await readState(), hosting, true);
  }

  if (action === "mirror") {
    // The rollback: never gated. Writers mirror again from their next change;
    // `restore` writes the shared copy back for previous-release clients.
    // Rolling back a retirement also sets its cutover record aside: retiring
    // again starts over — the release recorded as live again, on fresh
    // evidence, and live one more full school day.
    await db.runTransaction(async (transaction) => {
      const [flagSnap, progressSnap] = await Promise.all([transaction.get(flagRef), transaction.get(progressRef)]);
      const wasRetired = flagSnap.exists && flagSnap.data()?.[overrides.SHARED_RETIRED_FIELD] === true;
      const current = progressSnap.exists ? progressSnap.data() || {} : {};
      transaction.set(flagRef, stamp(flagRef, { [overrides.SHARED_RETIRED_FIELD]: false, updatedAt: FieldValue.serverTimestamp() }, { stored: flagSnap }), { merge: true });
      if (wasRetired) {
        const next = { ...current };
        if (current.retirement && typeof current.retirement === "object") next.retirement = { ...current.retirement, mirroredAgainAtMs: nowMs };
        if (current.cutover && typeof current.cutover === "object") {
          next.previousCutover = { ...current.cutover, supersededAtMs: nowMs };
          next.cutover = null;
        }
        transaction.set(progressRef, stamp(progressRef, next, { stored: progressSnap }));
      }
    });
    await writeAdminAudit(db, actor, "student_assignment_overrides_shared_mirrored", overrides.OVERRIDE_STORAGE_FLAG, { sharedRetired: false });
    return report(await readState(), null, true);
  }

  throw new HttpsError("invalid-argument", "Unknown action. Use status, confirmClientCutover, retire or mirror.");
}));

/**
 * THE ABSORBER. A client from the previous release (or a stale tab) can still
 * write per-student data onto a shared assignment — a teacher's whole-`dol`
 * DOL action carries `attemptGrantsByStudentId`. Whatever it wrote is moved
 * into private storage within seconds (the merge keeps the larger grant, so a
 * stale write can never take one away), and once the shared copy is retired it
 * is removed again. Idempotent: it re-reads everything in its own transactions.
 */
exports.absorbSharedStudentControls = onDocumentWritten(
  "assignments/{assignmentId}",
  withRecordDistrict("absorbSharedStudentControls", async (event) => {
    const before = event.data?.before?.exists ? event.data.before.data() : null;
    const after = event.data?.after?.exists ? event.data.after.data() : null;
    const store = await studentOverrideStore();
    const outcome = await store.absorbSharedStudentControls({
      db: getFirestore(),
      assignmentId: event.params.assignmentId,
      before,
      after,
    });
    if (!outcome.skipped) {
      logger.info("Absorbed per-student controls from a shared assignment", {
        assignmentId: event.params.assignmentId,
        ...outcome,
      });
    }
  }),
);

/**
 * Root-admin action: put a student in a class, move them, or take them out.
 *
 * This is the roster operation. It never touches the account and never touches
 * a grade — `classId: null` means "not in a class right now", which is a
 * schedule fact, not a disciplinary one.
 */
exports.setStudentClass = onCall(withCallerDistrict("setStudentClass", async (request) => {
  const actor = await requireRootAdmin(request);
  const db = getFirestore();
  const model = await classModel();
  let studentId;
  try {
    studentId = authLib.normalizeStudentId(request.data?.studentId);
  } catch (error) {
    throw translateAuthError(error);
  }

  const studentRef = db.collection("grades").doc(studentId);
  const studentSnapshot = await studentRef.get();
  if (!studentSnapshot.exists) throw new HttpsError("not-found", "That student account is not present in MathMaster.");

  const classId = String(request.data?.classId || "").trim();
  let classRecord = null;
  if (classId) {
    const classSnapshot = await db.collection(CLASS_COLLECTION).doc(classId).get();
    if (!classSnapshot.exists) throw new HttpsError("not-found", "That class no longer exists.");
    classRecord = { classId, ...classSnapshot.data() };
    if (classRecord.status === model.CLASS_STATUS.ARCHIVED) {
      throw new HttpsError("failed-precondition", "That class is archived. Restore it first, or choose an active class.");
    }
  }

  // A student with a period and no class is shown in the one class of that period (studentsInClass): the class a move takes them out of.
  const listed = studentSnapshot.data() || {};
  let periodClassId = null;
  if (!listed.classId && listed.classPeriod && listed.classPeriod !== model.UNASSIGNED_PERIOD) {
    const samePeriod = (await loadClasses(db, await listingDistrictFor(request.auth)))
      .filter((entry) => entry.status !== model.CLASS_STATUS.ARCHIVED && entry.period === listed.classPeriod);
    if (samePeriod.length === 1) periodClassId = samePeriod[0].classId;
  }

  const at = Timestamp.now();
  // Read and written together, so two moves at once both keep the class they left.
  const previous = await accessMoves.commitRosterMove(db, studentRef, (before) => ({
    // membershipFieldsFor carries assignedTeacherEmail, so the roster record
    // and the security rule it feeds can never disagree with the class.
    ...model.membershipFieldsFor(classRecord),
    // When the student joined this class (F2), and the class they left (Q445).
    ...model.classMoveFields({ previous: before, periodClassId, nextClass: classRecord, at }),
    updatedAt: FieldValue.serverTimestamp(),
  }), { teacher: classRecord?.teacherOfRecord || null, auth: request.auth });
  if (!previous) throw new HttpsError("not-found", "That student account is not present in MathMaster.");

  // The student's existing evidence, mastery and scratchpads move with them.
  // Without this the new teacher would hold a roster row for a child whose
  // work they cannot open.
  // If this stops part-way, the scheduled job finishes it (lib/accessMoves.js).
  const { outcome: moveOutcome, counts: reauthorized, error: moveError } = await accessMoves.runAccessMove(db, studentId, { rewrite: reauthorizeStudentRecords })
    .catch((error) => ({ outcome: "failed", counts: null, error }));
  if (moveError) logger.error("Moving a student's records to their teacher failed; it will be tried again", { studentId, message: moveError.message || String(moveError) });

  await writeAdminAudit(db, actor, classRecord ? "student_class_assigned" : "student_removed_from_class", studentId, {
    fromClassId: previous.classId || null,
    toClassId: classRecord?.classId || null,
    classPeriod: classRecord?.period || model.UNASSIGNED_PERIOD,
    teacherOfRecord: classRecord?.teacherOfRecord || null,
    reauthorized,
  });
  // The new class's Live Challenge, if one is on (lobby or running) — after
  // the audit, so nothing it waits on can come between the move and its record.
  if (classRecord) await inviteStudentToClassLiveChallengeSafely(db, studentId);
  return {
    studentId,
    classId: classRecord?.classId || null,
    classPeriod: classRecord?.period || model.UNASSIGNED_PERIOD,
    assignedTeacherEmail: classRecord?.teacherOfRecord || null,
    reauthorized,
    ...(moveOutcome === "failed" || moveOutcome === "again" ? { recordsWaiting: 1 } : {}),
  };
}));

/**
 * Root-admin action: deactivate a student account, or bring it back.
 *
 * Deliberately NOT deletion and NOT a roster change. The account stops working;
 * the roster entry, the grades and the evidence are all left exactly as they
 * are, and the same call reverses it.
 */
exports.setStudentAccountStatus = onCall(withCallerDistrict("setStudentAccountStatus", async (request) => {
  const actor = await requireRootAdmin(request);
  const db = getFirestore();
  const model = await classModel();
  let studentId;
  try {
    studentId = authLib.normalizeStudentId(request.data?.studentId);
  } catch (error) {
    throw translateAuthError(error);
  }
  const active = request.data?.active !== false;

  const studentRef = db.collection("grades").doc(studentId);
  const studentSnapshot = await studentRef.get();
  if (!studentSnapshot.exists) throw new HttpsError("not-found", "That student account is not present in MathMaster.");
  // Before the first write: with claimRequired on, a caller with no district is refused here, not part-way.
  await refuseUnissuedDistrict(request.auth, { onlyWhenClaimRequired: true });

  // A disabled account must stop working NOW, not when its token happens to
  // expire, so the linked Firebase user is disabled and its sessions revoked.
  const directory = await db.collection(authLib.DIRECTORY_COLLECTION).where("studentId", "==", studentId).limit(5).get();
  // Each linked Google account once, with the address its directory row is for (the row's id).
  const linked = [];
  directory.docs.forEach((entry) => {
    const uid = entry.data()?.uid;
    if (uid && !linked.some((seen) => seen.uid === uid)) linked.push({ uid, email: String(entry.id).trim().toLowerCase() });
  });
  // What was done, truthfully (as combineStudentAccounts reports it): sessionsRevoked counts only the revokes that
  // succeeded, and every account that could not be changed is named in accountsNotChanged, by kind and step, never by
  // id. "No such account" (notFound) is nothing to change, not a failure; anything else is a failure the screen shows.
  // The roster row's status is written either way: every sign-in path refuses a deactivated row.
  let sessionsRevoked = 0;
  const accountsNotChanged = [];
  const notChanged = (account, step, error) => {
    const notFound = error?.code === "auth/user-not-found";
    accountsNotChanged.push({ account, step, notFound, ...(notFound ? {} : { code: String(error?.code || error?.message || "failed") }) });
  };
  // A directory row whose account no longer exists (a student who signed in again after a restore has a new account
  // with the same address): the account in use is found by that address, and changed only when it is certainly this
  // student's. Exactly one account has the address, verified; it is not staff (a teacher's directory row, the root
  // administrator, a bootstrap teacher); its claims name no role but student and no other student; and its district
  // (its claim; none means this request's) is the roster row's (its stamp; none means this request's). Anything else
  // changes nothing and is named (byAddress: true): no account is notFound; any other answer has its reason as code.
  const accountByAddress = async (email) => {
    let users;
    try {
      ({ users = [] } = await getAuth().getUsers([{ email }]));
    } catch (error) {
      return { code: String(error?.code || error?.message || "lookup failed") };
    }
    if (users.length === 0) return { notFound: true };
    if (users.length > 1) return { code: "more than one account has this address" };
    const [user] = users;
    if (String(user.email || "").trim().toLowerCase() !== email || user.emailVerified !== true) return { code: "the address is not verified" };
    const accountClaims = user.customClaims || {};
    if (accountClaims.admin || accountClaims.rootAdmin || (accountClaims.role !== undefined && accountClaims.role !== "student")) {
      return { code: "not a student's account" };
    }
    if (accountClaims.role === "student" && accountClaims.studentId !== studentId) return { code: "another student's account" };
    const staffRow = await db.collection(authLib.TEACHER_COLLECTION).doc(email).get();
    if (staffRow.exists || authLib.isRootAdminEmail(email) || authLib.bootstrapTeacherEmails().includes(email)) return { code: "a staff address" };
    const requestDistrict = currentDistrictRequest()?.district;
    if (typeof requestDistrict !== "string") return { code: "this request's district is not known" };
    const accountDistrict = accountClaims.district ?? requestDistrict;
    const rowDistrict = studentSnapshot.data()?.district || requestDistrict;
    if (accountDistrict !== rowDistrict) return { code: "an account of another district" };
    return { uid: user.uid };
  };
  for (const { uid: listedUid, email } of linked) {
    let uid = listedUid;
    try {
      // eslint-disable-next-line no-await-in-loop
      await getAuth().updateUser(uid, { disabled: !active });
    } catch (error) {
      if (error?.code !== "auth/user-not-found") {
        notChanged("google", active ? "enable" : "disable", error);
        continue;
      }
      // eslint-disable-next-line no-await-in-loop
      const found = await accountByAddress(email);
      if (!found.uid) {
        accountsNotChanged.push({ account: "google", step: active ? "enable" : "disable", notFound: found.notFound === true, byAddress: true, ...(found.code ? { code: found.code } : {}) });
        continue;
      }
      try {
        // eslint-disable-next-line no-await-in-loop
        await getAuth().updateUser(found.uid, { disabled: !active });
        uid = found.uid;
      } catch (again) {
        notChanged("google", active ? "enable" : "disable", again);
        continue;
      }
    }
    if (!active) {
      try {
        // eslint-disable-next-line no-await-in-loop
        await getAuth().revokeRefreshTokens(uid);
        sessionsRevoked += 1;
      } catch (error) {
        notChanged("google", "endSessions", error);
      }
    }
  }
  // The ID-and-PIN account (student:<key>), which the directory never names: on deactivation its sessions are ended,
  // so a student signed in with a PIN is out at the next token refresh. It is revoked, NOT disabled, as
  // combineStudentAccounts does it: studentSignIn already refuses a deactivated row, so reactivation has nothing to
  // turn back on for it (the next PIN sign-in after reactivation works as ever). A student who never signed in with
  // a PIN has no such account: notFound, nothing to change.
  if (!active) {
    let key = null;
    try { key = authLib.studentIdKey(studentId); } catch { key = null; }
    if (key) {
      try {
        await getAuth().revokeRefreshTokens(`student:${key}`);
        sessionsRevoked += 1;
      } catch (error) {
        notChanged("pin", "endSessions", error);
      }
    }
  }
  const stamp = await districtStampFor(request.auth);

  const at = Timestamp.now();
  // Read and written together, so two presses at once keep one time away, and a row deleted meanwhile is not made again.
  const written = await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(studentRef);
    if (!snapshot.exists) return false;
    const before = snapshot.data() || {};
    // Off already: the day it was first turned off stays.
    const offSince = before.status === model.ACCOUNT_STATUS.DISABLED ? before.deactivatedAt : null;
    transaction.set(studentRef, stamp(studentRef, {
      status: active ? model.ACCOUNT_STATUS.ACTIVE : model.ACCOUNT_STATUS.DISABLED,
      deactivatedAt: active ? null : offSince || FieldValue.serverTimestamp(),
      // When sign-in was off (Q475), kept as it is turned back on.
      ...(active ? model.signInBackOnFields({ previous: before, at }) : {}),
      updatedAt: FieldValue.serverTimestamp(),
    }, { stored: snapshot }), { merge: true });
    return true;
  });
  if (!written) throw new HttpsError("not-found", "That student account is not present in MathMaster.");

  await writeAdminAudit(db, actor, active ? "student_account_reactivated" : "student_account_deactivated", studentId, {
    sessionsRevoked, accountsNotChanged,
  });
  return { studentId, status: active ? model.ACCOUNT_STATUS.ACTIVE : model.ACCOUNT_STATUS.DISABLED, sessionsRevoked, accountsNotChanged };
}));

/** Root-admin action: grant or revoke an ordinary teacher's access. */
exports.setTeacherAccess = onCall(withCallerDistrict("setTeacherAccess", async (request) => {
  const actor = await requireRootAdmin(request);
  const db = getFirestore();

  let email;
  try {
    email = authLib.normalizeEmail(request.data?.email);
  } catch (error) {
    throw translateAuthError(error);
  }
  const active = request.data?.active !== false;

  if (authLib.isRootAdminEmail(email)) {
    throw new HttpsError("failed-precondition", "The root administrator cannot be revoked or changed from the teacher access list.");
  }

  const ref = db.collection(authLib.TEACHER_COLLECTION).doc(email);
  const existing = await ref.get();
  const uid = existing.data()?.uid || null;
  // Before the first write: with claimRequired on, a caller with no district is refused here, not part-way.
  await refuseUnissuedDistrict(request.auth, { onlyWhenClaimRequired: true });
  if (uid) {
    if (active) {
      await getAuth().updateUser(uid, { disabled: false });
      const userRecord = await getAuth().getUser(uid);
      await assignClaims(uid, { ...userRecord.customClaims, role: "teacher" }, existing.data() ?? null);
    } else {
      // Every callable refuses them from now on, and they cannot sign in again.
      // A sign-in already issued still passes the DATABASE RULES until it
      // expires, up to an hour: the rules see the token, not this switch.
      await getAuth().updateUser(uid, { disabled: true });
      await assignClaims(uid, {}).catch(() => {});
      await getAuth().revokeRefreshTokens(uid).catch(() => {});
    }
  }
  const stamp = await districtStampFor(request.auth);

  await ref.set(stamp(ref, {
    email,
    active,
    accessLevel: "teacher",
    updatedAt: FieldValue.serverTimestamp(),
    updatedBy: actor.uid,
  }, { stored: existing }), { merge: true });
  await writeAdminAudit(db, actor, active ? "teacher_access_granted" : "teacher_access_revoked", email, {
    existingAccount: existing.exists,
    hasSignedIn: Boolean(uid),
  });

  return { email, active };
}));

/** Root-admin action: grant/revoke the narrow shared-library repair capability. */
exports.setAssignmentRepairerAccess = onCall(withCallerDistrict("setAssignmentRepairerAccess", async (request) => {
  const actor = await requireRootAdmin(request);
  const db = getFirestore();
  let email;
  try { email = authLib.normalizeEmail(request.data?.email); } catch (error) { throw translateAuthError(error); }
  if (authLib.isRootAdminEmail(email)) throw new HttpsError("failed-precondition", "Administrators already have Full Assignment Audit authority.");
  const ref = db.collection(authLib.TEACHER_COLLECTION).doc(email);
  const snapshot = await ref.get();
  if (!snapshot.exists || snapshot.data()?.active === false) throw new HttpsError("failed-precondition", "Assignment Repairer access can only be changed for an active teacher.");
  const enabled = request.data?.enabled === true;
  const uid = snapshot.data()?.uid || null;
  // Before the first write: with claimRequired on, a caller with no district is refused here, not part-way.
  await refuseUnissuedDistrict(request.auth, { onlyWhenClaimRequired: true });
  if (uid) {
    const userRecord = await getAuth().getUser(uid);
    await assignClaims(uid, { ...userRecord.customClaims, role: "teacher", assignmentRepairer: enabled }, snapshot.data() ?? null);
    await getAuth().revokeRefreshTokens(uid);
  }
  const stamp = await districtStampFor(request.auth);
  await ref.set(stamp(ref, { assignmentRepairer: enabled, updatedAt: FieldValue.serverTimestamp(), updatedBy: actor.uid }, { stored: snapshot }), { merge: true });
  await writeAdminAudit(db, actor, enabled ? "assignment_repairer_granted" : "assignment_repairer_revoked", email, { hasSignedIn: Boolean(uid) });
  return { email, assignmentRepairer: enabled, tokenRefreshRequired: Boolean(uid) };
}));

async function recursiveDeleteDocument(db, ref, deleted, label) {
  const snapshot = await ref.get();
  if (!snapshot.exists) return 0;
  await db.recursiveDelete(ref);
  deleted[label] = Number(deleted[label] || 0) + 1;
  return 1;
}

/*
 * A STUDENT'S ENTRIES ON SHARED ASSIGNMENT DOCUMENTS.
 *
 * Every per-student collection disappears with the student, but an assignment
 * is shared: it kept `studentOverrides[studentId]` (an extension's dates), the
 * student's DOL attempt grant and their id inside the DOL recovery audit —
 * readable by every signed-in user, after the account was gone. Those entries
 * are removed here; the audit entry stays (it records a teacher's action) with
 * the id replaced by the deletion receipt (shared/assignmentPrivacy.mjs).
 *
 * Deletion is rare and explicit, so reading the collection's two relevant
 * fields once is acceptable; nothing else is written.
 */
async function removeStudentFromAssignmentDocuments(db, studentId, receipt, deleted) {
  const { planStudentRemovalFromAssignment } = await import("./shared/assignmentPrivacy.mjs");
  const snapshot = await dryRunWrites().readOnce("assignments", () => db.collection("assignments")
    .select("studentOverrides", "dol", "excusedStudentIds", "reopenedStudentIds").get());
  let updated = 0;
  for (const assignmentDoc of snapshot.docs) {
    const plan = planStudentRemovalFromAssignment({ assignment: assignmentDoc.data() || {}, studentId, receipt });
    if (!plan.deletePaths.length && !plan.recoveryAudit && !plan.arrayRemovals.length) continue;
    const fieldsAndValues = [];
    plan.deletePaths.forEach((segments) => fieldsAndValues.push(new FieldPath(...segments), FieldValue.delete()));
    plan.arrayRemovals.forEach((field) => fieldsAndValues.push(new FieldPath(field), FieldValue.arrayRemove(studentId)));
    if (plan.recoveryAudit) fieldsAndValues.push(new FieldPath("dol", "recoveryAudit"), plan.recoveryAudit);
    // One at a time: a student is on few assignments.
    // eslint-disable-next-line no-await-in-loop
    await assignmentDoc.ref.update(...fieldsAndValues);
    updated += 1;
  }
  if (updated) deleted.assignmentStudentEntries = Number(deleted.assignmentStudentEntries || 0) + updated;

  // The verbatim archives a strip kept (several students per document, root
  // admin only) lose this student's part too; the rest of each archive stays.
  const overrides = await studentOverrides();
  const archives = await db.collection(overrides.ASSIGNMENT_OVERRIDE_ARCHIVES_COLLECTION)
    .where("studentIds", "array-contains", studentId).get();
  const stamp = await districtStampFor();
  for (const archiveDoc of archives.docs) {
    const scrubbed = overrides.scrubStudentFromArchive(archiveDoc.data() || {}, studentId, `deleted-student:${receipt}`);
    // eslint-disable-next-line no-await-in-loop
    await archiveDoc.ref.set(stamp(archiveDoc.ref, scrubbed));
  }
  if (archives.size) deleted.assignmentOverrideArchiveEntries = Number(deleted.assignmentOverrideArchiveEntries || 0) + archives.size;
  return updated;
}

async function recursiveDeleteQuery(db, query, deleted, label) {
  const snapshot = await query.get();
  // Several at a time, never all: one large student history must not become an
  // unbounded burst of writes, nor wait on the database once per document.
  await severalAtOnce(snapshot.docs, DELETIONS_AT_ONCE, (documentSnapshot) => oneDeletion(() => db.recursiveDelete(documentSnapshot.ref)));
  if (snapshot.size) deleted[label] = Number(deleted[label] || 0) + snapshot.size;
  return snapshot.docs;
}


async function preproductionStudentAuthUsers(db) {
  const teacherSnapshot = await db.collection(authLib.TEACHER_COLLECTION).get();
  const protectedEmails = new Set([
    ...authLib.bootstrapTeacherEmails(),
    ...teacherSnapshot.docs.map((entry) => entry.id),
  ].filter(Boolean).map((email) => String(email).trim().toLowerCase()));
  const protectedUids = new Set(
    teacherSnapshot.docs.map((entry) => entry.data()?.uid).filter(Boolean).map(String),
  );

  const students = [];
  let pageToken;
  do {
    // eslint-disable-next-line no-await-in-loop
    const page = await getAuth().listUsers(1000, pageToken);
    for (const userRecord of page.users) {
      const email = String(userRecord.email || "").trim().toLowerCase();
      const uid = String(userRecord.uid || "");
      const protectedTeacher = protectedUids.has(uid)
        || (email && protectedEmails.has(email))
        || (email && authLib.isRootAdminEmail(email));
      if (protectedTeacher) continue;
      const role = String(userRecord.customClaims?.role || "").trim().toLowerCase();
      if (role === "student" || uid.startsWith("student:")) {
        students.push({ uid, email: email || null });
      }
    }
    pageToken = page.pageToken;
  } while (pageToken);
  return students;
}

async function preproductionResetControl(db) {
  const snapshot = await db.doc(adminPolicy.PREPRODUCTION_CONTROL_DOCUMENT).get();
  const data = snapshot.exists ? snapshot.data() || {} : {};
  return {
    locked: data.locked === true,
    lockedAt: serializableDate(data.lockedAt),
  };
}

/**
 * `classPointAnnouncements` lives nested under the preserved `classes/{classId}`
 * documents, so it is never a flat entry in PREPRODUCTION_RESET_COLLECTIONS --
 * a collection-group read/delete is what reaches every class's subcollection
 * without touching the class documents themselves.
 */
function classPointAnnouncementsGroup(db) {
  return db.collectionGroup(CLASS_POINT_ANNOUNCEMENTS_COLLECTION);
}

async function preproductionResetPreview(db) {
  const [gradesSnapshot, authStudents, classPointAnnouncementsSnapshot, ...collectionSnapshots] = await Promise.all([
    db.collection("grades").get(),
    preproductionStudentAuthUsers(db),
    classPointAnnouncementsGroup(db).get(),
    ...adminPolicy.PREPRODUCTION_RESET_COLLECTIONS.map((collectionName) => (
      db.collection(collectionName).get()
    )),
  ]);
  const collections = {};
  adminPolicy.PREPRODUCTION_RESET_COLLECTIONS.forEach((collectionName, index) => {
    collections[collectionName] = collectionSnapshots[index].size;
  });
  collections[CLASS_POINT_ANNOUNCEMENTS_COLLECTION] = classPointAnnouncementsSnapshot.size;
  const control = await preproductionResetControl(db);
  return {
    studentRosterRecords: gradesSnapshot.docs.filter((entry) => entry.id !== "test_connection").length,
    studentAuthUsers: authStudents.length,
    assignments: collections.assignments || 0,
    collections,
    preservedCollections: [...adminPolicy.PREPRODUCTION_PRESERVED_COLLECTIONS],
    resetLocked: control.locked,
    resetLockedAt: control.lockedAt,
    lockConfirmationRequired: adminPolicy.preproductionLockConfirmation(),
  };
}

async function clearPreproductionCollection(db, collectionName, deleted) {
  const ref = db.collection(collectionName);
  const snapshot = await ref.get();
  if (snapshot.empty) return 0;
  await db.recursiveDelete(ref);
  deleted[collectionName] = snapshot.size;
  return snapshot.size;
}

/** Root-admin view of recent privileged account-management actions. */
exports.listAdminAuditLog = onCall(withCallerDistrict("listAdminAuditLog", async (request) => {
  await requireRootAdmin(request);
  const limit = Math.max(1, Math.min(100, Number(request.data?.limit) || 40));
  const inAnotherDistrict = await inAnotherDistrictFor(request.auth);
  const newestFirst = getFirestore().collection(authLib.ADMIN_AUDIT_COLLECTION).orderBy("createdAt", "desc").limit(limit);
  let page = await newestFirst.get();
  const events = page.docs.filter((eventDoc) => !inAnotherDistrict(eventDoc));
  // Another district's lines are left out, so ask for older ones until this district's list is full. With
  // requestDistrictFromAccount off none is left out, and the first page is the whole answer, as before.
  while (inAnotherDistrict.active && events.length < limit && page.size === limit) {
    // eslint-disable-next-line no-await-in-loop
    page = await newestFirst.startAfter(page.docs[page.docs.length - 1]).get();
    events.push(...page.docs.filter((eventDoc) => !inAnotherDistrict(eventDoc)));
  }
  return {
    events: events.slice(0, limit).map((eventDoc) => {
      const data = eventDoc.data() || {};
      return {
        id: eventDoc.id,
        actorEmail: data.actorEmail || null,
        action: data.action || "administrative_action",
        target: data.target || null,
        details: data.details || {},
        createdAt: serializableDate(data.createdAt),
      };
    }),
  };
}));

/**
 * Root-admin-only pre-production reset.
 *
 * This deliberately preserves platform configuration and curriculum while
 * removing every test learner, assignment, response/evidence/session, and
 * assignment-publication record. Preview mode is read-only. The destructive
 * mode requires an exact typed phrase even though only the root administrator
 * can call it.
 */
exports.resetPreproductionTestData = onCall(withCallerDistrict("resetPreproductionTestData", async (request) => {
  const actor = await requireRootAdmin(request);
  const db = getFirestore();
  const dryRun = request.data?.dryRun === true;

  const preview = await preproductionResetPreview(db);
  if (dryRun) {
    return {
      success: true,
      dryRun: true,
      confirmationRequired: adminPolicy.preproductionResetConfirmation(),
      ...preview,
    };
  }

  if (preview.resetLocked) {
    throw new HttpsError(
      "failed-precondition",
      "Pre-production reset has been permanently locked for live-student production use.",
    );
  }

  if (!adminPolicy.isPreproductionResetConfirmed(request.data?.confirmation)) {
    throw new HttpsError(
      "failed-precondition",
      `Pre-production reset requires the exact confirmation ${adminPolicy.preproductionResetConfirmation()}.`,
    );
  }
  // Before the first write: with claimRequired on, a caller with no district is refused here, not part-way.
  await refuseUnissuedDistrict(request.auth, { onlyWhenClaimRequired: true });

  // Delete student Firebase Auth identities first. Teacher/root identities are
  // protected independently by both UID and email.
  const authStudents = await preproductionStudentAuthUsers(db);
  let deletedAuthUsers = 0;
  for (const account of authStudents) {
    try {
      // eslint-disable-next-line no-await-in-loop
      await getAuth().revokeRefreshTokens(account.uid).catch(() => {});
      // eslint-disable-next-line no-await-in-loop
      await getAuth().deleteUser(account.uid);
      deletedAuthUsers += 1;
    } catch (error) {
      if (error?.code !== "auth/user-not-found") throw error;
    }
  }

  const deleted = {};

  // grades is both the student roster and the parent of scratchpads/evidence.
  // Preserve only the deliberate connection-test sentinel.
  const gradesSnapshot = await db.collection("grades").get();
  for (const gradeDoc of gradesSnapshot.docs) {
    if (gradeDoc.id === "test_connection") continue;
    // eslint-disable-next-line no-await-in-loop
    await db.recursiveDelete(gradeDoc.ref);
    deleted.gradesWithSubcollections = Number(deleted.gradesWithSubcollections || 0) + 1;
  }

  // Clear each whole runtime/test collection recursively so orphaned test
  // documents are removed even when they no longer have a matching roster row.
  for (const collectionName of adminPolicy.PREPRODUCTION_RESET_COLLECTIONS) {
    // eslint-disable-next-line no-await-in-loop
    await clearPreproductionCollection(db, collectionName, deleted);
  }

  // classPointAnnouncements is nested under classes/{classId}, and classes is
  // preserved configuration -- never reset -- so this reaches every class's
  // subcollection with a collection-group delete instead of putting `classes`
  // in PREPRODUCTION_RESET_COLLECTIONS. Each announcement is a leaf document,
  // so deleting it directly (not the class it lives under) is exactly what
  // recursiveDeleteQuery already does.
  await recursiveDeleteQuery(db, classPointAnnouncementsGroup(db), deleted, CLASS_POINT_ANNOUNCEMENTS_COLLECTION);

  // The audit survives intentionally. It contains aggregate counts only, never
  // the deleted student IDs/emails.
  await writeAdminAudit(db, actor, "preproduction_test_data_reset", "preproduction-test-data", {
    deletedAuthUsers,
    deletedRecords: deleted,
    preservedCollections: [...adminPolicy.PREPRODUCTION_PRESERVED_COLLECTIONS],
  });

  return {
    success: true,
    dryRun: false,
    deletedAuthUsers,
    deletedRecords: deleted,
    preservedCollections: [...adminPolicy.PREPRODUCTION_PRESERVED_COLLECTIONS],
  };
}));

/**
 * One-way root-admin production lock for the bulk test reset.
 *
 * There is deliberately no unlock callable. Re-enabling the reset after this
 * point requires an explicit backend change outside the application.
 */
exports.lockPreproductionResetForProduction = onCall(withCallerDistrict("lockPreproductionResetForProduction", async (request) => {
  const actor = await requireRootAdmin(request);
  const db = getFirestore();

  if (!adminPolicy.isPreproductionLockConfirmed(request.data?.confirmation)) {
    throw new HttpsError(
      "failed-precondition",
      `Production lock requires the exact confirmation ${adminPolicy.preproductionLockConfirmation()}.`,
    );
  }

  const ref = db.doc(adminPolicy.PREPRODUCTION_CONTROL_DOCUMENT);
  const existing = await ref.get();
  if (existing.data()?.locked === true) {
    return {
      success: true,
      alreadyLocked: true,
      locked: true,
      lockedAt: serializableDate(existing.data()?.lockedAt),
    };
  }
  const stamp = await districtStampFor(request.auth);

  await ref.set(stamp(ref, {
    locked: true,
    lockedAt: FieldValue.serverTimestamp(),
    lockedByUid: actor.uid,
    lockedByEmail: actor.email || null,
  }));

  await writeAdminAudit(db, actor, "preproduction_reset_locked_for_production", "preproduction-test-data", {
    irreversibleInApp: true,
  });

  return { success: true, alreadyLocked: false, locked: true };
}));

/**
 * Erase the complete Class Points footprint for a permanently-deleted
 * student: every account, every transaction across every class they were
 * ever in, every idempotency record those awards produced, every public
 * announcement those awards triggered, and every reward redemption (Practice
 * Pass and any future reward) they hold.
 *
 * This is the one Class Points lifecycle event that does NOT preserve
 * history. Removing a student from a class, disabling their account, and
 * moving them to a different class all go through `reauthorizeStudentRecords`
 * instead, which never deletes a wallet or a transaction -- see
 * `reauthorizeClassPointsRecord` in functions/shared/classPoints.mjs. Only
 * permanent erasure reaches this function.
 *
 * ORDER MATTERS FOR RETRY SAFETY. Every relationship this needs -- which
 * classes, which transaction ids, which idempotency keys, which announcements
 * reference them -- is gathered from the student's account/transaction
 * records BEFORE any of those records are deleted. Transactions and accounts
 * are deleted LAST. If this function is interrupted partway through and
 * called again, the still-surviving transactions let it recompute the exact
 * same plan and finish the remainder; nothing here errors on a record that
 * turns out to already be gone.
 *
 * Announcements deliberately carry no studentId (see `buildAnnouncement` --
 * classmates must never learn a real identity from one), so they cannot be
 * found by querying for the student directly. They ARE found by
 * `awardTransactionId`, which is why the transaction ids are gathered first
 * and used to look the announcements up.
 */
async function deleteStudentClassPointsFootprint(db, studentId, deleted) {
  const points = await classPoints();

  const [accountsSnapshot, transactionsSnapshot] = await Promise.all([
    db.collection(CLASS_POINT_ACCOUNTS_COLLECTION).where("studentId", "==", studentId).get(),
    db.collection(CLASS_POINT_TRANSACTIONS_COLLECTION).where("studentId", "==", studentId).get(),
  ]);

  const plan = points.planStudentClassPointsDeletion({
    accounts: accountsSnapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() })),
    transactions: transactionsSnapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() })),
  });

  let announcementsDeleted = 0;
  for (const { classId, transactionIds } of plan.transactionIdsByClass) {
    const announcementsRef = db.collection("classes").doc(classId).collection(CLASS_POINT_ANNOUNCEMENTS_COLLECTION);
    for (const idChunk of points.chunkList(transactionIds, points.FIRESTORE_IN_QUERY_LIMIT)) {
      // eslint-disable-next-line no-await-in-loop
      const matches = await announcementsRef.where("awardTransactionId", "in", idChunk).get();
      // eslint-disable-next-line no-await-in-loop
      await severalAtOnce(matches.docs, DELETIONS_AT_ONCE, (match) => match.ref.delete());
      announcementsDeleted += matches.size;
    }
  }
  if (announcementsDeleted) deleted.classPointAnnouncements = announcementsDeleted;

  // In this order, so a run that stops is finished by running it again: the
  // transactions name the announcements and the keys, and go after them.
  for (const [ids, collectionName, label] of [
    [plan.idempotencyKeys, CLASS_POINT_IDEMPOTENCY_COLLECTION, "classPointIdempotencyKeys"],
    [plan.transactionIds, CLASS_POINT_TRANSACTIONS_COLLECTION, "classPointTransactions"],
    [plan.accountIds, CLASS_POINT_ACCOUNTS_COLLECTION, "classPointAccounts"],
  ]) {
    const named = [...ids];
    // eslint-disable-next-line no-await-in-loop
    await severalAtOnce(named, DELETIONS_AT_ONCE, (id) => db.collection(collectionName).doc(id).delete());
    if (named.length) deleted[label] = named.length;
  }

  // Reward redemptions (Practice Pass and any future reward) are queryable
  // directly by studentId -- they need no transaction-derived id list the way
  // the announcement/idempotency cleanup above does.
  const redemptionsSnapshot = await db
    .collection(CLASS_POINT_REWARD_REDEMPTIONS_COLLECTION)
    .where("studentId", "==", studentId)
    .get();
  await severalAtOnce(redemptionsSnapshot.docs, DELETIONS_AT_ONCE, (redemptionDoc) => redemptionDoc.ref.delete());
  if (redemptionsSnapshot.size) deleted.classPointRewardRedemptions = redemptionsSnapshot.size;
}

/*
 * A deleted student's Live Challenge footprint beyond Class Points: the match
 * they are in now, their item rewards (Practice Passes, badges) and their
 * standing inside finished match results and teacher reports. Results and
 * reports keep the rest of the class — they are the class's record — and lose
 * only this student's row. Both carry a `studentIds` query key for exactly this
 * purpose; records written before that key existed, and every other game the
 * student was ever in, are reached once for all the students being deleted, in
 * the shared stage (functions/lib/studentLiveChallengeErasure.js).
 */
// The rooms and player keys the class's own Live Challenge tables know this
// student by, read without changing anything. The clean-up below deletes what
// names them (the invite, the student's place in the match results and the
// private rounds), and the scrub of the class's tables runs several steps
// later: a deletion that stops in between and is run again would find no room
// to scrub. So the deletion writes these on the roster row first, which stays
// until the scrub is done, and a second run reads them back.
const LIVE_CHALLENGE_SCRUB_TARGETS = "permanentDeletionLiveChallengeTargets";
// The deletion's receipt, kept on the roster row until the row itself goes (last).
const PERMANENT_DELETION_RECEIPT = "permanentDeletionReceipt";
async function liveChallengeScrubTargetsOf(db, studentId) {
  const roomIds = new Set();
  const playerKeys = new Set();
  const keyOf = (row) => (row?.studentId === studentId && row?.playerKey ? playerKeys.add(String(row.playerKey)) : null);
  const invite = (await db.collection(LIVE_CHALLENGE_INVITES).doc(studentId).get()).data() || {};
  const invitedRoomId = String(invite.roomId || "").trim();
  if (invitedRoomId) {
    roomIds.add(invitedRoomId);
    const rosterRow = await db.collection(LIVE_CHALLENGE_PRIVATE).doc(invitedRoomId).collection("players").doc(studentId).get();
    const playerKey = String(rosterRow.data()?.playerKey || invite.playerKey || "").trim();
    if (playerKey) playerKeys.add(playerKey);
  } else if (String(invite.playerKey || "").trim()) {
    playerKeys.add(String(invite.playerKey).trim());
  }
  const played = await db.collection(LIVE_CHALLENGE_MATCH_RESULTS).where("studentIds", "array-contains", studentId).get();
  played.docs.forEach((resultDoc) => {
    roomIds.add(resultDoc.id);
    (resultDoc.data()?.standings || []).forEach(keyOf);
  });
  for (const roomId of roomIds) {
    // eslint-disable-next-line no-await-in-loop
    const rounds = await db.collection(LIVE_CHALLENGE_PRIVATE).doc(roomId).collection("rounds").get();
    rounds.docs.forEach((roundDoc) => (Array.isArray(roundDoc.data()?.standings) ? roundDoc.data().standings : []).forEach(keyOf));
  }
  return { roomIds: [...roomIds], playerKeys: [...playerKeys] };
}
const mergedScrubTargets = (...targets) => ({
  roomIds: [...new Set(targets.flatMap((entry) => (Array.isArray(entry?.roomIds) ? entry.roomIds : [])).map(String).filter(Boolean))],
  playerKeys: [...new Set(targets.flatMap((entry) => (Array.isArray(entry?.playerKeys) ? entry.playerKeys : [])).map(String).filter(Boolean))],
});

async function deleteStudentLiveChallengeFootprint(db, studentId, deleted) {
  // The match they are in now (lobby or running) has no result yet, so the
  // results query below cannot find it: their invite names the room. They
  // leave it whole: the private roster row (without it the match never writes
  // them again: no summary, no place in the final result or report, no
  // reward), their anonymous public row and device diagnostics, their own
  // summary, and the invite itself, which carries their room, alias and class.
  // One transaction that reads the invite and the roster row it deletes: a
  // round that closes at the same moment either committed first, and this
  // removes what it wrote, or reads the roster after them; and an invite that
  // moved to a new room in between (the teacher started the next match) is
  // read again, so the room the student leaves is the one the deleted invite
  // named (as updateLiveChallengeInvitesForRoom guards re-invitation). The
  // same invite also leads to a room retired before it finished.
  const inviteRef = db.collection(LIVE_CHALLENGE_INVITES).doc(studentId);
  const membership = await db.runTransaction(async (transaction) => {
    const inviteSnapshot = await transaction.get(inviteRef);
    if (!inviteSnapshot.exists) return null;
    const invite = inviteSnapshot.data() || {};
    const invitedRoomId = String(invite.roomId || "").trim();
    let rosterRowRemoved = false;
    let roomPlayerKey = String(invite.playerKey || "").trim();
    if (invitedRoomId) {
      const roomRef = db.collection(LIVE_CHALLENGE_ROOMS).doc(invitedRoomId);
      const rosterRef = db.collection(LIVE_CHALLENGE_PRIVATE).doc(invitedRoomId).collection("players").doc(studentId);
      const rosterSnapshot = await transaction.get(rosterRef);
      const playerKey = String(rosterSnapshot.data()?.playerKey || invite.playerKey || "").trim();
      transaction.delete(rosterRef);
      transaction.delete(roomRef.collection("playerSummaries").doc(studentId));
      if (playerKey) {
        transaction.delete(roomRef.collection("players").doc(playerKey));
        transaction.delete(roomRef.collection("diagnostics").doc(playerKey));
      }
      rosterRowRemoved = rosterSnapshot.exists;
      roomPlayerKey = playerKey;
    }
    transaction.delete(inviteRef);
    return { rosterRowRemoved, roomId: invitedRoomId, playerKey: roomPlayerKey };
  });
  if (membership) {
    if (membership.rosterRowRemoved) deleted.liveChallengeRoomMemberships = 1;
    deleted.liveChallengeInvites = 1;
  }

  const grantsSnapshot = await db.collection("rewardGrants").where("studentId", "==", studentId).get();
  await severalAtOnce(grantsSnapshot.docs, DELETIONS_AT_ONCE, (grantDoc) => grantDoc.ref.delete());
  if (grantsSnapshot.size) deleted.rewardGrants = grantsSnapshot.size;

  // Their own place in each match they played (liveChallengeRooms/{room}/
  // playerSummaries/{studentId}, keyed by their id): found through the match
  // results that list them, before the scrub below takes them off the list.
  const playedSnapshot = await db.collection(LIVE_CHALLENGE_MATCH_RESULTS).where("studentIds", "array-contains", studentId).get();
  await severalAtOnce(playedSnapshot.docs, DELETIONS_AT_ONCE, (resultDoc) => (
    db.collection(LIVE_CHALLENGE_ROOMS).doc(resultDoc.id).collection("playerSummaries").doc(studentId).delete()));
  if (playedSnapshot.size) deleted.liveChallengePlayerSummaries = playedSnapshot.size;

  // Their rows in the private round results (liveChallengePrivate/{room}/
  // rounds/{n}: named standings, SI13). A finished match's private state is
  // removed by its finalization, but a room retired before it finished keeps
  // it, and no sweep removes it. The invite names that room; a played match
  // whose private cleanup has not run yet is listed by its result. Read after
  // the transaction above: no round closed later can name them again.
  const roomIds = new Set([membership?.roomId, ...playedSnapshot.docs.map((resultDoc) => resultDoc.id)].filter(Boolean));
  // Their player keys, read before the rows that carry them go: the class's own
  // copies (rounds, standings) name a player only by key (group 2 anonymises them).
  const playerKeys = new Set([membership?.playerKey].filter(Boolean));
  const keyOf = (row) => (row?.studentId === studentId && row?.playerKey ? playerKeys.add(String(row.playerKey)) : null);
  playedSnapshot.docs.forEach((resultDoc) => (resultDoc.data()?.standings || []).forEach(keyOf));
  let roundsScrubbed = 0;
  const stamp = await districtStampFor();
  // Several rooms at a time, and the rounds of a room together (a match has few).
  await severalAtOnce(roomIds, COLLECTIONS_AT_ONCE, async (roomId) => {
    const rounds = await db.collection(LIVE_CHALLENGE_PRIVATE).doc(roomId).collection("rounds").get();
    await severalAtOnce(rounds.docs, COLLECTIONS_AT_ONCE, async (roundDoc) => {
      const standings = Array.isArray(roundDoc.data()?.standings) ? roundDoc.data().standings : [];
      standings.forEach(keyOf);
      if (!standings.some((row) => row?.studentId === studentId)) return;
      await roundDoc.ref.set(stamp(roundDoc.ref, { standings: standings.filter((row) => row?.studentId !== studentId) }, { stored: roundDoc }), { merge: true });
      roundsScrubbed += 1;
    });
  });
  if (roundsScrubbed) deleted.liveChallengePrivateRoundsScrubbed = roundsScrubbed;

  const scrub = async (collectionName, patchOf) => {
    const snapshot = await db.collection(collectionName).where("studentIds", "array-contains", studentId).get();
    const stamp = await districtStampFor();
    await severalAtOnce(snapshot.docs, DELETIONS_AT_ONCE, (recordDoc) => (
      recordDoc.ref.set(stamp(recordDoc.ref, patchOf(recordDoc.data() || {}), { stored: recordDoc }), { merge: true })));
    return snapshot.size;
  };
  const resultsScrubbed = await scrub(LIVE_CHALLENGE_MATCH_RESULTS, (data) => ({
    studentIds: (Array.isArray(data.studentIds) ? data.studentIds : []).filter((id) => id !== studentId),
    ...(Array.isArray(data.standings) ? { standings: data.standings.filter((row) => row?.studentId !== studentId) } : {}),
  }));
  if (resultsScrubbed) deleted.liveChallengeMatchResultsScrubbed = resultsScrubbed;
  // Every row a report names them in, a question-set mode's own player rows
  // included (lineGraph / graphFeatureRush / inequalityRush; SI07) — the class's totals stay.
  const reportRules = await liveChallengeReportRules();
  const reportsScrubbed = await scrub(LIVE_CHALLENGE_REPORTS, (data) => reportRules.reportRowsWithout(data, (id) => id === studentId));
  if (reportsScrubbed) deleted.liveChallengeReportsScrubbed = reportsScrubbed;
  return { roomIds: [...roomIds], playerKeys: [...playerKeys] };
}

/*
 * A PERMANENT DELETION, FOR ONE STUDENT OR SEVERAL (permanentlyDeleteStudent below;
 * the batch of functions/lib/studentDeletionBatch.js). In stage order
 * (functions/lib/studentDeletionStages.js): each student's own steps up to their
 * assignments; the class's shared records, whose collections can only be read whole,
 * ONCE for every student; then each student's own records, kept records, audit entry
 * and identity records. One student passes through every stage once, in order.
 */

/** The student's roster row, directory entries and aliases: the gate's reads (nothing is written). */
async function findStudentForDeletion(db, studentId) {
  const rosterRef = db.collection("grades").doc(studentId);
  const [rosterSnapshot, directorySnapshot, aliasSnapshot] = await Promise.all([
    rosterRef.get(),
    db.collection(authLib.DIRECTORY_COLLECTION).where("studentId", "==", studentId).get(),
    db.collection(authLib.ALIAS_COLLECTION).where("studentId", "==", studentId).get(),
  ]);
  return { rosterRef, rosterSnapshot, directorySnapshot, present: rosterSnapshot.exists || !directorySnapshot.empty || !aliasSnapshot.empty };

}

/** One student's steps before the shared records: everything they name, up to their assignments. */
async function beginPermanentDeletion({ db, auth, studentId, studentKey, found, who, shared = null }) {
  const { rosterRef, rosterSnapshot, directorySnapshot } = found;
  const stage = studentDeletionStages().deletionStage;
  // The FIRST write marks the roster row (SI07): a Live Challenge finishing
  // while this runs reads the row in each effect's transaction and pays,
  // credits and reports this student no more (studentDeletionMark.mjs). The
  // row, mark and all, is deleted below; a retry finds it marked and goes on.
  // The receipt is made ONCE per deletion and kept on the roster row with the mark
  // (the lead's decision of 2026-12-12): a second run after a stop reads it back, so
  // the audit entry and every placeholder the deletion writes carry one receipt. It
  // is random: nothing derived from the student's id is kept (a digest of the id
  // could be recomputed by anyone holding it).
  const receipt = String(rosterSnapshot.data()?.[PERMANENT_DELETION_RECEIPT] || "") || crypto.randomBytes(8).toString("hex");
  stage("mark");
  if (rosterSnapshot.exists) {
    const { STUDENT_DELETION_MARK } = await studentDeletionMark();
    await rosterRef.update({ [STUDENT_DELETION_MARK]: FieldValue.serverTimestamp(), [PERMANENT_DELETION_RECEIPT]: receipt });
  }

  // Class Points must be erased while the student's ordinary identity records
  // still exist. If this cleanup fails midway, the roster/directory/alias
  // records remain available so the administrator can safely retry the same
  // permanent-delete request. Once this succeeds, later deletion stages may
  // continue without any Class Points data being stranded behind a now-missing
  // student identity.
  const deleted = {};
  stage("classPoints");
  await deleteStudentClassPointsFootprint(db, studentId, deleted);
  stage("liveChallengeAchievements");
  const challengeRewards = await liveChallengeClassPoints();
  const challengeCleanup = await challengeRewards.cleanupStudentLiveChallengeAchievements(db, studentId, { onJob: shared?.job });
  if (Number(challengeCleanup?.jobsUpdated) > 0) {
    deleted.liveChallengeAchievementJobsUpdated = Number(challengeCleanup.jobsUpdated);
  }
  if (Number(challengeCleanup?.jobsDeleted) > 0) {
    deleted.liveChallengeAchievementJobsDeleted = Number(challengeCleanup.jobsDeleted);
  }
  // What names their rooms is written down before it is deleted, and read back
  // on a second run (see liveChallengeScrubTargetsOf).
  stage("liveChallengeTargets");
  const scrubTargets = mergedScrubTargets(
    rosterSnapshot.data()?.[LIVE_CHALLENGE_SCRUB_TARGETS],
    await liveChallengeScrubTargetsOf(db, studentId),
  );
  if (rosterSnapshot.exists) await rosterRef.update({ [LIVE_CHALLENGE_SCRUB_TARGETS]: scrubTargets });
  stage("liveChallengeFootprint");
  const liveChallengeRooms = mergedScrubTargets(scrubTargets, await deleteStudentLiveChallengeFootprint(db, studentId, deleted));

  // Resolve every Firebase Auth identity attached to this MathMaster student.
  // A teacher/root identity is never deleted even if bad legacy data linked it
  // to a student record.
  stage("signInAccounts");
  // THE DIRECTORY, READ AGAIN AFTER THE MARK. The first snapshot was taken
  // before it: a first Google sign-in (linkGoogleAccount) that committed in
  // between is not in it. That sign-in writes its directory entry and the
  // row's linkedEmail in one transaction that reads the row, so it lands
  // before the mark or writes nothing; the same query, read now, finds it.
  const directoryNow = await db.collection(authLib.DIRECTORY_COLLECTION).where("studentId", "==", studentId).get();
  const directoryEntries = [...directorySnapshot.docs, ...directoryNow.docs];
  const authUids = new Set([`student:${studentKey}`]);
  const linkedEmails = new Set(
    [rosterSnapshot.data()?.linkedEmail, ...directoryEntries.map((entry) => entry.id)]
      .filter(Boolean)
      .map((email) => String(email).trim().toLowerCase()),
  );
  directoryEntries.forEach((entry) => {
    if (entry.data()?.uid) authUids.add(entry.data().uid);
  });

  for (const email of linkedEmails) {
    // eslint-disable-next-line no-await-in-loop
    const teacherDirectory = await db.collection(authLib.TEACHER_COLLECTION).doc(email).get();
    const protectedTeacher = teacherDirectory.exists
      || authLib.isRootAdminEmail(email)
      || authLib.bootstrapTeacherEmails().includes(email);
    if (protectedTeacher) {
      directoryEntries
        .filter((entry) => entry.id === email && entry.data()?.uid)
        .forEach((entry) => authUids.delete(entry.data().uid));
      continue;
    }
    // An email whose directory entry names ANOTHER student signs that student
    // in now: an unlink that stopped before clearing this row's linkedEmail,
    // then a link of the same Google account to someone else. Never theirs to
    // delete. An email with no directory entry, or an entry naming no student
    // (legacy or broken data), is looked up as before.
    // eslint-disable-next-line no-await-in-loop
    const emailDirectory = await db.collection(authLib.DIRECTORY_COLLECTION).doc(email).get();
    const emailStudentId = emailDirectory.exists ? String(emailDirectory.data()?.studentId || "").trim() : "";
    if (emailStudentId && emailStudentId !== String(studentId)) continue;
    // No entry says whose it is, and a student who stays has the address on their row too: their sign-in stays.
    if (!emailStudentId && who.somebodysEmail(email)) continue;
    try {
      // eslint-disable-next-line no-await-in-loop
      const authUser = await auth.getUserByEmail(email);
      authUids.add(authUser.uid);
    } catch (error) {
      if (error?.code !== "auth/user-not-found") throw error;
    }
  }

  // A student who stays has this id but for its capitals (only old data can hold such a pair): one sign-in account and
  // one password record serve both, and stay with them.
  if (who.sharesSignIn) authUids.delete(`student:${studentKey}`);

  let deletedAuthUsers = 0;
  for (const uid of authUids) {
    try {
      // Revoke before delete so a partially failed operation never leaves a
      // valid refresh token for an account that is being erased.
      // eslint-disable-next-line no-await-in-loop
      if (dryRunWrites().isDryRun()) {
        // An account an earlier planned student already counted (one address on two rows) is
        // deleted with them: by this student's turn the run finds no account there.
        if (shared?.accounts.has(uid)) continue;
        // eslint-disable-next-line no-await-in-loop
        await auth.getUser(uid);
        shared?.accounts.add(uid);
      } else {
        // eslint-disable-next-line no-await-in-loop
        await auth.revokeRefreshTokens(uid).catch(() => {});
        // eslint-disable-next-line no-await-in-loop
        await auth.deleteUser(uid);
      }
      deletedAuthUsers += 1;
    } catch (error) {
      if (error?.code !== "auth/user-not-found") throw error;
    }
  }

  // The student's entries on shared assignments go FIRST. The absorber trigger
  // copies whatever a shared assignment still names into private storage
  // (studentAssignmentOverrides.mjs); removing the entries before the private
  // records and the roster row means any absorber run either committed before
  // this (and what it wrote is deleted below) or no longer finds the student.
  stage("assignments");
  await removeStudentFromAssignmentDocuments(db, studentId, receipt, deleted);


  return { studentId, studentKey, rosterRef, rosterSnapshot, receipt, deleted, who, liveChallengeRooms, deletedAuthUsers };
}

/** One student's steps after the shared records: their own records, kept records, audit entry, identity records. */
async function finishPermanentDeletion({ db, actor, deleteKept, state }) {
  const { studentId, studentKey, rosterRef, receipt, deleted, deletedAuthUsers } = state;
  // Several records are changed at a time, so the counts are said in the order of their names, not of the clock.
  const inOrder = (counts) => Object.fromEntries(Object.entries(counts).sort(([left], [right]) => (left < right ? -1 : 1)));
  const stage = studentDeletionStages().deletionStage;
  stage("perStudentDocuments");
  // Each collection is its own, so several are cleared at a time; the counts are written down in the lists' order.
  const clear = async (collectionNames, one) => {
    const counts = collectionNames.map(() => ({}));
    await severalAtOnce(collectionNames, COLLECTIONS_AT_ONCE, (collectionName, index) => one(collectionName, counts[index]));
    counts.forEach((counted) => Object.entries(counted).forEach(([label, number]) => { deleted[label] = Number(deleted[label] || 0) + number; }));
  };
  await clear(adminPolicy.STUDENT_DIRECT_COLLECTIONS, (collectionName, counted) => (
    recursiveDeleteDocument(db, db.collection(collectionName).doc(studentId), counted, collectionName)));
  stage("perStudentQueries");
  await clear(adminPolicy.STUDENT_QUERY_COLLECTIONS, (collectionName, counted) => (
    recursiveDeleteQuery(db, db.collection(collectionName).where("studentId", "==", studentId), counted, collectionName)));

  // What is kept, and why, is said in the result and the audit entry, so the receipt never reads as "everything".
  stage("keptRecords");
  let keptRecords = {};
  if (deleteKept) await studentKeptRecords().deleteKeptRecords({ db, studentId, receipt, deleted, others: state.others, who: state.who, personal: state.personal });
  else keptRecords = await studentKeptRecords().countKeptRecords(db, studentId, { auditMentions: state.auditMentions, others: state.others });

  // One audit entry per deletion: a second run after the entry was written finds it by its receipt.
  stage("audit");
  const audited = await db.collection(authLib.ADMIN_AUDIT_COLLECTION)
    .where("target", "==", `deleted-student:${receipt}`).where("action", "==", "student_permanently_deleted").limit(1).get();
  if (audited.empty) {
    await writeAdminAudit(db, actor, "student_permanently_deleted", `deleted-student:${receipt}`, {
      deletedAuthUsers,
      deletedRecords: inOrder(deleted),
      keptRecords,
      auditTexts: state.auditTexts,
    });
  }

  // THE IDENTITY RECORDS GO LAST, the roster row the very last (the lead's decision of
  // 2026-12-12). Until then the gate at the top still finds the student, so a run that
  // stops anywhere before this point is finished by running it again. Parent deletion
  // is recursive: scratchpads and immutable evidence events disappear with the row.
  stage("identityRecords");
  if (!state.who.sharesSignIn) await Promise.all([
    recursiveDeleteDocument(db, db.collection(authLib.CREDENTIALS_COLLECTION).doc(studentKey), deleted, "studentCredentials"),
    recursiveDeleteDocument(db, db.collection(authLib.ALIAS_COLLECTION).doc(studentKey), deleted, "studentAliases"),
    recursiveDeleteDocument(db, db.collection(authLib.THROTTLE_COLLECTION).doc(`student_${studentKey}`), deleted, "authThrottle"),
  ]);
  await recursiveDeleteQuery(
    db,
    db.collection(authLib.DIRECTORY_COLLECTION).where("studentId", "==", studentId),
    deleted,
    "studentDirectory",
  );
  await recursiveDeleteQuery(
    db,
    db.collection(authLib.ALIAS_COLLECTION).where("studentId", "==", studentId),
    deleted,
    "studentAliases",
  );
  stage("rosterRow");
  await recursiveDeleteDocument(db, rosterRef, deleted, "gradesWithSubcollections");

  return {
    success: true,
    studentId,
    deletedAuthUsers,
    deletedRecords: inOrder(deleted),
    keptRecords,
    // The administrators' entries about somebody else that still hold the id in what somebody wrote.
    auditTexts: state.auditTexts,
    receipt,
  };
}

/**
 * Deletes every listed student (`students`: { studentId, studentKey }), with the
 * Auth instance given (`auth`; the callable passes its own). Gives
 * { results, notFound, failed }: a student whose roster row, directory entries and
 * aliases are all gone is not touched and is listed in notFound. One student's failure
 * does not stop the others: it is kept in `failed` ({ studentId, error }). A failure in
 * the shared phase (the class's shared records, read once for all) stops the batch:
 * every student not yet finished is failed with it. Every stage is safe to run again.
 * `onStudentDone(studentId, { receipt, counts })` is called once a student is fully
 * done (audit entry written, identity records deleted), never before. `beforeStep`, optional (a tool's own check),
 * is awaited before each student is begun, before the shared phase and before each is finished: once it throws,
 * nothing more is begun and every student not finished is failed with it. `shared`, optional
 * (functions/lib/studentDeletionShared.js, the batch's), is told of each record the
 * students share that this changes.
 */
async function runPermanentDeletions({ db, auth = getAuth(), actor, students, deleteKept, onStudentDone = null, beforeStep = null, shared = null }) {
  const found = [];
  const notFound = [];
  const failed = [];
  for (const student of students) {
    // eslint-disable-next-line no-await-in-loop
    const record = await findStudentForDeletion(db, student.studentId);
    if (record.present) found.push({ ...student, found: record });
    else notFound.push(student.studentId);
  }
  let states = [];
  if (found.length) {
    // Whose a record is, when two students hold one district number, address or sign-in: what a student who stays has is never taken.
    try {
      const { readRoster, whoIs } = require("./lib/studentWho");
      const roster = await readRoster(db);
      const planned = shared?.planned ?? students.map((student) => student.studentId);
      found.forEach((student) => {
        student.who = whoIs({ studentId: student.studentId, districtNumber: student.found.rosterSnapshot.data()?.sisStudentId || "", planned, roster });
      });
    } catch (error) {
      return { results: [], notFound, failed: found.map(({ studentId }) => ({ studentId, error })) };
    }
  }
  for (const student of found) {
    try {
      if (beforeStep) await beforeStep(); // eslint-disable-line no-await-in-loop
      // eslint-disable-next-line no-await-in-loop
      states.push(await beginPermanentDeletion({ db, auth, ...student, shared }));
    } catch (error) {
      failed.push({ studentId: student.studentId, error });
    }
  }
  if (states.length) {
    try {
      if (beforeStep) await beforeStep();
      const stage = studentDeletionStages().deletionStage;
      // Their own work and what it produced, inside records that are not theirs alone
      // (the owner's deletion rule, group 1): the district number from the roster row and
      // the test records, read before either is deleted below.
      stage("ownWork");
      await studentOwnWorkErasure().eraseStudentsOwnWork({
        db, FieldPath, FieldValue,
        students: states.map((state) => ({ studentId: state.studentId, districtNumber: state.rosterSnapshot.data()?.sisStudentId || "", who: state.who, deleted: state.deleted })),
      });
      // Out of the class's shared records (group 2): anonymised where a number a teacher
      // saw counts them, removed elsewhere. Their names come from the roster row.
      stage("sharedRecords");
      const { standings } = await liveChallengeEngine();
      await studentSharedRecordScrub().scrubStudentsFromSharedRecords({
        db, FieldPath, FieldValue, onCopy: shared?.copy, onJob: shared?.job,
        liveChallenge: { projectionDigest: standings.projectionDigest, reportRules: await liveChallengeReportRules(), jobRules: await liveChallengeClassPoints() },
        students: states.map((state) => ({
          studentId: state.studentId, districtNumber: state.rosterSnapshot.data()?.sisStudentId || "", who: state.who, roster: state.rosterSnapshot.data() || {},
          rooms: state.liveChallengeRooms, receipt: state.receipt, deleted: state.deleted,
        })),
      });
      // The administrators' entries that name a student: kept, without them.
      const holding = await studentKeptRecords().idsThatHold(db, states.map((state) => state.studentId));
      states.forEach((state) => {
        state.personal = studentKeptRecords().personalValues(state.rosterSnapshot.data());
        state.others = holding.get(String(state.studentId));
      });
      await studentKeptRecords().auditMentions({ db, deleteKept, students: states });
    } catch (error) {
      states.forEach((state) => failed.push({ studentId: state.studentId, error }));
      states = [];
    }
  }
  const results = [];
  for (const state of states) {
    let result;
    try {
      if (beforeStep) await beforeStep(); // eslint-disable-line no-await-in-loop
      // eslint-disable-next-line no-await-in-loop
      result = await finishPermanentDeletion({ db, actor, deleteKept, state });
    } catch (error) {
      failed.push({ studentId: state.studentId, error });
      continue;
    }
    results.push(result);
    if (onStudentDone) {
      try {
        // eslint-disable-next-line no-await-in-loop
        await onStudentDone(result.studentId, { receipt: result.receipt, counts: result.deletedRecords });
      } catch (error) {
        result.onStudentDoneError = { message: String(error?.message || error) };
      }
    }
  }
  return { results, notFound, failed };
}

/**
 * Root-admin-only permanent student erasure.
 *
 * This intentionally lives behind a callable instead of Firestore delete
 * rules. The browser never receives authority to recursively erase records;
 * the server resolves every MathMaster collection that can contain student
 * identity, assessment, practice, evidence, or Classroom-link data.
 */
// The batch (functions/lib/studentDeletionBatch.js) runs this same deletion: it is
// carried by the callable itself, under a shared symbol, so nothing new is loaded at
// the top of this file (every function would otherwise be deployed with it).
// It goes through every Live Challenge ever played, so it has longer than a minute, and room for their results. A run
// that is stopped all the same is finished by running it again.
exports.permanentlyDeleteStudent = Object.assign(onCall({ timeoutSeconds: 540, memory: "1GiB" }, withCallerDistrict("permanentlyDeleteStudent", async (request) => {
  const actor = await requireRootAdmin(request);
  const db = getFirestore();

  let studentId;
  let studentKey;
  try {
    studentId = authLib.normalizeStudentId(request.data?.studentId);
    studentKey = authLib.studentIdKey(studentId);
  } catch (error) {
    throw translateAuthError(error);
  }
  if (studentId === "test_connection") {
    throw new HttpsError("failed-precondition", "The connection-test record is not a student account.");
  }
  // A dry run (dryRun: true) runs every finder and writes nothing: no confirmation is asked for.
  const dryRun = request.data?.dryRun === true;
  if (!dryRun && !adminPolicy.isPermanentDeleteConfirmed(studentId, request.data?.confirmation)) {
    throw new HttpsError(
      "failed-precondition",
      `Permanent deletion requires the exact confirmation ${adminPolicy.permanentDeleteConfirmation(studentId)}.`,
    );
  }
  // Contact, message, conduct, merge and audit records are KEPT unless the district
  // asks for them too (the owner's deletion rule, group 3): then with their own
  // typed confirmation, checked before anything is written.
  const deleteKept = request.data?.deleteKeptRecords === true;
  if (!dryRun && deleteKept && String(request.data?.keptRecordsConfirmation || "").trim() !== studentKeptRecords().keptRecordsConfirmation(studentId)) {
    throw new HttpsError(
      "failed-precondition",
      `Deleting the kept records too requires the exact confirmation ${studentKeptRecords().keptRecordsConfirmation(studentId)}.`,
    );
  }
  // Before the first write: with claimRequired on, a caller with no district is refused here, not part-way.
  await refuseUnissuedDistrict(request.auth, { onlyWhenClaimRequired: true });

  const run = async () => {
    const { results, notFound, failed } = await runPermanentDeletions({ db, actor, students: [{ studentId, studentKey }], deleteKept });
    if (failed.length) throw failed[0].error;
    if (notFound.length) throw new HttpsError("not-found", "That student account is not present in MathMaster.");
    return results[0];
  };
  const dry = dryRunWrites();
  // A real run gives, beside its own labels (deletedRecords), what its dry run gives:
  // byCollection, each document once (the lead's request of 2026-12-13).
  if (!dryRun) {
    const { result, writes } = await dry.recordWhileWriting(run);
    return { ...result, byCollection: dry.byCollection(writes) };
  }
  const { result, writes } = await dry.recordInsteadOfWriting(run);
  return {
    success: true,
    dryRun: true,
    studentId,
    ...dry.countWrites(writes),
    byCollection: dry.byCollection(writes),
    signInAccounts: result.deletedAuthUsers,
    keptRecords: result.keptRecords,
    auditTexts: result.auditTexts,
  };
})), { [Symbol.for("mathmaster.permanentDeletions")]: runPermanentDeletions });

/*
 * A STUDENT ADDED TO A CLASS WHILE ITS GAME IS ON.
 *
 * createLiveChallenge invites the class as it stands at create time. A student
 * enrolled after that sat the game out until the next one. Now the roster
 * change itself invites them into the class's game while it is still in its
 * lobby or running, exactly as if they had been on the roster and arrived
 * late (live-challenge-shell.md §10): the next seat and code name, an invite
 * their screen follows at once, and joinLiveChallenge's late-join rule —
 * they play from the round that is open now, and no round that closed
 * before is counted against them. Grand Prix sizes each round's field from
 * who played it, so a late player changes nobody's earlier rounds.
 *
 * Never takes a student out of another game: an invite to a different room
 * that is still live is left alone. Only a game active in the last 12 hours.
 * Never fails the roster change.
 *
 * A STUDENT MOVED BETWEEN TWO CLASSES THAT BOTH HAVE A GAME STAYS IN THE FIRST
 * (decided 2026-10-25, LC02 / C2-44; pinned by the integration test "a student
 * already in another live game is not pulled out of it"). Leaving a game is a
 * removal — their seat, their points so far, a graded Warm-Up's grade — and
 * the game has no teacher-side removal yet (live-challenge-shell.md §14), so
 * nothing here ever takes a student out of a room. The new class's game
 * invites them once the first one ends or is cancelled and the roster is
 * touched again, or in its next game.
 *
 * The callers: one student at a time (setStudentClass,
 * assignStudentToTeacher, createStudentAccount) and, for a bulk roster change,
 * saveClass and migrateClassesFromPeriods through
 * inviteStudentsToClassLiveChallengeSafely (liveChallengeBulkInvite.mjs).
 */
// A game idle longer than this is not "on" for a newly enrolled student.
const LIVE_CHALLENGE_LATE_INVITE_MAX_AGE_MS = 12 * 60 * 60 * 1000;

async function inviteStudentToClassLiveChallenge(db, studentId) {
  const id = String(studentId || "").trim();
  if (!id) return { invited: false, reason: "no_student" };
  const challenge = await liveChallengeRules();
  const { experience } = await liveChallengeEngine();
  const gradeRef = db.collection("grades").doc(id);
  const gradeSnapshot = await gradeRef.get();
  const grade = gradeSnapshot.exists ? gradeSnapshot.data() || {} : null;
  const teacherEmail = String(grade?.assignedTeacherEmail || "").trim().toLowerCase();
  if (!teacherEmail) return { invited: false, reason: "no_teacher" };
  // One active room per teacher: the pointer names it.
  const pointer = await db.collection(LIVE_CHALLENGE_TEACHER_ACTIVE).doc(teacherEmail).get();
  const roomId = String(pointer.data()?.roomId || "").trim();
  if (!roomId) return { invited: false, reason: "no_game" };

  const roomRef = db.collection(LIVE_CHALLENGE_ROOMS).doc(roomId);
  const privateRef = db.collection(LIVE_CHALLENGE_PRIVATE).doc(roomId);
  const playerRef = privateRef.collection("players").doc(id);
  const inviteRef = db.collection(LIVE_CHALLENGE_INVITES).doc(id);
  const live = (status) => [challenge.LIVE_CHALLENGE_STATUS.LOBBY, challenge.LIVE_CHALLENGE_STATUS.RUNNING].includes(status);
  const stamp = await districtStampFor();
  return db.runTransaction(async (transaction) => {
    const [roomSnapshot, privateSnapshot, playerSnapshot, inviteSnapshot, latestGrade] = await Promise.all([
      transaction.get(roomRef), transaction.get(privateRef), transaction.get(playerRef), transaction.get(inviteRef), transaction.get(gradeRef),
    ]);
    if (!roomSnapshot.exists || !privateSnapshot.exists) return { invited: false, reason: "no_game" };
    const room = roomSnapshot.data() || {};
    const student = latestGrade.data() || {};
    if (!live(room.status) || room.teacherEmail !== teacherEmail) return { invited: false, reason: "no_game" };
    // Today's game, not a lobby left open since yesterday: measured from the
    // room's latest activity — its round's start, its last change — so a game
    // created last night and started this morning is today's.
    const activeMs = Math.max(
      ...[room.createdAt, room.updatedAt, room.startsAt, room.roundStartedAt, room.roundClosedAt]
        .map((value) => toDate(value)?.getTime() ?? 0),
    );
    if (Date.now() - activeMs > LIVE_CHALLENGE_LATE_INVITE_MAX_AGE_MS) return { invited: false, reason: "stale_game" };
    // The same membership rule as loadChallengeRoster.
    const inClass = room.classId
      ? String(student.classId || "") === String(room.classId)
      : Boolean(room.classPeriod) && !student.classId && String(student.classPeriod || "") === String(room.classPeriod);
    if (!inClass || String(student.assignedTeacherEmail || "").trim().toLowerCase() !== teacherEmail) {
      return { invited: false, reason: "not_in_class" };
    }
    if (playerSnapshot.exists) return { invited: false, reason: "already_invited", roomId };
    const otherRoomId = inviteSnapshot.exists ? String(inviteSnapshot.data()?.roomId || "") : "";
    if (otherRoomId && otherRoomId !== roomId) {
      const otherRoom = await transaction.get(db.collection(LIVE_CHALLENGE_ROOMS).doc(otherRoomId));
      if (otherRoom.exists && live(otherRoom.data()?.status)) return { invited: false, reason: "in_another_game" };
    }
    // The next seat, and its code name from the room's own seed — the one
    // createLiveChallenge would have given the next student — under the
    // room's name setting: their name in a game played with names.
    const slot = Math.max(0, Number(room.eligibleCount) || 0);
    const aliasSeed = parseInt(crypto.createHash("sha256").update(roomId).digest("hex").slice(0, 6), 16);
    const player = {
      playerKey: crypto.randomUUID(),
      slot,
      ...experience.seatAliasUnder({ room, student, studentId: id, player: { codeAlias: challenge.challengeAlias(slot, aliasSeed) } }),
    };
    transaction.set(playerRef, stamp(playerRef, {
      ...player,
      joined: false,
      score: 0,
      correctCount: 0,
      roundsAnswered: 0,
      streak: 0,
      answeredRound: -1,
      updatedAt: FieldValue.serverTimestamp(),
    }, { stored: playerSnapshot }));
    transaction.set(inviteRef, stamp(inviteRef, {
      roomId,
      title: room.title || null,
      teacherEmail,
      assignmentId: room.assignmentId || null,
      classId: room.classId || null,
      classPeriod: room.classPeriod || null,
      className: room.className || null,
      courseId: room.courseId || null,
      alias: player.alias,
      playerKey: player.playerKey,
      slot,
      // A running game's invites say so (startLiveChallenge set the rest).
      status: room.status === challenge.LIVE_CHALLENGE_STATUS.RUNNING ? "running" : "invited",
      updatedAt: FieldValue.serverTimestamp(),
    }, { stored: inviteSnapshot }));
    // The console's "Joined X of N" and its roster read follow the class.
    transaction.set(roomRef, stamp(roomRef, { eligibleCount: slot + 1, updatedAt: FieldValue.serverTimestamp() }, { stored: roomSnapshot }), { merge: true });
    return { invited: true, roomId, status: room.status };
  });
}

/** After a roster change: invite the student to their class's game, if one is on. Never throws. */
async function inviteStudentToClassLiveChallengeSafely(db, studentId) {
  try {
    const outcome = await inviteStudentToClassLiveChallenge(db, studentId);
    if (outcome.invited) logger.info("liveChallenge.lateInvite", { roomId: outcome.roomId, status: outcome.status });
    return outcome;
  } catch (error) {
    logger.error("liveChallenge.lateInvite.failed", { message: error?.message || String(error) });
    return { invited: false, reason: "failed" };
  }
}

// A BULK roster change's invites (saveClass, migrateClassesFromPeriods): the
// rules are pure and live beside the single invite's, in
// shared/liveChallengeBulkInvite.mjs.
let liveChallengeBulkInviteModule = null;
async function liveChallengeBulkInvite() {
  if (!liveChallengeBulkInviteModule) liveChallengeBulkInviteModule = await import("./shared/liveChallengeBulkInvite.mjs");
  return liveChallengeBulkInviteModule;
}

/**
 * After a BULK roster change: invite the students it moved into their
 * teacher's game, if one is on — each through the safe single invite, so the
 * same rules apply (never out of another game, only a game active in the last
 * 12 hours). One small read per teacher; only a teacher with a game is asked
 * about their students, one at a time, within a time budget. Never throws:
 * the roster change is already made. `moved` is the list of moves, or a
 * function of the rules module that makes it, so nothing about who moved is
 * worked out outside this guard.
 */
async function inviteStudentsToClassLiveChallengeSafely(db, moved) {
  try {
    const bulk = await liveChallengeBulkInvite();
    const summary = await bulk.inviteMovedStudents({
      moved: typeof moved === "function" ? await moved(bulk) : moved,
      hasGame: async (teacherEmail) => Boolean(String((await db.collection(LIVE_CHALLENGE_TEACHER_ACTIVE).doc(teacherEmail).get()).data()?.roomId || "").trim()),
      invite: (studentId) => inviteStudentToClassLiveChallengeSafely(db, studentId),
    });
    if (summary.invited || summary.notReached) logger.info("liveChallenge.bulkLateInvite", summary);
    return summary;
  } catch (error) {
    logger.error("liveChallenge.bulkLateInvite.failed", { message: error?.message || String(error) });
    return { considered: 0, invited: 0, notReached: 0, failed: true };
  }
}

/**
 * Teacher action: set or CORRECT a student's district (SIS) ID — the number
 * Grade Export writes into every TEAMS file for this student.
 *
 * This is how a student whose MathMaster account was created with a mistyped
 * but valid-looking number (account 123456, district record 123465) gets
 * their grades onto their real district record. Only grades/{studentId}
 * .sisStudentId and its verification stamp change. The account ID does not,
 * so nothing keyed by it moves: attempts, grades, evidence, rewards, supports,
 * Classroom links, the PIN credential, sign-in aliases and the Google link all
 * stay exactly where they are, and the student signs in exactly as before.
 * See functions/shared/studentDistrictId.mjs for what each ID is for.
 *
 * Authorized like setStudentName: the root administrator, the student's
 * roster teacher, or the teacher of record of the student's class. Refused,
 * writing nothing, when the number is not 1–20 digits or when another student
 * already answers to it (the shared duplicate rule — a stored district ID or
 * an account ID, leading zeros ignored). The duplicate check, the write and
 * the audit entry are one transaction, and every read is a field mask: no
 * student's attempt history is loaded. The audit entry keeps the previous
 * district ID, so a correction can always be traced and undone.
 */
exports.setStudentSisId = onCall(withCallerDistrict("setStudentSisId", async (request) => {
  await requireTeacher(request);
  const db = getFirestore();
  const districtIds = await studentDistrictIds();
  const studentId = String(request.data?.studentId || "").trim();
  if (!studentId || studentId.length > 180 || studentId.includes("/")) {
    throw new HttpsError("invalid-argument", "studentId is required.");
  }
  const checked = districtIds.validateDistrictStudentIdInput(request.data?.sisStudentId);
  if (!checked.ok) throw new HttpsError("invalid-argument", checked.error);
  const sisStudentId = checked.value;
  const email = callerEmail(request);
  const isRootAdmin = request.auth?.token?.rootAdmin === true && authLib.isRootAdminEmail(email);
  const studentRef = db.collection("grades").doc(studentId);
  const auditRef = db.collection(authLib.ADMIN_AUDIT_COLLECTION).doc();
  // Every way this number can be stored (leading zeros do not make a
  // different district number): at most 20, so one `in` query and one getAll.
  const variants = districtIds.districtStudentIdVariants(sisStudentId);
  const stamp = await districtStampFor(request.auth);

  return db.runTransaction(async (transaction) => {
    const [snapshot] = await transaction.getAll(studentRef, { fieldMask: ["assignedTeacherEmail", "classId", "sisStudentId"] });
    if (!snapshot.exists) throw new HttpsError("not-found", "That student is not on the MathMaster roster.");
    const student = snapshot.data() || {};
    const classId = String(student.classId || "").trim();

    let authorized = districtIds.mayChangeStudentDistrictId({ callerEmail: email, isRootAdmin, student });
    if (!authorized && classId) {
      const classSnapshot = await transaction.get(db.collection(CLASS_COLLECTION).doc(classId));
      authorized = districtIds.mayChangeStudentDistrictId({
        callerEmail: email,
        isRootAdmin,
        student,
        classRecord: classSnapshot.exists ? classSnapshot.data() || {} : null,
      });
    }
    if (!authorized) throw new HttpsError("permission-denied", "Only this student's teacher of record can change the student's district ID.");

    // Every other record that already answers to this number — as its stored
    // district ID, or as its account ID. Ids and two fields only: a record
    // combined into another account (mergedInto) holds no number.
    const [districtIdHolders, accountIdHolders] = await Promise.all([
      transaction.get(db.collection("grades").where("sisStudentId", "in", variants).select("sisStudentId", "mergedInto").limit(10)),
      transaction.getAll(...variants.map((variant) => db.collection("grades").doc(variant)), { fieldMask: ["sisStudentId", "mergedInto"] }),
    ]);
    const conflict = districtIds.findDistrictStudentIdConflict({
      studentId,
      districtId: sisStudentId,
      districtIdHolders: districtIdHolders.docs.map((entry) => ({ id: entry.id, ...entry.data() })),
      accountIdHolders: accountIdHolders.filter((entry) => entry.exists).map((entry) => ({ id: entry.id, ...entry.data() })),
    });
    if (conflict) throw new HttpsError("already-exists", conflict.message);

    const change = districtIds.districtIdChangeRecord({ studentId, student, districtId: sisStudentId, classId });
    transaction.update(studentRef, {
      sisStudentId,
      sisStudentIdVerifiedAt: FieldValue.serverTimestamp(),
      sisStudentIdVerifiedBy: email,
      updatedAt: FieldValue.serverTimestamp(),
    });
    transaction.set(auditRef, stamp(auditRef, {
      actorUid: request.auth?.uid || null,
      actorEmail: email,
      action: "sis_student_id_set",
      target: studentId,
      details: change.details,
      createdAt: FieldValue.serverTimestamp(),
    }));
    return change.response;
  });
}));

/**
 * Teacher action: set or correct a student's name.
 *
 * This is how a student whose roster record has no usable name (an account
 * created before names were required, or a legacy row whose only name was a
 * Google Classroom copy) gets one, and how a misspelling is fixed. The people
 * who may set the SIS Student ID may set the name: the root administrator, the
 * student's roster teacher, or the teacher of record of the student's class.
 *
 * It writes ONLY the canonical name fields and their provenance — never an
 * attempt, a grade, an identifier or class membership — and reads the roster
 * record through a field mask, so the attempt history is never loaded.
 * Removing identityBackfill marks the name as a person's decision, so rolling
 * back an automated backfill can never undo it.
 */
exports.setStudentName = onCall(withCallerDistrict("setStudentName", async (request) => {
  await requireTeacher(request);
  const db = getFirestore();
  const identity = await studentIdentity();
  const studentId = String(request.data?.studentId || "").trim();
  if (!studentId || studentId.length > 180 || studentId.includes("/")) {
    throw new HttpsError("invalid-argument", "studentId is required.");
  }
  const email = callerEmail(request);
  const isRootAdmin = request.auth?.token?.rootAdmin === true && authLib.isRootAdminEmail(email);
  const studentRef = db.collection("grades").doc(studentId);
  const auditRef = db.collection(authLib.ADMIN_AUDIT_COLLECTION).doc();
  const readMask = [...identity.STUDENT_IDENTITY_FIELDS, "assignedTeacherEmail", "classId", "sisStudentId", "status"];
  const storedText = (value) => (typeof value === "string" ? value : null);
  const stamp = await districtStampFor(request.auth);

  return db.runTransaction(async (transaction) => {
    const [snapshot] = await transaction.getAll(studentRef, { fieldMask: readMask });
    if (!snapshot.exists) throw new HttpsError("not-found", "That student is not on the MathMaster roster.");
    const student = snapshot.data() || {};

    let authorized = isRootAdmin
      || String(student.assignedTeacherEmail || "").trim().toLowerCase() === email;
    const classId = String(student.classId || "").trim();
    if (!authorized && classId) {
      const classSnapshot = await transaction.get(db.collection(CLASS_COLLECTION).doc(classId));
      authorized = classSnapshot.exists
        && String(classSnapshot.data()?.teacherOfRecord || "").trim().toLowerCase() === email;
    }
    if (!authorized) throw new HttpsError("permission-denied", "Only this student's teacher of record can change the student's name.");

    const validatedName = identity.validateStudentNameInput(
      { firstName: request.data?.firstName, lastName: request.data?.lastName },
      { studentId, sisStudentId: student.sisStudentId || "" },
    );
    if (!validatedName.ok) throw new HttpsError("invalid-argument", validatedName.error);
    const next = {
      firstName: validatedName.firstName,
      lastName: validatedName.lastName,
      displayName: validatedName.displayName,
    };
    const previous = {
      firstName: storedText(student.firstName),
      lastName: storedText(student.lastName),
      displayName: storedText(student.displayName),
    };

    transaction.update(studentRef, {
      ...next,
      nameUpdatedAt: FieldValue.serverTimestamp(),
      nameUpdatedBy: email,
      identityBackfill: FieldValue.delete(),
    });
    transaction.set(auditRef, stamp(auditRef, {
      actorUid: request.auth?.uid || null,
      actorEmail: email,
      action: "student_name_set",
      target: studentId,
      details: { previous, next },
      createdAt: FieldValue.serverTimestamp(),
    }));
    return { studentId, ...next };
  });
}));

/*
 * ROOT-ADMIN ACTION: COMBINE TWO ACCOUNTS THAT BELONG TO ONE STUDENT.
 *
 * { keepStudentId, retireStudentId, districtId, dryRun, planDigest }
 *
 * KEEP is the account the student signs into every day; RETIRE is the one
 * they barely used, whose account ID is often their real district number.
 * What moves, what stays and whose work wins is decided by
 * functions/shared/studentAccountMerge.mjs (read its header); each account's
 * grade on an assignment is the server's own (serverAssignmentTrackerGrade,
 * or a whole-assignment teacher grade, which replaces it everywhere).
 *
 * A DRY RUN (the default: anything but `dryRun: false`) reads and plans and
 * writes nothing. It returns the plan and its `planDigest`. A real run must
 * pass that digest back: it plans again inside its transaction and refuses,
 * changing nothing, when the plan is not the one the administrator reviewed
 * (the student did more work, a grade moved, a record appeared).
 *
 * A NAME IS CARRIED OVER ONLY INTO AN EMPTY PLACE. When KEEP has no usable
 * name on file and RETIRE has one, KEEP is given it, in the fields
 * setStudentName writes (planCarriedName in the module). The dry run shows it
 * as `nameCarried`; a name KEEP already has is never replaced.
 *
 * ONE TRANSACTION. The work copied to KEEP, KEEP's district ID, RETIRE's
 * retirement (deactivated, out of its class, marked mergedInto/mergedAt/
 * mergedBy/mergeId), the snapshot of everything on KEEP it overwrote
 * (studentAccountMerges/{mergeId} and its parts) and the admin audit entry
 * commit together or not at all. A merge too large for one commit is refused,
 * never split. Two steps follow the commit and are idempotent: RETIRE's
 * sign-in sessions are revoked (as setStudentAccountStatus does) and its
 * records' teacher access is moved off its old class (as setStudentClass with
 * no class does). Calling again with the same two accounts after a commit
 * repeats only those two steps, so an interrupted run is finished by running
 * it again.
 *
 * RETIRE is never deleted and its records are never rewritten (only their
 * teacher access list leaves its old class): undoing the merge needs only the
 * snapshot and two existing callables (UNDO_STEPS in the module, stored with
 * the merge record; the emulator suite follows them).
 */
let studentAccountMergeModule = null;
async function studentAccountMerge() {
  if (!studentAccountMergeModule) studentAccountMergeModule = await import("./shared/studentAccountMerge.mjs");
  return studentAccountMergeModule;
}

// Firestore's `in` filter takes at most 30 values.
const MERGE_IN_FILTER_LIMIT = 30;
const inChunks = (values, size = MERGE_IN_FILTER_LIMIT) => {
  const out = [];
  for (let index = 0; index < values.length; index += size) out.push(values.slice(index, index + size));
  return out;
};

/** Reads in the transaction when there is one, else directly. */
function mergeReader(db, transaction) {
  return {
    get: (refOrQuery) => (transaction ? transaction.get(refOrQuery) : refOrQuery.get()),
    getAll: async (refs) => {
      if (!refs.length) return [];
      return transaction ? transaction.getAll(...refs) : db.getAll(...refs);
    },
  };
}

/*
 * The per-assignment subcollection documents of one account: every one
 * RETIRE has, and KEEP's for the assignments RETIRE has work on, plus any KEEP
 * document at an id a copy of RETIRE's would take (so a collision is seen).
 */
async function readMergeSubcollections({ reader, gradeRef, merge, assignmentIds = null, alsoIds = {} }) {
  const docs = {};
  for (const sub of merge.ASSIGNMENT_WORK_SUBCOLLECTIONS) {
    const collection = gradeRef.collection(sub.name);
    const found = new Map();
    if (assignmentIds === null) {
      // eslint-disable-next-line no-await-in-loop
      (await reader.get(collection)).docs.forEach((entry) => found.set(entry.id, entry.data() || {}));
    } else if (!sub.assignmentField) {
      // eslint-disable-next-line no-await-in-loop
      (await reader.getAll(assignmentIds.map((id) => collection.doc(id))))
        .filter((entry) => entry.exists).forEach((entry) => found.set(entry.id, entry.data() || {}));
    } else {
      for (const chunk of inChunks(assignmentIds)) {
        // eslint-disable-next-line no-await-in-loop
        (await reader.get(collection.where(sub.assignmentField, "in", chunk))).docs.forEach((entry) => found.set(entry.id, entry.data() || {}));
      }
    }
    const extra = (alsoIds[sub.name] || []).filter((id) => !found.has(id));
    // eslint-disable-next-line no-await-in-loop
    (await reader.getAll(extra.map((id) => collection.doc(id))))
      .filter((entry) => entry.exists).forEach((entry) => found.set(entry.id, entry.data() || {}));
    docs[sub.name] = [...found].map(([id, data]) => ({ id, data }));
  }
  return docs;
}

/*
 * One account's final grade on one assignment, as MathMaster grades it: a
 * whole-assignment teacher grade when one is active (every surface shows that
 * one), else the server's grade over the account's own required items, with
 * that account's Practice Pass and accommodations.
 */
async function accountAssignmentGrade({ db, transaction, studentId, gradeData, assignment }) {
  if (!assignment) return null;
  const override = activeAssignmentGradeOverride(gradeData.teacherGradeOverridesByAssignment?.[assignment.id] || {});
  if (override) return override.score;
  const practiceWaived = await readPracticeWaiver({ db, transaction, studentId, gradeData, assignment });
  return serverAssignmentTrackerGrade({ assignment, gradeData, practiceWaived });
}

async function buildAccountMergePlan({ db, transaction = null, keepId, retireId, districtId }) {
  const merge = await studentAccountMerge();
  const districtIds = await studentDistrictIds();
  const storage = await gradeEntryStorage();
  const auth = await authorizationContext();
  const reader = mergeReader(db, transaction);
  const keepRef = db.collection("grades").doc(keepId);
  const retireRef = db.collection("grades").doc(retireId);
  const [keepSnapshot, retireSnapshot] = await reader.getAll([keepRef, retireRef]);
  if (!keepSnapshot.exists) throw new HttpsError("not-found", `There is no MathMaster account ${keepId}.`);
  if (!retireSnapshot.exists) throw new HttpsError("not-found", `There is no MathMaster account ${retireId}.`);
  const keepData = keepSnapshot.data() || {};
  const retireData = retireSnapshot.data() || {};

  const retireDocs = await readMergeSubcollections({ reader, gradeRef: retireRef, merge });
  const retireAssignmentIds = merge.assignmentsWithWork(retireData, retireDocs);
  const keepDocs = await readMergeSubcollections({
    reader,
    gradeRef: keepRef,
    merge,
    assignmentIds: retireAssignmentIds,
    alsoIds: Object.fromEntries(Object.entries(retireDocs).map(([name, entries]) => [name, entries.map((entry) => entry.id)])),
  });
  const assignmentSnapshots = await reader.getAll(retireAssignmentIds.map((id) => db.collection("assignments").doc(id)));
  const assignments = Object.fromEntries(assignmentSnapshots.map((entry) => [entry.id, entry.exists ? { id: entry.id, ...entry.data() } : null]));

  // Who answers to the district number now: ids and two fields only.
  const variants = districtIds.districtStudentIdVariants(districtId);
  const [districtIdHolders, accountIdHolders] = await Promise.all([
    reader.get(db.collection("grades").where("sisStudentId", "in", variants).select("sisStudentId", "mergedInto").limit(10)),
    reader.getAll(variants.map((variant) => db.collection("grades").doc(variant))),
  ]);
  const holderRecord = (entry) => ({ id: entry.id, mergedInto: entry.get("mergedInto") ?? null, sisStudentId: entry.get("sisStudentId") ?? null });

  const keepClassId = String(keepData.classId || "").trim();
  const keepClassSnapshot = keepClassId ? await reader.get(db.collection(CLASS_COLLECTION).doc(keepClassId)) : null;
  const keepClass = keepClassSnapshot?.exists ? { classId: keepClassId, ...keepClassSnapshot.data() } : null;

  // Each account's records joined to their stored detail, for grading only;
  // what is copied is the records as stored, summary and detail together.
  const detailOf = (docs) => Object.fromEntries((docs.responseDetail || []).map((entry) => [entry.id, entry.data]));
  const keepJoined = storage.hydrateGradeDocument(keepData, detailOf(keepDocs));
  const retireJoined = storage.hydrateGradeDocument(retireData, detailOf(retireDocs));
  const keepAssignmentIds = new Set(merge.assignmentsWithWork(keepData, keepDocs));
  const grades = {};
  for (const assignmentId of retireAssignmentIds) {
    const assignment = assignments[assignmentId];
    if (!assignment || merge.isTestCycleWork({ assignment, keep: keepData, retire: retireData, assignmentId })) continue;
    const moved = merge.withAssignmentBundle(keepJoined, merge.assignmentBundle(retireJoined, {}, assignmentId), assignmentId);
    const grade = (studentId, gradeData) => accountAssignmentGrade({ db, transaction, studentId, gradeData, assignment });
    grades[assignmentId] = {
      // eslint-disable-next-line no-await-in-loop
      keep: keepAssignmentIds.has(assignmentId) ? await grade(keepId, keepJoined) : null,
      // eslint-disable-next-line no-await-in-loop
      retire: await grade(retireId, retireJoined),
      // eslint-disable-next-line no-await-in-loop
      moved: await grade(keepId, moved),
    };
  }

  const plan = merge.planStudentAccountMerge({
    keep: { id: keepId, data: keepData, docs: keepDocs },
    retire: { id: retireId, data: retireData, docs: retireDocs },
    districtId,
    grades,
    assignments,
    holders: {
      districtIdHolders: districtIdHolders.docs.map(holderRecord),
      accountIdHolders: accountIdHolders.filter((entry) => entry.exists).map(holderRecord),
    },
    measure: firestoreDocumentBytes,
    reauthorize: (data) => auth.reauthorizeContext(data, { classRecord: keepClass }),
  });
  return { plan, keepRef, retireRef, keepData, retireData };
}

// The reviewed plan. When the retired account has goal words to delete (the owner's condition on Q76), their number is
// part of it, so words that appear after the dry run, never shown, refuse the merge; with none, the digest is as before.
const accountMergeDigest = (plan, goalWords = 0) => crypto.createHash("sha256")
  .update(goalWords > 0 ? `${plan.decisionKey}|goalWords:${goalWords}` : plan.decisionKey).digest("hex").slice(0, 32);
const GOAL_WORDS_TOO_MANY = "The retired account has words the student typed on 50 or more goals, more than one combine can delete. Nothing can be combined.";

/* The name the kept account is given because it has none, as the dry run, the merge record and the result show it. */
const nameCarriedSummary = (plan) => (plan.carriedName ? {
  fromStudentId: plan.carriedName.fromStudentId,
  source: plan.carriedName.source,
  displayName: plan.carriedName.displayName,
  firstName: plan.carriedName.firstName,
  lastName: plan.carriedName.lastName,
  fieldsWritten: Object.keys(plan.carriedName.fields),
} : null);

const accountSummary = (studentId, data, identity) => ({
  studentId,
  name: identity.studentNameForStorage({ ...data, studentId }) || null,
  classId: data.classId || null,
  classPeriod: data.classPeriod || null,
  status: data.status || "active",
  sisStudentId: data.sisStudentId || null,
});

/* What stays with RETIRE that a person may want to know about: sign-in identity, and work still on its way. */
async function retiredAccountFacts(db, retireId) {
  let key = null;
  try { key = authLib.studentIdKey(retireId); } catch { key = null; }
  const [aliases, credential, directory, rosterLinks, checkpoints] = await Promise.all([
    db.collection(authLib.ALIAS_COLLECTION).where("studentId", "==", retireId).select().get(),
    key ? db.collection(authLib.CREDENTIALS_COLLECTION).doc(key).get() : Promise.resolve(null),
    db.collection(authLib.DIRECTORY_COLLECTION).where("studentId", "==", retireId).select().get(),
    db.collection("classroomRosterLinks").where("studentId", "==", retireId).select().get(),
    db.collection("studentResponseCheckpoints").where("studentId", "==", retireId).select("status").limit(200).get(),
  ]);
  return {
    signInAliases: aliases.size,
    pinSet: Boolean(credential?.exists && credential.data()?.hash),
    googleSignIn: directory.docs.map((entry) => entry.id),
    classroomRosterLinks: rosterLinks.size,
    unfinishedAnswers: checkpoints.docs.filter((entry) => entry.get("status") === "active").length,
  };
}

/*
 * After the commit: RETIRE stops working now, not when a token expires, and its
 * records leave its old teacher's view. Idempotent; a re-run repeats it.
 */
async function finishAccountMerge(db, { retireId, keepId = null, mergeRef }) {
  const failures = [];
  const directory = await db.collection(authLib.DIRECTORY_COLLECTION).where("studentId", "==", retireId).limit(5).get();
  const googleUids = [...new Set(directory.docs.map((entry) => entry.data()?.uid).filter(Boolean))];
  let sessionsRevoked = 0;
  for (const uid of googleUids) {
    try {
      // eslint-disable-next-line no-await-in-loop
      await getAuth().updateUser(uid, { disabled: true });
      // eslint-disable-next-line no-await-in-loop
      await getAuth().revokeRefreshTokens(uid);
      sessionsRevoked += 1;
    } catch (error) {
      if (error?.code !== "auth/user-not-found") failures.push(`Google sign-in user: ${error?.code || error?.message || "failed"}`);
    }
  }
  // The PIN sign-in user is revoked but NOT disabled: studentSignIn already
  // refuses a deactivated account, and setStudentAccountStatus could not
  // re-enable this user if the merge is ever undone.
  let key = null;
  try { key = authLib.studentIdKey(retireId); } catch { key = null; }
  if (key) {
    try {
      await getAuth().revokeRefreshTokens(`student:${key}`);
      sessionsRevoked += 1;
    } catch (error) {
      if (error?.code !== "auth/user-not-found") failures.push(`PIN sign-in user: ${error?.code || error?.message || "failed"}`);
    }
  }
  let reauthorized = null;
  try {
    reauthorized = await reauthorizeStudentRecords(db, retireId, null);
  } catch (error) {
    failures.push(`Teacher access to the retired account's records: ${error?.message || "failed"}`);
  }
  // Every attempt's answer (captures C1 and C2) is COPIED to the kept account,
  // like the rest of the student's work: the retired account's records stay
  // as they are and go when that account is deleted. Calling Combine again
  // copies nothing twice. With no records (every account while the captures
  // are off) this is one empty query, and the answer below is unchanged.
  let answerHistory = null;
  if (keepId) {
    try {
      answerHistory = await require("./lib/studentAnswerHistoryStore").copyAnswerHistoryToKeptAccount(db, { keepStudentId: keepId, retireStudentId: retireId });
    } catch (error) {
      failures.push(`Copying the retired account's answer history: ${error?.message || "failed"}. Run Combine again to finish.`);
    }
  }
  const historyReported = Boolean(answerHistory && (answerHistory.copied || answerHistory.alreadyCopied));
  const afterCommit = {
    sessionsRevoked,
    googleUsersDisabled: googleUids.length,
    reauthorized,
    ...(historyReported ? { answerHistory } : {}),
    failures,
    finishedAt: FieldValue.serverTimestamp(),
  };
  const stamp = await districtStampFor();
  await mergeRef.set(stamp(mergeRef, { afterCommit }), { merge: true });
  return { sessionsRevoked, googleUsersDisabled: googleUids.length, reauthorized, ...(historyReported ? { answerHistory } : {}), failures };
}

exports.combineStudentAccounts = onCall({ timeoutSeconds: 300 }, withCallerDistrict("combineStudentAccounts", async (request) => {
  const actor = await requireRootAdmin(request);
  const db = getFirestore();
  const districtIds = await studentDistrictIds();
  const merge = await studentAccountMerge();
  const identity = await studentIdentity();
  const model = await classModel();

  const keepId = String(request.data?.keepStudentId || "").trim();
  const retireId = String(request.data?.retireStudentId || "").trim();
  if (!merge.validAccountId(keepId) || !merge.validAccountId(retireId)) {
    throw new HttpsError("invalid-argument", "Enter both MathMaster account IDs: the account the student uses (kept) and the one to retire.");
  }
  if (keepId === retireId) throw new HttpsError("invalid-argument", "The two account IDs are the same account.");
  const checked = districtIds.validateDistrictStudentIdInput(request.data?.districtId);
  if (!checked.ok) throw new HttpsError("invalid-argument", checked.error);
  const districtId = checked.value;
  const dryRun = request.data?.dryRun !== false;
  const expectedDigest = String(request.data?.planDigest || "").trim();
  if (!dryRun && !expectedDigest) {
    throw new HttpsError("failed-precondition", "Run the dry run first, review it, and send its plan with the request to combine. Nothing was changed.");
  }

  // Already combined: a real run finishes the steps after the commit again.
  const retireNow = await db.collection("grades").doc(retireId).get();
  const retireMergedInto = String(retireNow.data()?.mergedInto || "").trim();
  if (retireNow.exists && retireMergedInto === keepId) {
    const mergeId = String(retireNow.data()?.mergeId || "").trim() || null;
    if (dryRun || !mergeId) return { dryRun, alreadyCombined: true, mergeId, keepStudentId: keepId, retireStudentId: retireId };
    // Before the merge is finished again: with claimRequired on, a caller with no district is refused here, not part-way.
    await refuseUnissuedDistrict(request.auth, { onlyWhenClaimRequired: true });
    const afterCommit = await finishAccountMerge(db, { retireId, keepId, mergeRef: db.collection(merge.ACCOUNT_MERGE_COLLECTION).doc(mergeId) });
    return { dryRun: false, alreadyCombined: true, mergeId, keepStudentId: keepId, retireStudentId: retireId, afterCommit };
  }

  if (dryRun) {
    const { plan, keepData, retireData } = await buildAccountMergePlan({ db, keepId, retireId, districtId });
    // The retired account's goal words, which the merge deletes (the owner's condition on Q76): read whatever the
    // switch; in the answer only when there are some, so with none the answer is as before.
    const goalWords = await require("./lib/studentGoalStore").goalWordsAtMerge(db, retireId);
    const goalWordsShown = goalWords.tooMany ? 0 : goalWords.count;
    return {
      dryRun: true,
      planDigest: accountMergeDigest(plan, goalWordsShown),
      ok: plan.ok && !goalWords.tooMany,
      blocking: goalWords.tooMany ? [...plan.blocking, GOAL_WORDS_TOO_MANY] : plan.blocking,
      warnings: plan.warnings,
      keep: accountSummary(keepId, keepData, identity),
      retire: accountSummary(retireId, retireData, identity),
      districtId: { from: districtIds.effectiveDistrictStudentId({ ...keepData, studentId: keepId }) || null, to: districtId },
      nameCarried: nameCarriedSummary(plan),
      assignments: plan.assignments,
      copiedAssignmentCount: plan.copiedAssignmentCount,
      keepOnlyAssignmentCount: plan.keepOnlyAssignmentCount,
      documentsWritten: plan.writes.keepDocs.length,
      retiredAccount: {
        changes: [
          "Deactivated: it can no longer sign in, and its open sessions are signed out.",
          "Taken out of its class and away from its teacher.",
          `Marked as combined into ${keepId}. It no longer holds its district number, or its account ID as one.`,
          "Kept, never deleted. Its records are not rewritten; its old teacher stops seeing them, as when a student leaves a class.",
        ],
        stays: { ...(await retiredAccountFacts(db, retireId)), ...(goalWordsShown > 0 ? { goalWords: goalWordsShown } : {}) },
      },
      subcollectionsThatStay: merge.ACCOUNT_SUBCOLLECTIONS_THAT_STAY,
      // Goals (S1b): their entry is shown only when goals are on for the caller's district; off, today's list.
      collectionsThatStay: merge.collectionsThatStayFor({ goalsOn: await districtFeatureEnabled("studentGoals", request.auth) }),
    };
  }

  const mergeRef = db.collection(merge.ACCOUNT_MERGE_COLLECTION).doc();
  const auditRef = db.collection(authLib.ADMIN_AUDIT_COLLECTION).doc();
  let committed;
  const stamp = await districtStampFor(request.auth);
  try {
    committed = await db.runTransaction(async (transaction) => {
      const { plan, keepRef, retireRef, keepData, retireData } = await buildAccountMergePlan({ db, transaction, keepId, retireId, districtId });
      if (!plan.ok) throw new HttpsError("failed-precondition", `${plan.blocking.join(" ")} Nothing was changed.`);
      // The retired account's goals (S1b): read now, before the first write; written below, in this transaction.
      const goalsAtMerge = await require("./lib/studentGoalStore").goalsAtMerge(db, transaction, { retireId, now: Date.now() })
        .catch((error) => { throw error?.code === "failed-precondition" ? new HttpsError("failed-precondition", `${error.message} Nothing was changed.`) : error; });
      // The words this merge deletes are part of the reviewed plan (the owner's condition on Q76).
      const planDigest = accountMergeDigest(plan, goalsAtMerge.goalWordsDeleted);
      if (planDigest !== expectedDigest) {
        throw new HttpsError(
          "failed-precondition",
          "The two accounts changed since the dry run (for example, the student did more work), so this is not the plan that was reviewed. Nothing was changed. Run the dry run again and review it.",
        );
      }

      const keepBefore = merge.fieldsBefore(keepData, merge.keepFieldsChanged(plan));
      const nameCarried = nameCarriedSummary(plan);
      const retireBefore = merge.fieldsBefore(retireData, merge.RETIRE_FIELDS_CHANGED);
      const previousSisStudentId = keepData.sisStudentId ?? null;
      const parts = merge.snapshotParts(merge.mergeSnapshotPayload({ plan, keepBefore, retireBefore }));

      // One commit: refused, not split, when Firestore could not take it.
      const docSets = plan.writes.keepDocs.filter((write) => !write.delete);
      const writeCount = 1 + parts.length + plan.writes.keepDocs.length + 4 + goalsAtMerge.writeCount;
      const writeBytes = firestoreDocumentBytes(keepRef.path, plan.keepAfter)
        + parts.reduce((total, part) => total + Buffer.byteLength(part, "utf8") + 200, 0)
        + docSets.reduce((total, write) => total + firestoreDocumentBytes(`${keepRef.path}/${write.collection}/${write.id}`, write.data), 0);
      if (writeCount > merge.MERGE_MAX_WRITES || writeBytes > merge.MERGE_MAX_WRITE_BYTES) {
        throw new HttpsError(
          "failed-precondition",
          `This merge would write ${writeCount} documents (${Math.round(writeBytes / 1024)} KB), more than one safe step allows. Nothing was changed.`,
        );
      }

      const copied = plan.assignments.filter((row) => row.copied);
      transaction.set(mergeRef, stamp(mergeRef, {
        format: merge.ACCOUNT_MERGE_SNAPSHOT_FORMAT,
        status: "combined",
        keepStudentId: keepId,
        retireStudentId: retireId,
        districtId,
        previousKeepSisStudentId: previousSisStudentId,
        nameCarried,
        planDigest,
        assignments: plan.assignments.map((row) => ({
          assignmentId: row.assignmentId,
          title: row.title,
          holders: row.holders,
          winner: row.winner,
          copied: row.copied,
          keepGrade: row.keepGrade,
          retireGrade: row.retireGrade,
          movedGrade: row.movedGrade,
          reason: row.reason,
        })),
        keepFieldsWritten: plan.writes.keepRoot.map((write) => write.path.join(".")),
        keepDocumentsWritten: docSets.map((write) => `${write.collection}/${write.id}`),
        keepDocumentsDeleted: plan.writes.keepDocs.filter((write) => write.delete).map((write) => `${write.collection}/${write.id}`),
        partCount: parts.length,
        undoSteps: merge.UNDO_STEPS,
        createdAt: FieldValue.serverTimestamp(),
        createdBy: actor.email,
        createdByUid: actor.uid,
        afterCommit: null,
        // Only when the retired account had goals, so a merge without any records what it did before.
        ...(goalsAtMerge.writeCount ? { goalsAtMerge: { goalsSwitched: goalsAtMerge.goalsSwitched, goalWordsDeleted: goalsAtMerge.goalWordsDeleted } } : {}),
      }));
      goalsAtMerge.apply();
      // The retired account's records leave its old teacher even if this stops after the commit.
      accessMoves.queueAccessMoves(transaction, db, [retireId], { stamp });
      parts.forEach((text, index) => {
        transaction.set(mergeRef.collection(merge.ACCOUNT_MERGE_PARTS_COLLECTION).doc(String(index)), stamp(mergeRef.collection(merge.ACCOUNT_MERGE_PARTS_COLLECTION).doc(String(index)), { index, text }));
      });

      // KEEP: each copied assignment's work, as one unit, and the district ID.
      const keepUpdates = [];
      plan.writes.keepRoot.forEach((write) => {
        keepUpdates.push(new FieldPath(...write.path), write.delete ? FieldValue.delete() : write.value);
      });
      keepUpdates.push(
        "sisStudentId", districtId,
        "sisStudentIdVerifiedAt", FieldValue.serverTimestamp(),
        "sisStudentIdVerifiedBy", actor.email,
        "updatedAt", FieldValue.serverTimestamp(),
      );
      // KEEP has no name and RETIRE has one: the fields setStudentName writes.
      if (plan.carriedName) {
        Object.entries(plan.carriedName.fields).forEach(([name, value]) => keepUpdates.push(name, value));
        keepUpdates.push(
          "nameUpdatedAt", FieldValue.serverTimestamp(),
          "nameUpdatedBy", actor.email,
          "identityBackfill", FieldValue.delete(),
        );
      }
      transaction.update(keepRef, ...keepUpdates);
      plan.writes.keepDocs.forEach((write) => {
        const ref = keepRef.collection(write.collection).doc(write.id);
        if (write.delete) transaction.delete(ref);
        else transaction.set(ref, stamp(ref, write.data));
      });

      // RETIRE: deactivated, out of its class, and no longer holding a number.
      transaction.update(retireRef, {
        ...model.membershipFieldsFor(null),
        status: model.ACCOUNT_STATUS.DISABLED,
        deactivatedAt: FieldValue.serverTimestamp(),
        [districtIds.MERGED_INTO_FIELD]: keepId,
        mergedAt: FieldValue.serverTimestamp(),
        mergedBy: actor.email,
        mergeId: mergeRef.id,
        updatedAt: FieldValue.serverTimestamp(),
      });

      transaction.set(auditRef, stamp(auditRef, {
        actorUid: actor.uid,
        actorEmail: actor.email,
        action: "student_accounts_combined",
        target: keepId,
        details: {
          retireStudentId: retireId,
          mergeId: mergeRef.id,
          sisStudentId: districtId,
          previousSisStudentId,
          retiredFromClassId: retireData.classId ?? null,
          nameCarried,
          copiedAssignments: copied.map((row) => row.assignmentId),
          replacedAssignments: copied.filter((row) => row.holders === "both").map((row) => row.assignmentId),
          keptAssignments: plan.assignments.filter((row) => !row.copied).map((row) => row.assignmentId),
        },
        createdAt: FieldValue.serverTimestamp(),
      }));
      return { planDigest, previousSisStudentId, nameCarried, assignments: plan.assignments, copiedAssignmentCount: copied.length };
    });
  } catch (error) {
    if (error instanceof HttpsError) throw error;
    logger.error("combineStudentAccounts commit failed", { keepId, retireId, code: error?.code || null, message: error?.message || String(error) });
    throw new HttpsError("internal", "The two accounts could not be combined, and nothing was changed. The server logged the exact cause.");
  }

  // The merge is committed: a failure from here on is reported, not thrown,
  // and calling again finishes it.
  let afterCommit;
  try {
    afterCommit = await finishAccountMerge(db, { retireId, keepId, mergeRef });
  } catch (error) {
    logger.error("combineStudentAccounts after-commit steps failed", { keepId, retireId, message: error?.message || String(error) });
    afterCommit = { failures: [`Signing out the retired account and moving its records' access: ${error?.message || "failed"}. Run Combine again to finish.`] };
  }
  return {
    dryRun: false,
    combined: true,
    mergeId: mergeRef.id,
    keepStudentId: keepId,
    retireStudentId: retireId,
    sisStudentId: districtId,
    ...committed,
    afterCommit,
  };
}));
