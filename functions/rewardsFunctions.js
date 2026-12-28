// REWARDS: class points, Practice Passes, reward grants and the class reward catalog.
//
// One of the domain modules functions/index.js loads (see its header). The
// code here was moved from index.js as it stood; helpers that another domain
// also uses are in functionsCommon.js.

const { getFirestore } = require("firebase-admin/firestore");
const { districtStampFor } = require("./lib/districtStamp");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { withCallerDistrict } = require("./lib/districtRequest");
const { runtimeIncludedQuestionIndicesForSection, runtimeQuestionsFromAssignment } = require("./lib/assignmentRuntime");
const authLib = require("./lib/auth");
const {
  CLASS_POINT_ACCOUNTS_COLLECTION,
  CLASS_POINT_ANNOUNCEMENTS_COLLECTION,
  CLASS_POINT_IDEMPOTENCY_COLLECTION,
  CLASS_POINT_TRANSACTIONS_COLLECTION,
  callerEmail,
  classPointRewards,
  classPoints,
  requireStudent,
  requireTeacher,
  secureAssignmentMode,
  serverAssignmentTrackerGrade,
  studentMatchesAssignmentAudience,
} = require("./functionsCommon");

function translateClassPointsError(error) {
  if (error?.name === "ClassPointsInputError") {
    return new HttpsError("invalid-argument", error.message);
  }
  return error;
}

/** `classRecord`/`studentRecord` shaped exactly as `authorizeClassPointsActor` expects. */
async function loadClassPointsActors(transaction, db, { classId, studentId }) {
  const classRef = db.collection("classes").doc(classId);
  const gradeRef = db.collection("grades").doc(studentId);
  const [classSnap, gradeSnap] = await Promise.all([
    transaction.get(classRef),
    transaction.get(gradeRef),
  ]);
  return {
    classRef,
    gradeRef,
    classRecord: classSnap.exists ? { classId: classSnap.id, ...classSnap.data() } : null,
    studentRecord: gradeSnap.exists ? gradeSnap.data() : null,
  };
}

/**
 * Award Class Points to one student in one class. A teacher can never award
 * themselves through a client write (see firestore.rules), the ledger this
 * creates is append-only, and replaying the same requestId with the same
 * payload returns the original transaction instead of creating a second one.
 * Reusing a requestId for a materially different award is rejected outright
 * rather than silently satisfied from the first call's result.
 */
