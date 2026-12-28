import {
  normalizeQuestionRecord,
  resolveQuestionMaximumAttempts,
  resolveTeacherGrantedExtraAttempts,
} from '../../attemptPolicy.js';
import { lessonWithClassRules } from '../../../functions/shared/classRules.mjs';
import { getEffectiveActivityPolicy } from '../policies/activityPolicies.js';
import { countedQuestion } from '../generation/shownFamilyQuestion.js';
import { dealtFamilyQuestion } from '../generation/dealtFamilyQuestion.js';
import { stableStringify } from '../../utils/idUtils.js';
import { getDomainRangeAcceptedAnswers } from '../../interactiveGraphEngine.js';
import { pathAnalysisTextMatches } from '../../../functions/shared/pathToolContracts.mjs';
import {
  GRAPH_VIEWPORT_REPAIR_KIND,
  SYSTEMS_WORKSPACE_UPGRADE_REPAIR_KIND,
  analyzeSafeResponseEntryRepair,
} from '../../../functions/shared/liveResponseRepairPolicy.mjs';
import { readComposedQuestion } from '../workflow/questionWorkflow.js';
import { gradeWorkflow, summarizeWorkflowParts } from '../workflow/workflowGrading.js';

export const questionFingerprint = (question) => stableStringify(question ?? null);

export const analyzeResponseEntryRepair = (beforeQuestion = {}, afterQuestion = {}) => {
  const result = analyzeSafeResponseEntryRepair(beforeQuestion, afterQuestion);
  if (!result.safe) return result;
  return {
    ...result,
    questionId: beforeQuestion.questionId,
    beforeFingerprint: questionFingerprint(beforeQuestion),
  };
};

const compactRepairHistory = (history, entry) => [
  ...(Array.isArray(history) ? history : []),
  entry,
].slice(-20);

/*
 * ONE REPAIR RETRY, UNDER THE LIMIT THE STUDENT'S SCREEN AND THE SERVER COUNT
 * (P-7).
 *
 * A repair that leaves an exhausted student with a part still wrong gives one
 * try back: the record's attempt count is set one short of the question's
 * limit. That limit was read off the stored question alone, three tries in
 * every section, so on an exit ticket (one try) the record kept two tries
 * used: the screen said "0 tries left" while the server still took an
 * answer. It is now the limit App.jsx and the server count: the section's own
 * policy (the role each stored question carries), a teacher's extra
 * exit-ticket tries for this student, and, for a Question Family slot, the
 * question its pin dealt (shownFamilyQuestion.js countedQuestion). Without an
 * assignment or a student (an older caller) the policy still applies.
 */
const repairAttemptLimit = ({ record, question, questionIndex = 0, assignment = null, studentId = null, classId = null }) => {
  if (globalThis.__CLASS_RULES__) assignment = lessonWithClassRules(assignment, classId);
  const activityRole = question?.activityRole || null;
  const activityPolicy = getEffectiveActivityPolicy(activityRole, assignment);
  const triesCountedOn = countedQuestion({
    assignmentId: assignment?.id || '',
    storedQuestion: question,
    questionIndex,
    record,
    deal: () => dealtFamilyQuestion({ assignment, question, questionIndex, record, studentId, classId }),
  });
  return resolveQuestionMaximumAttempts({
    question: triesCountedOn,
    maximumAttempts: activityPolicy.attempts,
    activityPolicy,
    teacherGrantedExtraAttempts: resolveTeacherGrantedExtraAttempts({ assignment: assignment || {}, activityRole, classId, studentId }),
  });
};

