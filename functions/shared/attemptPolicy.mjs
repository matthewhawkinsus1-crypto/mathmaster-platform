import { resolveStudentDolExtraAttempts } from './studentAssignmentOverrides.mjs';
import { CALCULATOR_TECHNIQUES } from './learningDesignSwitches.mjs';
import { keepTechniqueEvidence } from './calculatorTechniques/testTheAnswerChoices.mjs';

export const MAX_ATTEMPTS_PER_QUESTION = 3;

// An example Classwork opened by itself before a new skill, kept as the fact
// it is (`workedExampleShown: 'auto'`). It is not help the student asked for:
// it is absent from every independence test below, and a record without it
// keeps exactly the shape it had.
const shownExample = (supportUsage) => (supportUsage?.workedExampleShown === 'auto' ? { workedExampleShown: 'auto' } : {});
// "Spot the mistake" answered after a worked example (WE-F), kept the same
// way: a fact for the teacher, never a grade. Whether the choice was right is
// not recorded, it is absent from every independence test, and a record
// without it keeps exactly the shape it had.
const spotTheMistake = (supportUsage) => (supportUsage?.spotTheMistakeUsed === true ? { spotTheMistakeUsed: true } : {});
// A reference card pinned beside the question (WE-H), kept the same way: a
// fact for the teacher, never a grade, absent from every independence test,
// and a record without it keeps exactly the shape it had.
const referenceCard = (supportUsage) => (supportUsage?.referenceCardShown === true ? { referenceCardShown: true } : {});
const MAX_STORED_STEP_GRADES = 80;

const SIMPLE_CHOICE_TYPES = new Set([
  'multianswer',
  'multiplechoice',
  'multiple-choice',
  'singlechoice',
  'single-choice',
  'choice',
  'numberline',
]);

const choiceProfile = (field = {}) => String(
  field?.inputProfile
  ?? field?.inputMode
  ?? field?.type
  ?? '',
).trim().toLowerCase();

const isChoiceField = (field = {}) => (
  ['choice', 'multiplechoice', 'multiple-choice', 'select'].includes(choiceProfile(field))
);

const isRenderedAssignmentChoiceField = (field = {}) => (
  isChoiceField(field)
  || (Array.isArray(field?.options) && field.options.length > 1)
);

/**
 * A pure finite-choice question gets one submission, regardless of section.
 *
 * This is deliberately narrow: mixed tasks such as "choose a classification,
 * then justify it" keep the section's normal instructional attempt policy.
 * Construction tools that happen to contain internal choices are not treated
 * as multiple-choice questions.
 */
export const isChoiceOnlyQuestion = (question = {}) => {
  const type = String(question?.type || question?.toolId || '').trim().toLowerCase();
  const pathQuestionType = String(question?.questionType || '').trim().toLowerCase();
  const fields = [
    // `question?.`: a default parameter does not cover null, and the Recovery
    // runner asks about a question that is not there yet (no practice item,
    // an empty plan) while rendering — a throw here replaced the whole app.
    ...(Array.isArray(question?.answerFields) ? question.answerFields : []),
    ...(Array.isArray(question?.responseFields) ? question.responseFields : []),
    ...(Array.isArray(question?.responses) ? question.responses.filter((field) => field && typeof field === 'object' && !Array.isArray(field)) : []),
  ];

  // My Math Path's generic secure field payload is questionType:"response".
  // Treat it as finite choice only when EVERY response is explicitly a choice.
  if (pathQuestionType === 'response' && fields.length > 0) {
    return fields.every(isChoiceField);
  }

  if (!SIMPLE_CHOICE_TYPES.has(type)) return false;
  if (type === 'numberline') return Array.isArray(question?.choices) && question.choices.length > 1;
  if (type !== 'multianswer') return true;
  return fields.length > 0 && fields.every(isRenderedAssignmentChoiceField);
};

/**
 * Extra DOL attempts a teacher granted: the class grant plus this student's own
 * (an absent student, a device that failed mid-DOL). Both are explicit teacher
 * decisions, so they add; the total stays bounded. The class grant lives on
 * the assignment; the student's own lives in their private override
 * (studentAssignmentOverrides.mjs), which the caller reads with its own
 * authority and passes as `privateOverride` — never a number a browser sent.
 * The browser, submission ingestion and the checkpoint finalizer all resolve
 * it through that one module, so a student never sees an attempt the server
 * would refuse.
 */