exports.awardClassPoints = onCall(withCallerDistrict("awardClassPoints", async (request) => {
  const teacherUid = await requireTeacher(request);
  const teacherEmail = callerEmail(request);
  if (!teacherEmail) {
    throw new HttpsError(
      "permission-denied",
      "Sign in with a verified school email to award Class Points.",
    );
  }

  const points = await classPoints();
  let input;
  try {
    input = points.validateAwardInput(request.data);
  } catch (error) {
    throw translateClassPointsError(error);
  }
  const {
    studentId, classId, amount, reasonCode, reasonLabel, requestId, announce,
  } = input;

  const db = getFirestore();
  const accountRef = db
    .collection(CLASS_POINT_ACCOUNTS_COLLECTION)
    .doc(points.accountId(studentId, classId));
  const idempotencyRef = db
    .collection(CLASS_POINT_IDEMPOTENCY_COLLECTION)
    .doc(points.classPointIdempotencyKey({ classId, studentId, requestId }));
  const nowIso = new Date().toISOString();
  const isRootAdmin = authLib.isRootAdminEmail(teacherEmail);
  const payloadFingerprint = points.awardPayloadFingerprint(input);
  const stamp = await districtStampFor(request.auth);

  return db.runTransaction(async (transaction) => {
    const { classRef, classRecord, studentRecord } = await loadClassPointsActors(
      transaction, db, { classId, studentId },
    );
    const [accountSnap, idempotencySnap] = await Promise.all([
      transaction.get(accountRef),
      transaction.get(idempotencyRef),
    ]);

    // Authorization is checked BEFORE any branch that could return data --
    // including the idempotent-replay branch just below -- so a caller who is
    // not this student's currently-authoritative teacher of record can never
    // obtain a transaction or account payload, whether or not they also
    // happen to know (or reuse) a valid requestId.
    const decision = points.authorizeClassPointsActor({
      isRootAdmin, teacherEmail, classRecord, studentRecord, requestedClassId: classId,
    });
    if (!decision.authorized) throw new HttpsError(decision.reason, decision.message);

    // Idempotent replay: a network retry of the same award must return the
    // original result rather than create a second transaction. A requestId
    // reused for a DIFFERENT award (different amount/reason/announce) is not
    // "the same request retried" and must never be silently satisfied from
    // the first call's cached result.
    if (idempotencySnap.exists) {
      const existing = idempotencySnap.data() || {};
      if (existing.payloadFingerprint !== payloadFingerprint) {
        throw new HttpsError(
          "failed-precondition",
          "This requestId was already used for a different Class Points award.",
        );
      }
      const existingTransactionRef = db
        .collection(CLASS_POINT_TRANSACTIONS_COLLECTION)
        .doc(String(existing.transactionId));
      const existingTransactionSnap = await transaction.get(existingTransactionRef);
      return {
        transactionId: existingTransactionRef.id,
        account: accountSnap.exists ? accountSnap.data() : null,
        transaction: existingTransactionSnap.exists ? existingTransactionSnap.data() : null,
        replay: true,
      };
    }

    const existingAccount = accountSnap.exists ? accountSnap.data() : null;
    const authorization = points.classPointsAuthorizationContext({
      classRecord, existingRecord: existingAccount, studentRecord,
    });

    const transactionRef = db.collection(CLASS_POINT_TRANSACTIONS_COLLECTION).doc();
    const transactionData = points.buildAwardTransaction({
      studentId,
      classId,
      amount,
      reasonCode,
      reasonLabel,
      requestId,
      issuedByUid: teacherUid,
      issuedByEmail: teacherEmail,
      originTeacherEmail: authorization.originTeacherEmail,
      authorizedTeacherEmails: authorization.authorizedTeacherEmails,
      at: nowIso,
    });

    const baseAccount = existingAccount || points.emptyAccount({ studentId, classId });
    let nextAccount;
    try {
      nextAccount = points.applyTransaction(baseAccount, transactionData);
    } catch (error) {
      throw translateClassPointsError(error);
    }
    nextAccount = {
      ...nextAccount,
      originTeacherEmail: authorization.originTeacherEmail,
      authorizedTeacherEmails: authorization.authorizedTeacherEmails,
    };

    transaction.set(transactionRef, stamp(transactionRef, transactionData));
    transaction.set(accountRef, stamp(accountRef, nextAccount, { stored: accountSnap }));
    transaction.set(idempotencyRef, stamp(idempotencyRef, {
      transactionId: transactionRef.id,
      payloadFingerprint,
      createdAt: nowIso,
    }, { stored: idempotencySnap }));

    let announcementId = null;
    if (announce) {
      const announcementRef = classRef.collection(CLASS_POINT_ANNOUNCEMENTS_COLLECTION).doc();
      const announcement = points.buildAnnouncement({
        classId,
        // The id travels with the record so a name that only repeats it is refused.
        publicStudentLabel: points.publicStudentLabel({ ...studentRecord, studentId }),
        amount,
        reasonLabel,
        awardTransactionId: transactionRef.id,
        at: nowIso,
      });
      transaction.set(announcementRef, stamp(announcementRef, announcement));
      announcementId = announcementRef.id;
    }

    return {
      transactionId: transactionRef.id,
      account: nextAccount,
      transaction: transactionData,
      announcementId,
      replay: false,
    };
  });
}));

/**
 * Reverse a previously-issued Class Points award with a compensating,
 * immutable transaction. The reversal lives at a deterministic id derived
 * from the original transaction id, so a second reversal attempt collides
 * with the first rather than needing a query to discover it -- the same award
 * can never be reversed twice. Only a live, un-reversed `teacherAward` may be
 * targeted; see `isReversibleAward`.
 */
