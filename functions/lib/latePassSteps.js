"use strict";

/**
 * THE "USE A LATE PASS" STEP ON A STUDENT'S TEAMS CARD (Late Pass plan,
 * phase 5): what getMyTeamsGrades reads to offer one, and how it decides.
 *
 * functions/shared/myTeamsGrades.mjs ranks the closed lessons a pass could
 * raise (myTeamsLatePass.mjs: at least 1 point, 1 more than any free step on
 * the same grade, among the 3 biggest steps). Only for those few lessons, and
 * only when the student holds a pass, this reads what the use itself reads
 * and asks functions/shared/latePassStore.mjs decideLatePassUse, the function
 * checkLatePassUse and useLatePass run. So a step is offered exactly where the
 * confirm step would say yes, and it says the same window. It writes nothing,
 * and a step never spends: it opens the confirm dialog.
 *
 * It also works out "With your passes" (owner 2026-12-05): the second
 * "best" number, deciding through functions/shared/myTeamsPassFacts.mjs, the
 * same decision the teacher's Outlook makes. Both share the reads below.
 *
 * Steps shown: at most as many as uses the student can still start before
 * the passes end (latePass.mjs latePassUsesPossible), never more than
 * LATE_PASS_STEPS_MAX.
 *
 * READS, beyond the card's own (which already reads grades/{studentId} and
 * teamsSyncClasses/{classId}, and both are handed in). A query costs at least
 * 1 read, and 1 per document it returns:
 *   0        when no closed lesson could take a pass (most cards), or on a
 *            what-if (the caller does not ask)
 *   1+       the student's available passes, both kinds, in ONE query
 *            (rewardGrants, student + class + rewardCode in [latePass,
 *            practicePass] + available): 1 per pass held
 *   1        classPointAccounts/{student_class} (the balance), only when a
 *            lesson's Practice could take a Practice Pass
 *            No pass usable, none to buy: stop here.
 *   1+       the student's Late Pass uses (the query My Rewards makes when it opens)
 *   1+       the student's Practice Pass uses in the class, only when one
 *            could be used (the limit per marking period)
 *   3 a lesson, for the lessons checked: the Late Pass step's best
 *            LATE_PASS_LESSONS_CHECKED (3) and the pass plan's best
 *            PASS_LESSONS_CHECKED (4), the same lessons mostly: the
 *            student's override, Practice Pass and "opened the solutions"
 *            documents, in one getAll
 *   cached   the assignment (5 minutes) and the class's Late Pass policy,
 *            marking periods, class record and open integrity reviews (1
 *            minute), shared by every student of the instance, like the
 *            card's own class reads (functions/lib/myTeamsGrades.js)
 */

const { getSharedSetting, sharedSettingsBound } = require("./sharedSettings");
const text = (value) => String(value ?? "").trim();
const CLASS_FACTS_MS = 60 * 1000;
const ASSIGNMENT_MS = 5 * 60 * 1000;

let modulesPromise = null;
function stepModules() {
  if (!modulesPromise) {
    // The store reads the shared settings through the shared module directly: bound to the server first (settings move, step 3).
    modulesPromise = sharedSettingsBound().then(() => Promise.all([
      import("../shared/latePassStore.mjs"),
      import("../shared/latePass.mjs"),
      import("../shared/myTeamsLatePass.mjs"),
      import("../shared/rewardGrants.mjs"),
      import("../shared/classPointRewards.mjs"),
      import("../shared/studentAssignmentOverrides.mjs"),
      import("../shared/instructionalCalendar.mjs"),
      import("../shared/myTeamsPassFacts.mjs"),
      import("../shared/myTeamsGrades.mjs"),
      import("../shared/classPoints.mjs"),
      import("../shared/latePassChoices.mjs"),
    ]).then(([store, rules, steps, grants, practice, overrides, calendar, passFacts, card, points, choices]) => ({
      store, rules, steps, grants, practice, overrides, calendar, passFacts, card, points, choices,
    })));
  }
  return modulesPromise;
}

const cachedIn = async (cache, name, key, ttl, now, load) => {
  if (!cache[name]) cache[name] = new Map();
  const held = cache[name].get(key);
  if (held && now - held.at < ttl) return held.value;
  const value = await load();
  cache[name].set(key, { at: now, value });
  return value;
};

