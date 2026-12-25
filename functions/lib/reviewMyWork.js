"use strict";

/*
 * REVIEW MY WORK — a student reads their OWN answers beside the worked
 * solutions, once an assignment is over for them.
 *
 * Product decision 3: every completed assignment includes worked solutions,
 * shown once the student's work on that item is closed. The student's exact
 * submitted answer lives in grades/{sid}/responseInspectionEvidence (rules:
 * read false), and the reason for a teacher's grade change lives in
 * grades/{sid}/gradeOverrideAudits (server-only). Until now only the teacher
 * could read either (inspectStudentResponse). This module is the student's
 * read-only door to the SAME records, and it opens only when ALL of these hold:
 *
 *   - the caller is a signed-in student, and the id read is the one in their
 *     token (index.js passes requireStudent(request)); anything named in the
 *     request data is ignored, so no student can read another's work;
 *   - the assignment is assigned to the student's current class;
 *   - it is not a secure Test Cycle test (those release through their own
 *     assessment path, functions/lib/testCycle.js — never through here);
 *   - the teacher has not hidden it from students (archived, paused, or an
 *     unfinished authoring draft);
 *   - the student's own final cutoff has passed (the one resolver ingestion
 *     uses: sectionDeadline.mjs assignmentFinalCloseAt, with their private
 *     override and support profile) — so nothing here can reveal an answer
 *     while the work can still be submitted;
 *   - feedback is not held by the teacher (Quiz/Test release policy).
 *
 * What leaves: the question (the exact delivered instance when one was kept,
 * so the solution matches the version the student saw), the submitted answer
 * reduced to kind/type/value/fields, the outcome, the credit, and — when a
 * teacher changed the grade — one of the fixed reason labels. Never the
 * teacher's private note, identity or email, never the grading trace or the
 * automatic grader internals.
 *
 * projectReviewMyWork is pure (tested in tests/platform/reviewMyWorkServer.test.mjs);
 * loadMyReviewWorkHandler does the reads and the gates.
 */

const { HttpsError } = require("firebase-functions/v2/https");
const { districtStampFor } = require("./districtStamp");
const { runtimeQuestionsFromAssignment } = require("./assignmentRuntime");
const { assignmentFeedbackIsHeld, assignmentFeedbackWasReleased } = require("./activityFeedback");
const studentWorkloadIndices = require("./studentWorkloadIndices");
const { hydrateGradeData } = require("./gradeDetailStore");

const RESPONSE_INSPECTION_EVIDENCE_COLLECTION = "responseInspectionEvidence";
const GRADE_OVERRIDE_AUDITS_COLLECTION = "gradeOverrideAudits";
// latePassStore.mjs REVIEW_MY_WORK_OPENS_COLLECTION (asserted equal in tests/platform/latePassStore.test.mjs).
const REVIEW_MY_WORK_OPENS_COLLECTION = "reviewMyWorkOpens";
const CLASS_POINT_REWARD_REDEMPTIONS_COLLECTION = "classPointRewardRedemptions";
const ASSIGNMENT_GRADE_OVERRIDE_KEY = "__assignment";
const SECTION_ZERO_SOURCE = "teacher-section-zero";

// The student-readable labels of an integrity consequence. Mirrors
// ASSIGNMENT_ZERO_REASONS in functions/index.js (asserted equal by the test):
// only one of these strings is ever shown, never the note beside it.
const INTEGRITY_REASON_LABELS = Object.freeze([
  "Prohibited cellphone use",
  "Unauthorized assistance / cheating",
  "Account or laptop switching",
]);

const OUTCOME = Object.freeze({
  CORRECT: "correct",
  PARTIAL: "partial",
  INCORRECT: "incorrect",
  NOT_ANSWERED: "notAnswered",
  EXCUSED: "excused",
});

const SOLUTION_SOURCE = Object.freeze({
  DELIVERED: "delivered",
  FAMILY: "family",
  ASSIGNMENT: "assignment",
  UNAVAILABLE: "unavailable",
});

const MAX_TEXT = 2000;
const MAX_STRUCTURED_JSON = 12000;
const MAX_PROMPT = 400;

let depsPromise = null;
/** The ESM helpers this projection reads, loaded once. */
function reviewMyWorkDeps() {
  if (!depsPromise) {
    depsPromise = Promise.all([
      import("../shared/responseInspector.mjs"),
      import("../shared/sectionDeadline.mjs"),
      import("../shared/studentAssignmentOverrides.mjs"),
      import("../shared/activityPolicies.mjs"),
      import("../shared/classPointRewards.mjs"),
      import("../shared/questionFamilyGrading.mjs"),
      import("../shared/questionFamilyInstance.mjs"),
      import("../shared/serverGrading/deliveredQuestion.mjs"),
      import("../shared/assessmentAvailability.mjs"),
      import("../shared/testCyclePolicy.mjs"),
      import("../shared/instructionalCalendar.mjs"),
    ]).then(([inspector, deadlines, overrides, policies, rewards, familyGrading, familyInstance, delivered, availability, testCyclePolicy, calendar]) => ({
      inspector, deadlines, overrides, policies, rewards, familyGrading, familyInstance, delivered, availability, testCyclePolicy, calendar,
    }));
  }
  return depsPromise;
}

const isObject = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, max = 200) => String(value ?? "").trim().slice(0, max);

/* ------------------------------------------------------------------ gates */