exports.reverseClassPointAward = onCall(withCallerDistrict("reverseClassPointAward", async (request) => {
  const teacherUid = await requireTeacher(request);
  const teacherEmail = callerEmail(request);
  if (!teacherEmail) {
    throw new HttpsError(
      "permission-denied",
      "Sign in with a verified school email to reverse a Class Points award.",
    );
  }

  const points = await classPoints();
  let input;
  try {
    input = points.validateReversalInput(request.data);
  } catch (error) {
    throw translateClassPointsError(error);
  }
  const { transactionId, reason, requestId } = input;

  const db = getFirestore();
  const originalRef = db.collection(CLASS_POINT_TRANSACTIONS_COLLECTION).doc(transactionId);
  const reversalRef = db
    .collection(CLASS_POINT_TRANSACTIONS_COLLECTION)
    .doc(points.reversalTransactionId(transactionId));
  const nowIso = new Date().toISOString();
  const isRootAdmin = authLib.isRootAdminEmail(teacherEmail);
  const stamp = await districtStampFor(request.auth);

  return db.runTransaction(async (transaction) => {
    const originalSnap = await transaction.get(originalRef);
    if (!originalSnap.exists) throw new HttpsError("not-found", "That Class Points award was not found.");
    const originalData = { id: originalSnap.id, ...originalSnap.data() };

    const { classRecord, studentRecord } = await loadClassPointsActors(
      transaction,
      db,
      { classId: String(originalData.classId || ""), studentId: String(originalData.studentId || "") },
    );
    const accountRef = db
      .collection(CLASS_POINT_ACCOUNTS_COLLECTION)
      .doc(points.accountId(originalData.studentId, originalData.classId));
    const [reversalSnap, accountSnap] = await Promise.all([
      transaction.get(reversalRef),
      transaction.get(accountRef),
    ]);

    // Authorization is checked BEFORE any branch that could return data --
    // including the idempotent-replay branch below -- for the same reason as
    // in awardClassPoints: this callable runs on the Admin SDK, so nothing
    // else stands between an unauthorized caller and this transaction's
    // account/history payload.
    const decision = points.authorizeClassPointsActor({
      isRootAdmin, teacherEmail, classRecord, studentRecord, requestedClassId: originalData.classId,
    });
    if (!decision.authorized) throw new HttpsError(decision.reason, decision.message);

    // A reversal may only target a live, un-reversed teacher award -- never a
    // reversal, and never a future rewardRedemption/liveChallengeAchievement
    // transaction, which must not inherit teacher-award reversal semantics by
    // accident.
    if (!points.isReversibleAward(originalData)) {
      throw new HttpsError("failed-precondition", "Only a teacher award can be reversed.");
    }

    if (reversalSnap.exists) {
      const existing = reversalSnap.data();
      if (existing.requestId === requestId) {
        return {
          transactionId: reversalRef.id,
          account: accountSnap.exists ? accountSnap.data() : null,
          transaction: existing,
          replay: true,
        };
      }
      throw new HttpsError("failed-precondition", "This award has already been reversed.");
    }

    if (!accountSnap.exists) {
      throw new HttpsError("failed-precondition", "There is no Class Points account to reverse against.");
    }

    const authorization = points.classPointsAuthorizationContext({
      classRecord, existingRecord: accountSnap.data(), studentRecord,
    });
    const reversalData = points.buildReversalTransaction({
      original: originalData,
      reason,
      requestId,
      issuedByUid: teacherUid,
      issuedByEmail: teacherEmail,
      originTeacherEmail: authorization.originTeacherEmail,
      authorizedTeacherEmails: authorization.authorizedTeacherEmails,
      at: nowIso,
    });

    let nextAccount;
    try {
      nextAccount = points.applyTransaction(accountSnap.data(), reversalData);
    } catch (error) {
      throw translateClassPointsError(error);
    }
    nextAccount = {
      ...nextAccount,
      originTeacherEmail: authorization.originTeacherEmail,
      authorizedTeacherEmails: authorization.authorizedTeacherEmails,
    };

    transaction.set(reversalRef, stamp(reversalRef, reversalData, { stored: reversalSnap }));
    transaction.set(accountRef, stamp(accountRef, nextAccount, { stored: accountSnap }));

    return {
      transactionId: reversalRef.id,
      account: nextAccount,
      transaction: reversalData,
      replay: false,
    };
  });
}));

