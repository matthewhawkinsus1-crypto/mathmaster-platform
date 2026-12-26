/*
 * HOW MANY STORED "MASTERED" SKILLS HAVE NO RIGHT ANSWER TO A HARDER QUESTION
 * (scripts/report-mastered-without-harder-right.mjs;
 * docs/handoffs/lanes/mastered-needs-right.md).
 *
 * Mastered has needed a DOK-3 question on the record, answered right or wrong.
 * The owner has ruled that it must be answered RIGHT. This counts, for the
 * skills stored as Mastered now, which already have that right answer in the
 * student's stored evidence and which do not. It decides and changes nothing.
 *
 * READ ONLY. It calls collection/doc/orderBy/select/limit/startAfter/get and
 * getAll, never a write (tests/platform/masteredWithoutHarderRightReport.test.mjs
 * runs it on a database that throws on one). It gives back numbers only: no
 * student, no skill, no name, no answer.
 *
 * TWO COUNTS. The stored records (gatherMasteredWithoutHarderRight), and what
 * students' screens will stop showing as Mastered on the day the rule is
 * switched on (gatherSwitchOnDay): the assignment average alone then shows
 * Secure at most (the owner, "Yes to 167").
 *
 * HOW A SKILL IS READ. The evidence goes through the trigger's own reading and
 * scorer (functions/shared/masteryScoring.mjs), so which skill an answer
 * counts for, what is one question, and which attempt at it is final are the
 * trigger's, not this file's. "Right" is the final attempt recorded right.
 * Answers are read in the order of their stored times, as the rescoring tool
 * reads them (rescoreProfilesFromEvidence). Answers removed from mastery
 * (pathChoiceMasteryRemoval.mjs) are left out.
 *
 * NOT PROVABLE IS NOT WRONG. When no right DOK-3 answer is found, the skill is
 * called "answered, not right" only if a DOK-3 answer is there and the
 * evidence holds at least as many questions as the record counts. Otherwise
 * the right answer may be one that is not stored, and it is counted apart.
 */
import { MASTERY_RULE, MASTERY_STATUS, isMasteredProfile } from '../../functions/shared/masteryRule.mjs';
import { applyMasteryEvent, masteryEventFacts } from '../../functions/shared/masteryScoring.mjs';
import { assignmentsWithSplitRecords, hydrateGradeDocument } from '../../functions/shared/gradeEntryStorage.mjs';
import { studentAssignmentView } from '../../functions/shared/studentAssignmentOverrides.mjs';
import { buildUnifiedMasteryProfiles } from '../../src/platform/mastery/unifiedMastery.js';
import { assignmentIsForStudent } from '../../src/assignmentLifecycle.js';
import { toDisplayCode } from '../../src/utils/teksUtils.js';
import { VOIDED_EVIDENCE_FIELD, voidedEventKeys } from './pathChoiceMasteryRemoval.mjs';

export const DEFAULT_PAGE_SIZE = 100;
export const PROFILE_FIELDS = Object.freeze(['profiles', VOIDED_EVIDENCE_FIELD]);
/** What decides the skill, the question, the final attempt, right or not, and the level. */
export const EVENT_FIELDS = Object.freeze([
  'eventKey', 'studentId', 'occurredAt', 'alignmentKeys', 'masteryEvidenceKeys',
  'source.kind', 'source.assignmentId', 'source.questionIndex', 'source.masteryEligible',
  'performance.isCorrect', 'performance.attemptNumber',
  'questionSnapshot.questionId', 'questionSnapshot.questionInstanceId', 'questionSnapshot.dok',
]);
/** What the student's app builds the assignment record from (scripts/backfill-mastery-scoring.mjs). */
export const STUDENT_FIELDS = Object.freeze(['gradesByAssignment', 'supportUsageByAssignment', 'classId', 'classPeriod']);

export const KIND = Object.freeze({
  RIGHT: 'right',
  NOT_RIGHT: 'answeredNotRight',
  SOME_MISSING: 'answeredNotRightSomeMissing',
  NONE_FOUND: 'noHarderAnswerFound',
});

const num = (value) => (Number.isFinite(Number(value)) ? Number(value) : 0);
const isPlain = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/** Skill code -> the final answer to each question: Map(question -> { isCorrect, dok }). */
export const finalAnswersBySkill = ({ studentId, events = [], voided = new Set(), helpers }) => {
  const ordered = [...events].sort((a, b) => num(a.evidence?.occurredAt) - num(b.evidence?.occurredAt) || String(a.id).localeCompare(String(b.id)));
  const entries = {};
  const finals = {};
  ordered.forEach(({ id, evidence }) => {
    if (!isPlain(evidence)) return;
    if (evidence.studentId && String(evidence.studentId) !== String(studentId)) return; // as the trigger
    if (voided.has(String(evidence.eventKey || id))) return;
    const facts = masteryEventFacts(evidence, helpers, { eventId: id });
    facts.codes.forEach((code) => {
      const { entry, changed } = applyMasteryEvent(entries[code], facts, code, { now: 0 });
      if (!changed) return; // an older attempt than the one counted
      entries[code] = entry;
      (finals[code] ??= new Map()).set(facts.questionId, { isCorrect: facts.isCorrect, dok: facts.dok });
    });
  });
  return finals;
};