// index.js secureAssignmentMode / `secure`, plus the older Test Cycle
// declaration (gradingPurpose 'test' + rolePolicy gating + a Review section)
// every other surface also treats as a cycle — whichever is stricter.
const isTestCycleAssignment = (assignment = {}, deps = null) => (
  String(assignment?.assessmentPolicy?.mode || "") === "testCycle"
  || assignment?.secure === true
  || deps?.testCyclePolicy?.declaresTestCycle?.(assignment) === true
);

// Authoring states that mean "not finished, not for students"
// (src/platform/assignments/assignmentAvailability.js isUnpublishedDraft).
const DRAFT_AUTHORING_STATES = new Set(["incomplete", "needsReview"]);

/**
 * Hidden from students: archived, paused (`unpublished`) or still a draft.
 * Home never lists such work, so its answers and solutions are not offered
 * here either, whatever its dates say.
 */
const hiddenFromStudents = (assignment = {}, deps = null) => {
  const availability = deps?.availability;
  if (availability?.assignmentIsArchived?.(assignment) || assignment?.archived === true) return true;
  if (availability?.assignmentIsUnpublished?.(assignment) || assignment?.unpublished === true) return true;
  const state = clean(assignment?.authoringState || assignment?.authoringReview?.state, 40);
  return Boolean(state) && DRAFT_AUTHORING_STATES.has(state);
};

/*
 * The classes an assignment is assigned to. The same resolver as
 * functions/index.js `assignmentAudience` (which every audience-wide server
 * path — e.g. queueClassroomGradeSignalForAudience — reads); index.js cannot be
 * required from here, so the test evaluates both and asserts they agree.
 */
const assignmentAudience = (assignment = {}) => ({
  classIds: [...new Set((Array.isArray(assignment.assignedClassIds) ? assignment.assignedClassIds : [])
    .map(String).map((value) => value.trim()).filter(Boolean))],
});

const assignedToClass = (assignment = {}, classId = null) => (
  Boolean(classId) && assignmentAudience(assignment).classIds.includes(String(classId))
);

const isWarmupRole = (role) => String(role || "").toLowerCase().replace(/[^a-z]/g, "") === "warmup";

/*
 * A WARM-UP A TEACHER CAN STILL HAVE OPEN.
 *
 * "Open Warm-Up Today" / a Warm-Up timer writes
 * `warmup.autoCloseByClassId[classId] = { dateKey, closesAt, ... }`
 * (sectionDeadline.mjs applyWarmupTeacherControl), on any day — including after
 * the assignment's final cutoff. resolveWarmupClose honours it on its dateKey
 * (or on every day when it has none), and ingestion then accepts credit-bearing
 * Warm-Up work past the final close (studentSubmissionDisposition.mjs:
 * teacherReopenedWarmupAtCapture). So while ANY class holds such an entry dated
 * today or later (school time zone), dated nowhere, or closing in the future,
 * Warm-Up answers and solutions are withheld — conservatively, from every
 * class's entry, not only the caller's.
 */
const warmupReopenPending = ({ assignment, now, deps }) => {
  const byClassId = assignment?.warmup?.autoCloseByClassId;
  if (!byClassId || typeof byClassId !== "object") return false;
  const todayKey = deps.calendar.zonedDateKey(Number(now), deps.deadlines.SCHOOL_TIME_ZONE);
  return Object.values(byClassId).some((entry) => {
    if (!entry) return false;
    const dateKey = isObject(entry) ? clean(entry.dateKey, 20) : "";
    if (!dateKey || !todayKey || dateKey >= todayKey) return true;
    const closesAtMs = deps.calendar.parseInstant(isObject(entry) ? entry.closesAt : entry);
    return closesAtMs === null || closesAtMs >= Number(now);
  });
};

/**
 * Held feedback, the server's way (activityFeedback.js) AND the browser's way
 * (any question whose role policy says teacherRelease) — whichever is stricter.
 */
const feedbackHeld = (assignment, questions, policies) => {
  if (assignmentFeedbackIsHeld(assignment)) return true;
  if (assignmentFeedbackWasReleased(assignment)) return false;
  return questions.some((question) => (
    policies.getEffectiveActivityPolicy(question?.activityRole || question?.role)?.feedback === "teacherRelease"
  ));
};

/* ------------------------------------------------------------- per question */

/** Same test as functions/index.js questionWasAttempted. */
const questionWasAttempted = (record) => {
  if (!isObject(record)) return false;
  if (Number(record.totalAttempts || record.attemptCount || 0) > 0) return true;
  if (record.status === "correct" || record.status === "expired") return true;
  const partial = Number(record.bestPartialCredit ?? record.partialCredit ?? 0);
  return Number.isFinite(partial) && partial > 0;
};

/**
 * The evidence document applies only to the attempt the tracker holds now —
 * the same identity checks as functions/index.js trustedResponseInspectionEvidence.
 */
const trustedEvidence = (data, { assignmentId, questionIndex, record }) => {
  if (!isObject(data) || !isObject(record)) return null;
  if (String(data.assignmentId || "") !== String(assignmentId || "")) return null;
  if (Number(data.questionIndex) !== Number(questionIndex)) return null;
  const submissionId = String(record.lastSubmissionId || "");
  if (!submissionId || String(data.submissionId || "") !== submissionId) return null;
  if (Number(data.variantIndex ?? 0) !== Number(record.variantIndex ?? 0)) return null;
  if (Number(data.totalAttempts ?? 0) !== Number(record.totalAttempts ?? record.attemptCount ?? 0)) return null;
  return isObject(data.evidence) ? data.evidence : null;
};