/**
 * Redeem a Practice Pass: spend 100 Class Points to excuse the Practice
 * section of one eligible assignment for the calling student. This is a
 * waiver, never academic credit -- see functions/shared/classPointRewards.mjs
 * for the full eligibility algorithm and the ledger/redemption shapes this
 * writes.
 *
 * IDEMPOTENCY IS THE DOCUMENT ID, NOT A CLIENT REQUESTID. The redemption id is
 * a deterministic function of (studentId, classId, assignmentId, rewardCode),
 * so a double click, a callable timeout, or a browser retry after an
 * uncertain response all resolve to the SAME document: this transaction reads
 * it first and, if it already exists, returns that original result instead of
 * spending another 100 points. That is also the entire "one Practice Pass per
 * assignment" rule -- a second real attempt is not a new document, it is a
 * write to one that is already there.
 *
 * Every fact this callable trusts is re-read here, from the verified token and
 * from Firestore, never from the browser: studentId and classId come from the
 * caller's custom claims and their own grade record, the assignment is read
 * fresh, and Practice's current-content indices come from
 * runtimeIncludedQuestionIndicesForSection -- the SAME projection the
 * classwork/DOL denominators already use server-side.
 */
/*
 * What one use, or one check, of a Practice Pass hands the store
 * (rewardActionStore.mjs redeemPracticePass). The two callables below differ
 * only in `check`: a check decides by the same rules, from the same reads,
 * and writes nothing. `studentId` is the caller's, from the verified token.
 */
async function practicePassStoreInput(request, studentId, { check }) {
  const rewards = await classPointRewards();
  let input;
  try {
    input = rewards.validateRedeemPracticePassInput(request.data);
  } catch (error) {
    if (error?.name === "PracticePassInputError") {
      throw new HttpsError("invalid-argument", error.message);
    }
    throw error;
  }
  // Paying with a pass the student holds is the default whenever the caller
  // says so; a call that names no payment keeps the original meaning (spend
  // 100 Class Points), so a browser still running the previous build works.
  const payWith = request.data?.payWith === rewards.PRACTICE_PASS_PAYMENT.PASS
    ? rewards.PRACTICE_PASS_PAYMENT.PASS
    : rewards.PRACTICE_PASS_PAYMENT.CLASS_POINTS;
  return {
    studentId,
    assignmentId: input.assignmentId,
    payWith,
    preferredGrantId: String(request.data?.grantId || "").trim() || null,
    actor: { uid: request.auth.uid, email: callerEmail(request) },
    check: check === true,
    // Every fact the eligibility rule needs that only this file can compute,
    // from the assignment the transaction itself just read.
    assess: ({ assignment, classId }) => ({
      assignedToClass: studentMatchesAssignmentAudience({ assignment, classId }),
      isTestCycleAssignment: secureAssignmentMode(assignment) || assignment.secure === true,
      practiceIndices: runtimeIncludedQuestionIndicesForSection(assignment, "practice"),
    }),
    // The student's MathMaster grade on the assignment as it is, and with
    // Practice excused: the server's own grade (functionsCommon.js), from
    // the record the transaction read. Asked only for closed work whose
    // Practice has a score; a pass that would lower the grade is refused.
    gradeEffect: async ({ assignment, gradeData, practiceIndices }) => ({
      before: await serverAssignmentTrackerGrade({ assignment, gradeData }),
      after: await serverAssignmentTrackerGrade({ assignment, gradeData, practiceWaived: practiceIndices }),
    }),
  };
}

exports.redeemPracticePass = onCall(withCallerDistrict("redeemPracticePass", async (request) => {
  const { studentId } = requireStudent(request);
  const input = await practicePassStoreInput(request, studentId, { check: false });
  const store = await rewardActionStore();
  try {
    return await store.redeemPracticePass(getFirestore(), input);
  } catch (error) {
    throw translateRewardActionError(error);
  }
}));

/**
 * "Can I use a Practice Pass here, and what will it do?" The wallet asks this
 * before the student confirms. It answers `{ outcome: 'check', eligible, code,
 * message, teams: { effect, counts, sentence } }` by the rules a use is held
 * to, about the caller's own class and record only, and writes nothing. Its
 * own callable, so a browser that asks an older server gets "not found" and
 * never a use.
 */
exports.checkPracticePassUse = onCall(withCallerDistrict("checkPracticePassUse", async (request) => {
  const { studentId } = requireStudent(request);
  const input = await practicePassStoreInput(request, studentId, { check: true });
  const store = await rewardActionStore();
  try {
    return await store.redeemPracticePass(getFirestore(), input);
  } catch (error) {
    throw translateRewardActionError(error);
  }
}));