export const resolveTeacherGrantedExtraAttempts = ({
  assignment = {},
  activityRole = null,
  classId = null,
  studentId = null,
  privateOverride = undefined,
} = {}) => {
  if (String(activityRole || '').trim().toLowerCase() !== 'dol') return 0;
  return resolveStudentDolExtraAttempts({ assignment, classId, studentId, privateOverride }).total;
};

/*
 * NO STUDENT PROFILE IS READ HERE, ON PURPOSE (FB13, audit A3-90).
 *
 * The "Extra attempts" support (supportEntitlements.mjs) adds a try on My Math
 * Path only, and the catalog label says "(My Math Path)". On an assignment a
 * try is added by one thing, a teacher's explicit and audited grant
 * (resolveTeacherGrantedExtraAttempts above, DOL only). A case manager may
 * expect the support on classroom work too. It is not built, for these
 * reasons, and this is what building it would take.
 *
 * WHERE IT WOULD MATTER. The roles with more than one try (warm-up, classwork,
 * practice, review, corrections) already allow a replacement question once a
 * question that can vary is used up, so a fourth try is worth little there.
 * The roles with one try (DOL, quiz, test) are where it would be wanted, and
 * they need a decision and a flow no number in this function supplies: a DOL
 * withholds a question's outcome until the question is finished
 * (assignmentNavigator.js outcomeWithheld), so a standing extra try from the
 * start leaves the first miss unannounced and the second try blind; a
 * teacher's grant is a recovery step given after the fact
 * (assessmentRecovery.js), when the outcome is already showing. A quiz or
 * test is a secure assessment with its own retest.
 *
 * WHAT IT WOULD TAKE, for the roles that allow more than one try:
 *   1. a `supportExtraAttempts` input here, added only when the base is above
 *      one (a choice-only question and a one-try role stay one try, the rule
 *      attemptsWithEntitlements applies on Path), worked out by ONE function
 *      from resolveSupportEntitlements(profile).extraAttempts;
 *   2. the server passes gradeDocument.profile where it counts attempts
 *      (submissionIngestion.mjs buildIngestedAttempt and
 *      responseCheckpointFinalizer.mjs) and takes the larger of the moment the
 *      student worked and the moment the server heard, as
 *      questionFamilyGrading.mjs familySupportsGranted does;
 *   3. the app passes the signed-in student's profile at every other call
 *      site of this function (fifteen in all): App.jsx handleGradeSubmit,
 *      handleStepGrade, entryMaximumAttempts and the QuestionEngine props,
 *      QuestionEngine.jsx, studentWorkState.js and the teacher's
 *      attemptAnalysis.js, which would otherwise show "4 of 3";
 *   4. a test that fails when a call site forgets it, one that runs a client
 *      record and buildIngestedAttempt over the same fixtures, and a deploy of
 *      functions BEFORE hosting (a client that offers a try the server refuses
 *      loses the student's answer);
 *   5. a 'provided' evidence record on the assignment, because the support
 *      report says "Not recorded in assignments" today, and the label.
 * tests/platform/extraAttemptsDecision.test.mjs fails when any of that is
 * wired without the label and the report changing with it.
 */
// The count from which attempts are unlimited (activityPolicies.mjs
// attemptsAreUnlimited reads it from here, so there is one number).
export const UNLIMITED_ATTEMPTS_AT_LEAST = 500000;

export const resolveQuestionMaximumAttempts = ({
  question = {},
  maximumAttempts = null,
  activityPolicy = null,
  teacherGrantedExtraAttempts = 0,
} = {}) => {
  const requested = Math.max(
    1,
    Number(maximumAttempts ?? activityPolicy?.attempts ?? MAX_ATTEMPTS_PER_QUESTION)
      || MAX_ATTEMPTS_PER_QUESTION,
  );
  // An assignment that declares unlimited attempts (activityPolicies.mjs) has
  // them on every question of its Warm-Up, Classwork and Practice, a
  // choice-only one included: the owner's decision is that no question there
  // closes for running out of tries. The role policy the caller resolved
  // carries the number; nothing here reads the assignment.
  if (requested >= UNLIMITED_ATTEMPTS_AT_LEAST) return requested;
  const base = isChoiceOnlyQuestion(question) ? 1 : requested;
  const teacherBonus = Math.max(0, Math.min(20, Math.floor(Number(teacherGrantedExtraAttempts) || 0)));
  return base + teacherBonus;
};