const plainValue = (value) => {
  if (value === null || value === undefined) return null;
  if (typeof value === "string") return value.slice(0, MAX_TEXT);
  if (typeof value === "number" || typeof value === "boolean") return value;
  try {
    const text = JSON.stringify(value);
    if (!text || text.length > MAX_STRUCTURED_JSON) return null;
    return JSON.parse(text);
  } catch {
    return null;
  }
};

/** kind / type / value / fields[{id, value, isComplete}] — nothing else. */
const sanitizeSubmittedResponse = (response) => {
  if (!isObject(response)) return null;
  const fields = list(response.fields)
    .filter((field) => isObject(field) && clean(field.id, 120))
    .slice(0, 40)
    .map((field) => ({
      id: clean(field.id, 120),
      value: plainValue(field.value),
      isComplete: field.isComplete === true,
    }));
  return {
    kind: clean(response.kind, 40) || null,
    type: clean(response.type, 80) || null,
    value: plainValue(response.value),
    fields,
  };
};

const jsonSafe = (value) => {
  try {
    return JSON.parse(JSON.stringify(value ?? null));
  } catch {
    return null;
  }
};

/** The question to show the solution of, and where it came from. */
const solutionQuestion = ({ question, record, evidence, assignment, questionIndex, studentId, classId, deps }) => {
  const authority = deps.inspector.authoritativeQuestionForInspection({ question, evidence });
  if (authority.authoritative && authority.source === "stored-delivered-instance") {
    return { deliveredQuestion: jsonSafe(authority.question), solutionSource: SOLUTION_SOURCE.DELIVERED };
  }
  if (authority.authoritative) {
    return {
      deliveredQuestion: jsonSafe(deps.delivered.deliveredQuestionForGrading(authority.question)),
      solutionSource: SOLUTION_SOURCE.ASSIGNMENT,
    };
  }
  if (deps.familyInstance.isFamilyBackedQuestion(question) && record?.familyDelivery) {
    try {
      const family = deps.familyGrading.resolveServerGradingQuestion({
        assignment,
        question,
        questionIndex: Number(questionIndex) || 0,
        variantIndex: Number(record?.variantIndex) || 0,
        canonicalRecord: record,
        studentId,
        classId,
      });
      if (family?.question) return { deliveredQuestion: jsonSafe(family.question), solutionSource: SOLUTION_SOURCE.FAMILY };
    } catch {
      // Fall through: a template solution could show a different version.
    }
  }
  // The stored template would show the answer to a DIFFERENT version than the
  // student saw, so no solution is better than a wrong one.
  return { deliveredQuestion: null, solutionSource: SOLUTION_SOURCE.UNAVAILABLE };
};

const integrityReason = (value) => (INTEGRITY_REASON_LABELS.includes(String(value || "")) ? String(value) : null);

/** The fixed reason label for an active per-question correction, from its audit. */
const correctionReason = ({ audits, questionIndex, override, deps }) => {
  const candidates = list(audits)
    .filter((entry) => Number(entry?.questionIndex) === Number(questionIndex)
      && entry?.overrideActiveAfter !== false
      && deps.inspector.OVERRIDE_REASONS.includes(String(entry?.reason || "")))
    .sort((left, right) => String(left?.at || "").localeCompare(String(right?.at || "")));
  const exact = candidates.filter((entry) => override?.updatedAt && String(entry.at || "") === String(override.updatedAt));
  const chosen = (exact.length ? exact : candidates).at(-1);
  return chosen ? String(chosen.reason) : null;
};

const outcomeFromScore = (score) => (score >= 100 ? OUTCOME.CORRECT : score > 0 ? OUTCOME.PARTIAL : OUTCOME.INCORRECT);

const PART_VERDICT = Object.freeze({
  CORRECT: "correct",
  PARTIAL: "partial",
  INCORRECT: "incorrect",
  NOT_ANSWERED: "notAnswered",
});

/**
 * THE GRADER'S MARK ON EACH PART of a multi-part answer (FB21), read from the
 * record the server wrote when the last attempt was graded (attemptPolicy.mjs
 * recordQuestionAttempt keeps `partGrades`). It is what the student already
 * learns from the row (which answers were right), part by part, and it leaves
 * only the part's id, its label and the verdict: never the expected answer,
 * the part's weight, its credit number or what was written (that is the row's
 * submitted answer). Fewer than two graded parts is a single answer: the
 * row's outcome already says it.
 */
const partVerdicts = (record) => {
  const parts = list(record?.partGrades).filter((part) => isObject(part) && part.graded !== false && clean(part.id, 80));
  if (parts.length < 2) return [];
  return parts.slice(0, 40).map((part) => {
    const credit = Number(part.credit);
    return {
      id: clean(part.id, 80),
      label: clean(part.label, 120),
      verdict: part.isCorrect === true
        ? PART_VERDICT.CORRECT
        : part.isComplete !== true
          ? PART_VERDICT.NOT_ANSWERED
          : credit > 0 && credit < 1 ? PART_VERDICT.PARTIAL : PART_VERDICT.INCORRECT,
    };
  });
};