/** Which of the four KINDs one stored Mastered skill is. */
export const kindOf = (entry, finals = new Map()) => {
  const harder = [...finals.values()].filter(({ dok }) => num(dok) >= MASTERY_RULE.masteredDok);
  if (harder.some(({ isCorrect }) => isCorrect)) return KIND.RIGHT;
  if (!harder.length) return KIND.NONE_FOUND;
  const counted = num(entry?.accumulator?.eligibleEvents ?? entry?.dimensions?.eligibleGradeLevelEvents)
    + num(entry?.accumulator?.modifiedEvents ?? entry?.dimensions?.modifiedEvidenceEvents);
  return finals.size >= counted ? KIND.NOT_RIGHT : KIND.SOME_MISSING;
};

/** The student and their assignments as the student's app builds them. */
const studentInputs = async (db, studentId, stored, assignmentOf) => {
  // A record stored split has its support flags beside the grades document (gradeEntryStorage.mjs), and help changes the average.
  const split = assignmentsWithSplitRecords(stored);
  const detail = split.length ? await db.getAll(...split.map((id) => db.collection('grades').doc(studentId).collection('responseDetail').doc(id))) : [];
  const data = hydrateGradeDocument(stored, Object.fromEntries(detail.filter((snapshot) => snapshot.exists).map((snapshot) => [snapshot.id, snapshot.data()])));
  const gradesByAssignment = isPlain(data.gradesByAssignment) ? data.gradesByAssignment : {};
  const assignments = (await assignmentOf(Object.keys(gradesByAssignment)))
    // As the student's app holds it (studentAssignmentScope.js studentScopedAssignment, which loads the
    // Firebase client and so cannot be loaded here), but for the staff names it also takes off a DOL.
    .map(([id, assignment]) => ({ id, ...studentAssignmentView(assignment, { studentId }) }))
    .filter((assignment) => assignmentIsForStudent(assignment, { classId: data.classId || null, classPeriod: data.classPeriod }));
  return { student: { id: studentId, gradesByAssignment, supportUsageByAssignment: data.supportUsageByAssignment || {} }, assignments };
};

// Assignments are shared by a class, so the latest ones read are kept; bounded, because each holds its questions.
const ASSIGNMENTS_KEPT = 300;
const assignmentReader = (db) => {
  let kept = new Map();
  return async (ids) => {
    const missing = ids.filter((id) => !kept.has(id));
    const read = [];
    for (let start = 0; start < missing.length; start += 100) {
      // eslint-disable-next-line no-await-in-loop
      read.push(...await db.getAll(...missing.slice(start, start + 100).map((id) => db.collection('assignments').doc(id))));
    }
    const found = new Map([
      ...ids.filter((id) => kept.has(id)).map((id) => [id, kept.get(id)]),
      ...read.map((snapshot) => [snapshot.id, snapshot.exists ? snapshot.data() || {} : null]),
    ]);
    kept = new Map([...[...kept].filter(([id]) => !found.has(id)), ...found].slice(-ASSIGNMENTS_KEPT));
    return ids.map((id) => [id, found.get(id)]).filter(([, assignment]) => assignment);
  };
};

/** The skills this student's screens show as Mastered, by the student app's own code, with the rule off or on. */
export const masteredOnScreen = ({ student, assignments, serverProfiles, ruleOn }) => {
  const was = [globalThis.__RECORD_RIGHT_BY_DOK__, globalThis.__MASTERED_NEEDS_HARDER_RIGHT__];
  globalThis.__RECORD_RIGHT_BY_DOK__ = ruleOn;
  globalThis.__MASTERED_NEEDS_HARDER_RIGHT__ = ruleOn;
  try {
    const unified = buildUnifiedMasteryProfiles({ student, assignments, serverProfiles });
    return new Set(Object.keys(unified).filter((code) => unified[code].mastery.status === MASTERY_STATUS.MASTERED));
  } finally {
    [globalThis.__RECORD_RIGHT_BY_DOK__, globalThis.__MASTERED_NEEDS_HARDER_RIGHT__] = was;
  }
};

/**
 * What the day the rule is switched on changes on screen: every student with a
 * grades document, their screens built twice, with the rule off and with it on.
 */
