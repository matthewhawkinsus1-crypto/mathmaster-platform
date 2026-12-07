import { normalizeQuestionRecord, getQuestionCredit } from '../../attemptPolicy.js';
import { getStoredAssignmentQuestions } from '../contract/storedAssignmentV5.js';
import { projectCurrentAssignmentContent } from '../assignments/currentContentProjection.js';
import { weightedQuestionTotals } from '../grading/questionWeights.js';
import { resolveStudentWorkload } from '../../../functions/shared/reducedWorkload.mjs';

/*
 * TWO NUMBERS BEHIND EVERY GRADE, AND A THIRD ABOUT THE QUESTION ITSELF.
 *
 * A gradebook score of 40% is one of two completely different situations:
 *
 *   answered ten questions, got four right      — an academic finding
 *   answered four questions, got all four right — a completion finding
 *
 * The grade is the same. What the teacher should do about it is not remotely
 * the same, and a column of percentages cannot tell them apart. Every teacher
 * knows this and reconstructs it by clicking into individual students, which is
 * exactly the work a gradebook exists to save.
 *
 *   "Do not convert unanswered work into academic failure."
 *
 * This module does NOT change the grade. An unanswered question is worth zero,
 * because that is what a grade means, and quietly excusing missing work would
 * be its own kind of dishonesty. What it does is return the two figures that
 * explain the grade — accuracy on attempted work, and how much was attempted —
 * so the screen can show a completion problem as a completion problem.
 *
 * THE THIRD NUMBER: WAS THE RIGOR THE SAME?
 *
 *   "The teacher should never have to guess whether two students' scores came
 *    from identical rigor."
 *
 * On an adaptive assignment two students can both score 80% having answered
 * genuinely different questions. That is the point of adaptation, and it makes
 * the two scores incomparable in a way nothing on the screen currently admits.
 * `rigorComparability` reads the delivered evidence and says plainly which of
 * the three cases a teacher is looking at.
 */

const list = (value) => (Array.isArray(value) ? value : []);

export const GRADE_SHAPE = Object.freeze({
  NOT_STARTED: 'notStarted',
  INCOMPLETE: 'incomplete',
  COMPLETE: 'complete',
  // A Practice Pass waiver, never a score. See splitGradesBySection: the
  // waived section is removed from the grade denominator entirely (it is not
  // "complete" and it is not "0 of N attempted") and shown here only so a
  // screen can say plainly that it was excused, not skipped.
  EXCUSED: 'excused',
});

export const SECTION_GRADE_KEYS = Object.freeze([
  'warmup',
  'classwork',
  'practice',
  'dol',
]);

const emptyGradeSplit = () => ({
  score: null,
  attempted: 0,
  total: 0,
  unanswered: 0,
  creditOnAttempted: null,
  shape: GRADE_SHAPE.NOT_STARTED,
});

/**
 * A Practice Pass waiver's split. `total` keeps the real question count (so a
 * screen can still say "3 questions excused") but `score`/`attempted` stay at
 * their unearned defaults -- a waiver is never rewritten into a 100, into
 * attempts, or into evidence. See STRICT ACADEMIC BOUNDARIES in the Phase 5A
 * spec this implements.
 */
const excusedGradeSplit = (total) => ({
  score: null,
  attempted: 0,
  total,
  unanswered: 0,
  creditOnAttempted: null,
  shape: GRADE_SHAPE.EXCUSED,
  excused: true,
});

/** The Practice section's current-content storage indices, from the projection every caller here already builds. */
const practiceIndicesOf = (projection) => projection.entries
  .filter((entry) => entry.logicalRole === 'practice')
  .map((entry) => entry.storageIndex);

// The one place question credit and question weight are combined. Both
// splitGrade() and gradeWeightTotals() go through it, so a grade and the raw
// points behind that grade can never disagree.
const gradeWeightsForIndices = ({ tracker = null, questions = [], indices = [] } = {}) => weightedQuestionTotals({
  tracker,
  questions,
  indices,
  creditForRecord: (record) => getQuestionCredit(normalizeQuestionRecord(record)),
  attemptedForRecord: (record) => normalizeQuestionRecord(record).status !== 'unattempted',
});