const promptSummary = (question = {}) => {
  const text = typeof question?.prompt === "string" ? question.prompt
    : typeof question?.question === "string" ? question.question
      : typeof question?.title === "string" ? question.title : "";
  return text.replace(/\s+/g, " ").trim().slice(0, MAX_PROMPT);
};

/**
 * THE PROJECTION. Pure: every input was read (or derived) by the caller.
 *
 * `evidenceByIndex` holds the raw responseInspectionEvidence documents, keyed
 * by storage index; `audits` the gradeOverrideAudits documents for this
 * assignment; `omitted` the indices a reduced-workload accommodation or a
 * Practice Pass took off this student's list.
 */
function projectReviewMyWork({
  assignment,
  assignmentId,
  studentId,
  classId = null,
  gradeData = {},
  evidenceByIndex = {},
  audits = [],
  omitted = new Set(),
  excused = false,
  withholdWarmup = false,
  lateAnswersByIndex = {},
  deps,
} = {}) {
  const questions = runtimeQuestionsFromAssignment(assignment);
  const tracker = isObject(gradeData?.gradesByAssignment?.[assignmentId]) ? gradeData.gradesByAssignment[assignmentId] : {};
  const overrides = isObject(gradeData?.teacherGradeOverridesByAssignment?.[assignmentId])
    ? gradeData.teacherGradeOverridesByAssignment[assignmentId]
    : {};
  const assignmentZero = overrides[ASSIGNMENT_GRADE_OVERRIDE_KEY]?.active === true
    ? { reason: integrityReason(overrides[ASSIGNMENT_GRADE_OVERRIDE_KEY].reason) }
    : null;

  const rows = [];
  // The question number the student knows: position among the questions the
  // teacher has not excluded (assignmentLifecycle.js getIncludedQuestionIndices,
  // the numbering "What changed" uses). Counted BEFORE any withheld row is
  // skipped, so withholding the Warm-Up never renumbers the Classwork.
  let includedPosition = 0;
  questions.forEach((question, index) => {
    if (question?.teacherExcluded === true) return;
    includedPosition += 1;
    const number = includedPosition;
    if (withholdWarmup && isWarmupRole(question?.activityRole)) return;
    const record = tracker[String(index)] ?? tracker[index] ?? null;
    const override = overrides[String(index)] ?? overrides[index] ?? null;
    const attempted = questionWasAttempted(record);
    const evidence = attempted
      ? trustedEvidence(evidenceByIndex[index] ?? evidenceByIndex[String(index)], { assignmentId, questionIndex: index, record })
      : null;
    const submitted = evidence?.submittedResponse
      ? { response: sanitizeSubmittedResponse(evidence.submittedResponse), source: "submitted" }
      : attempted && deps.inspector.legacyRecordedResponse(record)
        ? { response: sanitizeSubmittedResponse(deps.inspector.legacyRecordedResponse(record)), source: "recorded" }
        : { response: null, source: null };

    const sectionZero = override?.active === true
      && override?.persistent === true
      && override?.source === SECTION_ZERO_SOURCE
      && Number.isFinite(Number(override?.score));
    const effective = record ? deps.inspector.effectiveGradeStatus(record, override) : null;
    const teacherChanged = Boolean(sectionZero || effective?.overridden);

    let outcome;
    let credit;
    if (excused) {
      outcome = OUTCOME.EXCUSED;
      credit = null;
    } else if (sectionZero) {
      credit = Math.max(0, Math.min(100, Number(override.score)));
      outcome = outcomeFromScore(credit);
    } else if (!attempted && !effective?.overridden) {
      outcome = omitted.has(index) ? OUTCOME.EXCUSED : OUTCOME.NOT_ANSWERED;
      credit = omitted.has(index) ? null : 0;
    } else {
      credit = effective.score;
      outcome = outcomeFromScore(credit);
    }

    const teacherReason = !teacherChanged
      ? null
      : sectionZero
        ? integrityReason(override.reason)
        : correctionReason({ audits, questionIndex: index, override, deps });

    const { deliveredQuestion, solutionSource } = solutionQuestion({
      question, record, evidence, assignment, questionIndex: index, studentId, classId, deps,
    });

    rows.push({
      index,
      number,
      questionId: clean(question?.questionId || question?.id, 200) || null,
      sectionTitle: clean(question?.sectionTitle, 120) || null,
      sectionRole: clean(question?.activityRole, 40).toLowerCase() || null,
      // The wording the student was shown: the delivered instance's prompt
      // whenever one exists (a generated / Question Family item's template
      // carries different values, or placeholders). Only with no delivered
      // instance is the template's own prompt the best there is.
      prompt: deliveredQuestion ? promptSummary(deliveredQuestion) : promptSummary(question),
      deliveredQuestion,
      solutionSource,
      submittedResponse: submitted.response,
      responseSource: submitted.source,
      // With nothing recorded: "waiting" for the teacher, or "declined", when an answer arrived late.
      lateAnswer: attempted || outcome === OUTCOME.EXCUSED ? null : lateAnswersByIndex[index] || null,
      outcome,
      credit,
      // Which parts were right. Not when a teacher changed the grade (the
      // grader's marks would sit beside a different grade) or work was
      // excused, never attempted, or zeroed for integrity.
      parts: attempted && !excused && !teacherChanged ? partVerdicts(record) : [],
      teacherChanged,
      teacherReason,
    });
  });

  return {
    assignmentId: String(assignmentId),
    title: clean(assignment?.title, 200) || null,
    excused: excused === true,
    warmupWithheld: withholdWarmup === true,
    assignmentChange: assignmentZero,
    questions: rows,
  };
}

