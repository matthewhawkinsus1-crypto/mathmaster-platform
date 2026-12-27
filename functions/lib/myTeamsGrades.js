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
 *   S        the class's TEAMS report cards ("the long game", 2026-12-05),
 *            read with the copies and kept with them for the minute.
 * requestMyTeamsSend reads the same, then one read and ONE write of the class.
 * The "Use a Late Pass" step and "With your passes" read more only when a
 * closed lesson could take a pass: functions/lib/latePassSteps.js lists it.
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
  if (!assignment) return { retest: null, recovery: { warmup: null, dol: null }, latePassOnMakeup: false };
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
    // The teacher chose "Yes, even as a make-up" on this assignment
    // (latePass.mjs latePassAssignmentAllowed): read for a closed make-up, so
    // the card can say a Late Pass may reopen it (myTeamsGrades.mjs).
    latePassOnMakeup: assignment.rewardPolicy?.latePassEligible === true,
  };
}

/**
 * What a class's students share: its TEAMS gradebook copies, its published
 * lessons and its name. Read once and kept for a minute, whoever asks first
 * (a student's own card, or the teacher's class outlook).
 */
function loadTeamsClassShared({ db, classId, classRef, sectionRefs, now, cache, modules, copyDoc, reportCardDoc = null }) {
  const { server } = modules;
  return cached(cache.classes, `${classId}\n${sectionRefs.join("\n")}`, CLASS_CACHE_MS, now, async () => {
    const [copySnapshots, targetDocs, classRecord, reportCards] = await Promise.all([
      db.getAll(...sectionRefs.map((sectionRef) => copyDoc(classRef, classId, sectionRef))),
      db.collection("teamsSyncTargets").where("classId", "==", classId).get(),
      db.collection("classes").doc(classId).get(),
      loadTeamsReportCards({ db, classId, classRef, sectionRefs, modules, reportCardDoc }),
    ]);
    const classData = classRecord.exists ? classRecord.data() || {} : {};
    return {
      className: text(classData.name) || text(classData.period) || "",
      copies: copySnapshots.map((entry, index) => ({
        sectionRef: sectionRefs[index],
        copy: entry.exists ? server.parseTeamsGradebookCopy(entry.data()?.copy) : null,
      })),
      targets: targetDocs.docs.map((entry) => entry.data()?.target).filter(Boolean),
      reportCards,
    };
  });
}

/** The class's TEAMS report-card copies, [{ sectionRef, copy }]; none without the long game's modules. */
async function loadTeamsReportCards({ db, classId, classRef, sectionRefs, modules, reportCardDoc }) {
  if (!reportCardDoc || !modules.reportCard || !sectionRefs.length) return [];
  const snapshots = await db.getAll(...sectionRefs.map((sectionRef) => reportCardDoc(classRef, classId, sectionRef)));
  return snapshots.map((entry, index) => ({
    sectionRef: sectionRefs[index],
    copy: entry.exists ? modules.reportCard.parseTeamsReportCardCopy(entry.data()?.copy) : null,
  }));
}

/**
 * THE LONG GAME for one student's answer (plan 2026-12-05): their own row of
 * the report card, by the district ID their own load found, and their own
 * card's open marking period and projected average. Never another row.
 */
function longGameFor({ modules, answer, sis, reportCards = [], classState = {} }) {
  if (!modules.longGame || !modules.reportCard || !answer) return null;
  const found = modules.reportCard.reportCardRowFor(reportCards, sis);
  return modules.longGame.buildLongGame({
    row: found ? found.row : null,
    currentMp: answer.markingPeriod,
    current: { projected: answer.projected?.shown === true ? answer.projected.value : null, average: typeof answer.average === "number" ? answer.average : null },
    asOf: found ? found.asOf : "",
    noticesOn: classState.longGameNotices !== false,
  });
}

/** Each assignment's Recovery and retest caps, read once and kept for five minutes. */
async function loadTeamsCaps({ db, assignmentIds, classId = null, now, cache, modules }) {
  const caps = {};
  // A class's own Recovery rules, on the lesson since it was given (classRules.mjs).
  const { withClassRules } = await import("../shared/classRulesOnLesson.mjs");
  await Promise.all(assignmentIds.map(async (assignmentId) => {
    caps[assignmentId] = await cached(cache.caps, `${classId || ""}/${assignmentId}`, CAPS_CACHE_MS, now, async () => {
      const assignment = await db.collection("assignments").doc(assignmentId).get();
      return capsOfAssignment(assignment.exists ? withClassRules(assignment.data() || {}, classId) : null, modules);
    });
  }));
  return caps;
}

/**
 * One student's plan (planMyTeamsGrades) with everything it needs read:
 * `{ nothing }` or `{ classId, classRef, classState, finish }`.
 *
 * `onlyInClassId` (the teacher's "View as student"): the student's record
 * must be in that class, or the answer is `{ notInClass: true }` before
 * anything else about the student is read or said.
 */
