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
 * Steps shown: at most as many as uses the student can still start before
 * the passes end (latePass.mjs latePassUsesPossible), never more than
 * LATE_PASS_STEPS_MAX.
 *
 * READS, beyond the card's own (which already reads grades/{studentId} and
 * teamsSyncClasses/{classId}, and both are handed in):
 *   0        when no closed lesson passes the ranking (most cards), or on a
 *            what-if (the caller does not ask)
 *   1        the student's usable Late Passes: the equality query My Rewards'
 *            wallet listens to (rewardGrants, student + class + latePass +
 *            available). None usable: stop here.
 *   1        the student's Late Pass uses (the query My Rewards makes when it opens)
 *   3 a lesson, for at most LATE_PASS_LESSONS_CHECKED (3) lessons: the
 *            student's override, Practice Pass and "opened the solutions"
 *            documents, in one getAll
 *   cached   the assignment (5 minutes) and the class's Late Pass policy,
 *            marking periods, class record and open integrity reviews (1
 *            minute), shared by every student of the instance, like the
 *            card's own class reads (functions/lib/myTeamsGrades.js)
 */

const text = (value) => String(value ?? "").trim();
const CLASS_FACTS_MS = 60 * 1000;
const ASSIGNMENT_MS = 5 * 60 * 1000;

let modulesPromise = null;
function stepModules() {
  if (!modulesPromise) {
    modulesPromise = Promise.all([
      import("../shared/latePassStore.mjs"),
      import("../shared/latePass.mjs"),
      import("../shared/myTeamsLatePass.mjs"),
      import("../shared/rewardGrants.mjs"),
      import("../shared/classPointRewards.mjs"),
      import("../shared/studentAssignmentOverrides.mjs"),
      import("../shared/instructionalCalendar.mjs"),
      import("../shared/classPoints.mjs"),
    ]).then(([store, rules, steps, grants, practice, overrides, calendar, points]) => ({ store, rules, steps, grants, practice, overrides, calendar, points }));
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

/**
 * The class's answer (`answer`, one entry of getMyTeamsGrades's `classes`)
 * with its Late Pass steps added, or as it was.
 *
 *   ranking         the `latePass` the card's finish() returned: { lessons, rank }
 *   gradeData       grades/{studentId}, as the card read it
 *   classState      teamsSyncClasses/{classId}, as the card read it
 *   assess          functions/lib/latePassFacts.js createLatePassAssessor
 *   readOpenReviews (classId) → [{ studentId, assignmentId }]
 */
async function addLatePassSteps({
  db, studentId, classId, gradeData = {}, classState = {}, answer, ranking, now = Date.now(), cache = {}, assess, readOpenReviews,
}) {
  const lessons = Array.isArray(ranking?.lessons) ? ranking.lessons : [];
  if (!answer || !lessons.length || typeof ranking.rank !== "function") return answer;
  const m = await stepModules();
  const sid = text(studentId);
  const cid = text(classId);

  const grantDocs = await db.collection(m.grants.REWARD_GRANTS_COLLECTION)
    .where("studentId", "==", sid)
    .where("classId", "==", cid)
    .where("rewardCode", "==", m.rules.LATE_PASS_REWARD_CODE)
    .where("status", "==", m.grants.REWARD_GRANT_STATUS.AVAILABLE)
    .get();
  const grants = grantDocs.docs.map((entry) => ({ grantId: entry.id, ...entry.data() }));
  const usable = grants.filter((grant) => m.grants.pickGrantToSpend([grant], m.rules.LATE_PASS_REWARD_CODE, now));
  if (!usable.length) return answer;

  const checked = lessons.slice(0, m.steps.LATE_PASS_LESSONS_CHECKED);
  const gradeRef = db.collection("grades").doc(sid);
  const [useDocs, classFacts, assignments, perLesson] = await Promise.all([
    db.collection(m.store.LATE_PASS_USES_COLLECTION).where("studentId", "==", sid).where("classId", "==", cid).get(),
    cachedIn(cache, "latePassClass", cid, CLASS_FACTS_MS, now, async () => {
      const [policy, periods, classRecord, reviews] = await Promise.all([
        db.collection(m.store.LATE_PASS_POLICIES_COLLECTION).doc(cid).get(),
        db.collection("settings").doc("gradingPeriods").get(),
        db.collection("classes").doc(cid).get(),
        readOpenReviews(cid),
      ]);
      return {
        policy: policy.exists ? policy.data() : null,
        periods: periods.exists ? periods.data() : null,
        classRecord: classRecord.exists ? { classId: cid, ...classRecord.data() } : null,
        reviews: Array.isArray(reviews) ? reviews : [],
      };
    }),
    Promise.all(checked.map((lesson) => cachedIn(cache, "latePassAssignments", lesson.assignmentId, ASSIGNMENT_MS, now, async () => {
      const snapshot = await db.collection("assignments").doc(lesson.assignmentId).get();
      return snapshot.exists ? { id: snapshot.id, ...snapshot.data() } : null;
    }))),
    db.getAll(...checked.flatMap((lesson) => [
      db.collection(m.overrides.STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).doc(m.overrides.studentAssignmentOverrideId(sid, lesson.assignmentId)),
      db.collection("classPointRewardRedemptions").doc(m.practice.practicePassRedemptionId({
        studentId: sid, classId: cid, assignmentId: lesson.assignmentId, rewardCode: m.practice.PRACTICE_PASS_REWARD_CODE,
      })),
      gradeRef.collection(m.store.REVIEW_MY_WORK_OPENS_COLLECTION).doc(lesson.assignmentId.replace(/\//g, "_")),
    ])),
  ]);
  // A class whose roster is out of sync takes no pass: the same check
  // spendLatePass makes (authorizeClassPointsActor: an archived class, a
  // student record in another class or naming another teacher), so a step
  // never shows where the confirm dialog would refuse.
  const classRecord = classFacts.classRecord;
  if (!classRecord || !text(classRecord.teacherOfRecord)) return answer;
  const roster = m.points.authorizeClassPointsActor({
    isRootAdmin: false, teacherEmail: classRecord.teacherOfRecord, classRecord, studentRecord: gradeData && Object.keys(gradeData).length ? gradeData : null, requestedClassId: cid,
  });
  if (!roster.authorized) return answer;
  const uses = useDocs.docs.map((entry) => entry.data() || {});

  const allowed = new Map();
  checked.forEach((lesson, index) => {
    const assignment = assignments[index];
    if (!assignment) return;
    const [override, practicePass, opened] = perLesson.slice(index * 3, index * 3 + 3);
    const facts = assess({ assignment, classId: cid }) || {};
    const { answer: verdict, chosen } = m.store.decideLatePassUse({
      assignment,
      gradeData,
      studentId: sid,
      facts,
      existingOverride: override.exists ? override.data() : null,
      existingUse: uses.find((use) => text(use.assignmentId) === lesson.assignmentId && text(use.classId || cid) === cid) || null,
      practicePassRedemption: practicePass.exists ? practicePass.data() : null,
      policy: classFacts.policy,
      syncState: classState,
      periods: classFacts.periods,
      solutionsViewed: opened.exists,
      integrityReview: classFacts.reviews.some((review) => review.studentId === sid && review.assignmentId === lesson.assignmentId),
      grants,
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
  if (!allowed.size) return answer;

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
    uses: uses.map((use) => m.store.latePassUseFacts(use)),
    policy: classFacts.policy,
    nowMs: now,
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
    };
  });
  return m.steps.withLatePassSteps(answer, steps);
}

module.exports = { addLatePassSteps };