/* ------------------------------------------------------------------ handler */

/**
 * `auth` is the result of index.js requireStudent(request): { uid, studentId }
 * from the caller's verified token. `data.studentId`, if sent, is ignored.
 */
/**
 * The latest final close anyone assigned this work holds: the class deadline,
 * every private override for this assignment, the legacy shared per-student
 * copies, and the support-plan deadline of every student in EVERY class of the
 * assignment's audience — not only the caller's class: a fixed question shared
 * by class-a and class-b must not show its solution to class-a while a class-b
 * student's extra time keeps it answerable. Null when the assignment has no
 * final close at all (it never closes, so never shows). Throws when any read
 * fails: an unread class could hold the latest deadline.
 */
const latestAudienceFinalCloseAt = async ({ db, assignment, assignmentId, deps }) => {
  const closes = [];
  const push = (value) => {
    if (value === null || value === undefined) return false;
    closes.push(Number(value));
    return true;
  };
  if (!push(deps.deadlines.assignmentFinalCloseAt(assignment, null, null, null))) return null;
  const classIds = assignmentAudience(assignment).classIds;
  const [overrideSnap, ...classSnaps] = await Promise.all([
    db.collection(deps.overrides.STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).where("assignmentId", "==", assignmentId).get(),
    ...classIds.map((id) => db.collection("grades").where("classId", "==", id).select("profile").get()),
  ]);
  const privateByStudent = new Map();
  (overrideSnap?.docs || []).forEach((doc) => {
    const data = doc.data() || {};
    const sid = clean(data.studentId, 200);
    if (sid) privateByStudent.set(sid, data);
  });
  const profileByStudent = new Map(classSnaps.flatMap((snap) => (snap?.docs || [])
    .map((doc) => [doc.id, (doc.data() || {}).profile || null])));
  const legacyIds = assignment?.studentOverrides && typeof assignment.studentOverrides === "object"
    ? Object.keys(assignment.studentOverrides)
    : [];
  const studentIds = new Set([...privateByStudent.keys(), ...profileByStudent.keys(), ...legacyIds]);
  studentIds.forEach((sid) => {
    push(deps.deadlines.assignmentFinalCloseAt(
      assignment, null, sid, profileByStudent.get(sid) || null,
      { privateOverride: privateByStudent.has(sid) ? privateByStudent.get(sid) : undefined },
    ));
  });
  return Math.max(...closes);
};

/*
 * BEFORE THE SOLUTIONS COST A LATE PASS, THE STUDENT CHOOSES (owner,
 * 2026-12-09).
 *
 * Showing the worked solutions writes the record that refuses a Late Pass on
 * this assignment (below). Students opened this page, which loaded by itself,
 * and lost the pass without being told. So when the record does not exist yet
 * and the server's own check says a Late Pass could reopen this work now
 * (`latePassCheck`: checkLatePassUse's decision, which writes nothing), the
 * solutions are not shown until the student says so:
 *
 *   data.latePass === 'ask'           the page's first call: answer
 *                                     `{ latePassChoice }`, show and write nothing
 *   data.latePass === 'seeSolutions'  "See the solutions anyway": go on, and
 *                                     the record is written as before
 *   neither (a page from before this) refuse, in words: never the silent lock
 *
 * When no pass could reopen the work (none held, a make-up, a test, the
 * weekly limit, already used...), nothing is asked and nothing changes.
 * If the check itself fails, a page that asked gets the choice (one more
 * press, nothing lost), and an older page goes on as it always did.
 */
const LATE_PASS_CHOICE = Object.freeze({ ASK: "ask", SEE_SOLUTIONS: "seeSolutions" });
const LATE_PASS_CHOICE_REFUSAL = "A Late Pass can still reopen this assignment. Seeing the solutions would end that. Reload this page to choose.";

/*
 * AND WHILE AN ANSWER THAT ARRIVED LATE WAITS FOR THE TEACHER (owner,
 * 2026-12-24). It can still count, but the student may have others on another
 * device: one that arrives after the solutions were seen does not. So the page
 * asks first here too (`lateAnswersWaiting`, with no solutions), with or
 * without a pass. `data.lateAnswers === 'ask'` is a page that can; one from
 * before this is refused in words.
 *
 * An answer still on its way cannot be asked about: the server learns of it
 * only when it arrives.
 */
const LATE_ANSWERS_CHOICE_REFUSAL = "Some of your answers arrived after this assignment closed, and your teacher has not decided yet. Reload this page to choose if you want to look at the solutions now.";

/** The student's answers that arrived late on one assignment: how many wait, and by question what became of them. */
async function lateAnswersOn({ db, studentId, assignmentId }) {
  const { LATE_ARRIVAL_DECLINED_REASON, LATE_ARRIVAL_REASON, receiptIsHeld } = await import("../shared/lateArrivals.mjs");
  const { docs } = await db.collection("studentSubmissionReceipts")
    .where("studentId", "==", studentId).where("assignmentId", "==", assignmentId)
    .where("reason", "in", [LATE_ARRIVAL_REASON, LATE_ARRIVAL_DECLINED_REASON])
    .select("questionIndex", "disposition", "reason")
    .get();
  const receipts = docs.map((entry) => entry.data() || {});
  const held = receipts.filter(receiptIsHeld);
  return {
    waiting: held.length,
    byIndex: Object.fromEntries([
      ...receipts.filter((receipt) => receipt.reason === LATE_ARRIVAL_DECLINED_REASON).map((receipt) => [receipt.questionIndex, "declined"]),
      ...held.map((receipt) => [receipt.questionIndex, "waiting"]),
    ]),
  };
}