/*
 * A REPLACEMENT MUST BE A DIFFERENT QUESTION.
 *
 * "Request New Question" appears after every attempt is used and the solution
 * has been shown. For a question that cannot vary, the "new" question was the
 * identical one with a fresh attempt budget — so the student could type in the
 * solution they had just been shown and receive full credit. Choice-only
 * questions were already protected from this; constructed-response questions
 * were not, and the static case is the commonest content on the platform.
 *
 * So every question type now follows the same rule: a replacement is offered
 * only when the question can actually produce a different instance
 * (`canGenerateFresh`, from functions/shared/questionVariability.mjs). The
 * role policy still decides whether replacement exists at all.
 */
export const resolveQuestionReplacementAllowed = ({
  activityPolicy = null,
  canGenerateFresh = false,
} = {}) => {
  if (activityPolicy?.allowReplacement !== true) return false;
  return Boolean(canGenerateFresh);
};

export const emptyQuestionRecord = () => ({
  status: 'unattempted',
  attemptCount: 0,
  totalAttempts: 0,
  variantIndex: 0,
  timeSpent: 0,
  lastAttemptAt: null,
  questionDetails: '',
  lastResponseKey: '',
  stepGrades: [],
  partialCredit: 0,
  bestPartialCredit: 0,
  algebraState: null,
  partGrades: [],
  supportUsage: {
    modified: false,
    accommodations: [],
    modifications: [],
    hintUsed: false,
    teacherAssisted: false,
    scaffoldUsed: false,
    contextScaffoldUsed: false,
    // The inclusion "Let's back up" step, any source. Only a step written for
    // this problem (authored or family) also sets scaffoldUsed; the platform's
    // generic step is recorded here and is not help with the mathematics.
    backUpStepUsed: false,
    // A specific miss message was shown before this attempt (PR #462 review M6c).
    feedbackAssisted: false,
    remediationUsed: false,
    workedExampleUsed: false,
    calculatorUsed: false,
    isMathematicallyIndependent: true,
  },
});

/*
 * WHEN THE STUDENT DID THE WORK — NOT WHEN THE SERVER HEARD ABOUT IT.
 *
 * Both recorders below used to stamp `new Date()` internally, which is right
 * for a student pressing Submit and wrong for every recovery path: a response
 * captured on September 14 and reconciled on September 15 was recorded as
 * September 15. That moves a grade between instructional days, and for a DOL it
 * moves it into the wrong date bucket entirely.
 *
 * So the ACADEMIC OCCURRENCE TIME is now a parameter. An ordinary caller omits
 * it and gets the current time, exactly as before; a recovery caller passes the
 * time it can prove the work happened. The server's own ingestion time is a
 * different fact and lives on the receipt, never on the record.
 */
export const resolveOccurrenceIso = (occurredAt) => {
  if (occurredAt === null || occurredAt === undefined || occurredAt === '') return new Date().toISOString();
  const millis = occurredAt instanceof Date ? occurredAt.getTime() : Number(occurredAt);
  if (!Number.isFinite(millis)) {
    const parsed = Date.parse(String(occurredAt));
    return Number.isFinite(parsed) ? new Date(parsed).toISOString() : new Date().toISOString();
  }
  return new Date(millis).toISOString();
};

const clampPercent = (value) =>
  Math.max(0, Math.min(100, Number.isFinite(Number(value)) ? Number(value) : 0));