/** The class's Late Pass policy, marking periods, class record and open integrity reviews, kept a minute. */
const classPassFacts = (db, m, cid, { cache, now, readOpenReviews }) => cachedIn(cache, "latePassClass", cid, CLASS_FACTS_MS, now, async () => {
  const [policy, periods, classRecord, reviews] = await Promise.all([
    db.collection(m.store.LATE_PASS_POLICIES_COLLECTION).doc(cid).get(),
    getSharedSetting(db, "gradingPeriods"),
    db.collection("classes").doc(cid).get(),
    readOpenReviews(cid),
  ]);
  return {
    policy: policy.exists ? policy.data() : null,
    periods: periods.exists ? periods.data() : null,
    classRecord: classRecord.exists ? { classId: cid, ...classRecord.data() } : null,
    reviews: Array.isArray(reviews) ? reviews : [],
  };
});

/** An assignment document with its id, kept five minutes (null: none). */
const assignmentDoc = (db, assignmentId, { cache, now }) => cachedIn(cache, "latePassAssignments", assignmentId, ASSIGNMENT_MS, now, async () => {
  const snapshot = await db.collection("assignments").doc(assignmentId).get();
  return snapshot.exists ? { id: snapshot.id, ...snapshot.data() } : null;
});

/**
 * The class's answer (`answer`, one entry of getMyTeamsGrades's `classes`)
 * with its Late Pass steps and "With your passes" added, or as it was.
 *
 *   ranking         the `latePass` the card's finish() returned: { lessons, rank }
 *   passes          the `passes` it returned: { lessons, plan } or null
 *   gradeData       grades/{studentId}, as the card read it
 *   classState      teamsSyncClasses/{classId}, as the card read it
 *   assess          functions/lib/latePassFacts.js createLatePassAssessor
 *   gradeEffect     the server's MathMaster grade with and without Practice
 *   readOpenReviews (classId) → [{ studentId, assignmentId }]
 */