/**
 * How many late answers wait on one assignment whose solutions the student has
 * not opened: what the closed assignment's screen asks about before it draws
 * the practice copy. Zero once they were opened. It writes nothing.
 */
async function lateAnswersBeforePractice({ db, studentId, assignmentId }) {
  if (!studentId || !assignmentId || assignmentId.includes("/")) return 0;
  const [opened, { waiting }] = await Promise.all([
    db.collection("grades").doc(studentId).collection(REVIEW_MY_WORK_OPENS_COLLECTION).doc(assignmentId).get(),
    lateAnswersOn({ db, studentId, assignmentId }),
  ]);
  return opened?.exists ? 0 : waiting;
}

async function choiceBeforeSolutions({ gradeRef, assignmentId, assignment, data, waiting, ...rest }) {
  if (clean(data?.latePass, 20) === LATE_PASS_CHOICE.SEE_SOLUTIONS) return null;
  const opened = await gradeRef.collection(REVIEW_MY_WORK_OPENS_COLLECTION).doc(assignmentId).get();
  if (opened?.exists) return null;
  const pass = await latePassChoiceBeforeSolutions({ assignmentId, assignment, data, ...rest });
  if (!waiting) return pass;
  if (pass) return { ...pass, lateAnswersWaiting: waiting };
  if (clean(data?.lateAnswers, 20) !== LATE_PASS_CHOICE.ASK) throw new HttpsError("failed-precondition", LATE_ANSWERS_CHOICE_REFUSAL);
  return { assignmentId: String(assignmentId), title: clean(assignment?.title, 200) || null, lateAnswersWaiting: waiting };
}

async function latePassChoiceBeforeSolutions({ db, studentId, assignmentId, assignment, data, latePassCheck }) {
  if (typeof latePassCheck !== "function") return null;
  const asked = clean(data?.latePass, 20);
  let answer = null;
  let failed = false;
  try {
    answer = await latePassCheck({ db, studentId, assignmentId });
  } catch {
    failed = true;
  }
  if (failed && asked !== LATE_PASS_CHOICE.ASK) return null;
  if (!failed && answer?.allowed !== true) return null;
  if (asked !== LATE_PASS_CHOICE.ASK) throw new HttpsError("failed-precondition", LATE_PASS_CHOICE_REFUSAL);
  return {
    assignmentId: String(assignmentId),
    title: clean(assignment?.title, 200) || null,
    latePassChoice: {
      // The server's own words for what the pass would do, when it answered.
      sentence: clean(answer?.sentence, 300) || null,
      windowEndsWords: clean(answer?.windowEndsWords, 60) || null,
      passesHeld: Number.isInteger(answer?.passesHeld) ? answer.passesHeld : null,
    },
  };
}

/**
 * The record that refuses a Late Pass on this assignment from now on, created
 * the first time and given the latest time at each one after, in ONE transaction that reads the student's
 * own override, the document a Late Pass writes: a Late Pass and this record
 * cannot both succeed. False (and nothing written) when a pass reopened the
 * work since the caller's check.
 */
async function recordSolutionsOpened({ db, deps, gradeRef, overrideId, assignment, assignmentId, studentId, profile, now }) {
  // Only a stand-in database with no transactions (an older unit test) skips
  // the record; any real failure fails the request, and the student retries.
  if (typeof db.runTransaction !== "function") return true;
  const openRef = gradeRef.collection(REVIEW_MY_WORK_OPENS_COLLECTION).doc(assignmentId);
  const overrideRef = overrideId ? db.collection(deps.overrides.STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).doc(overrideId) : null;
  const stamp = await districtStampFor();
  return db.runTransaction(async (transaction) => {
    const [overrideNow, openNow] = await Promise.all([
      overrideRef ? transaction.get(overrideRef) : Promise.resolve(null),
      transaction.get(openRef),
    ]);
    const closeNow = deps.deadlines.assignmentFinalCloseAt(
      assignment, null, studentId, profile,
      { privateOverride: overrideNow?.exists ? overrideNow.data() || null : (overrideNow ? null : undefined) },
    );
    if (closeNow === null || !(Number(now) > Number(closeNow))) return false;
    // The first time and the latest: a close that moved may have passed again.
    if (!openNow.exists) transaction.create(openRef, stamp(openRef, { assignmentId, firstOpenedAtMs: Number(now), lastOpenedAtMs: Number(now) }));
    else transaction.set(openRef, stamp(openRef, { ...openNow.data(), lastOpenedAtMs: Number(now) }, { stored: openNow }));
    return true;
  });
}

/*
 * "PRACTICE ANYWAY" ON CLOSED WORK A LATE PASS COULD STILL REOPEN (owner,
 * 2026-12-09; the integrity gap found with it).
 *
 * The closed assignment's no-credit copy ("Try it again") shows the same
 * questions a Late Pass would reopen, marks each try right or wrong and shows
 * the worked solution, all in the browser: until now it wrote no record, so a
 * student could read the answers there and then reopen the work for credit.
 * The workspace now asks first (ClosedWorkLatePass.jsx), and "Practice
 * anyway" calls this: the same record Review My Work writes. It shows
 * nothing and reads only the caller's own record; anything named in the
 * request but the assignment is ignored.
 */