async function loadMyTeamsPlan({ db, studentId, now, cache, modules, copyDoc, reportCardDoc = null, onlyInClassId = "" }) {
  const { model, districtIds } = modules;
  const id = text(studentId);
  const snapshot = await db.collection("grades").doc(id).get();
  if (text(onlyInClassId) && (!snapshot.exists || text(snapshot.data()?.classId) !== text(onlyInClassId))) return { notInClass: true };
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
  const shared = await loadTeamsClassShared({ db, classId, classRef, sectionRefs, now, cache, modules, copyDoc, reportCardDoc });

  const plan = model.planMyTeamsGrades({
    student: { studentId: id, sisStudentId: sis, createdAt: record.createdAt },
    classId, className: shared.className, classState, copies: shared.copies, targets: shared.targets, now,
  });
  if (plan.nothing) return { nothing: plan.nothing };

  const caps = await loadTeamsCaps({ db, assignmentIds: plan.capAssignmentIds, classId, now, cache, modules });
  return {
    classId, classRef, studentId: id, targetKeyOf: plan.targetKeyOf, finish: (options) => plan.finish(caps, options),
    // Read already: handed to the Late Pass step so it reads neither again.
    gradeData: record, classState,
    longGame: (answer) => longGameFor({ modules, answer, sis, reportCards: shared.reportCards, classState }),
  };
}

/** getMyTeamsGrades: `{ classes: [...] }`, or `{ classes: [], reason }`. */
async function getMyTeamsGrades({ db, studentId, data = {}, now = Date.now(), cache, modules, copyDoc, reportCardDoc = null, onlyInClassId = "", latePassSteps = null }) {
  const plan = await loadMyTeamsPlan({ db, studentId, now, cache, modules, copyDoc, reportCardDoc, onlyInClassId });
  if (plan.notInClass) return { notInClass: true };
  if (plan.nothing) return { classes: [], reason: plan.nothing };
  // A what-if is for the student's own class or it is not one.
  const whatIf = data?.whatIf && typeof data.whatIf === "object" && text(data.whatIf.classId) === plan.classId ? data.whatIf : null;
  const scores = whatIf && whatIf.scores && typeof whatIf.scores === "object" && !Array.isArray(whatIf.scores) ? whatIf.scores : null;
  // `moves`: a score (0 to 100) for a piece of work, given to every grade it
  // moves. `sandbox`: any score on any grade, after the student's warning.
  const moves = whatIf && whatIf.moves && typeof whatIf.moves === "object" && !Array.isArray(whatIf.moves) ? whatIf.moves : null;
  // The long game rides on every answer below (a what-if, the plain card,
  // the card with Late Pass steps and "With your passes", and the card when
  // a step fails): the student page makes no extra call.
  if (whatIf) return withLongGame(plan.finish({ whatIfScores: scores || {}, whatIfMoves: moves || {}, sandbox: whatIf.sandbox === true }), plan.longGame);
  // THE LATE PASS STEP AND "WITH YOUR PASSES" (functions/lib/latePassSteps.js):
  // on the student's own card and the teacher's "View as student" of it
  // (`latePassSteps` is passed by getMyTeamsGrades and getStudentTeamsGrades,
  // so the teacher sees exactly what the student sees), never on a what-if.
  const { latePass: ranking, passes, ...answer } = plan.finish(latePassSteps ? { latePass: true } : {});
  if ((!ranking || !ranking.lessons.length) && !passes?.lessons?.length) return withLongGame(answer, plan.longGame);
  try {
    const withSteps = await latePassSteps.add({
      db, studentId: plan.studentId, classId: plan.classId, gradeData: plan.gradeData, classState: plan.classState,
      answer: answer.classes[0], ranking, passes, now, cache,
    });
    return withLongGame({ ...answer, classes: [withSteps] }, plan.longGame);
  } catch (error) {
    // A step is a suggestion: the card stands without it.
    latePassSteps.onError?.(error);
    return withLongGame(answer, plan.longGame);
  }
}

/** The answer with `longGame` on its one class (left as it was when there is none). */
function withLongGame(answer, longGame) {
  const [first, ...rest] = Array.isArray(answer?.classes) ? answer.classes : [];
  if (!first || typeof longGame !== "function") return answer;
  const game = longGame(first);
  return game ? { ...answer, classes: [{ ...first, longGame: game }, ...rest] } : answer;
}

/**
 * requestMyTeamsSend: `{ item }` as it stands after the request, or
 * `{ refused }`, a sentence the student can read. One write.
 */
async function requestMyTeamsSend({ db, studentId, data = {}, now = Date.now(), cache, modules, copyDoc, reportCardDoc: _reportCardDoc = null }) {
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

module.exports = { capsOfAssignment, createMyTeamsGradesCache, getMyTeamsGrades, loadTeamsCaps, loadTeamsClassShared, longGameFor, requestMyTeamsSend };
