"use strict";

/**
 * THE RESTROOM PASS'S FUNCTIONS (docs/plans/2026-12-16-restroom-pass-district-design.md, section 9; approved by
 * the owner on 2026-12-17; build step 2: functions 1 to 10 of the thirteen). The database work is in
 * functions/lib/restroomPassStore.js and the rules in functions/shared/restroomPass.mjs.
 *
 *   restroomPassState             student or teacher: whether the pass is on, and the screen's state (reads only)
 *   requestRestroomPass           student: ask to go, get in line, or take an Emergency pass
 *   leaveRestroomPassLine         student: leave the line (works with the pass off: it only closes)
 *   markRestroomPassBack          student: "I'm back" (works with the pass off: it only closes)
 *   listMyRestroomPasses          student: their own passes this school year
 *   decideRestroomPass            teacher: Approve, Not now, Back, Clear, Clear and approve next, Not back yet,
 *                                 Give a pass (Back, Clear and Not back yet work with the pass off)
 *   saveRestroomPassClassPolicy   teacher: one class's settings, within the district's bounds
 *   setRestroomPassStudentStatus  teacher: "no limits apply" (set, confirm, remove), or remove a mistaken pass
 *   listClassRestroomPasses       teacher: the passes taken under them, or of a class shared with them
 *   tidyRestroomPasses            nightly, for every district the server knows, the pass on or off
 *
 * EVERY CALLABLE, IN THIS ORDER (the district project's D6): who is calling (the verified token's role); then the
 * district's `restroomPass` switch, refused before anything is read (functions/shared/districtFeatureGate.mjs),
 * except for a closing action; then the store, which reads the caller's own records and refuses anything that
 * starts something unless the pass is available (the switch, stamping and a known district) and the request's,
 * the class's and the student's districts are one (design 4.1). Each runs under the request wrapper.
 */

const { getFirestore } = require("firebase-admin/firestore");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const logger = require("firebase-functions/logger");
const { withCallerDistrict, withEachDistrict } = require("./lib/districtRequest");
const { callerEmail, requireDistrictFeature, requireTeacher } = require("./functionsCommon");
const store = require("./lib/restroomPassStore");

/** A store's refusal, answered as a callable answers. Anything else is thrown as it is. */
async function answered(run) {
  try {
    return await run();
  } catch (error) {
    if (error instanceof store.RestroomPassRefusal) throw new HttpsError(error.code, error.message, error.details);
    throw error;
  }
}

/** A signed-in student, from the verified token. */
function requirePassStudent(request) {
  if (!request.auth) throw new HttpsError("unauthenticated", "Sign in to use the restroom pass.");
  const token = request.auth.token || {};
  if (token.role !== "student" || !token.studentId) throw new HttpsError("permission-denied", "The restroom pass button is for signed-in students.");
  return String(token.studentId);
}

/** A signed-in teacher with a verified email, from the token. */
async function requirePassTeacher(request) {
  await requireTeacher(request);
  const email = callerEmail(request);
  if (!email) throw new HttpsError("permission-denied", "A verified teacher email is required.");
  return email;
}

const data = (request) => (request.data && typeof request.data === "object" ? request.data : {});

exports.restroomPassState = onCall(withCallerDistrict("restroomPassState", async (request) => {
  if (!request.auth) throw new HttpsError("unauthenticated", "Sign in to use the restroom pass.");
  const role = request.auth.token?.role;
  if (role !== "student" && role !== "teacher") throw new HttpsError("permission-denied", "The restroom pass is for signed-in students and teachers.");
  const studentId = role === "student" ? requirePassStudent(request) : null;
  const teacherEmail = role === "teacher" ? await requirePassTeacher(request) : null;
  await requireDistrictFeature("restroomPass", request.auth);
  const db = getFirestore();
  return answered(() => (studentId
    ? store.studentState(db, { auth: request.auth, studentId })
    : store.teacherState(db, { auth: request.auth, teacherEmail })));
}));

