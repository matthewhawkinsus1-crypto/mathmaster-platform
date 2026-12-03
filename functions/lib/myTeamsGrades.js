"use strict";

/**
 * A STUDENT'S OWN TEAMS GRADES: WHAT THE CALLABLES READ AND WRITE.
 *
 * getMyTeamsGrades and requestMyTeamsSend (gradingFunctions.js) check that a
 * student is signed in and hand this their account id from the sign-in token.
 * Nothing a browser sends chooses whose row is read: the way is always
 *
 *   the token's student  →  grades/{studentId}  →  its class and district ID
 *                        →  that class's own TEAMS gradebook copies
 *                        →  the one row under that district ID
 *
 * and the row is shown only when no other student's record answers to that
 * district ID (the rule the exports use, studentDistrictId.mjs). The rules are
 * in functions/shared/myTeamsGrades.mjs; this only loads and stores.
 *
 * READS, for one call (S linked TEAMS sections, T published lessons, V ways
 * the district ID can be written, which is 21 less its digits):
 *   1        grades/{studentId}
 *   1        teamsSyncClasses/{classId}
 *   V + 1    other holders of the district ID (a query that finds none is one read)
 *   S + T + 1  the class's copies, targets and name. Kept in memory for a
 *            minute, so a class opening the page together reads them once.
 *   A        an assignment's Recovery or retest rules, for a low grade with
 *            that make-up. Kept for five minutes.
 * requestMyTeamsSend reads the same, then one read and ONE write of the class
 * (and, when TEAMS already holds a number for the grade, one read of the
 * sync's ledger to see whose number it is).
 */

const text = (value) => String(value ?? "").trim();

const CLASS_CACHE_MS = 60 * 1000;
const CAPS_CACHE_MS = 5 * 60 * 1000;

/** A cache the callables share for the life of a function instance. */
function createMyTeamsGradesCache() {
  return { classes: new Map(), caps: new Map() };
}

const cached = async (map, key, ttl, now, load) => {
  const held = map.get(key);
  if (held && now - held.at < ttl) return held.value;
  const value = await load();
  map.set(key, { at: now, value });
  return value;
};

/** What an assignment's own rules let its make-ups record. Null: not offered. */
function capsOfAssignment(assignment, { recoveryPolicy, testCyclePolicy }) {
  if (!assignment) return { retest: null, recovery: { warmup: null, dol: null } };
  const cycle = testCyclePolicy.normalizeTestCyclePolicy(assignment.assessmentPolicy);
  const recovery = recoveryPolicy.normalizeRecoveryPolicy(assignment);
  const sectionCap = (section) => (recovery.enabled !== false && recovery[section]?.enabled !== false
    ? recoveryPolicy.recoveryCapFor(recovery, section)
    : null);
  return {
    retest: testCyclePolicy.isTestCycleAssignment(assignment)
      ? (cycle ? cycle.retest.maxRecordedGrade : testCyclePolicy.DEFAULT_MAX_RECORDED_RETEST_GRADE)
      : null,
    recovery: { warmup: sectionCap("warmup"), dol: sectionCap("dol") },
  };
}

/**
 * The signed-in student's plan (planMyTeamsGrades) with everything it needs
 * read: `{ nothing }` or `{ classId, classRef, classState, finish }`.
 */
async function loadMyTeamsPlan({ db, studentId, now, cache, modules, copyDoc }) {
  const { model, districtIds, server } = modules;
  const id = text(studentId);
  const snapshot = await db.collection("grades").doc(id).get();
  if (!snapshot.exists) return { nothing: model.NOTHING_TO_SHOW.NO_RECORD };
  const record = { id, ...snapshot.data() };
  // An account combined into another holds no district ID.
  if (districtIds.isMergedStudentRecord(record)) return { nothing: model.NOTHING_TO_SHOW.NO_RECORD };
  const sis = districtIds.effectiveDistrictStudentId(record);
  if (!districtIds.isValidDistrictStudentId(sis)) return { nothing: model.NOTHING_TO_SHOW.NO_DISTRICT_ID };
  const classId = text(record.classId);
  if (!classId) return { nothing: model.NOTHING_TO_SHOW.NO_CLASS };

  const classRef = db.collection("teamsSyncClasses").doc(classId);
  const variants = districtIds.districtStudentIdVariants(sis);
  const [classSnapshot, districtIdHolders, accountIdHolders] = await Promise.all([
    classRef.get(),
    db.collection("grades").where("sisStudentId", "in", variants).select("sisStudentId", "mergedInto").limit(10).get(),
    db.getAll(...variants.map((variant) => db.collection("grades").doc(variant)), { fieldMask: ["sisStudentId", "mergedInto"] }),
  ]);
  // Another record that answers to this number, as its stored district ID or
  // as a legacy all-digit account ID with none stored: neither student is
  // shown the row, because it cannot be said whose it is.
  const others = [
    ...districtIdHolders.docs.map((entry) => ({ id: entry.id, ...entry.data() })),
    ...accountIdHolders.filter((entry) => entry.exists).map((entry) => ({ id: entry.id, ...entry.data() }))
      .filter((holder) => districtIds.sameDistrictStudentId(districtIds.effectiveDistrictStudentId(holder), sis)),
  ].filter((holder) => holder.id !== id && !districtIds.isMergedStudentRecord(holder));
  if (others.length) return { nothing: model.NOTHING_TO_SHOW.SHARED_DISTRICT_ID };

  const classState = classSnapshot.exists ? classSnapshot.data() || {} : {};
  const sections = Array.isArray(classState.sections) ? classState.sections : [];
  if (!sections.length) return { nothing: model.NOTHING_TO_SHOW.NOT_LINKED };

  const sectionRefs = sections.map((entry) => text(entry?.sectionRef));
  const shared = await cached(cache.classes, `${classId}\n${sectionRefs.join("\n")}`, CLASS_CACHE_MS, now, async () => {
    const [copySnapshots, targetDocs, classRecord] = await Promise.all([
      db.getAll(...sectionRefs.map((sectionRef) => copyDoc(classRef, classId, sectionRef))),
      db.collection("teamsSyncTargets").where("classId", "==", classId).get(),
      db.collection("classes").doc(classId).get(),
    ]);
    const classData = classRecord.exists ? classRecord.data() || {} : {};
    return {
      className: text(classData.name) || text(classData.period) || "",
      copies: copySnapshots.map((entry, index) => ({
        sectionRef: sectionRefs[index],
        copy: entry.exists ? server.parseTeamsGradebookCopy(entry.data()?.copy) : null,
      })),
      targets: targetDocs.docs.map((entry) => entry.data()?.target).filter(Boolean),
    };
  });

  const plan = model.planMyTeamsGrades({
    student: { studentId: id, sisStudentId: sis, createdAt: record.createdAt },
    classId, className: shared.className, classState, copies: shared.copies, targets: shared.targets, now,
  });
  if (plan.nothing) return { nothing: plan.nothing };

  const caps = {};
  await Promise.all(plan.capAssignmentIds.map(async (assignmentId) => {
    caps[assignmentId] = await cached(cache.caps, assignmentId, CAPS_CACHE_MS, now, async () => {
      const assignment = await db.collection("assignments").doc(assignmentId).get();
      return capsOfAssignment(assignment.exists ? assignment.data() || {} : null, modules);
    });
  }));
  return { classId, classRef, studentId: id, targetKeyOf: plan.targetKeyOf, sendCheckOf: plan.sendCheckOf, finish: (options) => plan.finish(caps, options) };
}