// ---------------------------------------------------------------------------
// Reward actions a teacher takes on one student's rewards. Each is one
// transaction in functions/shared/rewardActionStore.mjs, authorized from the
// class record (authorizeClassPointsActor) before anything is read back.
// ---------------------------------------------------------------------------

const { sharedSettingsBound } = require("./lib/sharedSettings");
let rewardActionStoreModule = null;
async function rewardActionStore() {
  if (!rewardActionStoreModule) {
    // It reads the shared settings through the shared module directly: bound to the server first (settings move, step 3).
    await sharedSettingsBound();
    rewardActionStoreModule = await import("./shared/rewardActionStore.mjs");
  }
  return rewardActionStoreModule;
}

const REWARD_ACTION_HTTPS_CODES = new Set([
  "invalid-argument", "failed-precondition", "permission-denied", "not-found", "already-exists",
]);

function translateRewardActionError(error) {
  if (error?.name === "RewardActionError") {
    const code = REWARD_ACTION_HTTPS_CODES.has(error.code) ? error.code : "failed-precondition";
    return new HttpsError(code, error.message, error.detail || undefined);
  }
  return translateClassPointsError(error);
}

async function rewardTeacher(request) {
  const uid = await requireTeacher(request);
  const email = callerEmail(request);
  if (!email) throw new HttpsError("permission-denied", "Sign in with a verified school email to manage rewards.");
  return { uid, email, isRootAdmin: authLib.isRootAdminEmail(email) };
}

/** A teacher gives one student a Practice Pass or a badge. */
exports.awardRewardGrant = onCall(withCallerDistrict("awardRewardGrant", async (request) => {
  const teacher = await rewardTeacher(request);
  const data = request.data || {};
  const store = await rewardActionStore();
  try {
    return await store.awardRewardGrant(getFirestore(), {
      studentId: data.studentId,
      classId: data.classId,
      rewardCode: data.rewardCode,
      label: data.label,
      note: data.note,
      expiresInDays: data.expiresInDays ?? null,
      requestId: data.requestId,
      teacher,
    });
  } catch (error) {
    throw translateRewardActionError(error);
  }
}));

/** A teacher takes back an unused reward, with a reason the student sees. */
exports.revokeRewardGrant = onCall(withCallerDistrict("revokeRewardGrant", async (request) => {
  const teacher = await rewardTeacher(request);
  const store = await rewardActionStore();
  try {
    return await store.revokeRewardGrant(getFirestore(), {
      grantId: request.data?.grantId,
      reason: request.data?.reason,
      teacher,
    });
  } catch (error) {
    throw translateRewardActionError(error);
  }
}));

/** A teacher undoes a Practice Pass use: Practice is required again and the pass or points come back. */
exports.undoPracticePassRedemption = onCall(withCallerDistrict("undoPracticePassRedemption", async (request) => {
  const teacher = await rewardTeacher(request);
  const store = await rewardActionStore();
  try {
    return await store.undoPracticePassRedemption(getFirestore(), {
      redemptionId: request.data?.redemptionId,
      reason: request.data?.reason,
      teacher,
    });
  } catch (error) {
    throw translateRewardActionError(error);
  }
}));

// ---------------------------------------------------------------------------
// THE LATE PASS (docs/plans/2026-12-04-late-pass.md, phase 2): a student
// reopens one closed assignment for 24 hours. The rules are
// functions/shared/latePass.mjs and the transaction functions/shared/
// latePassStore.mjs; this file supplies the facts only the functions runtime
// can compute from the assignment the transaction itself read.
// ---------------------------------------------------------------------------

let latePassStoreModule = null;
async function latePassStore() {
  if (!latePassStoreModule) {
    // It reads the shared settings through the shared module directly: bound to the server first (settings move, step 3).
    await sharedSettingsBound();
    latePassStoreModule = await import("./shared/latePassStore.mjs");
  }
  return latePassStoreModule;
}

function translateLatePassError(error) {
  if (error?.name === "LatePassError") {
    const code = REWARD_ACTION_HTTPS_CODES.has(error.code) ? error.code : "failed-precondition";
    return new HttpsError(code, error.message, error.detail || undefined);
  }
  return translateRewardActionError(error);
}