// The identity of an algebra state in step credit: one state, however it was
// spaced or dashed. Exported (unchanged) so the server's step verification
// (serverGrading/stepAlgebraStepVerification.mjs) recognizes a state the way
// calculateStepPartialCredit below does.
// A state's identity, not its rendering. Since student push Q a substituted
// group stored as 1(…) / -1(…) is DRAWN (…) / -(…); records written before
// that hold the old 1\left(…\right). A unit coefficient straight before a
// group, at the start or after = + - ( , {, is dropped, so both renderings of
// one state give one key: continuity (stepAlgebraStepVerification) and the
// partial-credit dedupe below hold across the deploy. Dropping a 1 never
// merges two different values.
// The same holds for MathJS's TeX tie: since pass 3 (Q-31) an implicit product
// is written 2 x, not 2~ x. A tie is only spacing, so it goes with the spaces
// and records from either side of that deploy give one key.
// And for a number after a letter (GR27): x · 1 was drawn x1 and is now drawn
// x(1). A letter straight before a bracketed plain number is only ever that
// product on the board, so both drawings give the key x1.
export const compactStepStateKey = (value) => String(value || '')
  .replace(/[\s~]+/g, '')
  .replace(/[−–—]/g, '-')
  .replace(/(^|[=+\-(,{])1\\left\(/g, '$1\\left(')
  .replace(/(?<=[A-Za-z])\\left\((\d+(?:\.\d+)?)\\right\)/g, '$1');

export const calculateStepPartialCredit = (stepGrades = [], variantIndex = 0) => {
  const currentSteps = (Array.isArray(stepGrades) ? stepGrades : []).filter(
    (step) => Number(step?.variantIndex) === Number(variantIndex),
  );
  if (!currentSteps.length) return 0;

  // A step rubric has one planned denominator. Taking a longer but valid route
  // must not make already-earned credit shrink, so extra steps do not keep
  // inflating the denominator. Also prevent cycling through the same equation
  // states from farming partial credit.
  const expectedTotal = currentSteps.reduce(
    (maximum, step) => Math.max(maximum, Math.max(0, Number(step?.expectedTotalPoints) || 0)),
    0,
  );
  const visitedStates = new Set();
  const firstBefore = compactStepStateKey(currentSteps[0]?.equationBefore);
  if (firstBefore) visitedStates.add(firstBefore);

  let earned = 0;
  let fallbackPossible = 0;
  currentSteps.forEach((step) => {
    const afterKey = compactStepStateKey(step?.equationAfter);
    const acceptedProductive = step?.accepted !== false && step?.productive !== false;
    const newState = !afterKey || !visitedStates.has(afterKey);
    if (acceptedProductive && newState) {
      earned += Math.max(0, Number(step?.earned) || 0);
      fallbackPossible += Math.max(0, Number(step?.possible) || 0);
    }
    if (afterKey) visitedStates.add(afterKey);
  });

  const possible = expectedTotal > 0 ? expectedTotal : fallbackPossible;
  const rawPercent = possible > 0 ? Math.round((earned / possible) * 100) : 0;
  // Full correctness still requires finishing the problem. Partial work can
  // earn substantial credit, but never impersonates a correct final solution.
  return Math.min(90, clampPercent(rawPercent));
};

export const normalizeQuestionRecord = (record) => {
  if (!record) return emptyQuestionRecord();
  if (typeof record === 'string') {
    return {
      ...emptyQuestionRecord(),
      status: record,
      attemptCount: record === 'incorrect' || record === 'attempted' ? 1 : 0,
    };
  }

  const legacyStatus = record.status || 'unattempted';
  const status = legacyStatus === 'incorrect' ? 'attempted' : legacyStatus;
  const attemptCount = Number.isFinite(Number(record.attemptCount))
    ? Math.max(0, Number(record.attemptCount))
    : status === 'attempted'
      ? 1
      : status === 'expired'
        ? MAX_ATTEMPTS_PER_QUESTION
        : 0;
  const stepGrades = Array.isArray(record.stepGrades)
    ? record.stepGrades.slice(-MAX_STORED_STEP_GRADES)
    : [];

  const normalized = {
    ...emptyQuestionRecord(),
    ...record,
    status,
    attemptCount,
    totalAttempts: Number.isFinite(Number(record.totalAttempts))
      ? Math.max(0, Number(record.totalAttempts))
      : attemptCount,
    variantIndex: Number.isFinite(Number(record.variantIndex))
      ? Math.max(0, Number(record.variantIndex))
      : 0,
    timeSpent: Number.isFinite(Number(record.timeSpent))
      ? Math.max(0, Number(record.timeSpent))
      : 0,
    lastAttemptAt: record.lastAttemptAt || record.recordedAt || null,
    stepGrades,
    // `stepCredit`: what the steps earned, kept on a summary stored apart from
    // its detail (gradeEntryStorage.mjs), so a summary alone grades the same.
    partialCredit: Math.max(
      clampPercent(record.partialCredit),
      calculateStepPartialCredit(stepGrades, record.variantIndex ?? 0),
      clampPercent(record.stepCredit ?? 0),
    ),
    bestPartialCredit: Math.max(
      clampPercent(record.bestPartialCredit ?? record.partialCredit),
      calculateStepPartialCredit(stepGrades, record.variantIndex ?? 0),
      clampPercent(record.stepCredit ?? 0),
    ),
    stepCreditVersion: Math.max(0, Number(record.stepCreditVersion) || 0),
    algebraState: record.algebraState || null,
    partGrades: Array.isArray(record.partGrades) ? record.partGrades.slice(0, 40) : [],
    supportUsage: {
      modified: Boolean(record.supportUsage?.modified),
      accommodations: Array.isArray(record.supportUsage?.accommodations) ? record.supportUsage.accommodations.slice(0, 20) : [],
      modifications: Array.isArray(record.supportUsage?.modifications) ? record.supportUsage.modifications.slice(0, 20) : [],
      hintUsed: Boolean(record.supportUsage?.hintUsed),
      teacherAssisted: Boolean(record.supportUsage?.teacherAssisted),
      scaffoldUsed: Boolean(record.supportUsage?.scaffoldUsed),
      contextScaffoldUsed: Boolean(record.supportUsage?.contextScaffoldUsed),
      backUpStepUsed: Boolean(record.supportUsage?.backUpStepUsed),
      feedbackAssisted: Boolean(record.supportUsage?.feedbackAssisted),
      remediationUsed: Boolean(record.supportUsage?.remediationUsed),
      workedExampleUsed: Boolean(record.supportUsage?.workedExampleUsed),
      ...shownExample(record.supportUsage),
      ...spotTheMistake(record.supportUsage),
      ...referenceCard(record.supportUsage),
      calculatorUsed: Boolean(record.supportUsage?.calculatorUsed),
      isMathematicallyIndependent: record.supportUsage?.isMathematicallyIndependent !== false
        && !record.supportUsage?.hintUsed
        && !record.supportUsage?.teacherAssisted
        && !record.supportUsage?.scaffoldUsed
        && !record.supportUsage?.remediationUsed
        && !record.supportUsage?.workedExampleUsed
        && !record.supportUsage?.feedbackAssisted,
    },
  };
  // G9's evidence (calculatorTechniques/testTheAnswerChoices.mjs), kept beside
  // calculatorUsed only while CALCULATOR_TECHNIQUES is on; off, the build drops
  // this line and the field is dropped like any field not named above.
  if ((globalThis.__CALCULATOR_TECHNIQUES__ ?? CALCULATOR_TECHNIQUES)) keepTechniqueEvidence(normalized.supportUsage, record.supportUsage);
  return normalized;
};

export const getAttemptsRemaining = (
  record,
  maximumAttempts = MAX_ATTEMPTS_PER_QUESTION,
) => {
  const normalized = normalizeQuestionRecord(record);
  return Math.max(0, maximumAttempts - normalized.attemptCount);
};

export const recordQuestionStep = ({
  record,
  stepGrade,
  countsAttempt = false,
  statePatch = {},
  supportUsage = null,
  maximumAttempts = MAX_ATTEMPTS_PER_QUESTION,
  // The academic occurrence time. Omitted by an ordinary caller; supplied by
  // every recovery path, which knows when the work actually happened.
  occurredAt = null,
}) => {
  const current = normalizeQuestionRecord(record);
  const occurrenceIso = resolveOccurrenceIso(occurredAt);

  const expiredWithoutTeacherRoom = current.status === 'expired'
    && getAttemptsRemaining(current, maximumAttempts) <= 0;
  if (current.status === 'correct' || expiredWithoutTeacherRoom) {
    return {
      record: current,
      result: {
        status: current.status,
        remainingAttempts: getAttemptsRemaining(current, maximumAttempts),
        expired: expiredWithoutTeacherRoom,
        partialCredit: current.partialCredit,
      },
    };
  }

  const compactStep = {
    variantIndex: current.variantIndex,
    stepNumber:
      current.stepGrades.filter(
        (step) => Number(step.variantIndex) === Number(current.variantIndex),
      ).length + 1,
    kind: stepGrade?.kind || 'algebra-step',
    label: String(stepGrade?.label || 'Algebra step'),
    mode: stepGrade?.mode || 'rigorous',
    productive: Boolean(stepGrade?.productive),
    accepted: stepGrade?.accepted !== false,
    earned: Math.max(0, Number(stepGrade?.earned) || 0),
    possible: Math.max(0, Number(stepGrade?.possible) || 0),
    equationBefore: String(stepGrade?.equationBefore || ''),
    equationAfter: String(stepGrade?.equationAfter || ''),
    expectedTotalPoints: Math.max(
      0,
      Number(stepGrade?.expectedTotalPoints) || 0,
    ),
    recordedAt: occurrenceIso,
  };
  const stepGrades = [...current.stepGrades, compactStep].slice(
    -MAX_STORED_STEP_GRADES,
  );
  const attemptCount = Math.min(
    maximumAttempts,
    current.attemptCount + (countsAttempt ? 1 : 0),
  );
  const expired = countsAttempt && attemptCount >= maximumAttempts;
  const partialCredit = calculateStepPartialCredit(
    stepGrades,
    current.variantIndex,
  );
  const nextRecord = {
    ...current,
    ...statePatch,
    status: expired ? 'expired' : 'attempted',
    attemptCount,
    totalAttempts: current.totalAttempts + (countsAttempt ? 1 : 0),
    stepGrades,
    partialCredit,
    bestPartialCredit: Math.max(current.bestPartialCredit, partialCredit),
    stepCreditVersion: 2,
    supportUsage: supportUsage ? {
      modified: Boolean(supportUsage.modified),
      accommodations: Array.isArray(supportUsage.accommodations) ? supportUsage.accommodations.slice(0, 20) : [],
      modifications: Array.isArray(supportUsage.modifications) ? supportUsage.modifications.slice(0, 20) : [],
      hintUsed: Boolean(supportUsage.hintUsed),
      teacherAssisted: Boolean(supportUsage.teacherAssisted),
      scaffoldUsed: Boolean(supportUsage.scaffoldUsed),
      contextScaffoldUsed: Boolean(supportUsage.contextScaffoldUsed),
      backUpStepUsed: Boolean(supportUsage.backUpStepUsed),
      feedbackAssisted: Boolean(supportUsage.feedbackAssisted),
      remediationUsed: Boolean(supportUsage.remediationUsed),
      workedExampleUsed: Boolean(supportUsage.workedExampleUsed),
      ...shownExample(supportUsage),
      ...spotTheMistake(supportUsage),
      ...referenceCard(supportUsage),
      calculatorUsed: Boolean(supportUsage.calculatorUsed),
      isMathematicallyIndependent: supportUsage.isMathematicallyIndependent !== false
        && !supportUsage.hintUsed
        && !supportUsage.teacherAssisted
        && !supportUsage.scaffoldUsed
        && !supportUsage.remediationUsed
        && !supportUsage.workedExampleUsed
        && !supportUsage.feedbackAssisted,
    } : current.supportUsage,
    lastAttemptAt: occurrenceIso,
  };

  return {
    record: nextRecord,
    result: {
      status: nextRecord.status,
      remainingAttempts: Math.max(0, maximumAttempts - attemptCount),
      expired,
      partialCredit,
    },
  };
};

export const recordQuestionAttempt = ({
  record,
  isCorrect,
  questionDetails = '',
  timeSpent = 0,
  parts = [],
  supportUsage = null,
  responseKey = '',
  partialCreditPercent = null,
  rawPartialCreditPercent = null,
  maximumAttempts = MAX_ATTEMPTS_PER_QUESTION,
  // The academic occurrence time. Omitted by an ordinary caller; supplied by
  // every recovery path, which knows when the work actually happened.
  occurredAt = null,
}) => {
  const current = normalizeQuestionRecord(record);
  const occurrenceIso = resolveOccurrenceIso(occurredAt);

  if (current.status === 'correct') {
    return {
      record: current,
      result: {
        isCorrect: true,
        status: 'correct',
        attemptCount: current.attemptCount,
        remainingAttempts: getAttemptsRemaining(current, maximumAttempts),
        expired: false,
        partialCredit: 100,
      },
    };
  }

  if (current.status === 'expired' && getAttemptsRemaining(current, maximumAttempts) <= 0) {
    return {
      record: current,
      result: {
        isCorrect: false,
        status: 'expired',
        attemptCount: current.attemptCount,
        remainingAttempts: 0,
        expired: true,
        partialCredit: current.partialCredit,
      },
    };
  }

  const compactParts = Array.isArray(parts)
    ? parts.slice(0, 40).map((part, index) => {
        const weight = Number.isFinite(Number(part?.weight ?? part?.scoreWeight))
          && Number(part?.weight ?? part?.scoreWeight) > 0
          ? Math.min(20, Number(part?.weight ?? part?.scoreWeight))
          : 1;
        const suppliedCredit = Number(part?.credit);
        const credit = Number.isFinite(suppliedCredit)
          ? Math.max(0, Math.min(1, suppliedCredit))
          : (part?.isCorrect ? 1 : 0);
        return {
          id: String(part?.id ?? `part-${index + 1}`),
          label: String(part?.label || `Part ${index + 1}`),
          isComplete: Boolean(part?.isComplete),
          isCorrect: Boolean(part?.isCorrect),
          graded: part?.graded !== false,
          weight,
          credit,
          response: String(part?.response ?? '').slice(0, 240),
          // No misconception code is kept on a part. This record is
          // student-writable, so a code here could never be evidence; a code
          // exists only on the server-written attempt evidence event
          // (functions/shared/misconceptionCodes.mjs).
        };
      })
    : [];
  const scorableParts = compactParts.filter((part) => part.graded !== false);
  const totalPartWeight = scorableParts.reduce((total, part) => total + part.weight, 0);
  const earnedPartWeight = scorableParts.reduce(
    (total, part) => total + (part.isComplete ? part.credit * part.weight : 0),
    0,
  );
  const earnedPartPercent = totalPartWeight > 0
    ? Math.min(90, Math.round((earnedPartWeight / totalPartWeight) * 100))
    : 0;
  const suppliedPartialPercent = partialCreditPercent === null || partialCreditPercent === undefined
    ? 0
    : Math.min(90, clampPercent(partialCreditPercent));
  const attemptCount = Math.min(maximumAttempts, current.attemptCount + 1);
  const expired = !isCorrect && attemptCount >= maximumAttempts;
  const status = isCorrect ? 'correct' : expired ? 'expired' : 'attempted';
  const partialCredit = isCorrect ? 100 : Math.max(current.partialCredit, earnedPartPercent, suppliedPartialPercent);
  const nextRecord = {
    ...current,
    status,
    attemptCount,
    totalAttempts: current.totalAttempts + 1,
    timeSpent: Math.max(current.timeSpent, Number(timeSpent) || 0),
    questionDetails,
    lastResponseKey: String(responseKey || ''),
    partGrades: compactParts,
    partialCredit,
    bestPartialCredit: Math.max(current.bestPartialCredit, partialCredit),
    ...(rawPartialCreditPercent !== null && Number.isFinite(Number(rawPartialCreditPercent))
      ? { bestRawPartialCredit: Math.max(Number(current.bestRawPartialCredit) || 0,
        isCorrect ? 100 : Math.max(0, Math.min(100, Number(rawPartialCreditPercent)))) } : {}),
    supportUsage: supportUsage ? {
      modified: Boolean(supportUsage.modified),
      accommodations: Array.isArray(supportUsage.accommodations) ? supportUsage.accommodations.slice(0, 20) : [],
      modifications: Array.isArray(supportUsage.modifications) ? supportUsage.modifications.slice(0, 20) : [],
      hintUsed: Boolean(supportUsage.hintUsed),
      teacherAssisted: Boolean(supportUsage.teacherAssisted),
      scaffoldUsed: Boolean(supportUsage.scaffoldUsed),
      contextScaffoldUsed: Boolean(supportUsage.contextScaffoldUsed),
      backUpStepUsed: Boolean(supportUsage.backUpStepUsed),
      feedbackAssisted: Boolean(supportUsage.feedbackAssisted),
      remediationUsed: Boolean(supportUsage.remediationUsed),
      workedExampleUsed: Boolean(supportUsage.workedExampleUsed),
      ...shownExample(supportUsage),
      ...spotTheMistake(supportUsage),
      ...referenceCard(supportUsage),
      calculatorUsed: Boolean(supportUsage.calculatorUsed),
      isMathematicallyIndependent: supportUsage.isMathematicallyIndependent !== false
        && !supportUsage.hintUsed
        && !supportUsage.teacherAssisted
        && !supportUsage.scaffoldUsed
        && !supportUsage.remediationUsed
        && !supportUsage.workedExampleUsed
        && !supportUsage.feedbackAssisted,
    } : current.supportUsage,
    lastAttemptAt: occurrenceIso,
  };
  // G9's evidence, as in normalizeQuestionRecord: only while CALCULATOR_TECHNIQUES is on.
  if ((globalThis.__CALCULATOR_TECHNIQUES__ ?? CALCULATOR_TECHNIQUES) && supportUsage) keepTechniqueEvidence(nextRecord.supportUsage, supportUsage);

  return {
    record: nextRecord,
    result: {
      isCorrect: Boolean(isCorrect),
      status,
      attemptCount,
      remainingAttempts: Math.max(0, maximumAttempts - attemptCount),
      expired,
      partialCredit,
      partGrades: compactParts,
      incorrectParts: compactParts
        .filter((part) => part.isComplete && !part.isCorrect)
        .map((part) => part.label),
    },
  };
};

export const requestReplacementQuestion = (record, options = {}) => {
  const current = normalizeQuestionRecord(record);
  if (current.status !== 'expired') return current;

  return {
    ...current,
    status: 'unattempted',
    attemptCount: 0,
    variantIndex: current.variantIndex + 1,
    questionDetails: '',
    lastResponseKey: '',
    partialCredit: 0,
    bestPartialCredit: options.clearBest === true ? 0 : current.bestPartialCredit,
    ...(current.bestRawPartialCredit !== undefined ? { bestRawPartialCredit: options.clearBest === true ? 0 : current.bestRawPartialCredit } : {}),
    totalAttempts: options.clearHistory === true ? 0 : current.totalAttempts,
    stepGrades: options.clearHistory === true ? [] : current.stepGrades,
    algebraState: null,
    partGrades: [],
    // A new variant is a new question: the old instance's delivery pin no
    // longer describes it (only present on question-family records).
    ...(current.familyDelivery ? { familyDelivery: null } : {}),
  };
};

/**
 * A question's credit after late points (latePoints.mjs): what the record says
 * was kept when the answer was marked, never less than it had already earned.
 * A teacher's own score, shown in the record's place, is not a late answer.
 * functions/lib/lateCredit.js is the same rule for the code that cannot import
 * this (tests/platform/latePoints.test.mjs holds them equal).
 */
export const creditAfterLate = (credit, record) => (record?.latePoints && record.trackerStatusBeforeOverride === undefined
  ? Math.min(credit, Math.max(clampPercent(record.latePoints.floor), credit * clampPercent(record.latePoints.keeps)) / 100)
  : credit);

export const getQuestionCredit = (record) => {
  const normalized = normalizeQuestionRecord(record);
  const credit = normalized.status === 'correct' ? 1 : clampPercent(normalized.bestPartialCredit) / 100;
  // A build made before late points are on holds no record that has any.
  return globalThis.__LATE_POINTS__ === false ? credit : creditAfterLate(credit, normalized);
};

/** What the answer showed the student knows: its credit before late points. For skills, never for a grade. */
export const getQuestionCreditShown = (record) => getQuestionCredit(globalThis.__LATE_POINTS__ !== false && record?.latePoints ? { ...record, latePoints: null } : record);

export const getQuestionCardState = (record, maximumAttempts = MAX_ATTEMPTS_PER_QUESTION) => {
  const normalized = normalizeQuestionRecord(record);
  const remainingAttempts = getAttemptsRemaining(normalized, maximumAttempts);
  const credit = getQuestionCredit(normalized);

  if (normalized.status === 'correct') {
    return {
      background: '#188038',
      color: '#fff',
      label: 'Correct',
    };
  }
  if (normalized.status === 'expired' && remainingAttempts <= 0) {
    const percent = Math.round(credit * 100);
    return {
      background: percent >= 50 ? '#fbbc04' : '#c5221f',
      color: percent >= 50 ? '#3c2f00' : '#fff',
      label: percent >= 50 ? `${percent}% · Almost` : 'Incorrect',
    };
  }
  if (normalized.status === 'attempted' || (normalized.status === 'expired' && remainingAttempts > 0)) {
    return {
      background: credit >= 0.5 ? '#fbbc04' : '#f9ab00',
      color: '#3c2f00',
      label: credit > 0
        ? `${Math.round(credit * 100)}% partial · ${remainingAttempts} left`
        : `${remainingAttempts} ${remainingAttempts === 1 ? 'try' : 'tries'} left`,
    };
  }

  return {
    background: '#fff',
    color: '#202124',
    label: 'Not attempted',
  };
};