async function recordClosedPracticeHandler({ db, auth, data, now = Date.now() } = {}) {
  const studentId = clean(auth?.studentId, 200);
  if (!studentId) throw new HttpsError("permission-denied", "Sign in as a student.");
  const assignmentId = clean(data?.assignmentId, 400);
  if (!assignmentId || assignmentId.includes("/")) throw new HttpsError("invalid-argument", "Choose an assignment.");
  const deps = await reviewMyWorkDeps();
  const gradeRef = db.collection("grades").doc(studentId);
  const overrideId = deps.overrides.studentAssignmentOverrideId(studentId, assignmentId);
  const [gradeSnap, assignmentSnap] = await Promise.all([gradeRef.get(), db.collection("assignments").doc(assignmentId).get()]);
  if (!assignmentSnap?.exists) throw new HttpsError("not-found", "That assignment is no longer available.");
  if (!gradeSnap?.exists) throw new HttpsError("failed-precondition", "Your class record is not ready yet.", { retry: true });
  const assignment = { id: assignmentSnap.id, ...assignmentSnap.data() };
  const gradeData = gradeSnap.data() || {};
  if (!assignedToClass(assignment, clean(gradeData.classId, 200) || null)) {
    throw new HttpsError("permission-denied", "This assignment is not assigned to your class.");
  }
  const recorded = await recordSolutionsOpened({ db, deps, gradeRef, overrideId, assignment, assignmentId, studentId, profile: gradeData.profile || null, now });
  // Open for this student (a Late Pass reopened it a moment ago): nothing to record.
  return { assignmentId, recorded: recorded === true };
}