const splitGradeForIndices = ({ tracker = null, questions = [], indices = [] } = {}) => {
  const included = Array.isArray(indices) ? indices : [];
  if (!included.length) return emptyGradeSplit();

  let attempted = 0;
  included.forEach((index) => {
    const record = normalizeQuestionRecord(tracker?.[index]);
    if (record.status !== 'unattempted') attempted += 1;
  });

  const weighted = gradeWeightsForIndices({ tracker, questions, indices: included });

  const unanswered = included.length - attempted;
  return {
    score: weighted.score,
    attempted,
    total: included.length,
    unanswered,
    creditOnAttempted: weighted.creditOnAttempted,
    shape: attempted === 0
      ? GRADE_SHAPE.NOT_STARTED
      : unanswered > 0 ? GRADE_SHAPE.INCOMPLETE : GRADE_SHAPE.COMPLETE,
  };
};

/**
 * The grade, and the two numbers that explain it.
 *
 * `score` is exactly what the gradebook has always shown — unchanged, and
 * deliberately so. Everything else is context around it.
 */
/**
 * `practicePassRedeemed` removes Practice's current-content indices from the
 * denominator entirely -- the ONE thing a granted Practice Pass may do to a
 * grade. It never adds a score, an attempt, or evidence; see
 * splitGradesBySection for where the waiver is actually shown.
 */
/*
 * THE STUDENT'S REQUIRED ITEMS, FOR A GRADE.
 *
 * Current content, minus a Practice Pass waiver, minus what the student's
 * reduced-item-count accommodation omits (functions/shared/reducedWorkload.mjs,
 * the same resolver the student runtime and the Classroom passback use). An
 * omitted item is not "missing" and not zero: it is simply not in the
 * denominator — the one thing the accommodation may do to a grade, exactly
 * like a Practice Pass. `supportProfile` is the student's profile
 * (`grades/{id}.profile`, or the normalized view); without one, nothing is
 * omitted, so every existing caller keeps its behaviour.
 */
const requiredIndicesFor = ({ projection, assignment, tracker, practicePassRedeemed, supportProfile }) => {
  const waivedList = practicePassRedeemed ? practiceIndicesOf(projection) : [];
  const waived = new Set(waivedList);
  const base = projection.entries
    .map((entry) => entry.storageIndex)
    .filter((index) => !waived.has(index));
  if (!supportProfile) return { indices: base, omitted: null, base };
  const workload = resolveStudentWorkload({
    assignment,
    profile: supportProfile,
    baseIndices: base,
    tracker,
    practiceWaived: waivedList,
  });
  const omitted = workload.omitted.length ? new Set(workload.omitted) : null;
  return { indices: omitted ? base.filter((index) => !omitted.has(index)) : base, omitted, base, reviewNeeded: workload.reviewNeeded === true };
};

/**
 * The storage indices this student is responsible for in this assignment
 * (requiredIndicesFor above): `omitted` is what a reduced-item accommodation
 * leaves out (a Set, or null), `reviewNeeded` that the reduction needs the
 * teacher. Read by the TEAMS Review of a Unit Test
 * (canonicalGradeProjection.js canonicalTestCycleReviewGrade), so its
 * questions are reduced by the same rule as every lesson section.
 */
export const requiredQuestionIndices = ({ tracker = null, assignment = null, supportProfile = null } = {}) => {
  const projection = projectCurrentAssignmentContent(assignment);
  const { omitted, reviewNeeded } = requiredIndicesFor({ projection, assignment, tracker, practicePassRedeemed: false, supportProfile });
  return { projection, omitted: omitted || null, reviewNeeded: reviewNeeded === true };
};

export const splitGrade = ({
  tracker = null, assignment = null, practicePassRedeemed = false, supportProfile = null,
} = {}) => {
  const projection = projectCurrentAssignmentContent(assignment);
  const { indices: included, omitted, base, reviewNeeded } = requiredIndicesFor({
    projection, assignment, tracker, practicePassRedeemed, supportProfile,
  });
  const questions = getStoredAssignmentQuestions(assignment);
  const split = splitGradeForIndices({ tracker, questions, indices: included });
  if (reviewNeeded) return { ...split, score: null, reviewNeeded: true };
  // Only when the accommodation removed something, so a screen can say "15 of
  // 20" — and every existing split keeps its exact shape.
  return omitted ? { ...split, reducedFrom: base.length } : split;
};