exports.requestRestroomPass = onCall(withCallerDistrict("requestRestroomPass", async (request) => {
  const studentId = requirePassStudent(request);
  await requireDistrictFeature("restroomPass", request.auth);
  const { kind = "regular", tier = null } = data(request);
  return answered(() => store.requestPass(getFirestore(), { auth: request.auth, studentId, kind, tier }));
}));

// Closing only: works with the pass off, so a student is never left "in line" or "out" (design 4.1, F9).
exports.leaveRestroomPassLine = onCall(withCallerDistrict("leaveRestroomPassLine", async (request) => {
  const studentId = requirePassStudent(request);
  return answered(() => store.leaveLine(getFirestore(), { studentId, requestId: data(request).requestId }));
}));

// Closing only, as above.
exports.markRestroomPassBack = onCall(withCallerDistrict("markRestroomPassBack", async (request) => {
  const studentId = requirePassStudent(request);
  return answered(() => store.markBack(getFirestore(), { studentId, requestId: data(request).requestId }));
}));

exports.listMyRestroomPasses = onCall(withCallerDistrict("listMyRestroomPasses", async (request) => {
  const studentId = requirePassStudent(request);
  await requireDistrictFeature("restroomPass", request.auth);
  return answered(async () => ({ passes: await store.myPasses(getFirestore(), { auth: request.auth, studentId }) }));
}));

exports.decideRestroomPass = onCall(withCallerDistrict("decideRestroomPass", async (request) => {
  const teacherEmail = await requirePassTeacher(request);
  const { action, classId, requestId = null, studentId = null, approveOverMax = false, countToLimit = false } = data(request);
  // A closing action works with the pass off (design 4.1, F9); everything else is behind the switch.
  if (!store.CLOSING_ACTIONS.includes(action)) await requireDistrictFeature("restroomPass", request.auth);
  return answered(() => store.decide(getFirestore(), {
    auth: request.auth, teacherEmail, action, classId, requestId, studentId, approveOverMax: approveOverMax === true, countToLimit: countToLimit === true,
  }));
}));

exports.saveRestroomPassClassPolicy = onCall(withCallerDistrict("saveRestroomPassClassPolicy", async (request) => {
  const teacherEmail = await requirePassTeacher(request);
  await requireDistrictFeature("restroomPass", request.auth);
  const { classId, policy } = data(request);
  return answered(() => store.saveClassPolicy(getFirestore(), { auth: request.auth, teacherEmail, classId, policy: policy && typeof policy === "object" ? policy : {} }));
}));

exports.setRestroomPassStudentStatus = onCall(withCallerDistrict("setRestroomPassStudentStatus", async (request) => {
  const teacherEmail = await requirePassTeacher(request);
  await requireDistrictFeature("restroomPass", request.auth);
  const { classId, studentId, action, requestId = null } = data(request);
  return answered(() => store.setStudentStatus(getFirestore(), { auth: request.auth, teacherEmail, classId, studentId, action, requestId }));
}));

exports.listClassRestroomPasses = onCall(withCallerDistrict("listClassRestroomPasses", async (request) => {
  const teacherEmail = await requirePassTeacher(request);
  await requireDistrictFeature("restroomPass", request.auth);
  return answered(() => store.classPasses(getFirestore(), { auth: request.auth, teacherEmail, classId: data(request).classId }));
}));

// Nightly, for every district the scheduled jobs run for (the request wrapper's own list: with records known, every
// active district; as shipped, the current one), whether or not the pass is on in it: closing leftovers, ending
// shares, checking marks, and deleting by the district's retention setting (design 8.2, the audit's F4 and S5).
exports.tidyRestroomPasses = onSchedule({
  schedule: "41 2 * * *",
  timeZone: "America/Chicago",
  timeoutSeconds: 540,
  memory: "512MiB",
  invoker: "private",
}, withEachDistrict("tidyRestroomPasses", undefined, async () => {
  const report = await store.tidyThisDistrictsPass(getFirestore());
  logger.info("tidyRestroomPasses", report);
  return report;
}));