async function loadMyReviewWorkHandler({ db, auth, data, now = Date.now(), latePassCheck = null } = {}) {
  const studentId = clean(auth?.studentId, 200);
  if (!studentId) throw new HttpsError("permission-denied", "Review My Work is available to signed-in students.");
  const assignmentId = clean(data?.assignmentId, 400);
  // One document id, never a path: "asg/sub/doc" would otherwise address a
  // document in a subcollection of assignments.
  if (!assignmentId || assignmentId.includes("/")) throw new HttpsError("invalid-argument", "Choose an assignment to review.");

  const deps = await reviewMyWorkDeps();
  const gradeRef = db.collection("grades").doc(studentId);
  const overrideId = deps.overrides.studentAssignmentOverrideId(studentId, assignmentId);
  const [gradeSnap, assignmentSnap, privateSnap] = await Promise.all([
    gradeRef.get(),
    db.collection("assignments").doc(assignmentId).get(),
    overrideId
      ? db.collection(deps.overrides.STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).doc(overrideId).get()
      : Promise.resolve(null),
  ]);
  if (!assignmentSnap?.exists) throw new HttpsError("not-found", "That assignment is no longer available.");
  if (!gradeSnap?.exists) throw new HttpsError("failed-precondition", "Your class record is not ready yet.", { retry: true });

  const assignment = { id: assignmentSnap.id, ...assignmentSnap.data() };
  // The records whole: their parts and family pins are stored beside the grades document.
  const gradeData = await hydrateGradeData({ db, gradeRef, gradeData: gradeSnap.data() || {}, assignmentIds: [assignmentId] });
  const classId = clean(gradeData.classId, 200) || null;
  if (isTestCycleAssignment(assignment, deps)) {
    throw new HttpsError("failed-precondition", "Test results are reviewed in the test's own results page.");
  }
  if (hiddenFromStudents(assignment, deps)) {
    throw new HttpsError("failed-precondition", "Your teacher has put this assignment away, so it cannot be reviewed right now.");
  }
  if (!assignedToClass(assignment, classId)) {
    throw new HttpsError("permission-denied", "This assignment is not assigned to your class.");
  }

  const privateOverride = privateSnap?.exists ? privateSnap.data() || null : (privateSnap ? null : undefined);
  const finalCloseAtMs = deps.deadlines.assignmentFinalCloseAt(
    assignment, null, studentId, gradeData.profile || null, { privateOverride },
  );
  if (finalCloseAtMs === null || !(Number(now) > Number(finalCloseAtMs))) {
    throw new HttpsError("failed-precondition", "Your answers and solutions appear here after this assignment closes.");
  }
  /*
   * NOT WHILE ANY CLASSMATE CAN STILL ANSWER.
   *
   * Closed for this student is not closed for the class: a classmate's
   * extension, private deadline or extended-time accommodation — in ANY class
   * the assignment is assigned to — can keep the same fixed questions
   * answerable. A worked solution shown now could be passed to them, so the
   * panel waits until the latest deadline anyone assigned this work holds has
   * passed. The message names no one, no reason and no date.
   */
  let classCloseAtMs;
  try {
    classCloseAtMs = await latestAudienceFinalCloseAt({ db, assignment, assignmentId, deps });
  } catch {
    // A refusal a retry can change (the browser keeps "Try again" for it, NAV-1).
    throw new HttpsError("failed-precondition", "Your answers and solutions cannot be shown right now. Try again later.", { retry: true });
  }
  // No date in this message: the latest deadline is someone else's.
  if (classCloseAtMs === null || !(Number(now) > Number(classCloseAtMs))) {
    throw new HttpsError("failed-precondition", "Your answers and solutions appear here once this assignment has closed for your whole class.");
  }
  const withholdWarmup = warmupReopenPending({ assignment, now, deps });
  const questions = runtimeQuestionsFromAssignment(assignment);
  if (feedbackHeld(assignment, questions, deps.policies)) {
    throw new HttpsError("failed-precondition", "Your teacher has not released feedback for this assignment yet.");
  }

  // Every gate above has passed: the solutions would be shown now. First the
  // student's choice, when a Late Pass could still reopen this work or an
  // answer waits for the teacher. Unread, nothing is shown: a retry can tell.
  let lateAnswers;
  try {
    lateAnswers = await lateAnswersOn({ db, studentId, assignmentId });
  } catch {
    throw new HttpsError("failed-precondition", "Your answers and solutions cannot be shown right now. Try again later.", { retry: true });
  }
  const choice = await choiceBeforeSolutions({ db, gradeRef, studentId, assignmentId, assignment, data, latePassCheck, waiting: lateAnswers.waiting });
  if (choice) return choice;

  const resolvedOverride = deps.overrides.resolveStudentOverride({ assignment, studentId, privateOverride });
  const excused = deps.overrides.resolveStudentDeadlines({ assignment, override: resolvedOverride }).excused === true;

  // Items this student was not responsible for: a reduced-workload
  // accommodation, and Practice under an active Practice Pass.
  const omitted = await studentWorkloadIndices.studentOmittedFor({ assignment, gradeData, assignmentId, nowValue: Number(now) });
  const practiceIndices = questions
    .map((question, index) => (question?.teacherExcluded !== true && String(question?.activityRole || "").toLowerCase() === "practice" ? index : null))
    .filter((index) => index !== null);
  if (practiceIndices.length && classId) {
    const redemptionSnap = await db.collection(CLASS_POINT_REWARD_REDEMPTIONS_COLLECTION)
      .doc(deps.rewards.practicePassRedemptionId({ studentId, classId, assignmentId, rewardCode: deps.rewards.PRACTICE_PASS_REWARD_CODE }))
      .get();
    if (deps.rewards.isActivePracticePassRedemption(redemptionSnap?.exists ? redemptionSnap.data() : null)) {
      practiceIndices.forEach((index) => omitted.add(index));
    }
  }

  const tracker = isObject(gradeData.gradesByAssignment?.[assignmentId]) ? gradeData.gradesByAssignment[assignmentId] : {};
  const attemptedIndices = questions
    .map((question, index) => index)
    .filter((index) => questions[index]?.teacherExcluded !== true
      && !(withholdWarmup && isWarmupRole(questions[index]?.activityRole))
      && questionWasAttempted(tracker[String(index)] ?? tracker[index]));
  const evidenceSnaps = await Promise.all(attemptedIndices.map((index) => gradeRef
    .collection(RESPONSE_INSPECTION_EVIDENCE_COLLECTION)
    .doc(deps.inspector.responseInspectionEvidenceDocumentId({ assignmentId, questionIndex: index }))
    .get()));
  const evidenceByIndex = Object.fromEntries(attemptedIndices.map((index, position) => [
    index,
    evidenceSnaps[position]?.exists ? evidenceSnaps[position].data() || null : null,
  ]));

  const overrides = gradeData.teacherGradeOverridesByAssignment?.[assignmentId] || {};
  const anyCorrection = Object.entries(overrides).some(([key, value]) => !key.startsWith("__") && value?.active === true);
  const audits = anyCorrection
    ? (await gradeRef.collection(GRADE_OVERRIDE_AUDITS_COLLECTION)
      .where("assignmentId", "==", assignmentId)
      .limit(100)
      .get()).docs.map((snapshot) => snapshot.data() || {})
    : [];

  // The first time the worked solutions are shown, it is recorded: a Late
  // Pass cannot reopen work whose solutions the student has seen
  // (docs/plans/2026-12-04-late-pass.md, Q6; latePassStore.mjs). Only the
  // first open is written (`create`).
  //
  // In ONE transaction that reads the student's own override, the document a
  // Late Pass writes (latePassStore.mjs spendLatePass reads this record and
  // writes that one): a Late Pass and this open cannot both succeed. If a
  // pass reopened the work since the check above, nothing is shown.
  const stillClosed = await recordSolutionsOpened({ db, deps, gradeRef, overrideId, assignment, assignmentId, studentId, profile: gradeData.profile || null, now });
  if (!stillClosed) {
    throw new HttpsError("failed-precondition", "Your answers and solutions appear here after this assignment closes.");
  }

  return projectReviewMyWork({
    assignment, assignmentId, studentId, classId, gradeData, evidenceByIndex, audits, omitted, excused, withholdWarmup, lateAnswersByIndex: lateAnswers.byIndex, deps,
  });
}

module.exports = {
  INTEGRITY_REASON_LABELS,
  REVIEW_MY_WORK_OPENS_COLLECTION,
  LATE_PASS_CHOICE,
  LATE_PASS_CHOICE_REFUSAL,
  LATE_ANSWERS_CHOICE_REFUSAL,
  OUTCOME,
  PART_VERDICT,
  SOLUTION_SOURCE,
  reviewMyWorkDeps,
  warmupReopenPending,
  assignmentAudience,
  sanitizeSubmittedResponse,
  projectReviewMyWork,
  loadMyReviewWorkHandler,
  recordClosedPracticeHandler,
  lateAnswersBeforePractice,
};