/**
 * The POINTS behind splitGrade(), for the one caller that has to add grades
 * from several assignments together.
 *
 * A percentage cannot be averaged with another percentage without silently
 * inventing a weighting policy: a one-question warm-up and a twelve-question
 * investigation would count the same. The student Grade Center needs a period
 * total, so it needs earned and possible weight rather than the rounded
 * percent — and it must get them from THIS module, computed by the same
 * projection and the same question weights as the grade itself.
 *
 * Deliberately a separate export rather than extra fields on the split: the
 * split is what the teacher gradebook renders, and nothing about one
 * assignment's own grade needs raw weights.
 */
export const gradeWeightTotals = ({
  tracker = null, assignment = null, practicePassRedeemed = false, supportProfile = null,
} = {}) => {
  const projection = projectCurrentAssignmentContent(assignment);
  const { indices, reviewNeeded } = requiredIndicesFor({
    projection, assignment, tracker, practicePassRedeemed, supportProfile,
  });
  if (reviewNeeded) return { possibleWeight: 0, earnedWeight: 0, score: null, reviewNeeded: true };
  const weighted = gradeWeightsForIndices({
    tracker,
    questions: getStoredAssignmentQuestions(assignment),
    indices,
  });
  return {
    possibleWeight: weighted.possibleWeight,
    earnedWeight: weighted.earnedWeight,
    score: weighted.score,
  };
};

/**
 * The four lesson-section grades shown by the teacher gradebook and student
 * working header. This is a view of the SAME canonical tracker data used by the
 * overall grade; it does not create another grade store.
 *
 * V5 flattening treats an explicit question.activityRole as authoritative over
 * its containing section role, so the role list below mirrors that same rule.
 * Teacher-excluded history is removed by the current-content projection before
 * section partitioning. A missing section stays empty rather than borrowing a
 * score from another section.
 */
export const splitGradesBySection = ({
  tracker = null, assignment = null, practicePassRedeemed = false, supportProfile = null,
} = {}) => {
  const projection = projectCurrentAssignmentContent(assignment);
  const questions = getStoredAssignmentQuestions(assignment);
  // The reduction is resolved once, over the whole required set, so each
  // section's total is that section's share of the student's own items.
  const { omitted, reviewNeeded } = requiredIndicesFor({
    projection, assignment, tracker, practicePassRedeemed, supportProfile,
  });

  return Object.fromEntries(SECTION_GRADE_KEYS.map((sectionKey) => {
    const indices = projection.entries
      .filter((entry) => entry.logicalRole === sectionKey)
      .map((entry) => entry.storageIndex);
    if (sectionKey === 'practice' && practicePassRedeemed && indices.length) {
      return [sectionKey, excusedGradeSplit(indices.length)];
    }
    const required = omitted ? indices.filter((index) => !omitted.has(index)) : indices;
    const split = splitGradeForIndices({ tracker, questions, indices: required });
    if (reviewNeeded) return [sectionKey, { ...split, score: null, reviewNeeded: true }];
    return [sectionKey, required.length < indices.length ? { ...split, reducedFrom: indices.length } : split];
  }));
};

/**
 * The sentence a teacher needs beside the score, or null when the score speaks
 * for itself.
 *
 * A completed assignment gets no explanatory line — the grade already means
 * what it appears to mean, and adding a line to every row is how a teacher
 * learns to skip the column.
 */
export const explainGrade = (split) => {
  if (!split || split.total === 0) return null;
  if (split.shape === GRADE_SHAPE.COMPLETE) return null;
  if (split.shape === GRADE_SHAPE.EXCUSED) return null;
  if (split.shape === GRADE_SHAPE.NOT_STARTED) {
    return `Not attempted. This is a ${split.total}-question assignment with no answers recorded — a completion gap, not a performance one.`;
  }
  return `${split.attempted} of ${split.total} answered, ${split.creditOnAttempted}% correct on those. The ${split.unanswered} unanswered question${split.unanswered === 1 ? '' : 's'} ${split.unanswered === 1 ? 'is' : 'are'} missing evidence, not wrong evidence.`;
};