async function addLatePassSteps({
  db, studentId, classId, gradeData = {}, classState = {}, answer, ranking, passes = null, now = Date.now(), cache = {}, assess, gradeEffect = null, readOpenReviews,
}) {
  const lessons = Array.isArray(ranking?.lessons) && typeof ranking?.rank === "function" ? ranking.lessons : [];
  const passLessons = Array.isArray(passes?.lessons) ? passes.lessons : [];
  if (!answer || (!lessons.length && !passLessons.length)) return answer;
  const m = await stepModules();
  const sid = text(studentId);
  const cid = text(classId);
  const practiceMayCount = passLessons.slice(0, m.passFacts.PASS_LESSONS_CHECKED).some((lesson) => lesson.sections.includes("practice"));

  const [grantDocs, accountSnap] = await Promise.all([
    db.collection(m.grants.REWARD_GRANTS_COLLECTION)
      .where("studentId", "==", sid)
      .where("classId", "==", cid)
      .where("rewardCode", "in", [m.rules.LATE_PASS_REWARD_CODE, m.practice.PRACTICE_PASS_REWARD_CODE])
      .where("status", "==", m.grants.REWARD_GRANT_STATUS.AVAILABLE)
      .get(),
    practiceMayCount ? db.collection("classPointAccounts").doc(m.points.accountId(sid, cid)).get() : Promise.resolve(null),
  ]);
  const grants = grantDocs.docs.map((entry) => ({ grantId: entry.id, ...entry.data() }));
  const lateGrants = grants.filter((grant) => grant.rewardCode === m.rules.LATE_PASS_REWARD_CODE);
  const usable = lateGrants.filter((grant) => m.grants.pickGrantToSpend([grant], m.rules.LATE_PASS_REWARD_CODE, now));
  const account = accountSnap && accountSnap.exists ? accountSnap.data() || {} : null;
  const practiceHeld = grants.some((grant) => m.grants.pickGrantToSpend([grant], m.practice.PRACTICE_PASS_REWARD_CODE, now));
  const canBuy = Number.isInteger(Number(account?.balance)) && Number(account.balance) >= m.practice.PRACTICE_PASS_COST;
  const practicePossible = practiceMayCount && (practiceHeld || canBuy);
  if (!usable.length && !practicePossible) return answer;

  const stepLessons = usable.length ? lessons.slice(0, m.steps.LATE_PASS_LESSONS_CHECKED) : [];
  const checkedIds = m.passFacts.passLessonsToCheck({ passPlan: passes, stepLessons });
  const gradeRef = db.collection("grades").doc(sid);
  const [useDocs, redemptionDocs, classFacts, assignments, perLessonDocs] = await Promise.all([
    db.collection(m.store.LATE_PASS_USES_COLLECTION).where("studentId", "==", sid).where("classId", "==", cid).get(),
    practicePossible
      ? db.collection("classPointRewardRedemptions").where("studentId", "==", sid).where("classId", "==", cid).get()
      : Promise.resolve({ docs: [] }),
    classPassFacts(db, m, cid, { cache, now, readOpenReviews }),
    Promise.all(checkedIds.map((assignmentId) => assignmentDoc(db, assignmentId, { cache, now }))),
    db.getAll(...checkedIds.flatMap((assignmentId) => [
      db.collection(m.overrides.STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).doc(m.overrides.studentAssignmentOverrideId(sid, assignmentId)),
      db.collection("classPointRewardRedemptions").doc(m.practice.practicePassRedemptionId({
        studentId: sid, classId: cid, assignmentId, rewardCode: m.practice.PRACTICE_PASS_REWARD_CODE,
      })),
      gradeRef.collection(m.store.REVIEW_MY_WORK_OPENS_COLLECTION).doc(assignmentId.replace(/\//g, "_")),
    ])),
  ]);
  const perLesson = new Map(checkedIds.map((assignmentId, index) => {
    const [override, practicePass, opened] = perLessonDocs.slice(index * 3, index * 3 + 3);
    return [assignmentId, {
      assignment: assignments[index],
      override: override.exists ? override.data() : null,
      practicePass: practicePass.exists ? practicePass.data() : null,
      opened: opened.exists,
    }];
  }));
  // A class whose roster is out of sync takes no pass: the same check
  // spendLatePass makes (authorizeClassPointsActor: an archived class, a
  // student record in another class or naming another teacher), so a step
  // never shows where the confirm dialog would refuse. ("With your passes"
  // makes the same check in decideTeamsPasses.)
  const classRecord = classFacts.classRecord;
  if (!classRecord || !text(classRecord.teacherOfRecord)) return answer;
  const roster = m.points.authorizeClassPointsActor({
    isRootAdmin: false, teacherEmail: classRecord.teacherOfRecord, classRecord, studentRecord: gradeData && Object.keys(gradeData).length ? gradeData : null, requestedClassId: cid,
  });
  if (!roster.authorized) return answer;
  const uses = useDocs.docs.map((entry) => entry.data() || {});

  // "WITH YOUR PASSES": the same decision the teacher's Outlook makes.
  let withPasses = answer;
  if (passLessons.length) {
    const decided = await m.passFacts.decideTeamsPasses({
      passPlan: passes, studentId: sid, classId: cid, gradeData, classState, classFacts, grants, uses,
      redemptions: redemptionDocs.docs.map((entry) => entry.data() || {}), account, perLesson, assess, gradeEffect, nowMs: now,
    });
    withPasses = m.card.withPassesAnswer(answer, decided);
  }
  if (!stepLessons.length) return withPasses;

  const allowed = new Map();
  stepLessons.forEach((lesson) => {
    const read = perLesson.get(lesson.assignmentId);
    const assignment = read?.assignment;
    if (!assignment) return;
    const facts = assess({ assignment, classId: cid }) || {};
    const { answer: verdict, chosen } = m.store.decideLatePassUse({
      assignment,
      gradeData,
      studentId: sid,
      facts,
      existingOverride: read.override,
      existingUse: uses.find((use) => text(use.assignmentId) === lesson.assignmentId && text(use.classId || cid) === cid) || null,
      practicePassRedemption: read.practicePass,
      policy: classFacts.policy,
      syncState: classState,
      periods: classFacts.periods,
      solutionsViewed: read.opened,
      integrityReview: classFacts.reviews.some((review) => review.studentId === sid && review.assignmentId === lesson.assignmentId),
      grants: lateGrants,
      uses,
      nowMs: now,
    });
    if (!verdict.allowed) return;
    const expiry = chosen?.expiresAt ? Date.parse(typeof chosen.expiresAt?.toDate === "function" ? chosen.expiresAt.toDate().toISOString() : chosen.expiresAt) : NaN;
    allowed.set(lesson.assignmentId, {
      title: text(assignment.title) || "this lesson",
      verdict,
      closes: Number.isFinite(expiry) ? m.calendar.zonedDateKey(expiry, m.rules.LATE_PASS_TIME_ZONE) : null,
    });
  });
  if (!allowed.size) return withPasses;

  // Ranked again with only what would really reopen: a Practice the student
  // already excused with a Practice Pass, or finished, adds nothing.
  const { prospects } = ranking.rank((entry) => allowed.get(entry.assignmentId)?.verdict.reopens.includes(entry.section));
  // As many steps as uses the student can still START, not passes held:
  // one window at a time, the weekly limit, and each pass's end (latePass.mjs
  // latePassUsesPossible, the count "With your passes" uses).
  const toMs = (value) => {
    if (value === null || value === undefined || value === "") return null;
    if (typeof value?.toMillis === "function") return value.toMillis();
    if (typeof value?.toDate === "function") return value.toDate().getTime();
    const parsed = typeof value === "number" ? value : Date.parse(String(value));
    return Number.isFinite(parsed) ? parsed : null;
  };
  const startable = m.rules.latePassUsesPossible({
    expiries: usable.map((grant) => toMs(grant.expiresAt)),
    uses: m.store.latePassUsesAsFacts(uses),
    policy: classFacts.policy,
    nowMs: now,
    windowMs: m.choices.latePassChoicesFor(classFacts.policy).hours * 3_600_000,
  });
  const limit = Math.min(usable.length, startable, m.steps.LATE_PASS_STEPS_MAX);
  const steps = prospects.slice(0, limit).map((prospect) => {
    const { title, verdict, closes } = allowed.get(prospect.assignmentId);
    return {
      ...prospect,
      label: title,
      closes,
      passesHeld: verdict.passesHeld,
      windowEndsWords: verdict.windowEndsWords,
      windowCutShort: verdict.windowCutShort,
      recoveryMayOpen: verdict.recoveryMayOpen,
      ...(verdict.windowHours ? { windowHours: verdict.windowHours } : {}),
    };
  });
  return m.steps.withLatePassSteps(withPasses, steps);
}

/**
 * "WITH YOUR PASSES" FOR A WHOLE CLASS (the teacher's Outlook): each
 * student's decision, through the same myTeamsPassFacts.mjs decideTeamsPasses
 * the student's own card makes, from the same documents read the class's way.
 *
 *   students   [{ studentId, passPlan }]: each student's finish(...).passes
 * Answers Map<studentId, decided> (only students with something to add).
 *
 * READS (a query costs at least 1 read, and 1 per document it returns):
 *   0        when no student has a closed lesson a pass could raise
 *   1+       the class's available passes, both kinds: ONE query
 *            (classId + rewardCode in [...] + available), 1 per pass held
 *   1+       the class's Late Pass uses: ONE query
 *   1+       the class's Practice Pass uses: ONE query
 *   cached   the class's Late Pass policy, marking periods, class record and
 *            open reviews, and each assignment: shared with the cards
 *   then for each student with a pass to use (H students):
 *     1      their grades/{id} in full (the roster query reads names only)
 *     1      their Class Points balance, when a Practice could take a pass
 *     2 a lesson, at most PASS_LESSONS_CHECKED (4): override and "opened the
 *            solutions" (their Practice Pass use is in the class's query)
 * Nothing is written.
 */
async function decideClassPasses({ db, classId, classState = {}, students = [], now = Date.now(), cache = {}, assess, gradeEffect = null, readOpenReviews }) {
  const decided = new Map();
  const wanted = (students || []).filter((entry) => entry?.passPlan?.lessons?.length);
  if (!wanted.length) return decided;
  const m = await stepModules();
  const cid = text(classId);
  const [grantDocs, useDocs, redemptionDocs, classFacts] = await Promise.all([
    db.collection(m.grants.REWARD_GRANTS_COLLECTION)
      .where("classId", "==", cid)
      .where("rewardCode", "in", [m.rules.LATE_PASS_REWARD_CODE, m.practice.PRACTICE_PASS_REWARD_CODE])
      .where("status", "==", m.grants.REWARD_GRANT_STATUS.AVAILABLE)
      .get(),
    db.collection(m.store.LATE_PASS_USES_COLLECTION).where("classId", "==", cid).get(),
    db.collection("classPointRewardRedemptions").where("classId", "==", cid).get(),
    classPassFacts(db, m, cid, { cache, now, readOpenReviews }),
  ]);
  if (!classFacts.classRecord || !text(classFacts.classRecord.teacherOfRecord)) return decided;
  const byStudent = (docs, withId = false) => {
    const map = new Map();
    docs.forEach((entry) => {
      const data = entry.data() || {};
      const sid = text(data.studentId);
      if (!sid) return;
      const list = map.get(sid) || map.set(sid, []).get(sid);
      list.push(withId ? { grantId: entry.id, ...data } : data);
    });
    return map;
  };
  const grantsOf = byStudent(grantDocs.docs, true);
  const usesOf = byStudent(useDocs.docs);
  const redemptionsOf = byStudent(redemptionDocs.docs);
  const redemptionById = new Map(redemptionDocs.docs.map((entry) => [entry.id, entry.data() || {}]));

  // Who has a pass to use: a usable Late Pass, or a Practice that could take
  // a Practice Pass (held, or maybe bought: the balance is read below).
  const active = wanted.filter(({ studentId, passPlan }) => {
    const grants = grantsOf.get(text(studentId)) || [];
    const late = grants.some((grant) => m.grants.pickGrantToSpend([grant], m.rules.LATE_PASS_REWARD_CODE, now));
    const practiceLesson = passPlan.lessons.slice(0, m.passFacts.PASS_LESSONS_CHECKED).some((lesson) => lesson.sections.includes("practice"));
    return late || practiceLesson;
  });
  if (!active.length) return decided;
  const ids = active.map(({ studentId }) => text(studentId));
  const practiceIds = active.filter(({ passPlan }) => passPlan.lessons.slice(0, m.passFacts.PASS_LESSONS_CHECKED).some((lesson) => lesson.sections.includes("practice")))
    .map(({ studentId }) => text(studentId));
  const [gradeSnaps, accountSnaps] = await Promise.all([
    db.getAll(...ids.map((sid) => db.collection("grades").doc(sid))),
    practiceIds.length ? db.getAll(...practiceIds.map((sid) => db.collection("classPointAccounts").doc(m.points.accountId(sid, cid)))) : Promise.resolve([]),
  ]);
  const accountOf = new Map(practiceIds.map((sid, index) => [sid, accountSnaps[index]?.exists ? accountSnaps[index].data() || {} : null]));
  // Who can really use a pass: a usable Late Pass, or a Practice Pass held or
  // affordable. Only they cost the per-lesson reads.
  const deciding = active.filter(({ studentId }) => {
    const sid = text(studentId);
    const grants = grantsOf.get(sid) || [];
    const late = grants.some((grant) => m.grants.pickGrantToSpend([grant], m.rules.LATE_PASS_REWARD_CODE, now));
    const held = grants.some((grant) => m.grants.pickGrantToSpend([grant], m.practice.PRACTICE_PASS_REWARD_CODE, now));
    const balance = Number(accountOf.get(sid)?.balance);
    return late || (accountOf.has(sid) && (held || (Number.isInteger(balance) && balance >= m.practice.PRACTICE_PASS_COST)));
  });
  if (!deciding.length) return decided;
  const pairs = deciding.flatMap(({ studentId, passPlan }) => m.passFacts.passLessonsToCheck({ passPlan })
    .map((assignmentId) => ({ sid: text(studentId), assignmentId })));
  const assignmentIds = [...new Set(pairs.map((pair) => pair.assignmentId))];
  const [assignments, lessonDocs] = await Promise.all([
    Promise.all(assignmentIds.map((assignmentId) => assignmentDoc(db, assignmentId, { cache, now }))),
    pairs.length ? db.getAll(...pairs.flatMap(({ sid, assignmentId }) => [
      db.collection(m.overrides.STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).doc(m.overrides.studentAssignmentOverrideId(sid, assignmentId)),
      db.collection("grades").doc(sid).collection(m.store.REVIEW_MY_WORK_OPENS_COLLECTION).doc(assignmentId.replace(/\//g, "_")),
    ])) : Promise.resolve([]),
  ]);
  const assignmentOf = new Map(assignmentIds.map((assignmentId, index) => [assignmentId, assignments[index]]));
  const perStudent = new Map();
  pairs.forEach(({ sid, assignmentId }, index) => {
    const [override, opened] = lessonDocs.slice(index * 2, index * 2 + 2);
    const map = perStudent.get(sid) || perStudent.set(sid, new Map()).get(sid);
    map.set(assignmentId, {
      assignment: assignmentOf.get(assignmentId),
      override: override.exists ? override.data() : null,
      practicePass: redemptionById.get(m.practice.practicePassRedemptionId({
        studentId: sid, classId: cid, assignmentId, rewardCode: m.practice.PRACTICE_PASS_REWARD_CODE,
      })) || null,
      opened: opened.exists,
    });
  });
  const gradeOf = new Map(ids.map((sid, index) => [sid, gradeSnaps[index]?.exists ? gradeSnaps[index].data() || {} : {}]));
  for (const { studentId, passPlan } of deciding) {
    const sid = text(studentId);
    const result = await m.passFacts.decideTeamsPasses({
      passPlan, studentId: sid, classId: cid, gradeData: gradeOf.get(sid), classState, classFacts,
      grants: grantsOf.get(sid) || [], uses: usesOf.get(sid) || [], redemptions: redemptionsOf.get(sid) || [],
      account: accountOf.get(sid) ?? null, perLesson: perStudent.get(sid) || new Map(), assess, gradeEffect, nowMs: now,
    });
    if (result) decided.set(sid, result);
  }
  return decided;
}

module.exports = { addLatePassSteps, assignmentDoc, classPassFacts, decideClassPasses, stepModules };