// The facts are read the same way for the TEAMS card's "Use a Late Pass"
// step (functions/lib/latePassFacts.js), so the step and the confirm step agree.
const latePassFactsLib = require("./lib/latePassFacts");
const latePassFacts = () => latePassFactsLib.createLatePassAssessor({
  studentMatchesAssignmentAudience, secureAssignmentMode, runtimeIncludedQuestionIndicesForSection, runtimeQuestionsFromAssignment,
});
const readOpenLatePassReview = async (db) => latePassFactsLib.createOpenReviewReader(db);

async function runLatePass(request, { check }) {
  const { studentId } = requireStudent(request);
  const assignmentId = String(request.data?.assignmentId || "").trim().slice(0, 200);
  if (!assignmentId) throw new HttpsError("invalid-argument", "Choose an assignment.");
  const db = getFirestore();
  const store = await latePassStore();
  try {
    return await store.spendLatePass(db, {
      studentId,
      assignmentId,
      check,
      assess: await latePassFacts(),
      readOpenReview: await readOpenLatePassReview(db),
    });
  } catch (error) {
    throw translateLatePassError(error);
  }
}

/**
 * What a Late Pass would do on one assignment, for the confirm step. Writes
 * nothing. With it, for the closed assignment's own screen: how many late
 * answers wait for the teacher (`lateAnswersWaiting`, only when some do), so
 * that screen can ask before it shows answers. If they cannot be read, the
 * pass's answer stands alone.
 */
async function checkLatePass(request) {
  const { studentId } = requireStudent(request);
  const [answer, lateAnswersWaiting] = await Promise.all([
    runLatePass(request, { check: true }),
    require("./lib/reviewMyWork").lateAnswersBeforePractice({
      db: getFirestore(), studentId, assignmentId: String(request.data?.assignmentId || "").trim().slice(0, 200),
    }).catch((error) => {
      console.warn("checkLatePassUse: the late answers that wait could not be counted", { code: error?.code || error?.name || "unknown" });
      return 0;
    }),
  ]);
  return lateAnswersWaiting > 0 ? { ...answer, lateAnswersWaiting } : answer;
}
exports.checkLatePassUse = onCall(withCallerDistrict("checkLatePassUse", checkLatePass));

/** A student uses a Late Pass: one transaction spends the pass and opens the 24 hours. */
exports.useLatePass = onCall(withCallerDistrict("useLatePass", (request) => runLatePass(request, { check: false })));

/**
 * A student ends their own Late Pass early (LP2, owner 2026-12-18, "Build
 * finishLatePass"): what they finished counts, Classwork and Practice close
 * again, the pass is not given back. Behind LATE_PASS_FINISH (latePass.mjs),
 * off as shipped: off, it refuses before it reads anything. The student comes
 * from the verified token, never from the request. After the commit, the
 * student's Google Classroom grade is queued to return now
 * (lib/latePassFinishReturn.js).
 */
exports.finishLatePass = onCall(withCallerDistrict("finishLatePass", async (request) => {
  const { runFinishLatePass } = require("./lib/latePassFinishReturn");
  return runFinishLatePass(request, {
    store: await latePassStore(),
    db: getFirestore,
    requireStudent,
    HttpsError,
    translateError: translateLatePassError,
  });
}));

/** A teacher undoes a Late Pass use: the pass comes back; work done in the window stands. */
exports.undoLatePassUse = onCall(withCallerDistrict("undoLatePassUse", async (request) => {
  const teacher = await rewardTeacher(request);
  const store = await latePassStore();
  try {
    return await store.undoLatePassUse(getFirestore(), {
      useId: request.data?.useId,
      reason: request.data?.reason,
      teacher,
    });
  } catch (error) {
    throw translateLatePassError(error);
  }
}));

/**
 * A teacher allows a Late Pass on one assignment for one student although the
 * student opened its solutions (owner, 2026-12-09). The class's teacher of
 * record or the root administrator, checked in the store's transaction; it
 * lifts only that lock and is recorded (who, when). The student still spends
 * their own pass: nothing is reopened here.
 */