export const repairQuestionRecordForLiveCorrection = ({
  record,
  question,
  affectedFieldIds = [],
  repairKind = null,
  correctedAt = new Date().toISOString(),
  // Whose record this is, for the limit its repair retry is counted under
  // (repairAttemptLimit): the assignment, the slot's storage index, the student.
  assignment = null,
  questionIndex = 0,
  studentId = null,
  classId = null,
} = {}) => {
  const limitFor = (repairing) => repairAttemptLimit({ record: repairing, question, questionIndex, assignment, studentId, classId });
  // A presentation-only repair (today: graph viewport bounds) reframes what a
  // student looks at without changing anything they were asked or anything the
  // grader reads. Nothing about the stored record is re-derived from it: no
  // correction credit, no returned attempt, no status change, no history entry
  // claiming a response was fixed.
  if (repairKind === GRAPH_VIEWPORT_REPAIR_KIND) return record;

  // Restoring the intended algebraic Systems Workspace changes how future work
  // is collected, but it must never erase or downgrade work students already
  // submitted through the legacy ordered-pair grader. Correct stays correct;
  // partial credit and totalAttempts stay untouched. A student who exhausted
  // attempts on the defective renderer receives exactly one repair retry.
  if (repairKind === SYSTEMS_WORKSPACE_UPGRADE_REPAIR_KIND) {
    if (!record) return record;
    const current = normalizeQuestionRecord(record);
    const hadActivity = Number(current.totalAttempts || current.attemptCount || 0) > 0
      || current.status === 'correct'
      || current.status === 'expired'
      || Number(current.bestPartialCredit || 0) > 0;
    if (!hadActivity || current.status === 'correct') return record;

    const maximumAttempts = limitFor(record);
    const needsRepairRetry = current.status === 'expired' || current.attemptCount >= maximumAttempts;
    if (!needsRepairRetry) return record;

    return {
      ...current,
      status: current.status === 'expired' ? 'attempted' : current.status,
      attemptCount: Math.max(0, maximumAttempts - 1),
      liveCorrectionHistory: compactRepairHistory(current.liveCorrectionHistory, {
        kind: SYSTEMS_WORKSPACE_UPGRADE_REPAIR_KIND,
        questionId: question?.questionId || null,
        affectedFieldIds: [],
        creditedFieldIds: [],
        correctedAt,
        preservedTotalAttempts: current.totalAttempts,
        preservedBestPartialCredit: current.bestPartialCredit,
        grantedRepairRetry: true,
      }),
    };
  }

  if (!record || !affectedFieldIds.length) return record;
  const current = normalizeQuestionRecord(record);
  const hadActivity = Number(current.totalAttempts || current.attemptCount || 0) > 0
    || current.status === 'correct'
    || current.status === 'expired'
    || Number(current.bestPartialCredit || 0) > 0;
  if (!hadActivity || current.status === 'correct') return record;

  const affected = new Set(affectedFieldIds.map(String));
  let creditedFieldIds = [];
  const partGrades = current.partGrades.map((part) => {
    if (!affected.has(String(part.id)) || !part.isComplete || part.isCorrect) return part;
    creditedFieldIds.push(String(part.id));
    return {
      ...part,
      isCorrect: true,
      liveCorrectionCredit: true,
    };
  });

  const allPartsComplete = partGrades.length > 0 && partGrades.every((part) => part.isComplete);
  const allPartsCorrect = allPartsComplete && partGrades.every((part) => part.isCorrect);
  const recomputedPartPercent = partGrades.length
    ? Math.min(90, Math.round((partGrades.filter((part) => part.isComplete && part.isCorrect).length / partGrades.length) * 100))
    : 0;

  const maximumAttempts = limitFor(record);
  const needsRepairRetry = current.status === 'expired' || current.attemptCount >= maximumAttempts;
  const attemptCount = allPartsCorrect
    ? current.attemptCount
    : needsRepairRetry
      ? Math.max(0, maximumAttempts - 1)
      : current.attemptCount;
  const status = allPartsCorrect
    ? 'correct'
    : current.status === 'expired'
      ? 'attempted'
      : current.status;

  const bestPartialCredit = allPartsCorrect
    ? 100
    : Math.max(current.bestPartialCredit, recomputedPartPercent);
  const partialCredit = allPartsCorrect
    ? 100
    : Math.max(current.partialCredit, recomputedPartPercent);

  return {
    ...current,
    status,
    attemptCount,
    partialCredit,
    bestPartialCredit,
    partGrades,
    liveCorrectionHistory: compactRepairHistory(current.liveCorrectionHistory, {
      kind: 'response-entry-repair',
      questionId: question?.questionId || null,
      affectedFieldIds: affectedFieldIds.map(String),
      creditedFieldIds,
      correctedAt,
      preservedTotalAttempts: current.totalAttempts,
      grantedRepairRetry: !allPartsCorrect && needsRepairRetry,
    }),
  };
};