export const gatherSwitchOnDay = async ({ db, documentId, pageSize = DEFAULT_PAGE_SIZE }) => {
  const report = { students: 0, shown: 0, drop: 0, studentsDropping: 0 };
  const assignmentOf = assignmentReader(db);
  const query = db.collection('grades').orderBy(documentId).select(...STUDENT_FIELDS);
  let last = null;
  for (;;) {
    let page = query.limit(pageSize);
    if (last) page = page.startAfter(last);
    // eslint-disable-next-line no-await-in-loop
    const { docs } = await page.get();
    // eslint-disable-next-line no-await-in-loop
    const profiles = docs.length ? await db.getAll(...docs.map((doc) => db.collection('studentMasteryProfiles').doc(doc.id)), { fieldMask: ['profiles'] }) : [];
    for (const [index, snapshot] of docs.entries()) {
      // eslint-disable-next-line no-await-in-loop
      const inputs = await studentInputs(db, snapshot.id, snapshot.data() || {}, assignmentOf);
      const serverProfiles = profiles[index].exists ? profiles[index].data()?.profiles || {} : {};
      const off = masteredOnScreen({ ...inputs, serverProfiles, ruleOn: false });
      const on = masteredOnScreen({ ...inputs, serverProfiles, ruleOn: true });
      const dropped = [...off].filter((code) => !on.has(code)).length;
      report.students += 1;
      report.shown += off.size;
      report.drop += dropped;
      if (dropped) report.studentsDropping += 1;
    }
    if (docs.length < pageSize) return report;
    last = docs.at(-1);
  }
};

export const gatherMasteredWithoutHarderRight = async ({ db, documentId, helpers, pageSize = DEFAULT_PAGE_SIZE }) => {
  const report = {
    students: 0, studentsWithMastered: 0, mastered: 0, studentsWithoutRight: 0,
    kinds: Object.fromEntries(Object.values(KIND).map((kind) => [kind, 0])),
  };
  const query = db.collection('studentMasteryProfiles').orderBy(documentId).select(...PROFILE_FIELDS);
  let last = null;
  for (;;) {
    let page = query.limit(pageSize);
    if (last) page = page.startAfter(last);
    // eslint-disable-next-line no-await-in-loop
    const { docs } = await page.get();
    for (const snapshot of docs) {
      const stored = snapshot.data() || {};
      report.students += 1;
      const mastered = Object.entries(isPlain(stored.profiles) ? stored.profiles : {}).filter(([, entry]) => isPlain(entry) && isMasteredProfile(entry));
      if (!mastered.length) continue;
      report.studentsWithMastered += 1;
      report.mastered += mastered.length;
      // eslint-disable-next-line no-await-in-loop
      const evidence = await db.collection('grades').doc(snapshot.id).collection('evidenceEvents').select(...EVENT_FIELDS).get();
      const finals = finalAnswersBySkill({
        studentId: snapshot.id,
        events: evidence.docs.map((doc) => ({ id: doc.id, evidence: doc.data() })),
        voided: voidedEventKeys(stored),
        helpers,
      });
      let without = 0;
      mastered.forEach(([key, entry]) => {
        const kind = kindOf(entry, finals[toDisplayCode(key)]);
        report.kinds[kind] += 1;
        if (kind !== KIND.RIGHT) without += 1;
      });
      if (without) report.studentsWithoutRight += 1;
    }
    if (docs.length < pageSize) return report;
    last = docs.at(-1);
  }
};

export const withoutRight = (report) => report.mastered - report.kinds[KIND.RIGHT];

/** The screen: counts only. */
export const countLines = (report) => [
  `Students with a stored mastery record: ${report.students}`,
  `Skills stored as Mastered: ${report.mastered} (${report.studentsWithMastered} students)`,
  '',
  `1. A harder question (DOK 3) answered right is in the evidence: ${report.kinds[KIND.RIGHT]}`,
  `2. No right answer to a harder question can be shown: ${withoutRight(report)} (${report.studentsWithoutRight} students)`,
  `     a. answered and not right, with every question the record counts found: ${report.kinds[KIND.NOT_RIGHT]}`,
  `     b. answered and not right, but the record counts more answers than were found, so a right one may be missing: ${report.kinds[KIND.SOME_MISSING]}`,
  `     c. no answer to a harder question was found: ${report.kinds[KIND.NONE_FOUND]}`,
  '',
  'A record written before each question was scored once counts every try as an answer, so it can fall under 2b with nothing missing.',
  'These are today\'s stored records. This count changes none of them, and switching the new rule on removes none by itself.',
];

export const switchOnLines = (report) => [
  'WHAT STUDENTS SEE ON THE DAY THE RULE IS SWITCHED ON',
  `Skills shown as Mastered on student screens now: ${report.shown} (${report.students} students with grades read)`,
  `Of those, skills that will show Secure instead that day: ${report.drop} (${report.studentsDropping} students)`,
  'They are Mastered now only from assignment work, which will show Secure at most. No grade, score or stored record changes.',
];