exports.allowLatePassAfterSolutions = onCall(withCallerDistrict("allowLatePassAfterSolutions", async (request) => {
  const teacher = await rewardTeacher(request);
  const data = request.data || {};
  const store = await latePassStore();
  try {
    return await store.allowLatePassAfterSolutions(getFirestore(), {
      studentId: data.studentId,
      classId: data.classId,
      assignmentId: data.assignmentId,
      teacher,
    });
  } catch (error) {
    throw translateLatePassError(error);
  }
}));

/**
 * A teacher saves the class's Late Pass settings (plan phase 4, Q8): on or
 * off, how many open at once, how many a week. The class's teacher of record
 * only, checked in the store. Not sold for Class Points (owner, 2026-12-04).
 */
exports.setLatePassClassPolicy = onCall(withCallerDistrict("setLatePassClassPolicy", async (request) => {
  const teacher = await rewardTeacher(request);
  const data = request.data || {};
  const store = await latePassStore();
  try {
    return await store.setLatePassClassPolicy(getFirestore(), {
      classId: data.classId,
      enabled: data.enabled,
      openAtOnce: data.openAtOnce,
      perWeek: data.perWeek,
      // LP1 (owner 2026-12-18): uses on one assignment, 1 or 2. Left out: the stored value is kept.
      ...(Object.prototype.hasOwnProperty.call(data, "perAssignment") ? { perAssignment: data.perAssignment } : {}),
      // What a pass does, its hours and its sections (latePassChoices.mjs): kept when left out.
      choices: Object.fromEntries(["does", "hours", "opens"].filter((key) => Object.prototype.hasOwnProperty.call(data, key)).map((key) => [key, data[key]])),
      pricePoints: data.pricePoints ?? null,
      teacher,
    });
  } catch (error) {
    throw translateLatePassError(error);
  }
}));

/** The gradebook's class line: Late Passes used this marking period, and how many were finished in time. */
exports.getLatePassClassSummary = onCall(withCallerDistrict("getLatePassClassSummary", async (request) => {
  const teacher = await rewardTeacher(request);
  const store = await latePassStore();
  try {
    return await store.loadLatePassClassSummary(getFirestore(), { classId: request.data?.classId, teacher });
  } catch (error) {
    throw translateLatePassError(error);
  }
}));

/**
 * Everything a teacher needs to understand ONE student's rewards in one class,
 * in one authorized, one-time read (rewardActionStore.mjs
 * loadStudentRewardsForTeacher): what they hold, what they used and on what,
 * what was taken back, their recent Class Points, and — for the last few Live
 * Challenges — why each reward rule did or did not pay out and whether the
 * reward arrived. No listener: Refresh re-reads.
 */
// GROWTH, EFFORT AND MASTERY REWARDS: the signed-in student's own records are
// re-derived server-side and each award is delivered exactly once
// (functions/lib/growthRewards.js, functions/shared/growthRewardRules.mjs).
exports.syncStudentGrowthRewards = onCall(withCallerDistrict("syncStudentGrowthRewards", (request) => require("./lib/growthRewards").syncStudentGrowthRewardsHandler(request)));

// CLASS REWARDS: a teacher's non-academic redeemables, bought with Class Points
// (functions/lib/classRewardStore.js, functions/shared/classRewardCatalog.mjs).
exports.saveClassRewardCatalog = onCall(withCallerDistrict("saveClassRewardCatalog", (request) => require("./lib/classRewardStore").saveClassRewardCatalogHandler(request)));
exports.redeemClassReward = onCall(withCallerDistrict("redeemClassReward", (request) => require("./lib/classRewardStore").redeemClassRewardHandler(request)));
exports.resolveClassRewardRequest = onCall(withCallerDistrict("resolveClassRewardRequest", (request) => require("./lib/classRewardStore").resolveClassRewardRequestHandler(request)));

exports.getStudentRewards = onCall(withCallerDistrict("getStudentRewards", async (request) => {
  const teacher = await rewardTeacher(request);
  const store = await rewardActionStore();
  try {
    return await store.loadStudentRewardsForTeacher(getFirestore(), {
      studentId: request.data?.studentId,
      classId: request.data?.classId,
      teacher,
    });
  } catch (error) {
    throw translateRewardActionError(error);
  }
}));