export const repairAssignmentTrackerForLiveCorrections = ({
  assignmentTracker = {},
  questions = [],
  repairs = [],
  correctedAt = new Date().toISOString(),
  // Whose tracker this is: each repair retry is counted under the limit the
  // student's screen counts (repairAttemptLimit).
  assignment = null,
  studentId = null,
  classId = null,
} = {}) => {
  const next = { ...(assignmentTracker || {}) };
  repairs.forEach((repair) => {
    const index = Number(repair?.questionIndex);
    if (!Number.isInteger(index) || index < 0 || index >= questions.length) return;
    const record = next[index];
    if (!record) return;
    next[index] = repairQuestionRecordForLiveCorrection({
      record,
      question: questions[index],
      affectedFieldIds: repair.affectedFieldIds || [],
      repairKind: repair.repairKind || null,
      correctedAt,
      assignment,
      questionIndex: index,
      studentId,
      classId,
    });
  });
  return next;
};



const parseStoredWorkflowResponses = (record = {}) => {
  const raw = String(record?.lastResponseKey || '').trim();
  if (!raw || (!raw.startsWith('{') && !raw.startsWith('['))) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

const storedPartCredit = (part) => (Number.isFinite(Number(part?.credit))
  ? Math.max(0, Math.min(1, Number(part.credit)))
  : (part?.isCorrect === true ? 1 : 0));

/**
 * Re-evaluate the LAST stored workflow response with the current fractional
 * rubric. This is intentionally monotonic: deploying a more granular rubric
 * can recognize work the old coarse rubric missed, but it can never take away
 * credit a student already earned.
 *
 * MONOTONIC PART BY PART, NOT ONLY IN TOTAL. The re-marked parts replace the
 * stored ones, and a stored part may be credited where today's grader would
 * not credit it — a live correction marked it right, or the grader has grown
 * stricter since. Replacing it outright turned that part back to wrong in the
 * very record being "corrected". So each part keeps the better of its stored
 * and re-marked credit, and the question is summed from those parts by the
 * same rule gradeWorkflow uses. The trigger (today: a teacher changing a
 * question's weight in the live editor) can therefore only ever raise a
 * record, e.g. a relation plot that the grader used to mark wrong however it
 * was drawn (see gradePlottedPairs) earns its credit once re-marked.
 */
export const repairQuestionRecordForGranularWorkflowCredit = ({
  record,
  question,
  correctedAt = new Date().toISOString(),
} = {}) => {
  if (!record || !question) return record;
  const current = normalizeQuestionRecord(record);
  if (current.status === 'unattempted') return record;

  const composed = readComposedQuestion(question);
  if (!composed.composed || !composed.workflow.length) return record;
  const responses = parseStoredWorkflowResponses(current);
  if (!responses) return record;

  const evaluation = gradeWorkflow({
    stages: composed.workflow,
    responses,
    grading: composed.grading,
  });

  const oldParts = new Map((current.partGrades || []).map((part) => [String(part.id), part]));
  const partGrades = (evaluation.parts || []).slice(0, 40).map((part, index) => {
    const id = String(part?.id ?? `part-${index + 1}`);
    const stored = oldParts.get(id);
    const regraded = {
      id,
      label: String(part?.label || `Part ${index + 1}`),
      isComplete: Boolean(part?.isComplete),
      isCorrect: Boolean(part?.isCorrect),
      graded: part?.graded !== false,
      weight: Number.isFinite(Number(part?.weight)) && Number(part.weight) > 0 ? Number(part.weight) : 1,
      credit: Number.isFinite(Number(part?.credit))
        ? Math.max(0, Math.min(1, Number(part.credit)))
        : (part?.isCorrect ? 1 : 0),
      response: String(stored?.response ?? '').slice(0, 240),
      granularCreditRegraded: true,
    };
    if (!stored) return regraded;
    const isCorrect = regraded.isCorrect || stored.isCorrect === true;
    return {
      ...regraded,
      isComplete: regraded.isComplete || isCorrect,
      isCorrect,
      credit: Math.max(regraded.credit, storedPartCredit(stored)),
    };
  });

  const summary = summarizeWorkflowParts(partGrades);
  const evaluatedPartial = summary.isCorrect
    ? 100
    : Math.max(0, Math.min(90, Number(summary.partialCreditPercent) || 0));
  if (evaluatedPartial <= Number(current.bestPartialCredit || 0)) return record;

  return {
    ...current,
    status: summary.isCorrect ? 'correct' : current.status,
    partialCredit: Math.max(Number(current.partialCredit || 0), evaluatedPartial),
    bestPartialCredit: Math.max(Number(current.bestPartialCredit || 0), evaluatedPartial),
    partGrades,
    partialCreditRegradeHistory: compactRepairHistory(current.partialCreditRegradeHistory, {
      kind: 'granular-workflow-credit-v1',
      questionId: question.questionId || null,
      previousBestPartialCredit: Number(current.bestPartialCredit || 0),
      newBestPartialCredit: Math.max(Number(current.bestPartialCredit || 0), evaluatedPartial),
      correctedAt,
      preservedTotalAttempts: current.totalAttempts,
    }),
  };
};

export const repairAssignmentTrackerForGranularWorkflowCredit = ({
  assignmentTracker = {},
  questions = [],
  questionIndices = [],
  correctedAt = new Date().toISOString(),
} = {}) => {
  let changed = false;
  const next = { ...(assignmentTracker || {}) };
  (Array.isArray(questionIndices) ? questionIndices : []).forEach((rawIndex) => {
    const index = Number(rawIndex);
    if (!Number.isInteger(index) || index < 0 || index >= questions.length) return;
    const record = next[index];
    if (!record) return;
    const repaired = repairQuestionRecordForGranularWorkflowCredit({
      record,
      question: questions[index],
      correctedAt,
    });
    if (repaired !== record) {
      next[index] = repaired;
      changed = true;
    }
  });
  return changed ? next : assignmentTracker;
};

const currentGraderAnalysisRequests = (question = {}) => (
  Array.isArray(question.analysisRequests) ? question.analysisRequests : []
);

const acceptedAnswersForCurrentGrader = (question = {}, request = {}) => {
  const authored = [
    ...(Array.isArray(request.acceptedAnswers) ? request.acceptedAnswers : []),
    ...(Array.isArray(request.expected) ? request.expected : request.expected != null ? [request.expected] : []),
  ].filter((value) => value !== undefined && value !== null && String(value).trim() !== '');
  if (authored.length) return authored;

  if (!['domain', 'range'].includes(String(request.kind || ''))) return [];
  if (!question.functionSpec || typeof question.functionSpec !== 'object') return [];
  return getDomainRangeAcceptedAnswers(
    question.functionSpec,
    request.kind,
    request.notation || 'interval',
  );
};

/**
 * Repair a stored graph-analysis record after MathMaster's grader becomes more
 * mathematically permissive/correct.
 *
 * This is deliberately monotonic:
 * - a previously-correct part is never changed;
 * - a stored response is upgraded only if the CURRENT shared grader proves it
 *   correct against the CURRENT question;
 * - credit can increase but never decrease;
 * - total attempt history is preserved;
 * - if another part is still wrong after the repair, an exhausted student gets
 *   one usable retry instead of paying for the platform defect.
 *
 * Generated/variant questions are intentionally excluded because their old
 * instantiated function may differ from today's base authoring envelope.
 */
export const repairQuestionRecordForCurrentGrader = ({
  record,
  question,
  correctedAt = new Date().toISOString(),
  // Whose record, for the limit its repair retry is counted under (repairAttemptLimit).
  assignment = null,
  questionIndex = 0,
  studentId = null,
  classId = null,
} = {}) => {
  if (!record || !question || String(question.type || '') !== 'graphAnalysis') return record;
  if (question.generator || (Array.isArray(question.variants) && question.variants.length)) return record;

  const current = normalizeQuestionRecord(record);
  if (current.status === 'correct' || !Array.isArray(current.partGrades) || !current.partGrades.length) {
    return record;
  }

  const requestsById = new Map(
    currentGraderAnalysisRequests(question).map((request) => [String(request?.id || ''), request]),
  );
  const upgradedPartIds = [];

  const partGrades = current.partGrades.map((part) => {
    if (part?.isCorrect || !part?.isComplete || !String(part?.response || '').trim()) return part;
    const request = requestsById.get(String(part?.id || ''));
    if (!request || !['domain', 'range'].includes(String(request.kind || ''))) return part;

    const acceptedAnswers = acceptedAnswersForCurrentGrader(question, request);
    if (!acceptedAnswers.length) return part;

    const nowCorrect = pathAnalysisTextMatches(
      part.response,
      acceptedAnswers,
      {
        kind: request.kind,
        notation: request.notation || 'interval',
        tolerance: 1e-6,
      },
    );
    if (!nowCorrect) return part;

    upgradedPartIds.push(String(part.id));
    return {
      ...part,
      isCorrect: true,
      graderCorrectionCredit: true,
    };
  });

  if (!upgradedPartIds.length) return record;

  const allPartsComplete = partGrades.length > 0 && partGrades.every((part) => part.isComplete);
  const allPartsCorrect = allPartsComplete && partGrades.every((part) => part.isCorrect);
  const recomputedPartPercent = partGrades.length
    ? Math.min(
        90,
        Math.round(
          (partGrades.filter((part) => part.isComplete && part.isCorrect).length / partGrades.length) * 100,
        ),
      )
    : 0;

  const maximumAttempts = repairAttemptLimit({ record, question, questionIndex, assignment, studentId, classId });
  const needsRepairRetry = current.status === 'expired' || current.attemptCount >= maximumAttempts;
  const attemptCount = allPartsCorrect
    ? current.attemptCount
    : needsRepairRetry
      ? Math.max(0, maximumAttempts - 1)
      : current.attemptCount;
  const status = allPartsCorrect
    ? 'correct'
    : current.status === 'expired'
      ? 'attempted'
      : current.status;
  const partialCredit = allPartsCorrect
    ? 100
    : Math.max(current.partialCredit, recomputedPartPercent);
  const bestPartialCredit = allPartsCorrect
    ? 100
    : Math.max(current.bestPartialCredit, recomputedPartPercent);

  return {
    ...current,
    status,
    attemptCount,
    partialCredit,
    bestPartialCredit,
    partGrades,
    graderCorrectionHistory: compactRepairHistory(current.graderCorrectionHistory, {
      kind: 'semantic-inequality-equivalence-v1',
      questionId: question.questionId || null,
      upgradedPartIds,
      correctedAt,
      preservedTotalAttempts: current.totalAttempts,
      grantedRepairRetry: !allPartsCorrect && needsRepairRetry,
    }),
  };
};

export const repairAssignmentTrackerForCurrentGrader = ({
  assignmentTracker = {},
  questions = [],
  correctedAt = new Date().toISOString(),
  // Whose tracker this is (repairAttemptLimit).
  assignment = null,
  studentId = null,
  classId = null,
} = {}) => {
  let changed = false;
  const next = { ...(assignmentTracker || {}) };

  questions.forEach((question, index) => {
    const record = next[index];
    if (!record) return;
    const repaired = repairQuestionRecordForCurrentGrader({
      record,
      question,
      correctedAt,
      assignment,
      questionIndex: index,
      studentId,
      classId,
    });
    if (repaired !== record) {
      next[index] = repaired;
      changed = true;
    }
  });

  return changed ? next : assignmentTracker;
};