/** getMyTeamsGrades: `{ classes: [...] }`, or `{ classes: [], reason }`. */
async function getMyTeamsGrades({ db, studentId, data = {}, now = Date.now(), cache, modules, copyDoc }) {
  const plan = await loadMyTeamsPlan({ db, studentId, now, cache, modules, copyDoc });
  if (plan.nothing) return { classes: [], reason: plan.nothing };
  // A what-if is for the student's own class or it is not one.
  const whatIf = data?.whatIf && typeof data.whatIf === "object" && text(data.whatIf.classId) === plan.classId ? data.whatIf : null;
  const scores = whatIf && whatIf.scores && typeof whatIf.scores === "object" && !Array.isArray(whatIf.scores) ? whatIf.scores : null;
  return plan.finish(whatIf ? { whatIfScores: scores || {} } : {});
}

/**
 * requestMyTeamsSend: `{ item }` as it stands after the request, or
 * `{ refused }`, a sentence the student can read. One write.
 */
async function requestMyTeamsSend({ db, studentId, data = {}, now = Date.now(), cache, modules, copyDoc, ledgerDoc }) {
  const { model, server } = modules;
  const plan = await loadMyTeamsPlan({ db, studentId, now, cache, modules, copyDoc });
  if (plan.nothing) return { refused: plan.nothing };
  if (text(data?.classId) !== plan.classId) return { refused: model.SEND_REASONS.NOT_FOUND };
  const key = text(data?.key);
  const item = plan.finish().classes[0].items.find((entry) => entry.key === key);
  if (!item) return { refused: model.SEND_REASONS.NOT_FOUND };
  // Asked for already: the same answer, and nothing is written.
  if (item.sendRequest.status === "requested") return { item };
  if (!item.sendRequest.canRequest) return { refused: item.sendRequest.reason || model.SEND_REASONS.NOTHING_TO_SEND };
  // The lesson is the one the server found behind the student's own item.
  const targetKey = plan.targetKeyOf(key);
  // TEAMS already holds a number there. If MathMaster did not write it, it is
  // the teacher's, and the sync keeps it: say so now, and record nothing.
  // (One read, only here: never while the grades are listed.)
  const check = plan.sendCheckOf(key);
  if (check) {
    const ledger = await ledgerDoc(db, plan.classId, check.ledgerKey).get();
    const entry = ledger.exists ? ledger.data()?.entry : null;
    if (!model.teamsCellIsMathMasters(entry, check.sisStudentId, check.teamsScore)) return { refused: model.SEND_REASONS.TEACHERS_GRADE };
  }
  const result = await db.runTransaction(async (transaction) => {
    const classState = (await transaction.get(plan.classRef)).data() || {};
    const applied = server.applyTeamsSendRequest(classState.sendRequests, { studentId: plan.studentId, targetKey }, plan.classId, now);
    if (applied.refused) return applied;
    if (applied.added) transaction.update(plan.classRef, { sendRequests: JSON.parse(JSON.stringify(applied.sendRequests)) });
    return applied;
  });
  if (result.refused) return { refused: result.refused };
  return { item: { ...item, sendRequest: { canRequest: false, status: "requested", requestedAt: result.entry.at, sentAt: null, reason: null } }, added: result.added === true };
}

module.exports = { capsOfAssignment, createMyTeamsGradesCache, getMyTeamsGrades, requestMyTeamsSend };