export const COMPARABILITY = Object.freeze({
  UNKNOWN: 'unknown',
  IDENTICAL: 'identical',
  VARIED: 'varied',
});

/**
 * Did these students answer questions of the same rigor?
 *
 * Read from DELIVERED evidence, never from the assignment's declared mode. An
 * assignment set to adaptive can still hand everyone the authored question, and
 * an assignment set to shared cannot vary — but only the evidence knows what
 * actually happened, and the evidence is what the grades came from.
 *
 * Returns UNKNOWN rather than guessing when there is no delivery history.
 * "We do not know whether these scores are comparable" is a useful thing to
 * tell a teacher; a confident wrong answer is not.
 */
export const rigorComparability = ({ evidenceByStudentId = {}, assignmentId = null } = {}) => {
  const perStudent = [];
  Object.entries(evidenceByStudentId).forEach(([studentId, events]) => {
    const relevant = list(events).filter((event) => (
      !assignmentId || String(event?.source?.assignmentId || '') === String(assignmentId)
    ));
    if (!relevant.length) return;
    const bands = new Set();
    const doks = new Set();
    let adapted = false;
    relevant.forEach((event) => {
      const snapshot = event?.questionSnapshot || {};
      if (Number.isFinite(Number(snapshot.difficultyBand))) bands.add(Number(snapshot.difficultyBand));
      if (Number.isFinite(Number(snapshot.dok))) doks.add(Number(snapshot.dok));
      if (snapshot.adapted) adapted = true;
    });
    perStudent.push({
      studentId,
      bands: [...bands].sort((a, b) => a - b),
      doks: [...doks].sort((a, b) => a - b),
      adapted,
      questions: relevant.length,
    });
  });

  if (perStudent.length < 2) {
    return { state: COMPARABILITY.UNKNOWN, students: perStudent, note: 'Not enough delivery history to say whether these scores came from the same rigor.' };
  }

  const signature = (entry) => `${entry.bands.join(',')}|${entry.doks.join(',')}`;
  const signatures = new Set(perStudent.map(signature));
  const anyAdapted = perStudent.some((entry) => entry.adapted);

  if (signatures.size === 1 && !anyAdapted) {
    return {
      state: COMPARABILITY.IDENTICAL,
      students: perStudent,
      note: 'Every student answered questions at the same difficulty and cognitive demand. These scores are directly comparable.',
    };
  }

  return {
    state: COMPARABILITY.VARIED,
    students: perStudent,
    note: 'Students received different difficulty or cognitive demand on this assignment. The scores are not directly comparable — open a student to see what they were actually given and why.',
  };
};

/**
 * What one student was given, in the words a teacher would use.
 *
 * The per-student half of the same question. Returns null when the evidence
 * says nothing was adapted, because "you got what was assigned" needs no
 * explanation.
 */
export const describeDeliveredRigor = (events = [], assignmentId = null) => {
  const relevant = list(events).filter((event) => (
    !assignmentId || String(event?.source?.assignmentId || '') === String(assignmentId)
  ));
  const adapted = relevant.filter((event) => event?.questionSnapshot?.adapted);
  if (!relevant.length) return null;
  if (!adapted.length) {
    return {
      adaptedCount: 0,
      total: relevant.length,
      summary: `All ${relevant.length} question${relevant.length === 1 ? '' : 's'} were delivered exactly as authored.`,
      reasons: [],
    };
  }
  // Reasons are deduplicated: five questions moved for the same reason is one
  // thing a teacher needs to read, not five.
  const reasons = [...new Set(adapted
    .map((event) => event?.adaptation?.reason)
    .filter(Boolean))];
  return {
    adaptedCount: adapted.length,
    total: relevant.length,
    summary: `${adapted.length} of ${relevant.length} questions were adapted for this student. The assigned standard was preserved every time.`,
    reasons,
  };
};

export default splitGrade;
